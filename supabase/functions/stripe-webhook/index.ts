// Reçoit les événements Stripe et tient la table « abonnements » à jour. À déployer SANS vérification de jeton (voir config.toml).
import { admin, stripe } from '../_shared.ts';

const JOURS: Record<string, number> = { semestre: 183, annuel: 365 };

async function signatureValide(corps: string, entete: string, secret: string) {
  const parts = Object.fromEntries(entete.split(',').map((p) => p.split('=') as [string, string]));
  const t = parts['t'], v1 = parts['v1'];
  if (!t || !v1 || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const cle = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', cle, new TextEncoder().encode(`${t}.${corps}`));
  const hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return hex.length === v1.length && hex.split('').reduce((d, c, i) => d | (c.charCodeAt(0) ^ v1.charCodeAt(i)), 0) === 0;
}

// utilisateur d'un abonnement ou d'un client Stripe
async function userDe(db: ReturnType<typeof admin>, meta: Record<string, string> | null, customer?: string) {
  if (meta?.user_id) return meta.user_id;
  if (!customer) return null;
  const { data } = await db.from('abonnements').select('user_id').eq('stripe_customer', customer).maybeSingle();
  return data?.user_id ?? null;
}

Deno.serve(async (req) => {
  const corps = await req.text();
  const secret = Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '';
  if (!secret || !(await signatureValide(corps, req.headers.get('stripe-signature') ?? '', secret))) return new Response('signature', { status: 400 });
  const ev = JSON.parse(corps);
  const o = ev.data.object;
  const db = admin();
  const maj = (user_id: string, champs: Record<string, unknown>) =>
    db.from('abonnements').upsert({ user_id, ...champs, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });

  try {
    if (ev.type === 'checkout.session.completed' && o.payment_status !== 'unpaid') {
      const uid = o.metadata?.user_id ?? o.client_reference_id;
      const formule = o.metadata?.formule;
      if (uid && o.mode === 'payment' && JOURS[formule]) {
        // paiement unique : l'accès court à partir de la fin de l'accès en cours, ou d'aujourd'hui
        const { data: cur } = await db.from('abonnements').select('fin_periode, statut').eq('user_id', uid).maybeSingle();
        const base = cur?.statut === 'active' && cur.fin_periode && new Date(cur.fin_periode) > new Date() ? new Date(cur.fin_periode) : new Date();
        base.setDate(base.getDate() + JOURS[formule]);
        await maj(uid, { formule, statut: 'active', fin_periode: base.toISOString(), annulation_prevue: false, stripe_customer: o.customer });
      } else if (uid && o.mode === 'subscription') {
        await maj(uid, { formule: 'mensuel', statut: 'active', stripe_customer: o.customer, stripe_subscription: o.subscription });
      }
    } else if (ev.type === 'customer.subscription.created' || ev.type === 'customer.subscription.updated' || ev.type === 'customer.subscription.deleted') {
      const uid = await userDe(db, o.metadata, o.customer);
      if (uid) {
        const fin = o.current_period_end ?? o.items?.data?.[0]?.current_period_end;
        const actif = ['active', 'trialing'].includes(o.status) && ev.type !== 'customer.subscription.deleted';
        await maj(uid, {
          formule: o.metadata?.formule ?? 'mensuel',
          statut: actif ? 'active' : o.status === 'past_due' ? 'past_due' : 'canceled',
          fin_periode: fin ? new Date(fin * 1000).toISOString() : null,
          annulation_prevue: !!(o.cancel_at_period_end || o.cancel_at),
          stripe_customer: o.customer, stripe_subscription: o.id,
        });
      }
    }
  } catch (e) {
    console.error(e);
    return new Response('erreur', { status: 500 });   // Stripe réessaiera
  }
  return new Response('ok');
});
