# Réussir PASS — consignes pour Claude

- Site statique dans `site/` (pas de build) : `index.html` (application), `data.js` (annales), `bank.js` (banques de QCM), `bdq.js` (classement matière/chapitre), `model3d.js` (modèles 3D, three.js à la demande), `sde3d.js` / `cours3d.js` (annales et schémas pour la 3D), `import.js` / `parser.js` (import de documents), `img/`.
- Règle absolue sur le contenu : questions, items et corrections **mot pour mot** des sources ; ne jamais inventer ni reformuler. Signaler les incohérences de la source dans `notes`.
- Façon de travailler demandée par l'utilisateur : une **issue** par demande → une **branche** `feature/...` ou `fix/...` → une **pull request** qui ferme l'issue → fusion dans `main` après accord → mise en ligne automatique (GitHub Pages, `.github/workflows/pages.yml`).
- Les données de l'élève sont dans le `localStorage` (clés `ue4:*`) et IndexedDB : ne jamais changer ces clés sans migration.
- Tester au format iPad (820×1180) avant de proposer la fusion.
- Quand Simon dit « traite les demandes » : suivre la section « Traiter les demandes » de `REPRISE.md` (`node tools/demandes.js list`).
- Pour reprendre le travail (nouvelle session ou autre compte), lire `REPRISE.md`.
- **À chaque mise en ligne** (demande de Simon) : ajouter EN TÊTE de `site/nouveautes.js` une entrée `{ id: 'AAAA-MM-JJ' (+ lettre si plusieurs le même jour), date: 'J mois', points: [phrases courtes, tutoiement] }` décrivant les changements visibles pour l'élève ; elle s'affiche une fois à Christophe (« Quoi de neuf ? ») à sa prochaine visite. Puis envoyer à Christophe un mail récapitulatif depuis le Gmail de Simon (adresse : son compte du site, voir la mémoire locale ; ne jamais l'écrire dans ce dépôt public).
