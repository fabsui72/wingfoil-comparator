# Wingfoil Comparator

Outil web pour comparer des **boards**, des **foils (ailes avant)**, des **stabs**, des **foils de pumping** et des **wings** de wingfoil :

- **superposition à l'échelle** des formes (vue de dessus), en mode superposé ou côte à côte, avec alignement sur l'arrière / le centre / le nez pour les boards ;
- **photos à l'échelle** (menu *Contour*) : boards vues **de dessus, de dessous ou moitié-moitié**, profil en photo (épaisseur, rocker), ailes avant et stabs vus de dessus ; chaque photo est étirée aux dimensions officielles de la taille choisie ;
- **vue de face des foils** (photos à l'échelle de l'envergure : dièdre, épaisseur) ;
- **légende cliquable** : un clic masque ou réaffiche une forme dans les dessins ; **réglage d'opacité** en mode superposé, **épaisseur du trait** et **fond** au choix (clair, gris, sombre ; « auto » = sombre pour les boards, clair pour les foils) ;
- **rappel de la sélection** sous « Choisir les modèles » : un clic sur un modèle choisi l'ouvre pour ajouter ou retirer une taille ;
- **profil des boards** (épaisseur, rocker, creux du pont), avec exagération des hauteurs ×1, ×2 ou ×3 ;
- **tableau de specs** côte à côte, avec l'écart en % par rapport à la première taille choisie (la référence) ;
- **wings** : poids, envergure, longueur de bôme, plage de vent conseillée, prix, prix et poids par m² ;
- modèles **rangés par niveau** (débutant, avancé, pro), filtrables par programme (freeride, vague, petit temps…), par construction (FSP Pro, FSP 2X, Wood 2X, Hollow…), avec **photo** ;
- prix en **CHF, € ou $** (prix réels de chaque boutique, pas une conversion), **promotions** affichées (prix barré, remise en %, filtre « en promotion ») ; interface en **français ou anglais**, thème **clair, sombre ou automatique** (réglage de l’appareil), mémorisé dans le navigateur ;
- **année du modèle** (ex. boards 2027 vs 2026), filtre par année, modèles les plus récents en premier ;
- onglets **Pumping : ailes avant** et **Pumping : stabs** : ailes avant et stabs de la collection pumping de la marque (Trail, Hyper / Supra / Ultra Trail, Veloce DW / XTR, Sirus…), aussi visibles dans leurs onglets habituels ;
- **version mobile** : deux vues (« Modèles » / « Comparer ») avec une barre fixe en bas, réglages de dessin repliables (filtres toujours visibles), onglets courts toujours visibles, grandes zones tactiles ;
- jusqu'à 6 éléments comparés ; la comparaison (devise et langue comprises) est stockée dans l'URL, ce qui permet de la partager.

**Site en ligne : https://fabsui72.github.io/wingfoil-comparator/**

