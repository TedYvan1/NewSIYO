# SIYO — Hydraulique & BTP · site vitrine

Proposition de refonte du site [siyo.ci](https://siyo.ci) : site statique en HTML, CSS et JavaScript, sans framework ni dépendance à installer, avec un décor 3D en WebGL.

## Pages

| Fichier | Page |
|---|---|
| `index.html` | Accueil |
| `qui-sommes-nous.html` | Histoire, vision, mission, mot du DG, engagements, repères |
| `forage.html`, `eau-potable.html`, `assainissement.html` | Pôle Hydraulique |
| `vrd.html`, `rehabilitation.html`, `construction.html` | Pôle BTP |
| `contact.html` | Coordonnées, formulaire de devis, plan d'accès |

## Structure

```
.
├── build.mjs          # génère toutes les pages .html (gabarit commun : en-tête, pied de page)
├── src/home.html      # contenu de la page d'accueil
├── assets/
│   ├── siyo.css       # styles de base
│   ├── motion.css/js  # animations : intro, vagues, compteurs, révélations, transitions de page
│   ├── motion3d.css/js# curseur personnalisé, globe 3D, effets de profondeur
│   ├── hscroll.css/js # réalisations en défilement horizontal, bandeaux de texte
│   ├── world3d.js     # monde 3D WebGL (Three.js) en arrière-plan, caméra pilotée par le défilement
│   ├── theme3d.css    # thème sombre « verre » posé sur le monde 3D
│   ├── img/           # logo et photos
│   └── siyo.js        # menu mobile, filtres, envoi des formulaires
├── scripts/serve.mjs  # petit serveur local pour tester
└── *.html             # pages générées (à committer : GitHub Pages les sert telles quelles)
```

## Le monde 3D

Derrière toutes les pages, un décor WebGL (Three.js 0.160, chargé depuis jsDelivr) que la caméra traverse au fil du défilement : globe de points, océan animé, réseau de conduites où circule l'eau, tour de forage, quartier en construction avec sa grue.

- **Parcours par page** : chaque page porte `data-scene` sur `<body>` (`home`, `entreprise`, `forage`…). Les plans de caméra (`SHOTS`) et l'enchaînement par section (`SEQ`) sont en haut de `assets/world3d.js`.
- **Performances** : la définition et le halo lumineux s'adaptent seuls si l'ordinateur peine (mesure sur 2 s, trois paliers). Sur mobile : moins de points, pas de halo. Le rendu s'arrête quand l'onglet est en arrière-plan.
- **Accessibilité** : avec « réduire les animations », le décor reste fixe. Sans WebGL, un dégradé bleu nuit le remplace.
- **Revenir au thème clair** : dans `build.mjs`, passez `THEME_3D` à `false`, puis `npm run build`.

## Travailler en local

Il faut seulement [Node.js](https://nodejs.org) 18 ou plus récent.

```bash
npm run dev      # régénère les pages puis lance http://localhost:5178
npm run build    # régénère seulement les pages
```

Les textes des pages se modifient dans `build.mjs` (pages intérieures) et `src/home.html` (accueil), puis on relance `npm run build`. Ne modifiez pas directement les fichiers `.html` à la racine : ils sont écrasés à chaque génération.

## Mettre en ligne avec GitHub Pages

1. Créez un dépôt sur GitHub, puis poussez ce dossier :
   ```bash
   git init
   git add .
   git commit -m "Site SIYO"
   git branch -M main
   git remote add origin https://github.com/<compte>/<depot>.git
   git push -u origin main
   ```
2. Sur GitHub : **Settings → Pages → Build and deployment → Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. Le site est publié à l'adresse `https://<compte>.github.io/<depot>/`. Pour utiliser `siyo.ci`, renseignez le domaine dans **Settings → Pages → Custom domain**.

Le fichier `.nojekyll` indique à GitHub de servir les fichiers tels quels.

## À savoir avant la mise en production

- **Images** : le logo et les photos sont copiés depuis l'ancien site dans `assets/img/` ; le site ne dépend plus de siyo.ci. Les trois plus grosses photos sont en WebP (`Chantier.webp`, `Forage.webp`, `Machine.webp`, de 66 à 250 Ko au lieu de 1,3 à 2 Mo). Pour remplacer une photo, gardez si possible le format WebP et une largeur de 1600 à 1920 px au maximum.
- **Formulaires** : le site étant statique, l'envoi ouvre la messagerie du visiteur avec un e-mail pré-rempli vers `siyo@siyo.ci`. Pour un envoi direct, branchez un service de formulaires (Formspree, Getform…) sur l'attribut `action` du formulaire.
- **Bouton WhatsApp** : il pointe vers la page Contact. Remplacez son lien dans `build.mjs` par `https://wa.me/225XXXXXXXXXX` avec le numéro WhatsApp de SIYO.
- **Accessibilité** : toutes les animations sont désactivées quand le système demande de réduire les animations ; le curseur personnalisé et les effets au survol ne s'activent qu'avec une souris.

## Textes à faire valider par SIYO

Ces contenus ont été rédigés pour la refonte ; ils ne figuraient pas (ou seulement en texte provisoire) sur le site actuel :

- **Qui sommes-nous** : textes « Notre vision » et « Notre mission » ; engagement « Sécurité ».
- **Pages métiers** : les listes « Nos prestations » et la démarche en 4 étapes.
- **Accueil** : la section « Notre méthode ».
- **Équipe** : la section a été retirée faute de noms et de photos ; à réintégrer quand ils seront fournis.
- **Photo de la page Forage** : elle montre un foret d'usinage, à remplacer par une vraie photo de forage.
