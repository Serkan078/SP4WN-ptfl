// 01 — Effets sonores de l'interface
// Les fichiers WAV sont locaux. Modifier ce volume (0 à 1) pour les deux sons.
const volumeEffets = 0.18;
const sons = {
  navigation: new Audio('assets/audio/buttonclickrelease.wav'),
  validation: new Audio('assets/audio/buttonclick.wav'),
  ouverture: new Audio('assets/audio/panel_open.wav'),
  fermeture: new Audio('assets/audio/panel_close.wav')
};
Object.values(sons).forEach(son => {
  son.preload = 'auto';
  son.volume = volumeEffets;
});
let sonActif = null;
function jouerSon(type) {
  const son = sons[type];
  // Un seul effet à la fois : pas d'empilement lors des déplacements rapides.
  if (sonActif) sonActif.pause();
  son.currentTime = 0;
  sonActif = son;
  // Certains navigateurs exigent une première interaction (clic ou touche).
  son.play().catch(() => {});
}

// 02 — Sélection du menu (souris, clavier et tactile)
const entries=[['À propos','Mon profil, mon parcours personnel et mes passions.'],['Compétences','Mes technologies et leur utilisation en développement.'],['Parcours','Mes formations et mes expériences professionnelles.'],['Projets','Mes créations, projets scolaires et personnels.'],['Veille','Mes dossiers de veille technologique.'],['Contact','Mes coordonnées, mes liens et mon CV.']];
const buttons=[...document.querySelectorAll('.menu-item')], hint=document.querySelector('#hint'), preview=document.querySelector('#preview');
let selected=-1;
let lastSelected=0;
let inputMode='mouse';
function select(i, avecSon=false) {
  const suivant=(i+buttons.length)%buttons.length;
  const change=suivant!==selected;
  selected=suivant;
  lastSelected=suivant;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===selected));
  hint.textContent=entries[selected][1];
  if(change) {
    const item=buttons[selected];
    item.classList.remove('selection-pop');
    void item.offsetWidth;
    item.classList.add('selection-pop');
    hint.animate?.([{opacity:0,transform:'translateX(7px)'},{opacity:1,transform:'translateX(0)'}],{duration:160});
  }
  if(change && avecSon) jouerSon('navigation');
}
function clearSelection(){
  selected=-1;
  buttons.forEach(b=>{b.setAttribute('aria-pressed','false');b.classList.remove('selection-pop');});
  hint.textContent='';
}
function openView(i=selected) {
  if(i<0 || preview.open || document.body.classList.contains('profile-active'))return;
  if(i===0){ouvrirProfil();return;}
  if(i===1){ouvrirCompetences();return;}
  if(i===2){ouvrirParcours();return;}
  if(i===3){ouvrirProjets();return;}
  if(i===4){ouvrirVeille();return;}
  if(i===5){lastSelected=5;jouerSon("validation");transitionProfil(true,"contact");return;}
  lastSelected=i;
  jouerSon('validation');
  document.querySelector('#preview-title').textContent=entries[i][0];
  document.querySelector('#preview-desc').textContent=entries[i][1];
  preview.show();
  preview.classList.remove('closing');
  document.querySelector('#close').focus();
  if(inputMode!=='keyboard')clearSelection();
}
// Le survol souris et la sélection clavier sont deux états distincts.
function menuIndex(target){return buttons.indexOf(target?.closest?.('.menu-item'));}
function menuAvailable(){return !document.body.classList.contains('intro-active') && !preview.open && panel.hidden && !document.body.classList.contains('profile-active') && !document.body.classList.contains('profile-transition');}
function clearOutside(){
  clearSelection();
  if(buttons.includes(document.activeElement))document.activeElement.blur();
}
buttons.forEach((b,i)=>{
  b.addEventListener('focus',()=>{
    if(menuAvailable()&&inputMode==='keyboard')select(i,true);
  });
  b.addEventListener('blur',e=>{
    if(!preview.open&&selected===i&&!buttons.includes(e.relatedTarget))clearSelection();
  });
  b.addEventListener('click',()=>{if(!menuAvailable())return;openView(i);});
});
// Une seule source de sélection souris : les zones fixes des boutons.
let lastPointerX=null,lastPointerY=null;
document.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||!menuAvailable())return;
  if(e.clientX===lastPointerX&&e.clientY===lastPointerY)return;
  lastPointerX=e.clientX;lastPointerY=e.clientY;
  const index=menuIndex(e.target);
  inputMode='mouse';
  if(index>=0){if(index!==selected)select(index,true);}
  else if(selected>=0)clearOutside();
});
document.querySelector('.nav').addEventListener('pointerleave',()=>{
  if(inputMode==='mouse')clearOutside();
});
// Même sans déplacer la souris, cliquer ailleurs annule la sélection clavier.
document.addEventListener('pointerdown',e=>{
  inputMode='mouse';
  if(menuIndex(e.target)<0)clearOutside();
},true);
document.documentElement.addEventListener('pointerleave',()=>{
  if(inputMode==='mouse')clearOutside();
});
window.addEventListener('blur',clearOutside);
document.addEventListener('keydown',e=>{
  if(document.body.classList.contains('intro-active')||document.body.classList.contains('profile-active')||document.body.classList.contains('profile-transition'))return;
  if(e.key==='Tab')inputMode='keyboard';
  if(e.key==='Escape'&&menuAvailable()){clearOutside();return;}
  if(preview.open||!panel.hidden||document.activeElement?.closest('footer, #stickman'))return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault(); inputMode='keyboard';
    const next=selected<0?(e.key==='ArrowDown'?0:buttons.length-1):selected+(e.key==='ArrowDown'?1:-1);
    select(next,true);
    buttons[selected].focus();
  }else if(e.key==='Enter'&&document.activeElement===document.body&&selected>=0){
    e.preventDefault();inputMode='keyboard';openView();
  }
});

