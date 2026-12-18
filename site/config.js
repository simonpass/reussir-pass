/* Projet Supabase (comptes, progression synchronisée, demandes). La clé « anon » est publique par conception :
   la sécurité vient des règles d'accès (RLS) définies dans supabase/schema.sql. Vide = comptes désactivés.
   paywall : true = accès payant actif (essai de 7 jours, puis formule Stripe ; voir supabase/PAIEMENT.md). */
window.SUPA = { url: 'https://uwliytqqfbgxvnnqaadl.supabase.co', anon: 'sb_publishable_x4wGHgJqTrxXu3UWoLBhng_5pj9bjRV', paywall: false };
