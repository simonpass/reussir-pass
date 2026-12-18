# Reprise du projet (passage de relais entre sessions Claude)

À lire en premier, avec `CLAUDE.md`. État au 25/11/2026 (aucune PR ouverte).

## Le projet
- Site de révision PASS (Lyon-Est) pour Christophe Pierre, ami de Simon Guerra (propriétaire).
- Dépôt : https://github.com/simonpass/reussir-pass (branche `main`, site statique dans `site/`).
- Mise en ligne : GitHub Pages via `.github/workflows/pages.yml`. URL technique : https://simonpass.github.io/reussir-pass.
- Domaine : `reussir-pass.fr`, acheté chez OVH (compte de Simon ; Simon se connecte lui-même, ne jamais saisir de mot de passe ni de code).
- Ancien hébergement : Netlify, https://medecine-facile.netlify.app (site id `217e40f1-6bde-4f65-8ad8-1c67db02ba9f`). Christophe l'utilise encore, et ses progrès sont dans le navigateur (localStorage).

## Déjà fait
- Le site est complet : annales UE1–UE5 (UE6 masquée par `HIDDEN_UE`), banques de QCM, BDQCM par matière, import de documents, flashcards (touches C/V/B/N), araignée de compétences et modèles 3D des 4 semaines (DSE) avec schémas du cours et annales.
- La zone DNS OVH a été remplacée le 18/11/2026 :
  - A @ → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 ;
  - CNAME www → simonpass.github.io. ;
  - MX et SPF OVH conservés.
