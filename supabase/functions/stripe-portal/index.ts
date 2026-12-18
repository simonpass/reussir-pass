// Ouvre le portail Stripe : moyens de paiement, factures, résiliation du mensuel.
import { admin, cors, json, SITE, stripe, utilisateur } from '../_shared.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const user = await utilisateur(req);
    if (!user) return json({ error: 'Connecte-toi pour continuer.' }, 401);
    const { data: ab } = await admin().from('abonnements').select('stripe_customer').eq('user_id', user.id).maybeSingle();
    if (!ab?.stripe_customer) return json({ error: 'Aucun paiement enregistré pour ce compte.' }, 404);
    const s = await stripe('/billing_portal/sessions', { customer: ab.stripe_customer, return_url: SITE() + '/?compte=1' });
    return json({ url: s.url });
  } catch (e) {
    console.error(e);
    return json({ error: 'Impossible d’ouvrir la gestion de l’abonnement.' }, 500);
  }
});
