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
- `img/` et `images.js` : les dessins (attaque, prise, finale) et leur index. Ce sont des schémas de principe originaux, générés par `tools/sketch/` : un petit mannequin 3D décrit chaque position (`scenes.js`), puis `node tools/sketch/build.js` redessine tout au crayon. Pour corriger un dessin, modifier sa scène et relancer la commande ; `node tools/sketch/preview.js planche.png` produit une planche de contrôle (`node tools/sketch/preview.js planche.png all az=o,0/88` montre aussi chaque scène vue du dessus, pour vérifier les placements).
  - Les gardes : `hanmi(p, "L")` met le pied gauche devant, bassin de trois quarts ; `kiza(p, "L")` fait la même garde à genoux, sur les orteils (`rise` relève le bassin, `up: true` pose le pied avant à plat) ; `seiza(p)` ne sert qu'au kokyû-hô, où l'on est vraiment de face.
  - Les mains : `grip(...)` fait saisir un membre, `cover(...)` pose une main à plat sur celle de l'autre.
  - `tools/sketch/references.md` donne, dessin par dessin, l'image arrêtée de vidéo (Christian Tissier, François Pichereau) qui a servi à poser la position ; la liste est tenue dans `references.json`.
- `sw.js`, `manifest.webmanifest`, `icon*` : fonctionnement hors ligne et installation.
- `CNAME` : nom de domaine de GitHub Pages (`aikido.surestacks.io`).

## Publication

GitHub Pages publie la branche `gh-pages`. Pour mettre en ligne : `git push origin main main:gh-pages`.

## Essayer en local

```sh
python3 -m http.server 8000
```

Le programme est indicatif : c'est le professeur qui décide du contenu de l'examen.