- Le domaine personnalisé GitHub Pages est réglé sur `reussir-pass.fr`, HTTPS forcé.
- Ajouts du 18/11 : frise des 4 semaines (#6), retrait de « BRAVO CHRISTOPHE ! » (#8), jeu des coupes d'histologie (120 coupes), menu ☰, Planning, écrans de chargement et animations (#9), style « cahier » sobre (#10), demandes personnalisées (rubrique « Mes demandes »).
- 23/11 : modèle 3D à part « Appareil circulatoire » (PR #22, issue #21), d’après le cours du Dr Benchaib (`cours christophe/cours-embryo/UE5 EmBryo/05_Mise en place…`) : 7 étapes J18 → J28, 20 schémas du cours (`img/cours/cv-*.webp`, clé `cv` de `cours3d.js`), rubrique « Mise en place des organes » des Modèles 3D. Outils d’extraction des schémas : `layout.mjs`, `render-pages.ps1` et `cvfigs.js` (dans le dossier temporaire de l’ancienne session, à refaire si besoin).
- 23-24/11 : rubrique Sessions : session flash et ancrage (PR #23), ancrage renforcé + onglet « Mes bêtes noires » (#25), onglet « Ancrage tutorat » (#26), onglet « Flash tutorat » (#27), photos sur les flashcards et schéma-réponse UE2 Acides nucléiques Q10 déplacé dans la correction (#28). Tout est fusionné dans main, aucune PR ouverte.
- 01/12 : annale UE2 Épreuve terminale 2025-2026 (`ue2-et-2025-2026`, 33 QI + DL1 4 + DL2 10 = 47 questions, 36 figures webp `img/ue2-et-2025-2026-*`, annexes séquences SMN1 jointes à DL2 Q4-7, classement BDQCM) et banque UE2 « Régulation du génome » (`bq-ue2-regulation-genome`, 17 questions). Correction rapide du tutorat décalée (Q25-33, DL2-6 à 10) : réponses prises dans la correction détaillée ; écarts signalés dans `notes`.
- 02/12 : ED UE2 ajoutés comme banques (`ed: true`, titres « ED – … », section « ED (enseignements dirigés) » dans Banque de QCM UE2) : 14 banques, 295 questions dont 196 notées. Biologie moléculaire (fascicule ED + proposition de correction, 115 QCM en 5 thèmes ; QCM 40-43, 45-47, 70-73, 108-111 « correction en ED » = non notés), biochimie « QCM non vus en ED » (157 QCM en 6 thèmes ; 57 en texte, 39 avec la diapositive en figure correction masquée et en gris, 61 non notés : diapositive complète ou propositions absentes du document), chimie organique (23 exercices rédactionnels non notés, énoncé + correction en image). 240 figures `img/bank/ed-*`. Pas de classement BDQCM (les banques n’y figurent pas ; elles alimentent déjà Ancrage/Flash tutorat).
- 04/12 : « Aujourd’hui » → « Bilan de la journée » enrichi (`bilanData`/`bilanHTML` dans index.html) : questions et temps estimé du jour, points faibles par matière (réussite pondérée aujourd’hui ×3, 7 jours ×2, min. 4 questions ; étiquettes Gros point faible / À retravailler / Solide), 3 priorités pour demain avec bouton, chapitres jamais ou peu travaillés. Basé sur `ue4:qres`.
- Ticket OVH CS17180422 : annulation de la commande en double n° 263780401 (5,99 €), à suivre. La commande gardée est la n° 263780358.

## Reste à faire, dans l'ordre
1. HTTPS actif et forcé (certificat approuvé le 18/11/2026, expire le 16/02/2027, renouvelé automatiquement par GitHub).
2. Déménagement : MOVE_TO activé (PR #4) et publié sur Netlify le 18/11 ; transfert testé de bout en bout. Reste : Christophe ouvre l’ancien lien et touche « Emporter ma progression », puis ajoute https://reussir-pass.fr à son écran d’accueil.
3. Netlify : Christophe a emporté sa progression ; le site Netlify redirige (301) vers reussir-pass.fr depuis le 18/11 (issue #2 fermée).
4. En attente :
   - jeu « reconnaître la coupe » en histologie (issue #3), qui attend les cours d'histologie de Christophe ;
   - mail au Tutorat Lyon-Est envoyé le 18/11 depuis simon.guerra69@gmail.com (texte dans `mail-tutorat.md`). Au 23/11 : aucune réponse ; l’adresse univ-lyon1 a renvoyé un message anti-spam (CAPTCHA), **validé par Simon le 24/11** : le mail est maintenant délivré, attendre la réponse. La copie à tutoratpaceslyonest@gmail.com est partie normalement.
   - idées d'abonnement payant et d'application mobile.

## Prototype commercial (25/11)
- Page vitrine de démonstration : `site/prototype/index.html` → https://reussir-pass.fr/prototype/ (noindex, aucun paiement réel). Fonctions, 3 offres de démo (0 € / 6,99 €/mois / 49 €/an), FAQ.
- 25/11 : captures et démo jouable sur /prototype/ (4 captures webp dans `site/prototype/img/`, section « Essaie maintenant » avec 5 vraies questions des annales codées en dur).
- 26/11 (branche `feature/prototype-complet`, non poussée) : pages `mentions-legales.html`, `cgv.html`, `confidentialite.html` (brouillons à faire relire, champs « [À compléter : …] »), `abonnement.html` (simulée), parrainage simulé après paiement + FAQ, meta OG/Twitter, favicon « R » ; styles communs `legal.css`.
- Avant toute vente : accord écrit du Tutorat Lyon-Est sur les annales et banques (sinon contenu propre), micro-entreprise, CGV/mentions légales/RGPD, paiement (Stripe) et accès réservés aux abonnés dans l’appli.

## Comptes (Supabase, projet « pass-facile », réf. uwliytqqfbgxvnnqaadl, organisation pass-facile du compte Supabase de Simon)
- Site : `site/config.js` (URL + clé publishable, publique par conception) et `site/compte.js` (inscription prénom/nom/e-mail/mot de passe, connexion, mot de passe oublié, progression synchronisée = clés `ue4:*` + épreuves importées, table `progress`).
- Base : `supabase/schema.sql` (profiles, progress, demandes, bucket privé « demandes » ; RLS : chacun ne voit que ses lignes). Déjà exécuté le 18/11.
- Auth : Site URL https://reussir-pass.fr ; redirections https://reussir-pass.fr/** et http://localhost:8777/** ; confirmation par e-mail activée (envoi gratuit limité à quelques e-mails/heure).
- Clé de service : `tools/.supabase.json` (non versionné), **à coller par Simon** (Settings → API Keys → Secret key, ou legacy service_role). Claude ne doit pas la lire depuis le tableau de bord.

## Corrections de réponses et tickets
- Chaque élève peut corriger la réponse attendue d'une question (lien « ✎ Corriger la réponse attendue » sous la correction) : clé `ue4:fix`, personnelle.
- Connecté, sa correction est aussi envoyée dans la table `corrections` (une ligne par élève et par question). Dès que **2 élèves** ont corrigé la même question, un ticket apparaît dans le menu ☰ → « Tickets de correction » (visible seulement par les admins : table `admins`, Simon). « Valider pour tous » écrit dans `corrections_validees` (lecture publique) : la réponse s'applique à tous les comptes ; la correction perso de chacun reste prioritaire. SQL : `supabase/corrections.sql` (exécuté le 19/11).

## Traiter les demandes (quand Simon dit « traite les demandes »)
Rubrique « Mes demandes » : réservée aux comptes ; document (texte extrait dans le navigateur, ou photo) + consigne, rangés dans la table `demandes` ; la réponse n'est visible que par son auteur.
1. `node tools/demandes.js list` : télécharge les demandes « envoyée » dans `.demandes/<id>/` (non versionné).
2. Écrire le résultat dans un fichier JSON (hors dépôt, par ex. `.demandes/<id>/resultat.json`), en s'appuyant UNIQUEMENT sur le document :
   - flashcards : `{ "type": "flashcards", "title": "…", "ue": "UE5", "message": "facultatif", "cards": [{ "recto": "…", "verso": "…" }] }`
   - QCM : `{ "type": "qcm", "title": "…", "ue": "…", "exam": { "questions": [ format des imports : num, type QRM/QRU, stem, items [{letter,text}], answer [lettres], corrections {A:{verdict,text}}, general ] } }`
   - fiche : `{ "type": "fiche", "title": "…", "fiche": { "sections": [{ "titre": "…", "points": ["…"], "texte": "…" }] } }`
   - impossible : `{ "type": "autre", "message": "explication" }`
3. `node tools/demandes.js publish <id> .demandes/<id>/resultat.json` : la personne le reçoit à la prochaine ouverture du site (pas de déploiement).
4. `node tools/demandes.js done <id>` : efface le texte et la photo envoyés (le résultat reste dans son compte).
L'ancien formulaire Netlify « demande » n'est plus utilisé (Netlify : crédits gratuits épuisés le 18/11, déploiements bloqués jusqu'au mois suivant ; la redirection fonctionne).

## Méthode de travail
- Une issue, puis une branche `feature/...` ou `fix/...`, puis une PR, puis la fusion après accord de Simon.
- Contenu toujours **mot pour mot** des sources.
- Tester en 820×1180 (format iPad).
- Simon veut des messages courts, sans commentaire sur chaque étape.
- Ne jamais envoyer de mail ou de ticket sans l'accord explicite de Simon sur le texte.

## Accès payant et nouveau visuel (18/12/2026, branche feature/paiement-et-theme, issue #71)
- Page de présentation déplacée : `site/decouvrir/` (ex `prototype/`), thème médecine (bleu-vert, tracé d’ECG, légendes « Fig. »), vrais liens vers l’inscription et le paiement. Pages de paiement et d’abonnement simulées supprimées.
- Accès payant : `site/acces.js` (blocage), `site/compte.js` (abonnement, Mon compte), `supabase/abonnements.sql`, fonctions Stripe dans `supabase/functions/`, guide `supabase/PAIEMENT.md`. Interrupteur `paywall` dans `site/config.js` (false tant que Stripe n’est pas branché).
- Modèle : essai de 7 jours à la création du compte (sans carte) ; Mensuel 6,99 € (abonnement) ; Semestre 34 € et Année PASS 49 € (paiements uniques, 183 et 365 jours) ; Découverte gratuite = 1 annale par UE (la première de chaque UE dans data.js), flashcards, cahier d’erreurs, planning.
- Limite connue : les questions restent dans des fichiers JS publics (data.js, bank.js) ; le blocage est dans l’appli. Pour une vraie protection, servir ces fichiers depuis un stockage privé Supabase après vérification de l’abonnement.
- À faire par Simon : voir `supabase/PAIEMENT.md` ; compléter adresse, SIRET et référence de l’autorisation du tutorat dans les pages légales (`[À compléter]`).
