# Mise en route du paiement (Stripe + Supabase)

Ce que Claude ne fait jamais à ta place : créer ton compte Stripe, saisir les clés, valider ton identité. Tu fais ces étapes, une fois.

## 1. Stripe (commence en « mode test », interrupteur en haut à droite du tableau de bord)
1. Crée le compte Stripe au nom de ta micro-entreprise.
2. Produits → crée 3 produits avec leur prix :
   - **Mensuel** : 6,99 €, récurrent, chaque mois ;
   - **Semestre** : 34 €, paiement unique ;
   - **Année PASS** : 49 €, paiement unique.
   Note l'identifiant de chaque prix (commence par `price_`).
3. Paramètres → Facturation → Portail client : active « Annuler les abonnements » et « Mettre à jour les moyens de paiement ».
4. Paramètres → Informations publiques : renseigne l’adresse des conditions générales `https://reussir-pass.fr/decouvrir/cgv.html` (la case d’acceptation et de renonciation au droit de rétractation en dépend).
5. Développeurs → Clés API : copie la **clé secrète** (`sk_test_…`).

## 2. Supabase
1. SQL Editor : exécute `supabase/abonnements.sql`.
2. Installe la CLI Supabase, connecte-toi (`supabase login`) puis, depuis le dossier du dépôt :
   - `supabase link --project-ref uwliytqqfbgxvnnqaadl`
   - `supabase secrets set STRIPE_SECRET_KEY=sk_test_… STRIPE_PRICE_MENSUEL=price_… STRIPE_PRICE_SEMESTRE=price_… STRIPE_PRICE_ANNUEL=price_… SITE_URL=https://reussir-pass.fr`
   - `supabase functions deploy stripe-checkout stripe-portal stripe-webhook`
3. Stripe → Développeurs → Webhooks → ajoute `https://uwliytqqfbgxvnnqaadl.supabase.co/functions/v1/stripe-webhook`, événements : `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`. Copie le **secret de signature** (`whsec_…`) puis `supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_…`.

## 3. Essai, puis mise en service
1. Dans `site/config.js`, mets `paywall: true`. Teste avec la carte de test `4242 4242 4242 4242` (date future, code au choix).
2. Offre l'accès à Christophe (requête en bas de `abonnements.sql`).
3. Passage en réel : remplace la clé `sk_test_` par `sk_live_`, recrée les 3 prix et le webhook en mode réel, relance `supabase secrets set …`.
