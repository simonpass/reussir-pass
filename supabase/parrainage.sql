-- Parrainage et protection de l'essai (à exécuter une fois dans l'éditeur SQL de Supabase).
-- Essai normal : 7 jours, seule l'UE1 en entier. Compte venu par un lien de parrainage : 7 jours avec tout le contenu.
alter table public.profiles add column if not exists parrain uuid references public.profiles(id) on delete set null;

-- Code de parrainage = 8 premiers caractères de l'identifiant du parrain.
create or replace function public.nouveau_profil() returns trigger
language plpgsql security definer set search_path = public as $$
declare code text := lower(coalesce(new.raw_user_meta_data->>'parrain', '')); p uuid;
begin
  if code ~ '^[0-9a-f]{8}$' then select id into p from public.profiles where id::text like code || '%' and id <> new.id limit 1; end if;
  insert into public.profiles (id, prenom, nom, email, parrain)
  values (new.id, coalesce(new.raw_user_meta_data->>'prenom', ''), coalesce(new.raw_user_meta_data->>'nom', ''), new.email, p)
  on conflict (id) do nothing;
  return new;
end $$;

-- Un élève ne peut changer ni sa date de fin d'essai ni son parrain (seul le serveur le peut).
create or replace function public.profil_protege() returns trigger
language plpgsql set search_path = public as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' and current_user not in ('postgres', 'supabase_admin') then
    new.essai_fin := old.essai_fin; new.parrain := old.parrain;
  end if;
  return new;
end $$;
drop trigger if exists profil_protege on public.profiles;
create trigger profil_protege before update on public.profiles for each row execute function public.profil_protege();
