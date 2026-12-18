# Mise en route du paiement Réussir PASS (Stripe + Supabase), à lancer par Simon dans un terminal PowerShell,
# depuis le dossier du dépôt :   powershell -ExecutionPolicy Bypass -File supabase\mise-en-route.ps1
# Les clés sont demandées ici, à l'écran, et ne sont écrites dans aucun fichier. Mode test : clé « sk_test_... ».
# À lancer UNE seule fois (sinon les produits Stripe sont créés en double).
$ErrorActionPreference = 'Stop'
$ref = 'uwliytqqfbgxvnnqaadl'
$site = 'https://reussir-pass.fr'

function Lire-Secret($q) { $s = Read-Host $q -AsSecureString; [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)) }
$sk = Lire-Secret 'Clé secrète Stripe (sk_test_...)'
if ($sk -notmatch '^sk_(test|live)_') { throw 'Ce n''est pas une clé secrète Stripe.' }
$H = @{ Authorization = "Bearer $sk" }
function Stripe($path, $body) { Invoke-RestMethod -Method Post -Uri "https://api.stripe.com/v1$path" -Headers $H -Body $body }

Write-Host '1/4 Création des 3 formules dans Stripe...'
$mens = Stripe '/prices' @{ currency = 'eur'; unit_amount = 699; 'recurring[interval]' = 'month'; 'product_data[name]' = 'Reussir PASS - Mensuel' }
$sem  = Stripe '/prices' @{ currency = 'eur'; unit_amount = 3400; 'product_data[name]' = 'Reussir PASS - Semestre' }
$an   = Stripe '/prices' @{ currency = 'eur'; unit_amount = 4900; 'product_data[name]' = 'Reussir PASS - Annee PASS' }

Write-Host '2/4 Portail client (résiliation, factures, carte) et webhook...'
$null = Stripe '/billing_portal/configurations' @{
  'business_profile[headline]' = 'Reussir PASS - gerer mon abonnement'
  'features[subscription_cancel][enabled]' = 'true'; 'features[subscription_cancel][mode]' = 'at_period_end'
  'features[payment_method_update][enabled]' = 'true'; 'features[invoice_history][enabled]' = 'true'
}
$events = 'checkout.session.completed', 'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted'
$wb = @{ url = "https://$ref.supabase.co/functions/v1/stripe-webhook" }
for ($i = 0; $i -lt $events.Count; $i++) { $wb["enabled_events[$i]"] = $events[$i] }
$hook = Stripe '/webhook_endpoints' $wb

Write-Host '3/4 Connexion à Supabase (une page de navigateur va s''ouvrir pour te connecter)...'
npx --yes supabase login
npx --yes supabase link --project-ref $ref
npx --yes supabase secrets set "STRIPE_SECRET_KEY=$sk" "STRIPE_WEBHOOK_SECRET=$($hook.secret)" "STRIPE_PRICE_MENSUEL=$($mens.id)" "STRIPE_PRICE_SEMESTRE=$($sem.id)" "STRIPE_PRICE_ANNUEL=$($an.id)" "SITE_URL=$site"

Write-Host '4/4 Déploiement des fonctions...'
npx --yes supabase functions deploy stripe-checkout stripe-portal stripe-webhook --use-api

Write-Host ''
Write-Host 'Terminé. Reste à faire à la main : exécuter supabase\abonnements.sql dans Supabase (SQL Editor),'
Write-Host 'et renseigner l''adresse des CGV dans Stripe : Paramètres > Informations publiques > Conditions de service :'
Write-Host "  $site/decouvrir/cgv.html"
