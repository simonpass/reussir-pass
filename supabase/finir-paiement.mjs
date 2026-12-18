// Suite de mise-en-route.ps1 (sans l'outil Supabase, bloqué par Windows) : à lancer par Simon
//   node supabase\finir-paiement.mjs
// Demande à l'écran la clé Stripe et un jeton d'accès Supabase ; n'écrit rien sur le disque.
// Réutilise les 3 prix déjà créés, remplace le webhook (son secret n'est donné qu'à la création),
// enregistre les secrets dans Supabase et déploie les 3 fonctions.
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const REF = 'uwliytqqfbgxvnnqaadl';
const SITE = 'https://reussir-pass.fr';
const HOOK_URL = `https://${REF}.supabase.co/functions/v1/stripe-webhook`;
const DIR = join(dirname(fileURLToPath(import.meta.url)), 'functions');

function secret(q) {
  return new Promise(res => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.stdoutMuted = false;
    rl._writeToOutput = s => { if (!rl.stdoutMuted) process.stdout.write(s); else if (s !== '\r\n' && s !== '\n') process.stdout.write('*'); };
    rl.question(q + ' ', v => { rl.close(); process.stdout.write('\n'); res(v.trim()); });
    rl.stdoutMuted = true;
  });
}

const sk = await secret('Cle secrete Stripe (sk_test_...) :');
if (!/^(sk|rk)_(test|live)_/.test(sk)) throw new Error("Ce n'est pas une cle secrete Stripe.");
const tok = await secret('Jeton Supabase (sbp_...) :');
if (!/^sbp_/.test(tok)) throw new Error("Ce n'est pas un jeton d'acces Supabase (il commence par sbp_).");

async function stripe(method, path, params) {
  const r = await fetch('https://api.stripe.com/v1' + path, {
    method, headers: { Authorization: 'Bearer ' + sk, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params ? new URLSearchParams(params) : undefined,
  });
  const j = await r.json(); if (!r.ok) throw new Error('Stripe : ' + (j.error && j.error.message)); return j;
}
async function supa(method, path, body, raw) {
  const r = await fetch('https://api.supabase.com/v1/projects/' + REF + path, {
    method, headers: raw ? { Authorization: 'Bearer ' + tok } : { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
    body: raw ? body : JSON.stringify(body),
  });
  const t = await r.text(); if (!r.ok) throw new Error('Supabase ' + r.status + ' : ' + t.slice(0, 300)); return t;
}

console.log('1/4 Prix et portail client (crees s\'ils manquent)...');
const prices = (await stripe('GET', '/prices?active=true&limit=100&expand[]=data.product')).data;
async function prix(nom, montant, mensuel) {
  const p = prices.filter(x => x.product && x.product.name === 'Reussir PASS - ' + nom).sort((a, b) => a.created - b.created)[0];
  if (p) return p.id;
  const q = { currency: 'eur', unit_amount: String(montant), 'product_data[name]': 'Reussir PASS - ' + nom };
  if (mensuel) q['recurring[interval]'] = 'month';
  console.log('   creation du prix ' + nom);
  return (await stripe('POST', '/prices', q)).id;
}
const ids = { mensuel: await prix('Mensuel', 699, true), semestre: await prix('Semestre', 3400), annuel: await prix('Annee PASS', 4900) };
if (!(await stripe('GET', '/billing_portal/configurations?limit=1')).data.length) {
  console.log('   creation du portail client');
  await stripe('POST', '/billing_portal/configurations', {
    'business_profile[headline]': 'Reussir PASS - gerer mon abonnement',
    'features[subscription_cancel][enabled]': 'true', 'features[subscription_cancel][mode]': 'at_period_end',
    'features[payment_method_update][enabled]': 'true', 'features[invoice_history][enabled]': 'true',
  });
}

console.log('2/4 Remplacement du webhook...');
for (const w of (await stripe('GET', '/webhook_endpoints?limit=100')).data) if (w.url === HOOK_URL) await stripe('DELETE', '/webhook_endpoints/' + w.id);
const ev = ['checkout.session.completed', 'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted'];
const wp = { url: HOOK_URL }; ev.forEach((e, i) => { wp[`enabled_events[${i}]`] = e; });
const hook = await stripe('POST', '/webhook_endpoints', wp);

console.log('3/4 Enregistrement des secrets dans Supabase...');
await supa('POST', '/secrets', [
  { name: 'STRIPE_SECRET_KEY', value: sk }, { name: 'STRIPE_WEBHOOK_SECRET', value: hook.secret },
  { name: 'STRIPE_PRICE_MENSUEL', value: ids.mensuel }, { name: 'STRIPE_PRICE_SEMESTRE', value: ids.semestre },
  { name: 'STRIPE_PRICE_ANNUEL', value: ids.annuel }, { name: 'SITE_URL', value: SITE },
]);

console.log('4/4 Deploiement des fonctions...');
const shared = readFileSync(join(DIR, '_shared.ts'));
for (const slug of ['stripe-checkout', 'stripe-portal', 'stripe-webhook']) {
  const fd = new FormData();
  fd.append('metadata', JSON.stringify({ name: slug, entrypoint_path: slug + '/index.ts', verify_jwt: slug !== 'stripe-webhook' }));
  fd.append('file', new Blob([readFileSync(join(DIR, slug, 'index.ts'))]), slug + '/index.ts');
  fd.append('file', new Blob([shared]), '_shared.ts');
  await supa('POST', '/functions/deploy?slug=' + slug, fd, true);
  console.log('   ' + slug + ' : ok');
}
console.log('\nTermine.');
