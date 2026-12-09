// Skill Deck : modifier les textes et exemples ici. Pas de pourcentages arbitraires.
const skillData={
 php:{name:'PHP',description:'Un langage côté serveur pour créer des pages dynamiques et traiter les données d’une application web.',practice:'En BTS, je travaille avec les formulaires, la programmation orientée objet, PDO et l’organisation du code selon le modèle MVC.',tags:['POO','PDO','MVC']},
 laravel:{name:'Laravel',description:'Un framework PHP qui facilite la création et la structuration d’applications web.',practice:'Je découvre Laravel en cours : les routes, les contrôleurs, les modèles Eloquent et les migrations pour gérer les données.',tags:['En apprentissage','Routes','Eloquent']},
 sql:{name:'SQL',description:'Un langage pour interroger et organiser des bases de données relationnelles.',practice:'Je crée des tables, réalise des requêtes avec des jointures et manipule les données nécessaires aux applications web.',tags:['SELECT','Jointures','CRUD']},
 html:{name:'HTML',description:'Le langage de balisage qui structure le contenu d’une page web.',practice:'Je construis des pages avec des sections, des formulaires et des éléments sémantiques pour organiser le contenu.',tags:['Structure','Formulaires','Sémantique']},
 css:{name:'CSS',description:'Le langage de mise en forme qui donne une identité visuelle aux interfaces web.',practice:'Je travaille la mise en page, les styles et l’adaptation des interfaces aux différentes tailles d’écran.',tags:['Flexbox','Grid','Responsive']},
 javascript:{name:'JavaScript',description:'Un langage de programmation qui permet de rendre les pages web dynamiques et interactives.',practice:'Je commence à apprendre JavaScript : les bases du langage, la manipulation du DOM et les événements pour créer des interactions sur une page web.',tags:['En apprentissage','DOM','Événements']},
 java:{name:'Java',description:'Un langage de programmation orienté objet, utilisé notamment pour développer des applications.',practice:'Je suis en train d’apprendre ses bases, la création de classes, les objets et les méthodes.',tags:['En apprentissage','Classes','Objets']},
 python:{name:'Python',description:'Un langage polyvalent, particulièrement accessible pour apprendre l’algorithmique.',practice:'Je l’utilise pour les exercices de programmation, les scripts et la manipulation de données simples.',tags:['Algorithmique','Scripts','Fonctions']},
 git:{name:'Git',description:'Un outil de gestion de versions qui conserve l’historique des modifications du code.',practice:'Je découvre et utilise les commandes de base pour suivre l’évolution de mes fichiers et de mes projets.',tags:['Versions','Commits','Branches']},
 github:{name:'GitHub',description:'Une plateforme pour héberger et partager des dépôts Git.',practice:'Je l’utilise pour centraliser mes projets et retrouver le code source de mes travaux.',tags:['Dépôts','Partage','Code source']},
 jetbrains:{name:'JetBrains',description:'Une famille d’environnements de développement intégrés adaptés à différents langages.',practice:'J’apprécie leurs outils pour écrire, organiser et parcourir mon code pendant les projets et les exercices.',tags:['IDE','Navigation','Développement']},
 sublime:{name:'Sublime Text',description:'Un éditeur de code léger et rapide pour travailler sur différents types de fichiers.',practice:'Je l’utilise notamment pour éditer des fichiers et écrire du code web ou des scripts.',tags:['Éditeur','HTML / CSS','Scripts']}
};
const skillCards=[...document.querySelectorAll('.skill-card')];
let currentSkill='php';
function showSkill(id, sound=true){
 const index=skillCards.findIndex(b=>b.dataset.skill===id);if(index<0)return;
 const card=skillCards[index], data=skillData[id], changed=currentSkill!==id;currentSkill=id;
 skillCards.forEach(b=>b.setAttribute('aria-pressed',String(b===card)));
 document.getElementById('skill-category').textContent=card.closest('.skills-group').querySelector('h2').textContent;
 document.getElementById('skill-count').textContent=String(index+1).padStart(2,'0')+' / '+skillCards.length;
 const showcase=document.getElementById('skill-showcase');showcase.dataset.skill=id;
 document.getElementById('skill-logo').src=card.querySelector('img').src;
 document.getElementById('skill-name').textContent=data.name;
 document.getElementById('skill-description').textContent=data.description;
 document.getElementById('skill-practice').textContent=data.practice;
 document.getElementById('skill-tags').replaceChildren(...data.tags.map(t=>{const el=document.createElement('span');el.textContent=t;return el;}));
 if(changed){[showcase,document.getElementById('skill-copy')].forEach(el=>{el.classList.remove('skill-change');void el.offsetWidth;el.classList.add('skill-change');});if(sound)jouerSon('navigation');}
}
skillCards.forEach((card,i)=>{
 card.addEventListener('click',()=>showSkill(card.dataset.skill));
 card.addEventListener('keydown',e=>{
  const directions=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];if(!directions.includes(e.key))return;e.preventDefault();
  let next=i;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')next=(i+(e.key==='ArrowRight'?1:-1)+skillCards.length)%skillCards.length;
  else{const groups=[...document.querySelectorAll('.skills-group')],group=card.closest('.skills-group'),row=groups.indexOf(group),col=[...group.querySelectorAll('.skill-card')].indexOf(card),target=[...groups[(row+(e.key==='ArrowDown'?1:-1)+groups.length)%groups.length].querySelectorAll('.skill-card')];next=skillCards.indexOf(target[Math.min(col,target.length-1)]);}
  skillCards[next].focus({preventScroll:true});showSkill(skillCards[next].dataset.skill);
 });
});
showSkill('php',false);