Première marque intégrée : [Gong](https://www.gong-galaxy.com/fr-ch/collections/wing-foil). L'architecture est prévue pour en ajouter d'autres (voir [docs/ajouter-une-marque.md](docs/ajouter-une-marque.md)) ; le filtre par marque n'apparaît qu'à partir de deux marques.

## Lancer le site

Site statique, sans dépendance ni étape de build. Il faut simplement le servir en HTTP (les modules ES et `fetch` ne marchent pas en `file://`) :

```bash
cd wingfoil-comparator
python3 -m http.server 8000      # ou : npm start
# puis ouvrir http://localhost:8000
```

Il peut être publié tel quel sur n'importe quel hébergement statique (GitHub Pages, Netlify…).

## Publication automatique (GitHub Actions + GitHub Pages)

Le workflow `.github/workflows/update-and-deploy.yml` :

1. récupère le catalogue Gong (`fetch_catalog.py`) et recalcule les formes des boards (`extract_board_outlines.py`) ;
2. lance les tests (la publication est bloquée s'ils échouent) ;
3. enregistre dans le dépôt les données qui ont changé (commit `Mise à jour automatique des données`), ce qui garde l'historique des prix et des modèles ;
4. publie le site sur GitHub Pages.

Il se déclenche à chaque push sur `main`, chaque lundi matin, et à la demande (onglet **Actions** → *Mise à jour des données et publication* → **Run workflow**). Si le site de la marque est indisponible, le site est publié avec les données existantes et un avertissement apparaît dans le run.

Réglage à faire une seule fois : **Settings → Pages → Build and deployment → Source : GitHub Actions**.

## Qualité de l’interface

Le site a été audité avec [Impeccable](https://github.com/pbakaus/impeccable) (`npx impeccable detect <url>`) et le linter de [Hallmark](https://github.com/Nutlope/hallmark) (`sloplint.mjs`). Corrigé : contrastes WCAG AA (badges, compteur mobile, texte indicatif), échelle typographique, titres de groupe en minuscules, retour visuel au toucher (`:active`), pas de défilement horizontal, apostrophes typographiques. Les alertes restantes de Hallmark (couleurs de comparaison définies par fond, espacements hors grille de 4 px) sont des choix assumés.

## Tests

```bash
npm test     # Node ≥ 20 (node:test) + Python 3 (unittest), aucune dépendance
```

Les tests vérifient notamment que chaque silhouette dessinée respecte les cotes publiées (longueur, largeur max, largeurs à 1 pied) et que la forme de chaque aile retrouve la surface officielle.

`node scripts/check_specs.mjs` liste les tailles vendues sans dimensions (par ex. une nouvelle taille dont le tableau n'est pas encore recopié). Dans l'action GitHub, chacune devient un avertissement : la publication hebdomadaire continue avec les nouveaux prix, et la taille reste simplement non dessinable jusqu'à l'ajout de ses cotes.

## Structure

```
wingfoil-comparator/
├── index.html               # page unique, HTML sémantique et accessible
├── src/
│   ├── css/styles.css       # thème clair/sombre, responsive
│   └── js/
│       ├── main.js          # état, interactions, synchronisation avec l'URL
│       ├── data.js          # chargement + fusion catalogue/specs, champs comparés
│       ├── shapes.js        # géométrie des silhouettes (fonctions pures)
│       ├── overlay.js       # rendu SVG à l'échelle (1 unité = 1 cm)
│       ├── table.js         # tableau comparatif
│       ├── i18n.js          # traductions FR / EN
│       └── units.js         # conversions pieds/cm, formatage (fonctions pures)
├── data/
│   ├── brands.json          # configuration des marques (source, catégories…)
│   └── gong/
│       ├── catalog.json     # GÉNÉRÉ : produits, tailles, prix, liens, tableaux de tailles
│       ├── outlines.json    # GÉNÉRÉ : formes des boards extraites des photos
│       └── specs.json       # SAISI : dimensions transcrites des tableaux de tailles
├── scripts/
│   ├── fetch_catalog.py           # récupère le catalogue d'une marque (Python stdlib)
│   ├── extract_board_outlines.py  # formes et repères photo des boards (Pillow + numpy)
│   └── extract_foil_views.py      # vues de dessus / de face des foils (Pillow + numpy)
├── docs/ajouter-une-marque.md
└── tests/
```

### D'où viennent les données ?

| Donnée | Source | Fichier |
|---|---|---|
| Modèles, tailles, prix (CHF, €, $), disponibilité, liens, photo | API publique Shopify (`/collections/<x>/products.json`), un appel par boutique (CH, UE, US) | `catalog.json` (généré) |
| Promotions | Prix barré Shopify (`compare_at_price`) de chaque boutique | `catalog.json` (généré) |
| Année du modèle | Adresse produit (Gong : `…-27` = 2027), sinon code de collection en tête du nom de la photo (`26-…`, `00-1500-25-…`) | `catalog.json` (généré) |
| Niveau, série, programmes | Catégories de chaque page produit (« Planches débutants », « Pro Team Series », « Freeride »…) | `catalog.json` (généré) |
| Dimensions (volume, largeur, envergure, surface…) | Tableaux de tailles officiels, **publiés uniquement sous forme d'images** | `specs.json` (transcrit) |
| Forme des boards (contour, profil) et repères photo (dessus, dessous, profil) | Photos produits | `outlines.json` (généré) |
| Vues de dessus et de face des foils | Photos produits | `foilviews.json` (généré) |

Comme les dimensions n'existent qu'en image, elles sont transcrites dans `specs.json`. L'URL du tableau d'origine (`sourceChart`) y est conservée pour chaque modèle afin de pouvoir vérifier les valeurs.

### Classement des produits

Le catalogue est lu dans la collection principale (`collection`) et dans les collections supplémentaires (`extraCollections`, ex. `pumping`) ; chaque produit garde la liste des collections supplémentaires où il figure (`collections`), ce qui alimente les onglets Pumping. Un produit est rangé dans une catégorie d'après ses tags de collection sur le site (`categories` dans `data/brands.json`). Quelques produits n'ont aucun tag de collection : ils sont alors classés d'après leur titre (`titleCategories`).

### Silhouettes : ce qui est exact et ce qui est estimé

Les marques ne publient pas de plan de forme. Les silhouettes sont donc **reconstruites** :

- **Boards, vue de dessus** : le contour vient de la photo produit (vue du pont). Il est mis à l'échelle sur la longueur et la largeur officielles, puis légèrement corrigé pour passer exactement par les largeurs à 1 pied du nez et de l'arrière (OFO). Avant correction, la photo s'écarte déjà de moins de 2 % des cotes officielles. Sans photo exploitable, le contour est interpolé entre les cotes (`outline.nose` / `outline.tail` donnent l'allure du nez et de l'arrière).
- **Foils, photos** : `extract_foil_views.py` trie les photos de chaque aile (photo d'ambiance, vue 3/4, photo de gamme : écartées ; objet symétrique très plat : vue de face ; sinon : vue de dessus) et repère le cadre de l'aile. Sur les vues de dessus, il **trace le contour** de l'aile (bords d'attaque et de fuite, mât et fuselage retirés) ; le site le recale sur l'envergure et la corde centrale officielles, en mode trait comme en mode photo. Gong ne publie ces vues que pour une partie des ailes (surtout les gammes V3 « H » et Ypra) ; pour les autres, le contour reconstruit reste affiché.
- **Boards, mode photo** : la vue de dessus de la photo est repérée (nez, arrière, axe, largeur max) puis étirée pour que longueur et largeur max correspondent à la taille choisie. Gong ne photographie qu'une taille par modèle : pour les autres tailles, les proportions de la photo sont extrapolées (le contour, lui, reste recalé sur les largeurs à 1 pied).
- **Boards, profil** : il vient de la vue latérale de la photo, mis à l'échelle sur la longueur et recalé pour que l'épaisseur max soit l'épaisseur officielle (la photo s'en écarte de 3 à 8 % avant recalage). Les straps sont retirés automatiquement. Le rocker affiché est celui de la photo, à environ ±1 cm près ; la valeur officielle est dans le tableau.
- **Ailes avant et stabs** : envergure et corde sont exactes. Le contour est une super-ellipse dont l'exposant est calculé pour retrouver exactement la surface publiée. La flèche des saumons est uniquement visuelle.

## Mettre à jour les données

```bash
python3 scripts/fetch_catalog.py gong   # ou : npm run fetch:gong (≈ 3 min : lit chaque page produit)
```

Le script met à jour `data/gong/catalog.json` : prix dans les trois devises, niveau, série, programmes et URLs des tableaux de tailles de chaque produit. Il ne touche jamais à `specs.json`.

Puis, pour les formes des boards :

```bash
pip install -r requirements.txt
python3 scripts/extract_board_outlines.py gong --debug /tmp/controle
```

`--debug` écrit, pour chaque board, la photo avec les contours extraits dessinés par-dessus (rouge : contour et pont, vert : dessous) pour contrôle visuel.

### Ajouter les dimensions d'un modèle

1. Ouvrir l'URL du tableau de tailles (champ `sizeCharts` du produit dans `catalog.json`).
2. Ajouter un modèle dans `specs.json > models`, avec les **mêmes libellés de taille** que le catalogue (`"5'4"`, `"M"`…).
3. Relier le ou les produits dans `specs.json > products` (`"<handle>": "<clé du modèle>"`). Plusieurs produits peuvent pointer vers le même modèle (ex. versions Perf et Team d'une aile, si les cotes sont identiques).
4. Lancer `node scripts/check_specs.mjs` puis `npm test`.

Champs : voir [docs/ajouter-une-marque.md](docs/ajouter-une-marque.md#4-saisir-les-dimensions-specsjson).

### Ajouter une marque

Voir [docs/ajouter-une-marque.md](docs/ajouter-une-marque.md) : une entrée dans `data/brands.json`, éventuellement un adaptateur si la boutique n'est pas sur Shopify, puis les dimensions dans `data/<marque>/specs.json`. L'interface n'a pas à être modifiée.

### Niveaux

Le niveau vient du classement de la marque : « débutant » si le produit est dans une catégorie débutants, « pro » s'il est dans la gamme Pro Team, « avancé » sinon. Les règles sont dans `data/brands.json` (`levels`, `defaultLevel`).

## Données Gong intégrées (au 19.11.2026)

- Catalogue : 63 boards (dont les 2026 toujours en vente), 34 ailes avant, 30 stabs, 23 wings.
- Dimensions saisies pour tous les produits dont Gong publie un tableau de tailles (144 produits, 131 modèles). Restent sans dimensions, faute de tableau publié : HIPE Pro, Sirus V3 (non Atmo) et les ailes avant Ypra V3 non Atmo.
- Longueur de bôme : tableau « Boom GFS V3 » (XXS 81 cm … L 105,5 cm), taille de bôme par surface de wing selon les tableaux Gong.
