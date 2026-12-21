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
  - Les mains ont des doigts et un pouce. `grip(qui, a, b, t, { over, fingers })` fait saisir un membre : `over` dit de quel côté du membre se pose la paume, `fingers` dans quel sens partent les doigts (le pouce fait le tour de l'autre côté). `press(qui, point, normale, { fingers })` pose une main à plat. Le dessin signale un poignet plié de façon impossible (« poignet plié de N° ») ou un bras trop court.
  - Les bras et les mains de tori sont grisés, pour voir à qui est chaque main. (Le rig sait encore dessiner un gros plan, `zoom`, mais plus aucun dessin ne s'en sert.)
  - Les attaques suivent la construction notée en tête de la section « ATTAQUES » de `scenes.js` : tori sorti de la ligne pour katate-dori et ryôte-dori (`offLine`), main-sabre pour shômen et yokomen.
  - `tools/sketch/deplacements.js` : pour chaque mouvement, le déplacement en une phrase (affiché dans les points d'attention). C'est le fichier à corriger quand le sensei demande d'autres pas.
  - Deux contrôles remplacent le coup d'œil, qui ne suffit pas pour juger une pose en 3D :
    - `node tools/sketch/collide.js [dessins]` mesure si un membre traverse un corps (un bras à travers la poitrine, deux jambes l'une dans l'autre, une main sous le tapis) et si une épaule sort de son amplitude. `build.js` le lance sur tous les dessins et affiche ce qu'il trouve.
    - `node tools/sketch/audit.js [dessins] [--best]` mesure, pour le point de vue choisi, ce qu'on voit de chaque bras. Une main visible dont le haut du bras est caché semble partir d'ailleurs (« épaule cachée ») ; `--best` cherche les points de vue où chaque bras se voit partir de son épaule.
  - `tools/sketch/NOTES-mains-pieds.md` : ce qui a été relevé sur les vidéos, technique par technique (quelle main, de quel côté, où va le pouce ; les déplacements).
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
