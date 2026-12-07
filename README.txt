SP4WN — Menu principal / Radio V5 + intro V1

Ouvrir index.html après extraction du ZIP (WinRAR). Tous les fichiers sont locaux.

AJOUTER TES MUSIQUES (propriétaire du site uniquement)
1. Dépose tes MP3 dans assets/music/.
2. Lance actualiser-playlist.bat sous Windows, ou modifie playlist.js à la main.
   Si PowerShell est bloqué par ta configuration, utilise la méthode manuelle.
3. Recharge index.html. Les morceaux apparaissent dans la radio.
Exemple : { title: "Titre", artist: "Artiste", src: "assets/music/titre.mp3" },
Le navigateur ne peut pas énumérer tout seul le dossier du site ; playlist.js est son catalogue.
Utilise des morceaux et des effets sonores dont tu as les droits de diffusion.
Sept MP3 fournis, dont Color Your Night en premier. Volume musical initial : 25 %. Le lecteur tente de démarrer automatiquement. Si le navigateur le bloque, il démarre au premier clic ou à la première touche autorisée. Le bouton Lecture fonctionne aussi directement. Les choix de volume sont mémorisés après réglage.

RADIO : pause/lecture/précédent/suivant en bas, sans ouvrir le panneau.
Le panneau contient la playlist, la position, la répétition et le volume de la musique.
La piste continue lors de l'ouverture/fermeture du panneau et des aperçus.
Les effets de navigation sont à 18 %, modifiables dans script.js ; aucun réglage d'effets côté visiteur.

CODE : index.html = structure ; style.css sections 10/11 = animations et mini-radio ;
script.js = navigation et effets ; radio.js = lecteur ; playlist.js = catalogue des MP3.
Le dessin du personnage et les éléments graphiques validés sont inchangés.
Les vues restent des aperçus ; les transitions des véritables vues restent à développer.

NAVIGATION : aucun bouton blanc au repos à la souris ; sélection au clavier jusqu’à un clic ailleurs, un déplacement de souris hors du menu ou Échap.

INTRO : écran-titre HTML/CSS, clic ou touche pour entrer et lancer Color Your Night. Transition de 2,45 secondes, Échap pour passer. Une fois par session ; ajoute ?intro=1 à index.html pour la rejouer. intro.css = animations, intro.js = orchestration. Les préférences de réduction des animations sont respectées.

MENU VIVANT — corrections après Intro V1
- Les boutons .menu-item gardent une zone cliquable fixe ; leur enfant .menu-art porte le mouvement et les effets graphiques.
- motion.css rassemble les animations du décor et du bouton CV.
- assets/motifs/ contient les dix nouveaux motifs détourés (recadrés sans changer le dessin). Seule l’étoile supplémentaire est affichée sur le menu ordinateur. Le skateur, les éclairs et les autres motifs sont réservés aux futures vues.
- Le mode « réduire les animations » du système désactive les nouveaux mouvements décoratifs.
- Intro, radio et playlist restent inchangées.

MOTION V3 — curseur et identité
- Deux curseurs PNG (normal et action), dessinés pour le thème. Le curseur natif reste disponible en secours.
- Favicon généré à partir du logo original SP4WN (PNG et ICO).
- Le prénom et le nom bougent légèrement et séparément ; le personnage effectue un mouvement vertical de 5 px après l'intro. Réglages dans motion.css, sections 16 et 17.

PROFIL V1
- Le bouton Profil ouvre une vraie vue interne ; Retour au menu ou Échap la ferme.
- index.html : texte de présentation et structure du profil.
- profile.css : design et animations de la vue.
- profile.js : navigation et textes des cinq passions.
- assets/profil/ : portrait validé et illustrations récupérées de l'ancien portfolio.
- La radio est commune au menu et au profil ; les autres vues restent des aperçus.

RESPONSIVE V1 — menu + profil
- responsive.css : dimensions selon largeur et hauteur de la fenêtre, mode compact ordinateur, grille adaptée aux tablettes/téléphones.
- script.js : le dock radio réserve sa place dans la mise en page ordinateur, au lieu de déplacer la navigation hors de la fenêtre.
- Les fenêtres très petites peuvent défiler verticalement pour garder toutes les commandes accessibles. Le menu n'est pas réduit uniformément par un zoom global.

COMPÉTENCES — SKILL DECK V1
Les 11 technologies sont regroupées par usage. Modifier les textes dans skills.js,
l'ordre des cartes dans index.html et la présentation dans skills.css.
Les logos sont dans assets/competences ; les deux nouveaux motifs dans assets/motifs.

PARCOURS : journey.css et journey.js ; assets/parcours contient les décors SVG et logos. Les sons du métro ne sont pas encore fournis.
