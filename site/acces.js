/* Accès payant : essai de 7 jours à la création du compte, puis formule payée (Stripe).
   Sans compte ni abonnement : formule Découverte (1 annale par UE, flashcards, cahier d’erreurs, planning).
   Interrupteur : window.SUPA.paywall dans config.js. */
(function () {
  'use strict';
  const CFG = window.SUPA || {};
  const ON = CFG.paywall === true;
  const FORMULES = [
    { id: 'mensuel', nom: 'Mensuel', prix: '6,99 €', duree: 'par mois', lignes: ['Tout le contenu', 'Résiliable en un clic'] },
    { id: 'semestre', nom: 'Semestre', prix: '34 €', duree: 'une seule fois', lignes: ['Tout le contenu pendant 6 mois', 'Environ 6 € par mois'], reco: true },
    { id: 'annuel', nom: 'Année PASS', prix: '49 €', duree: 'une seule fois', lignes: ['Tout le contenu pendant 1 an', 'Environ 4 € par mois'] }
  ];
  const BLOQUEES = ['bdq', 'bank', 'm3d', 'histo', 'dem', 'ses'];
  const NOMS = { bdq: 'Le BDQCM par matière', bank: 'La banque de QCM', m3d: 'Les modèles 3D', histo: 'Les coupes d’histologie', dem: 'Les demandes sur mesure', ses: 'Les sessions flash et ancrage', exam: 'Cette épreuve', mix: 'Les séries aléatoires', liste: 'Cette série' };
  let montre = false;
  const C = () => window.Compte;
  const U = () => window.UE4;

  const acces = () => (!ON || !C() || !C().on) ? { full: true, raison: 'libre' } : C().acces();
  const full = () => acces().full;
  // épreuve gratuite : la première annale de chaque UE ; les documents importés par l’élève restent à lui
  function gratuite(id) {
    const A = window.ANNALES || [], B = window.BANK || [];
    const e = A.find(x => x.id === id);
    if (e) return A.find(x => x.ue === e.ue) === e;
    return !B.some(x => x.id === id);
  }
  // essai sans parrainage : tout le contenu de l'UE libre (UE1), formule Découverte ailleurs
  const ueLibre = () => { const a = acces(); return a.ueLibre || null; };
  const ueDe = id => { const e = (window.ANNALES || []).concat(window.BANK || []).find(x => x.id === id); return e ? (e.ue || 'UE4') : null; };
  const libre = id => !!ueLibre() && ueDe(id) === ueLibre();
  const bloque = vue => ON && !full() && BLOQUEES.includes(vue) && !(ueLibre() && U().currentUe && U().currentUe() === ueLibre());
  const examOk = id => !ON || full() || gratuite(id) || libre(id);
  const listeOk = list => !ON || full() || list.every(([eid]) => gratuite(eid) || libre(eid));

  function plansHTML() {
    return `<div class="plans-acc">${FORMULES.map(f => `<div class="plan-acc${f.reco ? ' reco' : ''}"><h4>${f.nom}</h4><div class="pr">${f.prix} <small>${f.duree}</small></div><ul>${f.lignes.map(l => `<li>${l}</li>`).join('')}</ul>${f.reco ? '<span class="rc">Formule recommandée</span>' : ''}<button class="btn ${f.reco ? 'orange' : ''}" data-buy="${f.id}">Choisir</button></div>`).join('')}</div>`;
  }
  function bindBuy(root) {
    root.querySelectorAll('[data-buy]').forEach(b => b.onclick = async () => {
      if (!C().user) { try { sessionStorage.setItem('pass-plan', b.dataset.buy); } catch (e) {} C().signup(); return; }
      b.disabled = true; try { await C().checkout(b.dataset.buy); } catch (e) { U().toast(e.message); b.disabled = false; }
    });
  }
  function wall(vue) {
    const { app, esc } = U(); montre = true;
    U().setTitle('Accès');
    const a = acces(), nom = NOMS[vue] || 'Cette rubrique';
    let titre, texte, actions = '';
    if (!C().user) {
      titre = `${nom} fait partie de l’abonnement`;
      texte = 'Crée un compte : tu as 7 jours d’essai avec toute l’UE1, sans carte bancaire. Ensuite tu choisis une formule, ou tu gardes la formule Découverte, gratuite.';
      actions = '<div class="hgrade"><button class="btn orange" data-go="signup">Créer un compte</button><button class="btn" data-go="login">J’ai déjà un compte</button></div>';
    } else {
      titre = a.raison === 'expire' ? 'Ton essai gratuit est terminé' : `${nom} fait partie de l’abonnement`;
      texte = a.raison === 'essai' ? `Pendant ton essai gratuit, tu as tout le contenu de l’${a.ueLibre}. Pour les autres UE, choisis une formule.` : 'Choisis une formule pour retrouver tout le contenu. Tu gardes dans tous les cas la formule Découverte : une annale par UE, tes flashcards, ton cahier d’erreurs et ton planning.';
      actions = (a.raison === 'essai' && a.ueLibre ? `<div class="hgrade"><button class="btn orange" id="wallUe">Ouvrir l’${a.ueLibre}</button></div>` : '') + plansHTML();
    }
    app.innerHTML = `<div class="home wrap acc"><div class="hero"><h2>${esc(titre)}</h2><p>${esc(texte)}</p></div>${actions}
      <div class="hgrade"><button class="btn" id="wallBack">Retour</button></div></div>`;
    app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => C()[b.dataset.go]());
    bindBuy(app);
    const wu = document.getElementById('wallUe'); if (wu) wu.onclick = () => { montre = false; U().setUe(a.ueLibre); U().setView(vue in NOMS && BLOQUEES.includes(vue) ? vue : 'annales'); U().home(); };
    document.getElementById('wallBack').onclick = () => { montre = false; U().setView('annales'); U().home(); };
  }
  function pied() {
    if (!ON || !C() || !C().on) return '<a href="decouvrir/" style="color:inherit">Découvrir les offres</a> · reussir-pass.fr';
    const a = acces();
    const t = a.raison === 'essai' ? `Essai gratuit : ${a.jours} jour${a.jours > 1 ? 's' : ''} restant${a.jours > 1 ? 's' : ''}`
      : a.raison === 'payant' ? 'Abonnement actif' : a.raison === 'admin' ? 'Compte administrateur' : 'Formule Découverte';
    return `${t} · <a href="decouvrir/" style="color:inherit">Formules</a>`;
  }
  document.addEventListener('compte', () => { if (montre && window.UE4) { montre = false; U().home(); } });

  window.Gate = { on: ON, full, acces, bloque, examOk, listeOk, wall, pied, plansHTML, bindBuy, FORMULES };
})();
