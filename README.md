# Aïkido keiko

Petite appli web pour réviser les passages de grade du [Shizen Dojo Nivelles](https://www.shizendojo.be/aikido/passages-de-grade/).
On choisit la ceinture à réviser (pour l'instant seule la verte, 3e kyû, a son programme ; orange et bleue sont prévues), puis l'appli tire les mouvements au hasard en gardant l'ordre de l'examen : suwari waza, hanmi handachi waza, tachi waza, puis kokyû-hô.

- Annonce vocale du mouvement (en japonais si l'appareil a une voix japonaise).
- Passage automatique au mouvement suivant, pour garder les mains libres.
- Fonctionne hors ligne une fois ouverte, et s'installe sur l'écran d'accueil du téléphone.

## Fichiers

- `index.html`, `style.css`, `app.js` : l'appli. Aucun outil de build, aucune dépendance.
- `app.js` contient les ceintures (`BELTS`) et le programme (`SECTIONS`, `ATTACKS`, `TECHS`) : c'est là qu'on corrige ou qu'on ajoute un mouvement.
- `points.js` : les points d'attention (par technique, par attaque, par position) et les critères généraux. Ce sont des repères généraux de la ligne Aïkikaï : y corriger ce que le sensei demande autrement.
- `images.js` : les images d'illustration, trois emplacements par mouvement : attaque, prise, finale (la finale seulement pour les immobilisations). Uniquement des fichiers sous licence libre de Wikimedia Commons, crédités dans l'appli. Pour une photo du dojo, la déposer dans `img/` et l'ajouter dans ce fichier.
- `sw.js`, `manifest.webmanifest`, `icon*` : fonctionnement hors ligne et installation.
- `CNAME` : nom de domaine de GitHub Pages (`aikido.surestacks.io`).

## Publication

GitHub Pages publie la branche `gh-pages`. Pour mettre en ligne : `git push origin main main:gh-pages`.

## Essayer en local

```sh
python3 -m http.server 8000
```

Le programme est indicatif : c'est le professeur qui décide du contenu de l'examen.
