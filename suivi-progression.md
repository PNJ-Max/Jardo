# Jardo : suivi de progression

Point d'entrée pour reprendre le projet. Règles de travail dans [`CLAUDE.md`](CLAUDE.md),
détail technique dans le [README](README.md) et dans [`docs/`](docs/front-architecture.md).

## Le projet

App de gestion du jardin (potager, verger, petits fruits, bois de chauffage…) :
une app Expo dont les données vivent sur le téléphone, sans serveur. On y organise et suit ce que contient
le jardin ; le rappel d'arrosage est le premier service parmi d'autres. Objectif : une vraie
app, publiable un jour sur le Play Store. Voir la [vision produit](docs/vision-produit.md).

## Où on en est (01/12/2026)

**Améliorations de la revue de Fable (01/12/2026).** Les quatre qui ne demandaient pas de décision :
- « Noter une intervention » depuis l'onglet Journal : l'espace, puis la zone, se choisissent dans le
  formulaire (#92) ;
- une note de gel sur Aujourd'hui, dès 1 °C annoncé, ce matin ou cette nuit, pour tout le jardin et
  seulement avec une ville choisie (#93). **Seuil à confirmer** : en plein hiver, la note s'affichera
  presque tous les jours ;
- « Annuler » reste 20 secondes quand le lecteur d'écran est actif, et se pose au bas de l'écran hors
  des onglets (#94) ;
- une règle ESLint garde `src/domain` pur : il n'importe que ses propres fichiers et ne lit pas
  l'horloge (#95).

**Parcours testeur terminé (23/11/2026).** Les quatre derniers raccords du parcours, du premier
lancement au premier rappel :
- l'assistant propose le rappel du jour en dernière étape, sur téléphone seulement : rien ne s'active
  sans « Oui », et l'autorisation des notifications n'est demandée qu'après (#87) ;
- un espace vide s'ouvre sur son contenu, là où l'on ajoute ses plantes (#88) ;
- une proposition de rappel s'écarte d'un toucher sur la fiche, avec « Annuler ». Le choix est rangé
  dans AsyncStorage, sans migration ni place dans la sauvegarde (#89) ;
- l'écran « page introuvable » est en français et ramène au jardin (#90).

Le code prévu pour la V1 est fait. Reste à l'essayer sur un vrai téléphone.

**Revue de Fable, fiabilité et premiers pas du parcours testeur (16 au 23/11/2026).**
- **Revue du code et du produit** par Fable ([`docs/revue-fable.md`](docs/revue-fable.md)) : le code
  n'a pas besoin d'être réécrit, le risque est l'absence d'essai sur un téléphone. Ses avis sur le
  produit ont mené aux décisions de Maxime du 16/11 ci-dessous.
- **Parcours d'un testeur** ([`docs/parcours-testeur.md`](docs/parcours-testeur.md)) : décrire son
  jardin se fait sans aide, ajouter une plante avec une hésitation, recevoir un rappel non.
- **Migrations** (#79) : les clés étrangères sont coupées le temps des migrations. La première qui
  recréerait une table aurait sinon effacé journal et tâches, ou bloqué l'app au démarrage.
- **Carte des réglages** (#80) : elle attend les zones avant de proposer d'enregistrer, et ne perd
  plus ses parcelles quand leur lecture échoue.
- **Écritures fiables** : « Fait » s'écrit dès que l'app quitte le premier plan, sans attendre la fin
  de l'animation (#81) ; une plante et ses rappels s'enregistrent d'un seul tenant (#82) ; un
  `ROLLBACK` qui échoue ne masque plus l'erreur d'origine (#83).
- **Décisions de Maxime (16/11)** : une tâche qui revient tous les N jours n'est plus « en retard »
  mais « à faire », sans rouge (#84) ; la carte reste l'accueil et compte sur chaque étiquette les
  tâches du jour (#85) ; le rappel du jour se proposera à la fin de l'assistant (en cours) ; pas de
  lien « Donner mon avis » pour l'instant.

**Test instable de la carte stabilisé (06/11/2026).** `settings-map.test.tsx` lisait les emplacements
de parcelle avant l'arrivée des zones, ce qui faisait échouer la CI sur une machine lente.
- **Correctif** : les deux tests du formulaire attendent ces emplacements, puis la fin de
  l'enregistrement. Aucun changement de l'écran.
- **Défaut à corriger, signalé dans la PR** : la carte des réglages perd ses parcelles si on enregistre
  avant l'arrivée des zones ou si leur lecture échoue (`toMapInput` ignore les zones inconnues).

**Thème de nuit : Lanterne.** Maxime n'aimait ni le sombre sarcelle ni son vert. Parmi
[trois directions](https://claude.ai/artifact/5ai51S4zeZPKyM1DnUXTNY), il a retenu Lanterne : un fond
presque noir, des boutons ambre, la couleur des fenêtres allumées de la carte.
- **Changé** : les jetons sombres (`src/theme/colors.ts`), la nuit de la carte et des vignettes, celle
  des pictogrammes, l'écran de démarrage sombre. [La charte](docs/charte-graphique.md) donne les contrastes, tous au-dessus de 6,5:1.
- **Pas changé** : le thème clair, qui garde son vert : Maxime l'a confirmé le 06/11.
- **Reste à vérifier** : le rendu sur un vrai téléphone, surtout dans le noir, et le splash sombre, qui n'a été vu qu'en image.

**Audit de sécurité (06/11/2026).** [`docs/audit-securite.md`](docs/audit-securite.md), selon OWASP MASVS : rien de grave, et
rien qui empêche d'envoyer l'APK à des proches une fois sa liste de contrôle passée.
- **Vérifié** : aucun secret dans tout l'historique, aucune injection, aucune écriture sans geste de
  l'utilisateur. `__tests__/screens/deep-links.test.tsx` le garde pour chaque écran, y compris les prochains.
- **Corrigé, chacun dans sa PR** : un fichier importé piégé (#69, #70), une réponse hostile d'Open-Meteo (#71), ce
  qu'une autre app peut déclencher (#72), les fichiers de signature que Git ne couvrait pas (#73).
- **À décider** : protéger `main`, et que faire de l'adresse professionnelle dans l'historique. Voir « À décider ».
- **Limite** : ni téléphone ni Hermes. Une liste de contrôle attend le premier APK.

**Étude légale (05/11/2026).** Une app sans serveur est légale, et le choix reste bon pour une V1 :
[étude](docs/etude-legale.md) et [brouillon de politique de confidentialité](docs/politique-de-confidentialite.md),
sans relecture d'un juriste. Depuis la météo, « aucune donnée collectée » n'est plus exact : la ville,
ses coordonnées et l'adresse IP partent vers Open-Meteo quand l'utilisateur choisit une ville. La
feuille de route ci-dessous est réécrite autour de la V1 pour les testeurs.

**Benchmark des concurrents mis à jour (05/11/2026).** [`docs/benchmark-concurrents.md`](docs/benchmark-concurrents.md)
situe Jardo tel qu'il est, avant la V1 des testeurs. Doc seule, aucun changement de code.
- **Relevés** : six fiches Google Play du jour (Jardingue, Mon Potager, Grainly, Planter, Gardroid,
  Fryd). Mon Potager, local, sans compte, avec plan et journal, est le plus proche de Jardo.
- **Constat** : Jardo est devant sur le périmètre (verger, bois), la carte et les rappels proposés ;
  derrière sur les photos, l'alerte de gel, les récoltes chiffrées et l'audience.
- **V1 pour des testeurs** : APK sur de vrais téléphones, premier lancement jusqu'au premier rappel,
  recueil des retours, mentions légales. Un positionnement pour la fiche Play Store est proposé.
- **Limite** : les fiches sont des déclarations de développeurs, aucune app n'a été installée.

**Audit de sécurité : import plus strict (05/11/2026).** Un fichier piégé pouvait passer la lecture
d'une sauvegarde, puis faire échouer les écrans qui lisent les tâches. `readBackup` refuse désormais :
- **les dates trop lointaines** : une entrée en 9999 et une tâche partie en 0001 laissaient Aujourd'hui et
  les fiches d'espace sur un message d'erreur, jusqu'au prochain import. `Validation.date` refuse les
  années à partir de 9000, pour les formulaires comme pour l'import ;
- **les identifiants qui ne sont pas des UUID** : `../settings` ouvrait Réglages au toucher d'un espace ;
- **les noms hérités** : `__proto__` ou `constructor`, en table ou en colonne, n'étaient pas refusés.
  Sans effet réel, aucune pollution de prototype, mais le contrôle mentait.

**Catalogue d'espèces, PR 6 : les rappels proposés (05/11/2026).** Une plante liée au catalogue se
voit proposer ses rappels, sans qu'aucun soit créé sans un geste de l'utilisateur.
- **Calcul** : `proposeReminders` dans `src/domain/reminder-proposals.ts`, pur, avec le jour et le
  climat en paramètres (celui du jardin, `useGardenClimate`, sur les écrans). Arroser, semer ou planter, récolter,
  récolter chaque année, tailler, selon le tableau de l'étude. Les tâches créées reprennent les
  trois récurrences du modèle.
- **Couverture** : une tâche prévue sur la plante, sa zone ou son espace retire la proposition du
  même type. Une tâche ponctuelle faite sur la plante clôt semis, plantation et récolte d'une
  culture de l'année, sans les reproposer.
- **Formulaire** : section « Rappels proposés » sous l'espèce, interrupteurs non cochés, créés avec
  la plante. Changer d'espèce décoche tout. À la modification, elle propose ce qui manque.
- **Fiche** : groupe « Proposé pour la tomate » dans l'onglet Tâches, à la place de l'état vide
  quand il n'y a rien d'autre, avec « Ajouter » puis « Rappel ajouté » (« Modifier », « Annuler »).
- **Unité de récolte** : celle de la dernière récolte de la plante, sinon celle de l'espèce, dans le
  formulaire d'intervention et dans le « Fait » précisé, qui gagne pour cela la quantité récoltée.
- **Fiches** : deux champs, `article` (« la tomate », « l'ail ») et `perennial` (rhubarbe, asperge,
  artichaut, ciboulette, thym, romarin, sauge, menthe). Ni migration ni dépendance.
- **Vérifications** : tests Jest (domaine, libellés, services, écrans), parcours dans Chrome à 375
  de large, clair et sombre. Pas d'essai sur un téléphone : interrupteurs natifs, TalkBack et appui
  long sur « Fait » restent à passer sur l'APK.

**Audit de sécurité : la taille d'un fichier importé (05/11/2026).** L'import lisait n'importe quel
fichier d'un bloc, et son contrôle du stock de bois relisait tout le journal pour chaque tas.
- **Plafond de 20 Mo** : `ensureBackupSize` refuse un fichier plus gros avant de le lire, sur le
  téléphone et sur le web. La copie dans le cache par `expo-document-picker` reste faite avant ce
  contrôle.
- **Plafond de 30 000 espaces et éléments** : 33 000 espaces tiennent dans 8,5 Mo, et leur lecture lève
  `too many SQL variables` : SQLite refuse plus de 32 766 paramètres. L'accueil sans carte et Réglages
  affichaient ce message jusqu'au prochain import, et la lecture de 33 000 tas de bois échouait de même.
- **Stock de bois en temps linéaire** : 23 Mo de tas et d'entrées prenaient 23 s sur un PC, et 26 Mo
  en prennent 1,8 s. Le JavaScript d'un téléphone reste bien plus lent, d'où le plafond.

**Catalogue d'espèces, PR 7 : le climat du jardin (04/11/2026).** Le calendrier et les suggestions
du catalogue suivent le climat choisi dans Réglages.
- **Base** : migration 5, `gardens.climate`, vide tant que l'utilisateur n'a rien choisi. Les dates
  valent alors pour le climat tempéré, et l'écran le dit.
- **Sauvegarde** : un export d'avant la version 5 s'importe sans climat. Le fichier ne passe que
  vide ou avec l'un des cinq climats, contrairement à `species_id`, qui accepte tout texte.
- **Réglages** : « Climat du jardin », sous le nom, avec les dernières gelées et les régions de
  l'étude, repères à calibrer avec les premiers testeurs. On ne revient pas à « aucun choix » :
  « Tempéré » donne les mêmes dates.
- **Écrans** : `SpeciesAdvice` et la feuille d'espèces reçoivent le vrai climat (`useGardenClimate`).
  « Changer », sous le calendrier, mène à Réglages, et la fiche suit dès le retour.
- **Pas vérifié sur téléphone** : la migration sur une vraie base, le toucher de « Changer », TalkBack.
- **Captures** : branche `captures/climat-jardin`.

**Audit de sécurité : les réponses d'Open-Meteo (05/11/2026).** `lib/forecast.ts` croyait la réponse
sur parole. Un code de temps `__proto__` faisait tomber Aujourd'hui, et restait gardé trois heures ; un
nom de ville qui n'est pas un texte faisait tomber Réglages ; une latitude en texte s'ajoutait telle
quelle à l'URL suivante. Ce qui n'a pas la forme attendue est désormais écarté, ville par ville et jour
par jour, sans perdre le reste : au plus 8 villes et 8 jours, les nombres sont des nombres finis, les
coordonnées restent sur le globe.

**Vocabulaire : « parcelle » plutôt que « carré » (04/11/2026).** « Carré » seul n'était pas assez
explicite. Les textes de l'app, les noms par défaut (« Parcelle 1 » à « Parcelle 4 »), le jardin
d'exemple, les tests et les docs disent maintenant « parcelle ». « Zone » et l'identifiant `Zone` ne
changent pas, pas plus que « mètre carré » ni la méthode du « jardin en carrés ». Les noms déjà
enregistrés dans un jardin restent ce qu'ils sont : ils appartiennent à l'utilisateur.

**Audit de sécurité : ce qu'une autre app peut déclencher (05/11/2026).** Aucune écriture sans geste, mais
trois portes à fermer. Reste à constater sur l'APK.
- **Le plan des écrans** : Expo Router génère une route `_sitemap`, joignable par `jardo:///_sitemap`. Son
  code lit `window.location`, absent sur un téléphone : sous Jest, l'écran lève une `TypeError`. `app.json`
  passe `sitemap: false`, et le lien mène à l'écran « route introuvable », en anglais, qui existait déjà.
- **Le toucher d'un rappel** : expo-notifications fait une réponse de tout intent qui porte
  `google.message_id`, et ses extras en deviennent les données. `onReminderOpened` naviguait vers le `href`
  reçu, y compris vers une adresse externe. Il n'ouvre plus qu'Aujourd'hui.
- **L'assistant** : un lien `jardo:///setup/spaces` l'ouvrait sur un jardin déjà rempli, où un toucher
  remplaçait le modèle et effaçait tout le placement. `setup` refuse quand une carte est posée.

**Catalogue d'espèces, PR 4 : choisir l'espèce (04/11/2026).** Le champ « Espèce » du formulaire de
plante ouvre une feuille de recherche dans le catalogue, qui propose sans imposer.
- **Feuille** : avant la frappe, « En ce moment » (semis ou plantation cette quinzaine ou la suivante,
  au climat de référence en attendant la PR 7), puis les autres suggestions du type d'espace, de A à
  Z. La recherche couvre tout le catalogue, noms et synonymes, sans tenir compte des accents ni de
  la casse. Chaque ligne porte son pictogramme et ce qui vient. « Utiliser « … » sans fiche » garde
  la saisie libre, « Sans espèce » retire le choix.
- **Préremplissage** : le nom s'il est vide et l'unité si l'utilisateur ne l'a pas choisie. Changer
  d'espèce remplace ce que le catalogue avait rempli, jamais une saisie. La modification d'une
  plante envoie désormais `speciesId`, qu'elle remettait à zéro depuis la PR 2.
- **Fiche de la plante** : elle affiche le texte `species`, comme le veut l'étude. L'onglet Conseils
  (PR 5) apparaît dès qu'une espèce du catalogue est choisie, et disparaît avec « Sans espèce ».
- **Quinzaines** : une seule convention pour les deux écrans. En début de plage, `Mar1` se lit « début
  mars » et `Mar2` « mi-mars » ; en fin de plage, `Mar1` se lit « mi-mars » et `Mar2` « fin mars ».
  L'onglet Conseils disait « jusqu'à début décembre » pour une plage qui va jusqu'au 15.
- **Partagé** : `BottomSheet` sort de la feuille de tâche, qui l'utilise aussi, avec l'évitement du
  clavier. `Field` gagne `hideLabel`. Chicorée et roquette ont un synonyme « Salade … » : l'étude
  veut que « salade » les trouve, et les fiches ne le permettaient pas.
- **Accessibilité** : rôles et noms, cibles de 48 dp au moins, nombre de résultats en zone vive,
  retour d'Android qui ferme la feuille sans quitter le formulaire.
- **Vérifications** : tests Jest (domaine, libellés, écran), parcours complet dans Chrome à 375 de
  large, clair et sombre. Pas d'essai sur un téléphone : l'évitement du clavier dans la feuille et
  TalkBack restent à passer sur l'APK.

**Audit de sécurité : ce que Git ignore (05/11/2026).** Le dépôt est public, et `.gitignore` laissait
passer `credentials.json` (mots de passe de signature en clair, à ignorer selon la doc d'Expo), `*.keystore`,
`.env.production`, `google-services.json`, une clé de service Google et les APK. Tous sont ignorés, et un
test le vérifie avec `git check-ignore`. Aucun de ces fichiers n'a jamais été commité.

**Catalogue d'espèces, PR 5 : l'onglet Conseils (04/11/2026).** La fiche d'une plante liée au
catalogue gagne un onglet entre Journal et Infos. Sans espèce, ou avec un identifiant absent du
catalogue, l'onglet n'existe pas. Il ne fait que lire : ni écriture, ni migration.
- **Calendrier dessiné** : une ligne par fenêtre, des bandes par quinzaine à l'encre des
  pictogrammes, une plage à cheval sur le Nouvel An coupée net aux bords de l'année, un trait sur
  la quinzaine du jour. En vues plutôt qu'en Skia ; au-delà d'une police de 1,3, le libellé passe
  au-dessus de sa ligne. Le lecteur d'écran lit un résumé.
- **En ce moment, Bon à savoir, Conseils** tirés de la fiche, au jour de `useToday`.
- **Logique** : `bandsOf` et `yearCalendar` dans `src/domain/species.ts`, textes dans
  `src/lib/species.ts`. `SpeciesAdvice` prend un `climate` qui attend le réglage du jardin (PR 7) ;
  « Changer » arrivera avec lui.
- **Vérifications** : tests Jest (`plant-advice`, `lib/species`, `domain/species`), captures en
  clair et en sombre à 375 de large sur un poireau, un pommier et un basilic. Le formulaire ne pose
  pas encore l'espèce (PR 4) : les captures ont lié les plantes du jardin d'exemple le temps de la
  prise de vue, sans le committer.

**Passe d'accessibilité, suite : Aujourd'hui et la carte (04/11/2026).** Les fichiers que la
première passe n'avait pas pu toucher, revérifiés sur le code actuel.
- **Ligne de tâche** : un `button` nommé par son titre et sa cible, avec son indication ; « Fait »
  en est le frère, plus l'enfant (zéro bouton imbriqué sur le web, vérifié dans le DOM). Les actions
  d'accessibilité « Fait » et « Reporter à demain » (« Fait » seul pour une tâche pas encore due)
  tiennent lieu du glissement pour TalkBack ; le dessous du glissement reste caché.
- **États** : le jour de la bande et « Dans le mois » passent en `aria-selected` / `aria-expanded`.
  Le lien de l'espace dit son nombre de tâches. Icônes décoratives cachées.
- **Carte** : le canvas est caché ; les étiquettes de parcelles masquées par le zoom sortent de l'arbre
  d'accessibilité et du clavier tant qu'elles sont invisibles ; chaque étiquette a 48 dp avec son
  `hitSlop`, comme « Recentrer la carte » et les puces « Hors carte » ; « Hors carte » est un titre.
- **Grandes polices** : plus de `numberOfLines` sur ce qui nomme ou date (titre, détail, espace,
  puces) ; au-delà de 1,3, « Fait » passe sous le texte de la ligne et « Tout arroser » sous le nom
  de l'espace ; la bande de la semaine et les pastilles plafonnent à 1,3 ; la feuille de la tâche
  défile au lieu de sortir de l'écran. `minHeight` à la place de `height` sur les pastilles.
- **Avertissement web `props.pointerEvents is deprecated`** : deux props `pointerEvents` de
  `map-viewport.tsx`, passées en `style`. Plus rien dans la console, carte et Aujourd'hui.
- **Vérifications** : tests Jest (`today-accessibility`, `map-viewport`, `garden`), DOM web dans le
  navigateur intégré, captures en grande police dans [`docs/captures/`](docs/captures/) (échelle 2
  simulée en réécrivant les feuilles de style, clair et sombre). Pas de TalkBack réel : il reste à
  passer l'app sur un téléphone.

**Catalogue d'espèces, PR 2 : le lien plante → espèce (04/11/2026).** Une plante peut désigner
une fiche du catalogue. Aucun écran : le choix de l'espèce viendra avec la PR 4.
- **Migration 4** : `species_id` sur `garden_items`, facultatif et sans clé étrangère, nul pour
  les plantes existantes. Le texte `species` reste celui qu'on affiche.
- **`PlantService`** lit et écrit `speciesId`. Une espèce qu'on choisit doit être au catalogue ;
  celle que la plante a déjà reste acceptée, même inconnue de cette version.
- **Sauvegarde** : la colonne est exportée. Un export d'avant (version 3) s'importe sans espèce
  du catalogue. Un export plus récent qui nomme une espèce inconnue ici s'importe tel quel, comme
  le veut l'[étude](docs/etude-catalogue-especes.md#le-lien-depuis-la-plante). Un tas de bois
  avec une espèce est refusé.
- **Vérifications** : tests Jest (migration, service, sauvegarde).

**Tâches « une seule fois » : le jour d'ouverture (03/11/2026).** Dernier constat de l'audit du
31/10. Une tâche ponctuelle restait ouverte après un « Fait » daté d'avant sa création, et se
fermait d'elle-même quand on passait en « une seule fois » une tâche ancienne.
- **Migration 3** : `opened_on` sur les tâches, le jour de création puis celui de chaque
  changement de ce que la tâche demande (type, rythme, date, cible). Un titre corrigé ne la
  rouvre pas. Une tâche d'avant la migration prend son jour de création.
- **« Fait »** : daté d'avant l'ouverture d'une tâche ponctuelle, il est refusé par le service, et
  le calendrier de « Fait le » ne propose pas ces jours-là.
- **Sauvegarde** : la colonne est exportée. Un export d'avant (version 2) s'importe, ses tâches
  sans jour d'ouverture, et un jour mal écrit est refusé.
- La règle est dans le [modèle du domaine](docs/modele-domaine.md#gardentask-tâche). L'étude du catalogue
  numérotait ses migrations à partir de 3 : elles passent à 4 et 5.
- **Vérifications** : tests Jest (calcul, service, migration, sauvegarde, calendrier) ; pas encore
  sur téléphone.

**Finitions avant l'APK (03/11/2026).** Quatre constats mineurs de l'audit du 31/10, et un
plantage du web :
- **Météo sur un réseau qui pend** : la lecture d'Open-Meteo abandonne au bout de 8 s, et la
  prévision gardée s'affiche tout de suite, le temps que le réseau réponde.
- **Formulaires** : tant que la saisie a changé (`useChanged`), le retour d'Android, le bouton
  fermer ou le geste demandent « Abandonner la saisie ? ». Un enregistrement ou une suppression
  quittent sans rien demander (`leaveForm`).
- **Démo web exportée** : `EXPO_PUBLIC_EXAMPLE_GARDEN=1 npx expo export --platform web --clear` la
  remplit du jardin d'exemple ; sans la variable, un export démarre vide. Voir le
  [README](README.md#lancer).
- **Web ouvert sur une page** (`/space/…` rechargée, lien direct) : les pictogrammes et la carte
  cherchaient CanvasKit sous le chemin de la page et l'app plantait ; il se charge depuis la racine.
- **Code mort** : `seeded` (`src/map/decor.ts`) est retiré.
- **Vérifications** : tests Jest (délai de la météo, prévision gardée, garde des formulaires),
  deux exports web comparés ; pas encore sur téléphone.

**Assistant de la carte (étape 6 de l'[étude](docs/etude-carte-potager.md#tranché-à-létape-6-assistant-de-configuration), 03/11/2026).**
Un APK installé ne démarre plus sur une liste vide : un jardin sans carte ni espace ouvre
l'assistant.
- **Trois pages** : l'accueil dessiné, le modèle (campagne ou mitoyenne, sur leur aperçu), les
  espaces à cocher, avec les quatre parcelles du potager en option. L'app crée les espaces et les
  pose sur la carte en une transaction (`GardenMapService.setup`). « Passer » mène à la liste.
- **Réglages → Carte du jardin** : relance l'assistant sur un jardin vide ; sinon choix du
  modèle et de ce qui occupe chaque emplacement, avec un premier placement proposé.
- **Vérifications** : tests Jest du service et des écrans ; web vérifié en clair et en sombre à
  375 de large ; pas encore sur téléphone (retour d'Android à essayer).

**Fiabilité avant l'APK (03/11/2026).** Quatre constats de l'audit du 31/10 sont corrigés :
- **Thème en cours de route** : `SQLiteProvider` est un `memo` qui ne se rend pas de nouveau avec
  la racine. Le thème se lit donc sous lui (`Navigation` dans `_layout.tsx`), et changer de thème,
  dans Réglages ou sur le téléphone, recolore fonds et en-têtes au lieu de les laisser illisibles.
- **Passage de minuit** : `useToday` change de jour à minuit et au retour sur l'app. Le jour entre
  dans la clé des tâches dues, et le jour choisi d'Aujourd'hui revient à aujourd'hui une fois
  passé. `focusManager` suit `AppState` : le retour sur l'app relit les écrans.
- **Web hors ligne** : `networkMode: 'always'`. Lectures et écritures locales ne se suspendent
  plus quand le navigateur perd le réseau.
- **Écran d'erreur racine** (`ErrorBoundary`) : un message clair pour la démo déjà ouverte dans
  un autre onglet (Réessayer recharge la page) et pour une base plus récente que l'app
  (`NewerDatabaseError`), qui cachait l'écran de démarrage pour toujours.
- **Vérifications** : tests Jest (minuit, retour sur l'app, thème, hors ligne, écran d'erreur) ;
  web vérifié à 375 de large, en clair et en sombre ; pas encore sur téléphone.

**Rappels par notification locale (31/10/2026).** L'app rappelle ce qui est à faire, même
fermée : ce sont des notifications programmées sur le téléphone, sans serveur ni push.
- **Réglages → Rappels** : un interrupteur, désactivé par défaut, et l'heure du rappel (8 h par
  défaut), gardés dans AsyncStorage sans migration. La permission est demandée à l'activation,
  jamais au lancement. Refusée ou retirée ensuite, la section le dit et propose d'ouvrir les
  réglages du téléphone.
- **Le rappel du jour** n'arrive que s'il y a quelque chose à faire, en une phrase : « 3 choses au
  jardin aujourd'hui, dont 1 en retard : arroser (Potager), tailler (Verger)… ». Le toucher
  ouvre Aujourd'hui.
- **Deux semaines programmées d'avance**, calculées depuis les tâches dues (report compris). Elles
  sont reprogrammées après chaque écriture qui change les tâches dues et au retour sur l'app.
  Les limites : 64 notifications en attente sur iOS, 500 alarmes sur Android.
- **Web** : pas de rappels, la section n'apparaît pas.
- **Vérifications** : tests Jest ; web vérifié (Réglages sans la section, sans erreur) ; pas
  encore sur téléphone. Détail dans [front-architecture](docs/front-architecture.md#rappels).

**Catalogue d'espèces, PR 9 : le lot 3, aromatiques, fruitiers et petits fruits.** Le catalogue
compte les 63 espèces de l'étude. 23 fiches : les dix aromatiques (basilic, persil, ciboulette,
coriandre, aneth, cerfeuil, thym, romarin, sauge, menthe), dans le nouveau `herbs.ts`, sept fruitiers
(poirier, cerisier, prunier, pêcher, abricotier, figuier, vigne) et six petits fruits (fraisier,
groseillier, cassissier, groseillier à maquereau, myrtillier, mûrier sans épines). Thym, romarin et
sauge ont une fenêtre de taille. Fenêtres recoupées sur la RHS, Jardiner Malin, la DRAAF et Bruxelles Environnement ; le
tableau du lot est dans la PR, à relire par Maxime et un proche jardinier. Aucun écran, aucune
migration.

**Catalogue d'espèces, PR 8 : le lot 2, les 28 légumes restants.** Le catalogue compte 40 fiches,
dont les 38 légumes de l'étude : légumes-fruits (concombre, cornichon, courge, melon, aubergine,
poivron, maïs doux), petit pois et fève, légumes-feuilles (chicorée, roquette, épinard, blette, cinq
choux, céleri, fenouil), racines et bulbes (betterave, navet, panais, oignon, échalote) et légumes
vivaces (rhubarbe, asperge, artichaut). Plages d'automne pour la fève, l'épinard et le navet.
Fenêtres recoupées sur les calendriers de la DRAAF et de Hornbach, la RHS et des fiches françaises ;
le tableau du lot est dans la PR, à relire par Maxime et un proche jardinier. Aucun écran, aucune
migration.

**Catalogue d'espèces, PR 1 : le domaine et les 12 premières fiches.** Aucun écran ni aucune
migration : le catalogue existe dans le code, prêt pour le lien plante → espèce (PR 2).
- **Domaine** (`src/domain/species.ts`) : quinzaines (`Mar1`, `May2`), cinq climats qui décalent
  les fenêtres des légumes de −2 à +2 quinzaines, en sens inverse pour les plages d'automne,
  modulo 24 à travers le Nouvel An ; fruitiers et petits fruits ne bougent pas. « En ce moment »
  (`activeWindows`) donne les fenêtres qui couvrent un jour, pour un climat.
- **Fiches** (`src/data/species/`) : tomate, courgette, laitue, carotte, radis, haricot, pomme de
  terre, poireau, mâche, ail, pommier, framboisier. Écrites par nous pour le climat tempéré,
  recoupées sur au moins deux calendriers publiés ; le tableau du lot et ses sources sont dans la
  PR, à relire par Maxime et un proche jardinier.
- **Tests de cohérence** : identifiants figés, noms uniques sans accents ni casse, fiches
  complètes, unités du modèle, plages valides et sans chevauchement dans chaque climat, décalages
  aux bords de l'année, « en ce moment » à des dates choisies.

**Étude du catalogue d'espèces ([`docs/etude-catalogue-especes.md`](docs/etude-catalogue-especes.md)),
à valider par Maxime.** Le catalogue propose et n'impose rien : il préremplit les champs vides,
montre un calendrier et des conseils, et propose des rappels qu'on ajoute d'un toucher. Premier
lot de 63 espèces, variété en champ libre, climat du jardin en cinq choix qui décalent les
fenêtres par quinzaines. Fiches écrites par nous (aucun jeu ouvert n'a de calendrier en français,
et le partage à l'identique est écarté), rangées dans une constante TypeScript, `species_id`
facultatif sur la plante. Neuf PR, dont deux migrations qui passent après celle de « Reporter ».
Neuf points à trancher en fin d'étude.
- [x] PR 3, pictogrammes des catégories (31/10/2026) : plant de tomate (légume), brin de thym
  (aromatique), pomme (fruitier), grappe de groseilles (petit fruit), au pinceau des autres
  pictogrammes, en clair et en sombre. `CategoryIcon` les affiche par catégorie pour les écrans des
  PR 4 et 5. L'union `SpeciesCategory` vit pour l'instant dans `components/pictograms/drawings.ts` ;
  la PR 1 pourra la remplacer par le type de son domaine.

**Météo, avec Open-Meteo (30/10/2026).** Réglages → Météo : on cherche une ville par son nom
(géocodage d'Open-Meteo, sans GPS ni permission de localisation), on choisit un résultat (nom,
région, pays), on la voit et on peut la retirer.
- **Aujourd'hui** :
  - le ciel dit le temps du jour (« Averses · 5° à 15° · 6 mm ») avec un pictogramme dessiné, et
    cache son soleil quand il fait gris ;
  - la semaine porte un pictogramme par jour ;
  - les groupes qui ont un arrosage (sauf la serre) reçoivent une note douce à partir de 5 mm
    tombés la veille ou prévus dans la journée (« Il a plu 8 mm hier : l'arrosage peut
    attendre. »). Aucune échéance ne change.
- **Hors ligne d'abord** : la ville et la dernière prévision sont gardées sur le téléphone
  (AsyncStorage, comme l'apparence, sans migration). Le réseau est appelé au plus toutes les trois
  heures, au retour sur l'app. Une prévision de plus de six heures dit de quand elle date. Sans
  ville ou sans prévision, rien ne s'affiche.
- **Licence** : l'API gratuite d'Open-Meteo est **réservée à l'usage non commercial**. Elle
  suffit pour le test chez les proches ; une version payante ou avec publicité sur le Play Store
  demandera un abonnement (voir « À décider »).
- **Vérifications** : sur le web avec une vraie ville (Namur), en clair et en sombre ; pas encore
  sur téléphone. Détail dans [front-architecture](docs/front-architecture.md#météo).

**Direction visuelle ([`docs/direction-visuelle.md`](docs/direction-visuelle.md)), en cours de mise
en œuvre.** « Le jardin dessiné » : vignettes et pictogrammes tirés du dessin de la carte, tons
chauds de la carte en accents, sections encadrées au lieu d'une carte par ligne, ciel du jour en
tête d'Aujourd'hui, animation du « Fait ». Validée par Maxime le 26/10 sur une
[maquette comparative](https://claude.ai/artifact/XocpKweEQ2UFkqYXZSHKex). Neuf PR, Aujourd'hui
(étapes 3 à 6) en priorité :

- [x] 1. Jetons (26/10/2026) : couleurs `surfaceSunken`, `tile`, `soil`, `soilTint`, `glow`,
  `lawn`, `skyTop`, échelle `radius.sm / md / lg` (les rayons de 12 passent à `md`, 14), styles
  `display` et `section`. `SectionTitle` en casse de phrase, voyant sans bordure, `DueSoon` hors
  arrosage en terre avec l'icône soleil (`due.Watering` garde le bleu). Contrastes dans la
  [charte](docs/charte-graphique.md), gardés par un test. Le compteur et le rouge de « En retard »
  dans `SectionTitle` viennent avec l'étape 4.
- [x] 2. Pictogrammes (28/10/2026) : les onze types d'intervention et les trois onglets,
  dessinés en 32 × 32 dans `src/components/pictograms/` (trait `ink` de 1,6, palette du décor,
  ombre au sol comme sur la carte ; la nuit, teintes moins profondes que la carte et feu qui luit).
  Chaque dessin est enregistré une fois en SkPicture, puis rendu une fois par taille en PNG : une
  ligne de liste n'affiche qu'une image, sans canvas. Sur les lignes de tâche et du journal (tuile
  `tile` de 44), les filtres du journal (choix sur `tile`) et la barre d'onglets (actif rempli de
  `lawn`). Le champ `icon` des types d'intervention disparaît.
- [x] 3. Surfaces groupées et bouton « Fait » (28/10/2026) : `Group` (surface `card`, rayon 18,
  filets entre lignes) remplace la carte par ligne pour les tâches d'Aujourd'hui (qui passe d'une
  `SectionList` à un `ScrollView`, même organisation) et des fiches. Ligne de tâche : intervention
  en Bold 16, voyant et cible, pastille « Fait » de 40 au contour `primary`. Au toucher (Reanimated,
  coupé si le téléphone réduit les animations) : remplissage, coche qui devient pousse, lueur
  `glow`, retour haptique (`expo-haptics` : `Confirm` sur Android, impact léger sur iOS, rien sur
  le web) ; sur Aujourd'hui la ligne se replie et la tâche n'est notée qu'ensuite (1,2 s). Le
  message « Noté au journal : arroser, Carottes », inversé, monte du bas avec « Ajouter une note »
  (ouvre l'entrée notée) et « Annuler », qui ramène la ligne en fondu.
- [x] 4. Aujourd'hui, l'organisation (29/10/2026) : l'écran lit les tâches dues sur trente jours
  (nouvel horizon `Month` de `getDue`, la tâche porte aussi le type de son espace) et les range avec
  `lib/today.ts`. Ciel du jour à la place de la barre de navigation : la date en `display`, la
  phrase (« 11 choses à faire au jardin, dont 8 en retard » ; « Tout est fait pour aujourd'hui.
  Demain : … »), l'horizon du jardin dessiné avec `decor.ts` (haie, fruitier, serre, maison,
  conifères ; soleil le jour, fenêtre allumée et lucioles qui clignotent la nuit). La semaine,
  d'aujourd'hui à dans six jours, un point sous chaque jour prévu, rouge pour le retard ; toucher
  un jour montre ce qui y est prévu, faisable en avance. « En retard » à part, bordé de `danger`,
  les plus en retard d'abord (« Tomates · Potager, en retard de 2 jours »). Le jour choisi par
  espace, coiffé de sa vignette, le plus chargé d'abord, l'arrosage en tête ; la ligne dit la cible
  et le rythme. « Dans le mois » : les tâches annuelles et ponctuelles à venir, sur une ligne
  repliée qui s'ouvre sur leur liste. Rien à faire : on le dit, puis ce qui vient demain.
  `SectionTitle` prend le compteur et le rouge. La direction ne prévoit pas de place pour la météo.
- [x] 5. Aujourd'hui, les gestes (29/10/2026) : toucher une ligne ouvre la feuille de la tâche
  (`components/task-sheet.tsx`, une modale qui monte du bas) : le rythme, la dernière fois
  (« Il y a 9 jours, mar. 20 oct. »), la dernière quantité pour une récolte, puis « Fait
  aujourd'hui » (la ligne joue le même « Fait » que son bouton), « Fait un autre jour, avec une
  note » (l'écran « Fait » précisé) et « Ouvrir la fiche ». Elle remplace l'appui long sur « Fait »
  d'Aujourd'hui (les fiches le gardent). « Tout arroser » dans l'en-tête d'un espace qui a au
  moins deux arrosages dus, retards compris : un seul arrosage noté sur l'espace, qui vaut pour
  ses zones et ses éléments ; les lignes célèbrent et se replient ensemble, puis « Noté au journal : arroser tout
  l'espace, Potager » avec « Ajouter une note » et « Annuler ». Glisser une ligne à droite
  (`react-native-gesture-handler`, `GestureHandlerRootView` à la racine) découvre « Fait » et, lâchée
  au-delà de 112 points ou d'un geste vif, la fait comme le bouton (animation, haptique,
  annulation) ; le geste ne démarre que vers la droite et cède au défilement. Le bouton et la
  feuille en sont l'alternative au toucher ; quand le téléphone réduit les animations, la feuille
  s'ouvre sans glisser et « Tout arroser » note aussitôt, comme « Fait ».
- [x] 6. Reporter (30/10/2026) : la tâche porte `postponedUntil` (colonne `postponed_until`,
  migration 2 ; l'export la contient, un export plus ancien s'importe sans report). L'échéance
  reste calculée : c'est la plus tardive de l'échéance calculée et du report. Toute intervention
  notée le jour du report ou après (« Fait », une entrée du journal, « Tout arroser ») repousse
  l'échéance calculée au moins au lendemain, si bien que le report à demain s'efface de lui-même,
  sans rien écrire ; un report arrivé à son jour sans être fait compte le retard depuis ce jour.
  `tasks.postpone(id, until)` refuse un jour passé ou le jour même, une tâche ponctuelle faite et
  un report qui ne repousse rien ; `restorePostponement` remet le report d'avant pour « Annuler ».
  « Reporter à demain » dans la feuille, entre « Fait aujourd'hui » et les autres actions, et en
  glissant la ligne à gauche (mêmes seuils, dessous en terre `soil`, « Demain »), pour une tâche
  due seulement : la ligne se replie (aussitôt si les animations sont réduites), un déclic
  haptique, puis « Reporté à demain : arroser les tomates, Tomates » avec « Annuler ». Une tâche
  en retard reportée sort d'« En retard » et apparaît le lendemain dans la semaine.
- [x] 7. Vignettes d'espace (28/10/2026) : les cinq scènes (potager, verger, petits fruits, serre,
  bois) dessinées avec `decor.ts` sur un pan de pelouse, de jour en clair et de nuit en sombre,
  enregistrées une fois en `SkPicture` par type et par thème (`components/vignettes/`). En tête de
  la fiche d'un espace (sur le ciel du jour, bouton retour rond, plus de barre de navigation) et
  dans la liste des espaces ; `SpaceVignette` servira aux groupes d'Aujourd'hui (étape 4) et au
  choix du type (étape 8). Zones de l'onglet Contenu en tuiles : parcelle bordée de bois
  garnie de 0 à 6 plantes, « Ajouter une zone » en pointillés. Sur le web, le canvas libère son
  contexte WebGL après chaque rendu et n'existe que sur l'écran qui a le focus (même cause que
  l'écran dédoublé).
- [x] 8. Formulaires (29/10/2026) : les sept formulaires (espace, zone, plante, tas de bois,
  intervention, tâche, « Fait » précisé) passent par `FormScreen` (`components/ui/form-screen.tsx`) :
  titre en `display` avec bouton fermer rond (la modale n'a plus de barre de navigation), champs
  qui défilent, bouton principal ancré en bas qui dit ce qu'il fait (« Créer l'espace »,
  « Enregistrer les modifications »…) et refus du service (règle sans champ) juste au-dessus de lui.
  Champs remplis (`surfaceSunken`, sans bordure au repos), anneau `primary` de 2 au focus,
  `danger` à l'erreur ; l'erreur d'un champ reste sous ce champ. Choix du type d'espace sur les
  vignettes des cinq types (`SpaceKindSelect`, `radio`). Les règles et les champs ne changent pas.
- [x] 9. États vides et icône (29/10/2026) : le jardin au repos (banc sous l'arbre, pot, lampe
  allumée la nuit), sixième scène des vignettes (`drawBench` dans `decor.ts`), pose `Empty` sur les
  états vides avec une phrase et l'action qui débloque : jardin sans espace (« Ajouter un espace »),
  rien à faire aujourd'hui et journal vide (« Ouvrir le jardin » : on note et on programme depuis
  les fiches), journal filtré sans résultat (« Effacer les filtres »), espace ni découpé ni garni
  (« Ajouter une plante » ou un tas de bois, « Ajouter une zone »). Icône et splash redessinés au
  pinceau de la carte par `assets/source/icons.ts` : la pousse en pot, sur le `primary` pour
  l'icône, sur les fonds de l'app pour les splashs ; monochrome avec un jour sous le bord du pot.

**Passe d'accessibilité (30/10/2026).** `Button` a enfin le rôle `button` (il se nomme par son
titre, même en chargement) ; les cartes touchables aussi. Puces de filtre et type d'espace sont des
`radio` dans un `radiogroup` nommé, l'état dans `aria-selected` / `aria-checked` (React Native Web
ignore `accessibilityState`). Champs nommés par leur libellé, erreur annoncée à son apparition et lue
avec le champ. Titres en `header`, icônes et canvas décoratifs cachés, boutons d'en-tête à 48 dp,
pastilles à 40 + 4 de `hitSlop`. Grandes polices : tuiles de zone à une par ligne au-delà de 1,3,
barre d'onglets à taille fixe. Règles dans la [charte](docs/charte-graphique.md) ; tests dans
`__tests__/components/accessibility.test.tsx`. Les écrans d'Aujourd'hui, la carte et les fichiers
modifiés par d'autres sessions restent à reprendre : liste dans la PR.

**La carte s'anime (étape 5 de l'[étude](docs/etude-carte-potager.md#tranché-à-létape-5-animations), 30/10/2026).**
Les arbres, conifères et buissons se balancent lentement, chacun à sa phase et à sa période, sous
des rafales qui traversent la scène ; les haies taillées restent droites. Toucher un espace ou une
zone occupés le fait rebondir, et la fiche s'ouvre au sommet du rebond (90 ms). La nuit, les
lucioles flottent autour de leur place et s'allument par intermittence. Quand le téléphone réduit
les animations, la carte reste immobile et le toucher ouvre aussitôt. La scène est enregistrée une
fois en tranches (`Painter.parts()`) : chaque image ne fait que rejouer ces tranches, avec une
transformation pour les seules animées, à 30 images par seconde, et l'horloge s'arrête quand
l'onglet Jardin n'est pas affiché. Vérifié dans le navigateur ; **reste à ressentir sur
téléphone** : la fluidité sur un Android d'entrée de gamme, l'amplitude du balancement et le
rebond, que la transition vers la fiche recouvre en partie.

**Écran dédoublé en mode web, corrigé.** Après Jardin → espace → retour, Chrome laissait des restes
d'image en double. Cause : un écran quitté passe en `display: none` sur le web et mesure 0 × 0. La
carte recadrait alors vers une échelle nulle, puis se ré-animait au retour. Skia web 2.6 recréait
aussi un contexte WebGL sur le même canvas, sans libérer le précédent. Désormais, la carte ignore
cette taille nulle, et sur le web son canvas n'existe que tant que l'onglet Jardin a le focus. Rien
ne change sur Android.

**Le jardin se sauvegarde dans un fichier (étape 7, la dernière du « local d'abord »).**
Réglages → Sauvegarde : « Exporter mon jardin » produit `jardo-AAAA-MM-JJ.json` (format et schéma
versionnés, date, toutes les tables : espaces, zones, éléments, journal, tâches, carte) et l'ouvre
dans la feuille de partage ; sur le web, le fichier se télécharge. L'écran dit que le fichier
contient tout le jardin. « Importer un jardin » choisit un fichier, le vérifie en entier avant
d'écrire (format, version, colonnes, règles des services rejouées : cibles cohérentes, types
acceptés, stock de bois jamais négatif, carte…), demande confirmation, puis remplace le jardin en
une transaction ; un refus dit pourquoi et ne change rien. Les migrations futures ajoutent leur
mise à niveau des exports, qu'un test exige. Vérifié par les tests (un export suivi d'un import
redonne exactement le même jardin) et en mode web ; **pas encore sur téléphone** (feuille de
partage, choix d'un fichier). La sauvegarde automatique d'Android reste à vérifier sur l'APK de
test, avec la [procédure `adb shell bmgr`](docs/etude-architecture-donnees.md#vérifier-la-sauvegarde-automatique-sur-lapk).
Nouvelles dépendances : `expo-sharing`, `expo-file-system`, `expo-document-picker` (incluses dans
Expo Go).

**Dépôt prêt pour l'APK de test (30/10/2026).** `jardo-app/eas.json` : `development` (client de
développement, distribution interne), `preview` (APK, distribution interne) et `production` (AAB) ;
`appVersionSource: remote`, recommandé par la doc d'Expo : EAS tient le `versionCode` et l'incrémente
(`autoIncrement` sur `preview` et `production`), sans commit à chaque build. `app.json` : identifiant
`com.pnjmax.jardo` (Android et iOS), définitif à la première publication sur le Play Store ; permissions
de stockage et `SYSTEM_ALERT_WINDOW` retirées (`INTERNET` reste, nécessaire au profil `development`).
Sauvegarde automatique d'Android : `allowBackup` vrai par défaut, la base `expo-sqlite` est dans
`files/SQLite`, donc sauvegardée (25 Mo) sans réglage ; à confirmer sur un téléphone. `expo-doctor` propre
après `expo install --fix` (cinq montées de patch du SDK 57 ; entrées `@emnapi/core` et `@emnapi/runtime`
du lockfile conservées). Reste à Maxime : compte Expo, `eas init`, premier build ;
[guide pas à pas](docs/guide-apk-test.md).

**Migration « local d'abord » ([plan](docs/etude-architecture-donnees.md#plan-de-migration)).**
**Terminée le 26/10/2026.** L'app tourne sur la base locale depuis l'étape 5 ; l'API, retirée à l'étape 6, n'existe plus que sous le tag `api-dotnet`.

- [x] 1. Domaine pur en TypeScript (22/10/2026) : `jardo-app/src/domain/` porte
  `DueDateCalculator`, `WoodPileCalculator`, `LatestInterventions` et le vocabulaire des types,
  avec les cas des tests C# en Jest. Pas encore branché ([détail](docs/front-architecture.md#domaine-srcdomain)).
- [x] 2. Socle SQLite (22/10/2026) : `jardo-app/src/data/` ouvre et migre `jardo.db` au
  démarrage (`SQLiteProvider`), sans encore la lire. Schéma repris de `GardenDbContext` en SQL
  écrit à la main, UUID en texte, migrations par `PRAGMA user_version` en transaction, jardin
  d'exemple de `DbSeeder` en développement seulement. Tests Jest sur une vraie SQLite en mémoire
  (`node:sqlite`). Vérifié en mode web, où la base s'ouvre à condition de passer `web.output` en
  `"single"` et de n'ouvrir l'app que dans un onglet ; pas encore dans Expo Go
  ([détail](docs/front-architecture.md#données-locales-srcdata)).
- [x] 3. Services locaux, partie 1 (22/10/2026) : `jardo-app/src/data/` porte `GardenService`,
  `GardenMapService`, `SpaceService`, `ZoneService`, `PlantService`, `ItemPlacement` et le
  catalogue `GardenLayouts` (modèles `terraced-long` et `country-house`). Mêmes règles, réponses
  de la même forme que les DTO, écritures en transaction, refus au format du ProblemDetails. Les
  cas des tests C# correspondants sont portés en Jest sur la SQLite en mémoire. Aucun écran ne les
  appelle encore ([détail](docs/front-architecture.md#services-locaux)).
- [x] 4. Services locaux, partie 2 (23/10/2026) : `jardo-app/src/data/` porte `JournalService`,
  `TaskService`, `TaskQueries`, `WoodPileService`, `InterventionTarget` et `WoodMovements` :
  cohérence des cibles, règle d'application d'une intervention à ce que la cible contient, dates
  jamais dans le futur, champs acceptés selon le type, « Fait » qui note l'intervention en une
  transaction, stock de bois jamais négatif vérifié dans la transaction de l'écriture. Les 148 cas
  des tests C# ont leur équivalent en Jest (étapes 1, 3 et 4), plus des ajouts. Aucun écran ne les
  appelle encore ([détail](docs/front-architecture.md#services-locaux)).
- [x] 5. Bascule des écrans (23/10/2026) : `queries.ts` appelle `src/data/` par
  `useServices()` (`src/data/services.tsx`, créé une fois sous le `SQLiteProvider`), `types.ts`
  écrit à la main, identifiants en chaînes, erreurs `ProblemError` sous les champs, règles
  d'acceptation de `lib/garden.ts` ramenées sur `domain/kinds.ts`, tests d'écran sur la SQLite
  en mémoire. Parcours complet en mode web sans l'API ; reste le téléphone en mode avion
  ([détail](docs/front-architecture.md#services-locaux)).
- [x] 6. Retrait de l'API .NET (23/10/2026) : tag `api-dotnet` d'abord, puis suppression de
  `Jardo.Api`, `Jardo.Api.Tests`, `Jardo.slnx`, de `client.ts`, de `src/api/generated/`, du script
  `api:types` (et de `@hey-api/openapi-ts`), du profil `lan` et du job API de la CI. Docs mises
  à jour ; app inchangée.
- [x] 7. Sauvegarde (26/10/2026) : export d'un fichier JSON versionné par la feuille de partage
  (téléchargé sur le web), import validé en entier puis confirmé, qui remplace le jardin en une
  transaction ; mises à niveau des exports pour les migrations futures. La restauration
  automatique d'Android reste à vérifier sur l'APK de test
  ([détail](docs/etude-architecture-donnees.md#la-sauvegarde-livrée)).

### Avant, le 23/10/2026

**L'API .NET est retirée du dépôt (étape 6 du « local d'abord »).** `Jardo.Api`, `Jardo.Api.Tests`,
`Jardo.slnx`, le client HTTP et les types générés du front, le script `api:types`, le profil `lan`
et le job API de la CI sont supprimés ; la CI ne garde que le job Front. Le tag `api-dotnet`
pointe sur le dernier commit qui la contient (`git checkout api-dotnet`) : elle pourra revenir
un jour comme serveur de synchronisation. `CLAUDE.md`, les README et les docs décrivent l'app
seule. Expo Go ne demande plus que Metro : la règle de pare-feu « Jardo API (dev) » n'a plus
d'objet (la commande pour la retirer est dans la PR), celle de Metro reste.

**L'app marche sans API ni réseau (étape 5 du « local d'abord »).** Tous les écrans lisent et
écrivent la base SQLite du téléphone : les hooks de `queries.ts` appellent les services de
`src/data/` avec les mêmes clés de cache, les mêmes invalidations et le même « Fait » optimiste
et annulable. `types.ts` est la référence, écrite à la main dans le domaine et les services ; les
identifiants sont des UUID en chaîne dans les routes, les paramètres et les formulaires. Les
erreurs des services s'affichent sous leur champ. La carte de l'onglet Jardin lit aussi la base
locale (modèle `country-house` du jardin d'exemple). Les tests d'écran tournent sur la SQLite en
mémoire au lieu de `mockApi`. Convention : « le voyant vient du domaine ». Vérifié par un parcours
complet en mode web, API éteinte, en clair et en sombre ; **pas encore sur téléphone en mode
avion**. Il faut
recréer la base de dev d'une branche plus ancienne si elle date d'avant le modèle `country-house`.

**La carte est l'accueil (étape 4 de l'[étude](docs/etude-carte-potager.md)).** L'onglet Jardin
affiche la carte du modèle du jardin, lue par `useGardenMap()` (aujourd'hui dans la base locale). Chaque
emplacement occupé porte le nom de son espace ou de sa zone, et le toucher (dessin ou étiquette)
ouvre sa fiche ; un emplacement libre est voilé, sans étiquette, et ne fait rien. La bande
« Hors carte », sous la carte, liste les espaces actifs sans emplacement et les parcelles d'un
potager de la carte qui n'en ont pas. Un bouton de l'en-tête bascule vers la liste des espaces,
la voie des lecteurs d'écran. Sans carte configurée, ou pour un modèle que l'app ne dessine pas,
l'onglet garde la liste. L'API accepte le modèle `country-house`, que prennent les jardins
d'exemple (API et base locale). Changer de thème en cours de route recolore aussi l'en-tête et la
barre d'onglets.
L'aperçu de Réglages est retiré. Vérifié en mode web, vue mobile, en clair et en sombre ; **pas
encore sur téléphone** (fluidité du pincement avec Skia, poids de l'APK). Il faut recréer la
base de dev pour avoir le nouveau modèle.

### Avant, le 22/10/2026

**La carte passe à Skia.** À la demande de Maxime, la carte est rendue par Skia, net à tout
zoom, et non plus par react-native-svg, qui est retiré. Coût : environ 4 Mo de plus sur l'APK, et
`canvaskit.wasm` (3,2 Mo en gzip) téléchargé sur le web, copié dans `public/` par le script
`postinstall`. Vérifié dans le navigateur ; pas encore sur téléphone. Voir la
[décision](docs/etude-carte-potager.md#essai-du-2110--décision).

**Carte du jardin : visuels et essai technique (étapes 1 et 3 de l'[étude](docs/etude-carte-potager.md)).**
Deux scènes modèles sont dessinées dans l'app, dans la projection de l'étude : la **maison de
campagne** (`country-house`), retenue par Maxime pour le MVP, et la maison mitoyenne
(`terraced-long`). Chacune a ses 9 emplacements (verger, petits fruits, potager et parcelles 1 à 4,
serre, bois de chauffage), tout son décor autour (voisins, route, champs, haies) et sa nuit
(fenêtres et lampes allumées, lucioles). On les voit depuis Réglages, « Aperçu de la carte ». Les
étiquettes signalent ce qui est cliquable, et toucher un emplacement le met en évidence. On peut
pincer, glisser et double-toucher, dans les limites du décor. Aucune modification de l'API ; la clé `country-house` reste à ajouter au catalogue `GardenLayouts`.
Vérifié en mode web, vue mobile, en clair et en sombre ; pas encore sur téléphone.

### Avant, le 21/10/2026

**Architecture des données tranchée : local d'abord.** Les données vivront sur le téléphone, dans
une base SQLite (`expo-sqlite`), sans serveur ni compte. Résultat : 0 €/mois, une app qui marche
hors connexion, aucune donnée collectée. Arbitrages de Maxime : hors connexion avant le partage en
famille, budget nul, le .NET n'est pas une contrainte, publication pour la famille d'abord. La
logique métier passera en TypeScript, avec les tests C# pour spécification, puis l'API .NET sera
retirée. La migration se fait en sept PR, l'app restant utilisable à chacune, à commencer après
l'étape en cours de la carte et avant les notifications. La synchronisation (foyer) se décidera
plus tard. Voir l'[étude](docs/etude-architecture-donnees.md). Aucun code n'a changé.

**Carte du jardin, étape 2 : l'API.** `GET` et `PUT /api/garden/map` (le `PUT` remplace le modèle
et les affectations en une transaction), `Garden.MapLayout` et la table `GardenMapSlot`
(migration `AddGardenMap`), catalogue `GardenLayouts` avec le modèle `terraced-long` et ses clés
d'emplacement (`orchard`, `small-fruit`, `vegetable`, `bed-1` à `bed-4`, `greenhouse`,
`firewood`). Le jardin d'exemple est posé sur la carte. Un espace archivé ou dont le type change
quitte la carte. Types du front régénérés ; reste à écrire le hook `useGardenMap()` (étape 4).
Choix de détail : [étude, « Tranché à l'étape 2 »](docs/etude-carte-potager.md#tranché-à-létape-2-api).
Il faut recréer la base de dev (aucune donnée réelle).

### Avant, le 20/10/2026

**Premiers retours d'usage sur téléphone pris en compte.** Les fiches (espace, zone, plante, tas
de bois) passent en onglets : l'en-tête (nom, type, informations clés) reste en place, et
l'on choisit Tâches · Contenu (ou Plantes, Tas de bois) · Journal · Infos (détails, Modifier,
Archiver, Supprimer). Les lignes de tâche sont plus basses, le bouton « Fait » garde une large
zone de toucher. Sur la fiche d'une plante ou d'un tas, ses propres tâches viennent d'abord ;
celles de sa zone et de son espace suivent, repliées, sous « Valent aussi pour cette plante »,
avec leur nombre et ce qui presse. « Ajouter une tâche à cette plante » vise la plante. Sur un
espace ou une zone, les tâches de leurs éléments sont repliées de la même façon. Vraie page
Réglages (roue de l'en-tête du Jardin) : nom du jardin modifiable, thème, version de l'app.
Vérifié en mode web avec l'API, en clair et en sombre ; pas encore sur téléphone.

**Tests automatiques du front.** `npm --prefix jardo-app test` (jest-expo et React Native Testing
Library, API simulée au niveau de `fetch`) couvre les dates et le vocabulaire du domaine, le client
API, les écrans Aujourd'hui (sections, état vide, « Fait » optimiste et annulable) et Jardin
(espaces, pastille de tâches, archives), l'erreur de validation d'un formulaire sous son champ et
le refus d'une date future par `DateField`. Lancés par le job Front de la CI. Comment en écrire :
[docs/front-architecture.md](docs/front-architecture.md#tests).

**MVP du front terminé.** Réglage d'apparence Système, Clair ou Sombre, mémorisé sur l'appareil
(roue dans l'en-tête du Jardin). « Fait » s'annule pendant quelques secondes, ce qui supprime
l'entrée notée ; un appui long sur « Fait » permet de préciser un jour passé et une note.
Journal filtrable par espace et par type. Espaces et éléments archivés visibles à la demande,
puis désarchivables. Changement de type d'un espace et déplacement d'un élément vers une autre
zone vérifiés, depuis les formulaires de modification. Types de tâche proposés selon la cible.
L'API renvoie le type de l'élément ciblé (`itemKind`) avec les tâches et le journal, et « Fait »
renvoie l'entrée notée. Vérifié en mode web avec l'API, en clair et en sombre.

**Socle du nouveau front livré (B1).** L'app a changé de visage : trois onglets Jardin (accueil,
liste des espaces avec leurs tâches dues) · Aujourd'hui (en retard, aujourd'hui, cette semaine,
« Fait » optimiste, « Rien à faire aujourd'hui 🌱 ») · Journal (chronologie par jour). Détail
d'un espace, d'une zone, d'une plante et d'un tas de bois ; six formulaires simples en modale
(espace, zone, plante, tas de bois, intervention, tâche) ; sélecteur de date Android et web.
Types du front générés depuis le Swagger. Vérifié en mode web, en clair et en sombre.

**Test sur téléphone préparé** (Expo Go, même Wi-Fi) : profil de lancement API `lan`, URL de
l'API déduite de l'hôte Metro, guide et commandes pare-feu dans le
[README de jardo-app](jardo-app/README.md#tester-sur-téléphone). Pas encore testé sur un vrai
téléphone (sélecteur de date Android à vérifier).

**Étude de la carte du jardin validée** ([`docs/etude-carte-potager.md`](docs/etude-carte-potager.md),
avec un prototype cliquable). Scène modèle « maison mitoyenne », espaces cliquables (serre
comprise), ni liste ni voyant, nuit en mode sombre ; rendu recommandé avec Skia, à confirmer
par un essai sur téléphone. Données propres à la carte dans une table `GardenMapSlot`. Réalisation en phase 6,
en six étapes.

**Vision produit arrêtée.** Jardo passe du suivi d'arrosage à la gestion du jardin :
[`docs/vision-produit.md`](docs/vision-produit.md) et proposition de modèle
[`docs/modele-domaine.md`](docs/modele-domaine.md) (jardin, espaces typés, zones, éléments,
journal d'interventions, tâches). L'API l'implémente en entier, le front en a le socle.

**Backend `Jardo.Api` : migration vers le nouveau modèle terminée (4 étapes sur 4).**
- ASP.NET Core (.NET 10) + EF Core + SQLite, tests dans `Jardo.Api.Tests`.
- Étape 1, jardin et espaces : un jardin unique (créé par la migration), des espaces typés
  (potager, verger, petits fruits, serre, bois de chauffage) archivables, des zones rattachées à un
  espace, et `Plant` devenue sous-type de `GardenItem` (TPH) avec variété, quantité et unité,
  dates de semis et de plantation ; une plante est un sujet seul ou un groupe de sujets
  identiques (« 3 pommiers Golden »). Règles : zone du même espace que l'élément, pas de plante
  dans un espace bois de chauffage, quantité positive et entière en pieds, noms uniques
  (espace dans le jardin, zone dans l'espace).
  Endpoints `/api/garden`, `/api/spaces`, `/api/spaces/{id}/zones`, `/api/zones/{id}`,
  `/api/plants?spaceId=&zoneId=`. Le seeder crée un jardin d'exemple complet.
- Étape 2, journal d'interventions unifié : `JournalEntry` remplace arrosages et observations.
  Onze types (arrosage, semis, plantation, taille, traitement, fertilisation, récolte,
  observation, apport et consommation de bois, autre), champs facultatifs contrôlés selon le
  type (quantité pour la récolte et le bois, en stères pour le bois ; hauteur ; problème et
  traitement), date jamais future. Cible : un espace, et une zone ou un élément de cet espace,
  cohérence vérifiée ; les entrées d'un élément le suivent quand il est déplacé. Règle tranchée :
  une intervention sur une zone ou un espace vaut pour les éléments qu'ils contiennent
  ([détail](docs/modele-domaine.md#journalentry-intervention)). Endpoint `/api/journal` (lecture
  pour le jardin ou une cible, filtre par types, correction, suppression).
- Étape 3, tâches : `GardenTask` sur la même cible que le journal, un type d'intervention, un
  titre facultatif et un rythme (tous les N jours, chaque année à partir d'une date, une seule
  fois). L'échéance est calculée à la lecture par `DueDateCalculator`, à partir du journal et
  selon la même règle zone ou espace → éléments ; voyant `Ok` / `DueSoon` / `Overdue` avec jours
  de retard sur toute tâche. Cas annuel tranché : ce qui est fait jusqu'à 30 jours avant la date
  compte pour l'année ([détail](docs/modele-domaine.md#gardentask-tâche)). L'arrosage devient
  une tâche : `WateringIntervalDays`, `GET /api/watering/needed` et les raccourcis d'arrosage
  disparaissent. Endpoints `/api/tasks` (CRUD, lecture par cible), `/api/tasks/due?horizon=Today|Week`
  (écran Aujourd'hui), `POST /api/tasks/{id}/done` (« Fait » : note au journal et renvoie la
  tâche recalculée) ; `dueTaskCount` sur chaque espace pour la liste du Jardin.
- Étape 4, bois de chauffage : `WoodPile`, sous-type de `GardenItem`, accepté dans un espace
  bois de chauffage seulement (essence, volume initial en stères, longueur des bûches, coupe,
  séchage en mois). Le stock restant (volume initial, plus les apports, moins les consommations
  du journal qui visent le tas) et l'état de séchage (en séchage ou prêt, avec la date) sont
  calculés à la lecture par `WoodPileCalculator`, jamais stockés ; un stock négatif est refusé à
  toute écriture ([détail](docs/modele-domaine.md#gardenitem-élément-suivi)). Endpoints
  `/api/wood-piles` (CRUD, archivage, liste par espace). Journal et tâches fonctionnent sur un
  tas sans code propre.
- Le seeder produit quelques semaines de journal (arrosages de zones et d'espaces, semis,
  plantations, taille du verger, récoltes, oïdium constaté puis traité) et seize tâches :
  arrosages de cultures, de parcelles et d'une plante de verger, désherbage, taille d'hiver,
  compost annuel, traitement à renouveler, plantation faite ; les trois voyants y figurent. Trois tas
  de bois : un chêne sec en cours d'usage, un hêtre en séchage avec sa tâche « rentrer le bois », un
  bouleau épuisé et archivé.
- Pour le front : `itemKind` (`Plant` ou `WoodPile`) dans les DTOs de tâche et de journal, et
  « Fait » (`POST /api/tasks/{id}/done`) renvoie la tâche recalculée avec l'entrée notée, dont
  la suppression annule le « Fait ». Le journal n'est pas paginé.
- Contrat Swagger exact, pour générer les types du front : références non nulles, enums
  nullables, toutes les propriétés des réponses déclarées obligatoires
  (`ResponsePropertiesRequiredFilter`).
- Commentaires pédagogiques retirés : seuls restent ceux qui expliquent une décision non
  évidente. README recentré sur le produit.

**Front `jardo-app` : MVP en place sur le nouveau modèle.**
- Expo SDK 57 (React Native + TypeScript), Expo Router, TanStack Query.
- Contrats : types générés depuis le Swagger par `@hey-api/openapi-ts` (`openapi-typescript`
  exige TypeScript 5) dans `src/api/generated/`, régénérés par `npm run api:types`, API démarrée.
- Données : client `fetch` (`ApiError`, ProblemDetails), hooks TanStack Query pour jardin,
  espaces, zones, plantes, tas de bois, journal (filtres par cible et par type), tâches, tâches
  dues (aujourd'hui ou semaine) et « Fait ». Invalidations par famille : un « Fait » recharge
  tâches dues, journal, compteurs des espaces et stock des tas.
- Écrans : onglets Jardin · Aujourd'hui · Journal (Ionicons contour), fiches espace, zone,
  plante, tas de bois en onglets (tâches avec « Fait », celles héritées ou contenues repliées,
  éléments groupés par zone, journal, infos), formulaires en modale, page Réglages. Les anciens
  écrans (À arroser · Zones · Plantes) sont supprimés.
- Sélecteur de date `DateField` : calendrier natif d'Android (`@react-native-community/datetimepicker`,
  inclus dans Expo Go), `<input type="date">` sur le web, option « pas de date future ».
  Non testé sur téléphone.
- Charte v2 validée le 19/10 ([`docs/charte-graphique.md`](docs/charte-graphique.md)) : verts en
  clair, sarcelle en sombre, police Nunito. Appliquée au thème : toute l’app
  en profite sans toucher aux écrans.
- Icône et splash faits : pousse en pot sur fond crème, icône adaptative Android avec
  version monochrome, splash clair et sombre, favicon. Sources SVG dans `jardo-app/assets/source/`.
- Fondations UI : thème clair / sombre qui suit le téléphone ou le choix fait dans les
  réglages (`src/theme/`, `useTheme`, `createStyles`), échelle typographique, composants de base
  découpés dans `src/components/ui/`, dépendances inutiles du template retirées.
- Maquettes v2 et Design System (Claude Design) antérieurs à la charte v2 : non validés. Boutons,
  icône, splash et « une interface plus vivante » sont repris en phase 6.
- Écrans du MVP faits ([`docs/front-ecrans.md`](docs/front-ecrans.md)). Restent :
  - Jardin : la carte isométrique (phase 6) ;
  - Journal : chargement progressif. L'API renvoie tout le journal d'un coup : il faudrait
    d'abord une pagination côté API (un curseur sur la date et l'identifiant, par exemple) ;
  - Zone et fiches : déplacer un élément vers un autre espace, archiver depuis la liste ;
  - Formulaires : contrôles locaux plus fins.
- Pas de tests.

**CI** : GitHub Actions (`.github/workflows/ci.yml`) sur chaque PR vers `main` et chaque push
sur `main`. Job API (build + tests) et job front (lint + typecheck), lancés selon les fichiers
modifiés ; un job ignoré est « skipped », la PR reste fusionnable.

**Organisation** : une session Claude par tâche, sur sa propre branche, livrée par PR ;
une conversation « QG » planifie, rédige les prompts et relit les PR.

## Feuille de route

**Fait.** L'app locale sur le téléphone, le jardin et ses espaces, le journal, les tâches, la carte
isométrique et son assistant, le design « jardin dessiné », la météo, les rappels locaux, la sauvegarde
et le catalogue d'espèces complet (63 fiches, Conseils, climat, rappels proposés).

**Avant la V1 pour les testeurs, dans l'ordre :**

1. **Premier APK sur un vrai téléphone**, le plus gros risque : rien n'a encore tourné sur un appareil.
   Maxime crée son compte Expo ([guide](docs/guide-apk-test.md)), puis on corrige ce qu'on découvre.
2. **La relecture du catalogue** par un jardinier, et les décisions de
   [l'étude du catalogue](docs/etude-catalogue-especes.md), fusionné sans cette relecture.

Fait depuis : le thème de nuit Lanterne, l'audit de sécurité et ses correctifs, la fiabilité des écritures,
le parcours du testeur.

Les testeurs sont des proches : ils reçoivent l'APK par lien, sans compte Play et sans rien payer.

**Avant le Play Store :**

- **Le légal** ([étude](docs/etude-legale.md#7-à-faire-dans-lordre)) : statut professionnel ou non,
  politique publiée, lien dans l'app, vérification des permissions sur l'APK.
- **Le compte Google Play** et le test interne.

**Ensuite :**

- Le test fermé (12 testeurs pendant 14 jours), puis la fiche publique et sa relecture par un juriste.
- Selon les retours : photos, récoltes chiffrées, grille de plantation, foyer partagé, iOS.

## À décider

- **Le seuil de la note de gel** : 1 °C, car la prévision donne la température à 2 m du sol, et une
  gelée blanche est possible dès 1° annoncé. 0° serait moins bavard mais raterait ces gelées, 2°
  préviendrait plus souvent. Option : ne l'afficher qu'au printemps et à l'automne.

- **Quel modèle payant ?** Maxime veut gagner de l'argent si l'app marche, par exemple une version
  gratuite limitée et une version premium. Le modèle se choisira après les retours des testeurs.
  Avant le compte Play, faire trancher le statut « professionnel » : un compte personnel affiche alors
  son adresse et son téléphone. Voir l'[étude légale](docs/etude-legale.md#une-offre-payante).

- **Météo pour une version commerciale.** L'API gratuite d'Open-Meteo exclut les apps avec
  abonnement ou publicité. Avant une telle version : un abonnement Open-Meteo (API Standard, environ
  29 $ par mois, avec une clé qu'il faudra protéger, sans doute par un relais) ou une autre source,
  par exemple Météo-France, sous Licence Ouverte. Voir les
  [conditions](docs/front-architecture.md#conditions-dutilisation-dopen-meteo).

- **E-mail pro dans l'historique Git.** Le dépôt est public et ses premiers commits portent
  l'adresse professionnelle. Réécrire l'historique ne suffit pas : deux commits orphelins depuis le force-push du
  17/10/2026 se lisent encore, et les `refs/pull/*` restent. Voir [l'audit](docs/audit-securite.md#ce-que-maxime-doit-décider).

- **Protéger `main`.** Aucune règle ne protège la branche, et des agents y travaillent avec un jeton aux droits
  étendus. Interdire le force-push, exiger la CI, et activer la double authentification sur GitHub et Expo :
  voir [l'audit](docs/audit-securite.md#ce-que-maxime-doit-décider).
