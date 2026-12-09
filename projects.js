// SP4WN TV — données des projets. Le lecteur radio est indépendant de cette vue.
const tvChannels=[
 {name:'Jeu vidéo 2D',short:'GODOT',kind:'PROJET SCOLAIRE',state:'EN DÉVELOPPEMENT',description:'Un jeu de plateforme et de tir en 2D, développé en équipe dans une ambiance sombre et rétro. L’objectif : le rendre jouable dans un navigateur.',tags:['Godot','GDScript'],image:'assets/projets/godot-slate.webp',detail:'Projet scolaire réalisé à trois. Le jeu mêle déplacements, combat et exploration dans un univers dark fantasy. Le prototype est en cours de développement. Les captures de gameplay seront ajoutées lorsque le jeu sera plus avancé.',tasks:['Développer les mécaniques de déplacement et de tir en GDScript.','Travailler sur les collisions, les projectiles et la lampe torche.','Préparer une version jouable dans le navigateur.']},
 {name:'Nightfall Runner',short:'NIGHTFALL',kind:'PROJET PERSONNEL',state:'EN PRÉPARATION',description:'Un projet de jeu personnel sur Roblox, encore dans ses premières phases de conception.',tags:['Roblox Studio'],image:'assets/projets/nightfall.webp',detail:'Nightfall Runner est un projet personnel encore à ses débuts. Le visuel présente la direction envisagée, et non un jeu terminé.',tasks:['Définir l’univers et les mécaniques du jeu.','Expérimenter la création d’un environnement dans Roblox Studio.']},
 {name:'Video Edits',short:'VIDEO EDITS',kind:'PROJET PERSONNEL',state:'EN COURS',description:'Je réalise régulièrement des montages vidéo par plaisir. À long terme, je souhaite créer un site pour rassembler toutes mes vidéos.',tags:['Montage vidéo','Développement web'],image:'assets/profil/montage.webp',detail:'Le montage vidéo est une passion que je pratique régulièrement sur mon temps libre. Mon objectif à long terme est de créer un site personnel qui regroupera toutes mes vidéos.',tasks:['Réaliser de nouveaux montages vidéo.','Créer à terme un site pour réunir mes créations.']}
];
const tvTrack=document.getElementById('tv-track'),tvReel=document.getElementById('tv-reel'),tvScreen=document.getElementById('tv-screen'),tvDetail=document.getElementById('tv-detail');
let tvCenter=0,tvSelected=0,tvSliding=false,tvPreviousFocus=null;
// Son d’allumage : seulement le premier effet du fichier fourni, sans extinction.
// Utilise le même canal d’effets que le menu, indépendamment de la radio.
sons.television=new Audio('assets/audio/tv-power-on.mp3');
sons.television.preload='auto';sons.television.volume=.25;
const tvMod=i=>(i%tvChannels.length+tvChannels.length)%tvChannels.length;
const tvNumber=i=>String(i+1).padStart(2,'0');
const tvArt=i=>`assets/projets/crt-channel-${i+1}.webp`;
// Précharge uniquement les petits visuels du sélecteur, pas de bibliothèque externe.
for(let i=0;i<tvChannels.length;i++){const image=new Image();image.src=tvArt(i);}
function tvRenderReel(){
 tvTrack.replaceChildren();
 // Les deux postes hors champ servent de réserve pour une boucle sans coupure.
 for(let position=-2;position<=2;position++){
  const index=tvMod(tvCenter+position),channel=tvChannels[index],b=document.createElement('button');
  b.type='button';b.className='tv-channel';b.dataset.channel=index;b.dataset.position=position;b.style.setProperty('--position',position);b.setAttribute('aria-label',`Chaîne ${index+1} : ${channel.name}`);b.setAttribute('aria-pressed',String(index===tvSelected));
  if(Math.abs(position)>1){b.tabIndex=-1;b.setAttribute('aria-hidden','true');}
  b.innerHTML=`<span class="tv-mini"><img src="${tvArt(index)}" alt=""><img class="tv-mini-frame" src="assets/projets/crt-frame.webp" alt=""><span class="tv-mini-label"><b>0${index+1}</b><span>${channel.short}</span></span></span>`;
  b.addEventListener('click',()=>{if(!tvSliding)tvGoTo(index);});tvTrack.append(b);
 }
}
function tvSelect(i,sound=true){
 i=tvMod(i);const changed=i!==tvSelected;tvSelected=i;const c=tvChannels[i];
 tvTrack.querySelectorAll('.tv-channel').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.channel)===i)));
 const info=document.querySelector('.tv-info');
 for(const [id,value] of Object.entries({'tv-number':`CH. ${tvNumber(i)}`,'tv-kind':c.kind,'tv-state':c.state,'tv-name':c.name,'tv-description':c.description,'tv-live-name':c.name.toUpperCase(),'tv-guide-number':`${tvNumber(i)} / 03`}))document.getElementById(id).textContent=value;
 const picture=document.getElementById('tv-picture');picture.src=tvArt(i);picture.alt=i===0?'Présentation provisoire du jeu Godot':i===1?'Visuel du projet Nightfall Runner':'Illustration de montage vidéo';
 document.getElementById('tv-tags').replaceChildren(...c.tags.map(t=>{const el=document.createElement('span');el.textContent=t;return el;}));
 if(changed&&!reducedMotion.matches){tvScreen.classList.remove('tuning');info.classList.remove('tv-change');void tvScreen.offsetWidth;tvScreen.classList.add('tuning');info.classList.add('tv-change');}
 if(changed&&sound)jouerSon('television');
}
// Une seule sélection : le poste actif est toujours au centre après le mouvement.
// Les zones cliquables restent stables pendant la transition ; pas de sélection au survol.
function tvGoTo(index){
 if(tvSliding)return;
 index=tvMod(index);
 if(index===tvCenter){tvSelect(index);return;}
 const direction=tvMod(index-tvCenter)===1?1:-1;
 tvScroll(direction);
}
function tvScroll(direction){
 if(tvSliding)return;
 tvSliding=true;
 const nextCenter=tvMod(tvCenter+direction),distance=tvReel.clientWidth/3;
 const hadFocus=tvTrack.contains(document.activeElement);
 tvSelect(nextCenter);
 const finish=()=>{
  if(!tvSliding)return;
  tvCenter=nextCenter;tvRenderReel();tvSliding=false;
  if(hadFocus)tvTrack.querySelector('[data-position="0"]')?.focus({preventScroll:true});
 };
 if(reducedMotion.matches){finish();return;}
 // Déplacement et variations de taille synchronisés sans recalcul de mise en page.
 const timing={duration:390,easing:'cubic-bezier(.22,.75,.22,1)'};
 const anim=tvTrack.animate([{transform:'translateX(0px)'},{transform:`translateX(${-direction*distance}px)`}],timing);
 for(const b of tvTrack.children){
  const p=Number(b.dataset.position),next=p-direction;
  const scale=x=>x===0?1:.78,rotate=x=>x<0?-6:x>0?5:0,raise=x=>x===0?-5:x<0?5:-2;
  const pose=x=>`translateY(${raise(x)}px) scale(${scale(x)}) rotate(${rotate(x)}deg)`;
  b.firstElementChild.animate([{transform:pose(p)},{transform:pose(next)}],timing);
 }
 anim.onfinish=finish;anim.oncancel=finish;
}
document.getElementById('tv-up').onclick=()=>tvScroll(-1);document.getElementById('tv-down').onclick=()=>tvScroll(1);
let tvWheelAt=0;tvReel.addEventListener('wheel',e=>{e.preventDefault();const now=performance.now();if(now-tvWheelAt<400||Math.abs(e.deltaY||e.deltaX)<3)return;tvWheelAt=now;tvScroll((Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)>0?1:-1);},{passive:false});
// Balayage tactile horizontal. Un déplacement volontaire ne déclenche pas la sélection.
let tvTouch=null,tvSwipe=false;tvReel.addEventListener('touchstart',e=>{tvTouch={x:e.touches[0].clientX,y:e.touches[0].clientY};tvSwipe=false;},{passive:true});tvReel.addEventListener('touchend',e=>{if(!tvTouch)return;const dx=e.changedTouches[0].clientX-tvTouch.x,dy=e.changedTouches[0].clientY-tvTouch.y;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){tvSwipe=true;tvScroll(dx<0?1:-1);setTimeout(()=>tvSwipe=false,350);}tvTouch=null;},{passive:true});tvReel.addEventListener('click',e=>{if(tvSwipe){e.stopImmediatePropagation();e.preventDefault();}},{capture:true});
function tvOpenDetail(){const c=tvChannels[tvSelected];tvPreviousFocus=document.activeElement;document.getElementById('tv-detail-title').textContent=c.name;document.getElementById('tv-detail-kicker').textContent=`CH. ${tvNumber(tvSelected)} / ${c.state}`;document.getElementById('tv-detail-text').textContent=c.detail;const img=document.getElementById('tv-detail-img');img.src=c.image;img.alt=c.name;document.getElementById('tv-detail-list').replaceChildren(...c.tasks.map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));tvDetail.hidden=false;jouerSon('validation');document.getElementById('tv-detail-close').focus();}
function tvCloseDetail(){if(tvDetail.hidden)return;tvDetail.hidden=true;jouerSon('fermeture');tvPreviousFocus?.focus({preventScroll:true});}
tvScreen.onclick=tvOpenDetail;document.getElementById('tv-detail-open').onclick=tvOpenDetail;document.getElementById('tv-detail-close').onclick=tvCloseDetail;tvDetail.addEventListener('click',e=>{if(e.target===tvDetail)tvCloseDetail();});
document.addEventListener('keydown',e=>{if(!document.body.classList.contains('projects-active'))return;if(!tvDetail.hidden){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();tvCloseDetail();}else if(e.key==='Tab'){e.preventDefault();document.getElementById('tv-detail-close').focus();}return;}if(!panel.hidden||e.target.closest?.('.radio-mini,.cv,.radio-panel'))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();const d=['ArrowDown','ArrowRight'].includes(e.key)?1:-1;tvScroll(d);}},{capture:true});
function ouvrirProjets(){
 if(profilEnTransition)return;
 lastSelected=3;jouerSon('validation');transitionProfil(true,'projets');
 // Allumage à l’arrivée sur la page, après la transition du menu.
 setTimeout(()=>{
  if(!document.body.classList.contains('projects-active'))return;
  jouerSon('television');
  if(!reducedMotion.matches){tvScreen.classList.remove('tuning');void tvScreen.offsetWidth;tvScreen.classList.add('tuning');}
 },reducedMotion.matches?30:360);
}
tvRenderReel();tvSelect(0,false);