// 03 — Aperçus et ouverture du panneau radio
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function closeAnimated(el,finish){
  if(el.classList.contains('closing'))return;
  el.classList.add('closing');
  setTimeout(()=>{el.classList.remove('closing');finish();},reducedMotion.matches?0:210);
}
function closeView(){if(!preview.open)return;jouerSon('fermeture');closeAnimated(preview,()=>{preview.close();if(inputMode==='keyboard'){select(lastSelected);buttons[lastSelected].focus();}else{clearSelection();buttons[lastSelected].blur();}});}
document.querySelector('#close').onclick=closeView;
preview.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeView();}});
const radio=document.querySelector('#radio'),panel=document.querySelector('#radio-panel');
// Le panneau recouvre exactement sa commande miniature puis s'étend vers la droite.
const radioScreen=document.querySelector('.screen');
// Le dock s'insère dans la mise en page sur ordinateur, au lieu de repousser
// les boutons par une translation qui pouvait les faire sortir de l'écran.
function placeRadio(){
  const desktop=document.documentElement.clientWidth>850;
  const vw=document.documentElement.clientWidth,vh=window.innerHeight;
  const mini=document.querySelector('.radio-mini');
  if(!desktop){radioScreen.classList.remove('radio-docked');radioScreen.style.removeProperty('--dock-reserve');}
  let r=mini.getBoundingClientRect();
  const cv=document.querySelector('.cv').getBoundingClientRect();
  const wide=desktop;
  const width=wide?Math.min(850,Math.max(500,cv.left-r.left-18),vw-32):Math.min(440,vw-24);
  const left=wide?Math.max(16,Math.min(r.left,cv.left-width-16,vw-width-16)):Math.max(12,Math.min(r.left,vw-width-12));
  panel.classList.toggle('wide',wide);
  panel.style.setProperty('--radio-left',left+'px');
  panel.style.setProperty('--radio-width',width+'px');
  panel.style.setProperty('--mini-height',Math.ceil(r.height)+'px');
  panel.style.setProperty('--mini-share',Math.min(100,r.width/width*100)+'%');
  if(desktop){
    panel.style.setProperty('--radio-bottom','12px');
    if(!panel.hidden){
      radioScreen.classList.add('radio-docked');
      radioScreen.style.setProperty('--dock-reserve',Math.max(0,panel.offsetHeight-r.height+12)+'px');
      r=mini.getBoundingClientRect();
      panel.style.setProperty('--radio-bottom',Math.max(8,radioScreen.getBoundingClientRect().bottom-r.bottom)+'px');
    }
  }else{
    panel.style.setProperty('--radio-bottom',Math.max(12,Math.min(vh-r.bottom,vh-180))+'px');
  }
}
window.addEventListener('resize',()=>{if(!panel.hidden)placeRadio();});
window.addEventListener('scroll',()=>{if(!panel.hidden&&document.documentElement.clientWidth<=850)placeRadio();},{passive:true});
function fitRadioNavigation(){placeRadio();}
function toggle(on){
  if(panel.classList.contains('closing'))return;
  if(on){placeRadio();panel.hidden=false;fitRadioNavigation();radio.setAttribute('aria-expanded','true');radio.querySelector('#radio-indicator').textContent='−';jouerSon('ouverture');document.querySelector('#radio-close').focus({preventScroll:true});if(document.documentElement.clientWidth>850&&panel.getBoundingClientRect().bottom>window.innerHeight)panel.scrollIntoView({block:'end',behavior:'instant'});}
  else if(!panel.hidden){document.querySelector('.nav').style.setProperty('--radio-nav-shift','0px');radio.setAttribute('aria-expanded','false');radio.querySelector('#radio-indicator').textContent='＋';jouerSon('fermeture');closeAnimated(panel,()=>{panel.hidden=true;radioScreen.classList.remove('radio-docked');radioScreen.style.removeProperty('--dock-reserve');radio.focus({preventScroll:true});});}
}
radio.onclick=()=>toggle(panel.hidden);
document.querySelector('#radio-close').onclick=()=>toggle(false);
clearSelection();

// 04 — Bouton du stickman : futur Easter egg.
const stickman=document.querySelector('#stickman');
stickman.addEventListener('click',()=>{
  stickman.classList.remove('is-pressed');
  void stickman.offsetWidth;
  stickman.classList.add('is-pressed');
});
stickman.addEventListener('animationend',()=>stickman.classList.remove('is-pressed'));
