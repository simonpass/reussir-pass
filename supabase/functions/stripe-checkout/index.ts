// Crée une session de paiement Stripe pour la formule choisie (mensuel = abonnement ; semestre et année = paiement unique).
import { admin, cors, json, SITE, stripe, utilisateur } from '../_shared.ts';

const FORMULES: Record<string, { prix: string; mode: 'subscription' | 'payment' }> = {
  mensuel: { prix: 'STRIPE_PRICE_MENSUEL', mode: 'subscription' },
  semestre: { prix: 'STRIPE_PRICE_SEMESTRE', mode: 'payment' },
  annuel: { prix: 'STRIPE_PRICE_ANNUEL', mode: 'payment' },
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const user = await utilisateur(req);
    if (!user) return json({ error: 'Connecte-toi pour continuer.' }, 401);
    const { plan } = await req.json();
    const f = FORMULES[plan];
    const prix = f && Deno.env.get(f.prix);
    if (!f || !prix) return json({ error: 'Formule inconnue.' }, 400);

    const db = admin();
    const { data: ab } = await db.from('abonnements').select('stripe_customer').eq('user_id', user.id).maybeSingle();
    let customer = ab?.stripe_customer as string | undefined;
    if (!customer) {
      const c = await stripe('/customers', { email: user.email ?? '', 'metadata[user_id]': user.id });
      customer = c.id as string;
      await db.from('abonnements').upsert({ user_id: user.id, stripe_customer: customer, updated_at: new Date().toISOString() }, { onConflict: 'user_id', ignoreDuplicates: false });
    }
    const p: Record<string, string> = {
      mode: f.mode, customer, locale: 'fr', client_reference_id: user.id,
      'line_items[0][price]': prix, 'line_items[0][quantity]': '1',
      'metadata[user_id]': user.id, 'metadata[formule]': plan,
      success_url: SITE() + '/?paiement=ok', cancel_url: SITE() + '/?paiement=annule',
      allow_promotion_codes: 'true',
      'consent_collection[terms_of_service]': 'required',
      'custom_text[terms_of_service_acceptance][message]': 'J’accepte les conditions générales de vente et je demande l’accès immédiat au service : je reconnais perdre mon droit de rétractation dès le début de l’accès.',
    };
    if (f.mode === 'subscription') { p['subscription_data[metadata][user_id]'] = user.id; p['subscription_data[metadata][formule]'] = plan; }
    const s = await stripe('/checkout/sessions', p);
    return json({ url: s.url });
  } catch (e) {
    console.error(e);
    return json({ error: 'Le paiement n’a pas pu démarrer. Réessaie dans un instant.' }, 500);
  }
});
