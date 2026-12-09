// Navigation du profil : la radio et l'audio restent les mêmes objets DOM.
const profil=document.getElementById('profile-view');
const retourProfil=document.getElementById('profile-back');
const masqueProfil=document.getElementById('profile-wipe');
let profilEnTransition=false;
function transitionProfil(ouvrir,vue="profil"){
  if(profilEnTransition)return;
  profilEnTransition=true;
  // Pendant le balayage, préparer les visuels de la vue choisie uniquement.
  if(ouvrir){
    const viewId={profil:'profile',competences:'skills',parcours:'journey',projets:'projects',veille:'watch',contact:'contact'}[vue];
    document.querySelectorAll(`#${viewId}-view img[loading="lazy"]`).forEach(img=>{
      if(!img.closest('#watch-detail,#tv-detail'))img.loading='eager';
    });
  }
  document.body.classList.add('profile-transition');
  const duree=reducedMotion.matches?0:340;
  if(duree)masqueProfil.hidden=false;
  setTimeout(()=>{
    document.body.classList.toggle('profile-active',ouvrir);
    const competences=document.getElementById("skills-view");
    const modeSkills=ouvrir&&vue==="competences";
    const modeJourney=ouvrir&&vue==="parcours";
    const modeProjects=ouvrir&&vue==="projets";
    const modeContact=ouvrir&&vue==="contact";
    document.body.classList.toggle("contact-active",modeContact);
    document.getElementById("contact-view").hidden=!modeContact;
    const modeWatch=ouvrir&&vue==="veille";
    document.body.classList.toggle("watch-active",modeWatch);
    document.getElementById("watch-view").hidden=!modeWatch;
    if(modeWatch)demarrerGarage();else arreterGarage();
    document.body.classList.toggle("projects-active",modeProjects);
    document.getElementById("projects-view").hidden=!modeProjects;
    const journey=document.getElementById("journey-view");
    document.body.classList.toggle("journey-active",modeJourney);
    journey.hidden=!modeJourney;
    if(modeJourney)demarrerParcours();else arreterParcours();
    document.body.classList.toggle("skills-active",modeSkills);
    profil.hidden=!ouvrir||modeSkills||modeJourney||modeProjects||modeWatch||modeContact;competences.hidden=!modeSkills;retourProfil.hidden=!ouvrir;
    competences.classList.toggle("skills-enter",modeSkills);
    document.title=ouvrir?(modeSkills?'SP4WN — Compétences':modeJourney?'SP4WN — Parcours':modeProjects?'SP4WN — Projets':modeWatch?'SP4WN — Veille':modeContact?'SP4WN — Contact':'SP4WN — Profil'):'SP4WN — Menu principal';
    clearSelection();
    window.scrollTo(0,0);
    if(ouvrir){if(!modeSkills&&!modeJourney&&!modeProjects&&!modeWatch&&!modeContact)profil.classList.add('profile-enter');else profil.classList.remove('profile-enter');retourProfil.focus({preventScroll:true});}
    else{profil.classList.remove('profile-enter');if(inputMode==='keyboard'){select(lastSelected);buttons[lastSelected].focus({preventScroll:true});}else retourProfil.blur();}
    if(!panel.hidden)placeRadio();
    setTimeout(()=>{masqueProfil.hidden=true;profilEnTransition=false;document.body.classList.remove('profile-transition');},duree?440:0);
  },duree);
}
function ouvrirProfil(){lastSelected=0;jouerSon('validation');transitionProfil(true);}
function ouvrirCompetences(){lastSelected=1;jouerSon('validation');transitionProfil(true,'competences');}
function fermerProfil(){if(profilEnTransition)return;jouerSon('fermeture');transitionProfil(false);}
retourProfil.addEventListener('click',fermerProfil);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.body.classList.contains('profile-active')&&panel.hidden&&!profilEnTransition){e.preventDefault();fermerProfil();}
});
// Les textes et les illustrations des passions peuvent être modifiés ici.
const passions=[
 {titre:'Guitare électrique',image:'beck-guitare.jpg',texte:'Le rock et la guitare électrique font partie de mon quotidien. J’aime découvrir de nouveaux morceaux et apprendre à les jouer.'},
 {titre:'Automobile & pilotage',image:'skyline-r34.jpg',texte:'Passionné d’automobile, de pilotage et de simracing, j’aime comprendre la mécanique et progresser sur les simulateurs de conduite.'},
 {titre:'Montage vidéo',image:'montage.webp',texte:'Le montage me permet de travailler le rythme, l’image et le son. J’aime transformer mes idées en créations visuelles.'},
 {titre:'Jeux & univers japonais',image:'rayquaza.png',texte:'Les jeux vidéo, les mangas et les anime nourrissent mon imagination. Leurs univers et leurs interfaces sont aussi une source d’inspiration pour mes projets.'},
 {titre:'Histoire',image:'histoire.webp',texte:'J’aime découvrir l’histoire, comprendre les événements et les contextes qui ont façonné le monde actuel.'}
];
const passionButtons=[...document.querySelectorAll('.passion-tab')];
const passionStage=document.getElementById('passion-stage');
let passionActive=0;
function afficherPassion(i,son=true){
 if(i===passionActive)return;passionActive=i;
 const p=passions[i];passionButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 passionStage.dataset.passion=i;
 const image=document.getElementById('passion-image');image.hidden=!p.image;if(p.image)image.src='assets/profil/'+p.image;
 document.querySelector('.passion-history').hidden=!!p.image;
 document.getElementById('passion-number').textContent=String(i+1).padStart(2,'0')+' / 05';
 document.getElementById('passion-title').textContent=p.titre;document.getElementById('passion-description').textContent=p.texte;
 passionStage.classList.remove('passion-change');void passionStage.offsetWidth;passionStage.classList.add('passion-change');
 if(son)jouerSon('navigation');
}
passionButtons.forEach((b,i)=>{b.addEventListener('click',()=>afficherPassion(i));b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')afficherPassion(i);});b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=(i+(e.key==='ArrowRight'?1:-1)+5)%5;afficherPassion(n);passionButtons[n].focus();}});});
