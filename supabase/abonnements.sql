-- Réussir PASS : accès payant (essai de 7 jours à la création du compte, puis formule payée).
-- À exécuter une fois dans Supabase (SQL Editor). Rejouable sans risque.

-- 1) Fin de l'essai gratuit : 7 jours après la création du compte (les comptes existants : 7 jours à partir d'aujourd'hui)
alter table public.profiles add column if not exists essai_fin timestamptz not null default (now() + interval '7 days');

-- 2) Abonnements : écrits seulement par les fonctions Stripe (clé de service), lisibles par leur propriétaire
create table if not exists public.abonnements (
  user_id uuid primary key references auth.users (id) on delete cascade,
  formule text,                       -- mensuel | semestre | annuel | offert
  statut text not null default 'inactif',   -- active | past_due | canceled | inactif
  fin_periode timestamptz,            -- accès jusqu'à cette date ; null = sans limite (formule offerte)
  annulation_prevue boolean not null default false,
  stripe_customer text,
  stripe_subscription text,
  updated_at timestamptz not null default now()
);
alter table public.abonnements enable row level security;
drop policy if exists "abonnement : lecture perso" on public.abonnements;
create policy "abonnement : lecture perso" on public.abonnements for select using (auth.uid() = user_id);

-- 3) L'accès complet : essai en cours, formule active, ou administrateur
create or replace function public.acces_complet() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select essai_fin > now() from public.profiles where id = auth.uid()), false)
      or coalesce((select statut = 'active' and (fin_periode is null or fin_periode > now()) from public.abonnements where user_id = auth.uid()), false)
      or exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.acces_complet() to authenticated;

-- Offrir l'accès à quelqu'un (ex. Christophe), à coller à la main :
--   insert into public.abonnements (user_id, formule, statut, fin_periode)
--   select id, 'offert', 'active', null from auth.users where email = 'adresse@exemple.fr'
--   on conflict (user_id) do update set formule = 'offert', statut = 'active', fin_periode = null, updated_at = now();
