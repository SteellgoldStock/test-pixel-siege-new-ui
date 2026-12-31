# Pixel Siege 3D : prototype de la nouvelle interface

Refonte complète de l'interface hors gameplay de Pixel Siege 3D : design system, bibliothèque de composants, navigation et écrans. Le prototype est autonome (React 19, Vite, TypeScript, Tailwind 4, Base UI) et s'appuie sur des données fictives ; rien du moteur du jeu n'est importé ni modifié.

```bash
npm install
npm run dev      # http://localhost:5183
npm test         # logique : icônes, progression, navigation
npm run lint && npm run typecheck && npm run format:check
```

## Direction artistique

Tout vient du logo : le noir-moelleux de la plaque, le rouge de SIEGE, l'argent de PIXEL, l'or de la couronne qui frappe le ROY. Les coins sont coupés en marches de pixels (`px-notch`, `px-stair`), les blocs sont plats (un bouton s'assombrit quand on le pousse, rien ne s'enfonce), aucune ligne n'est lissée : les icônes sont celles de [Lucide Pixel](https://github.com/Steellgold/lucide-pixel) : des carrés sur une grille de 24 × 24, dans les 16 unités que l'interface donne à une icône.

- `src/styles/tokens.css` : couleurs, typographies, mouvement, couches. Toutes les longueurs sont en unités (`--ui-unit` = 1 px à 1280 × 720), l'interface suit la fenêtre comme un menu de jeu.
- `src/styles/tailwind.css` : les jetons en utilitaires, les utilitaires `px-*` (blocs, textures, focus), les animations.
- `/kit` : le kit UI en écran, chaque composant et chaque état — ouvert par le serveur de développement seul, jamais par le build.

Chaque écran a une vraie adresse (`/shop/armes`), servie telle quelle par `npm run dev` et `npm run preview` ; un hébergement statique renvoie `index.html` pour tout chemin.

## Architecture

| Dossier                      | Rôle                                                                    |
| ---------------------------- | ----------------------------------------------------------------------- |
| `src/app/`                   | providers (joueur, notifications), routeur par hash, shell, barre haute |
| `src/features/`              | un dossier par écran (`home`, `kit`, puis `locker-room`, `loadout`…)    |
| `src/components/ui/`         | primitives : Button, Panel, Badge, Tabs, Dialog, Menu, Toast, Slider…   |
| `src/components/navigation/` | NavBar, indicateur de sélection, plaque de profil, notifications        |
| `src/components/game/`       | QuestCard, DifficultyTile, BoostChip, CurrencyAmount, RewardChips…      |
| `src/engine/`                | le port du jeu : aperçus 3D, sons, ouverture des caisses                |
| `src/data/` et `src/types/`  | catalogues fictifs et leurs formes, calqués sur ceux du jeu             |

### Brancher le jeu

L'interface parle au moteur par un seul port (`src/engine/port.tsx`). Le jeu s'y branche à la racine :

```tsx
<EngineProvider
  port={{
    previews: { mount: (kind, canvas, subject) => createShowcase(canvas, models) },
    startRun: (difficulty) => game.startRun({ difficulty }),
    resumeRun: (id) => game.resumeGame(id),
    openCrate: (crate, drops) => playCrateOpening(crate, drops),
    playSound: (id) => game.playInterfaceSound(id),
  }}
>
  <App />
</EngineProvider>
```

Tant qu'aucun renderer n'est branché, chaque `<PreviewSlot>` affiche un remplacement dessiné (un mannequin voxel sur la grille de l'établi) et les actions renvoient une notification. Les contrats reprennent ceux du jeu : `show()`, `turn()`, `dispose()`.

## Écrans

- Accueil : partie en cours (Reprendre / Multijoueur), prochain déblocage, opérateur en 3D sur sa grille avec sa tenue, sa classe et son boost, quêtes du jour et de la semaine, mise à jour non lue, déploiement.
- Vestiaire : le soldat en 3D (le vrai modèle du jeu, tourne au glisser), les 8 emplacements à gauche, les pièces possédées à droite (essai au survol, porté au clic, « Aucun » pour retirer), et les collections : un skin complet porté d'un clic.
- Bestiaire : les 85 zombies du jeu par famille à gauche (recherche, « Découverts seulement »), le zombie en 3D au centre sur son plateau tournant (vrai modèle du jeu, tourne au glisser), sa fiche à droite : combat en jauges, butin, attaques, capacités, faiblesses, résistances. Un zombie non rencontré ne donne que son nom.
- Boutique : trois portes d'entrée avec un modèle du jeu qui tourne au survol et revient (un fusil en skin, un soldat, un coffre), puis trois boutiques par adresse — `/shop/armes` (les 32 armes du royaume à gauche, l'arme entière avec ses pièces dans son skin au centre, achat ou équipement), `/shop/personnages` (les 21 collections du jeu, skin complet avec part de réduction ou pièces une à une, essayé sur le soldat avec la caméra sur l'emplacement), `/shop/caisses` (les trois coffres du jeu, leurs probabilités, et l'ouverture : le coffre tombe dans une salle noire, s'ouvre sur un rayon, et un anneau de cartes tourne autour de lui — celles de derrière cachées par son corps —, un tour par objet, toujours en avant, jusqu'à la carte tirée par le serveur, qui rougit devant puis quitte l'anneau pour la liste le long du bord gauche).
- Kit UI : le design system en écran.
- Les autres écrans du brief (Casier, Statistiques, Mises à jour, Paramètres) arrivent à la suite, sur les mêmes fondations.
