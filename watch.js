// SP4WN GARAGE — introduction annulable et trois dossiers évolutifs.
const garageView=document.getElementById('watch-view');
const garageMenu=document.getElementById('watch-menu');
const garageSkip=document.getElementById('watch-skip');
const garageReplay=document.getElementById('watch-replay');
const garageDetail=document.getElementById('watch-detail');
const garageButtons=[...garageMenu.querySelectorAll('.watch-dossier')];
let garageTimers=[],garageSelected=0,garageFocus=null;
function garageAfter(ms,fn){garageTimers.push(setTimeout(fn,ms));}
function garageClear(){garageTimers.forEach(clearTimeout);garageTimers=[];}
function garageLabel(value){document.getElementById('watch-scene-label').textContent=value;}
function garageSelect(i,son=false){i=(i+3)%3;if(son&&garageSelected!==i)jouerSon('navigation');garageSelected=i;garageButtons.forEach((b,j)=>b.classList.toggle('is-selected',j===i));}
function garageFinish(){garageClear();garageView.dataset.stage='ready';garageMenu.inert=false;garageSkip.hidden=true;garageReplay.hidden=false;garageLabel('ATELIER OUVERT');garageSelect(0);}
function demarrerGarage(){
 garageClear();garageDetail.close();garageDetail.hidden=true;garageView.dataset.stage='idle';garageMenu.inert=true;garageSkip.hidden=false;garageReplay.hidden=true;garageLabel('OUVERTURE DE L’ATELIER');garageSelect(0);
 if(reducedMotion.matches){garageFinish();return;}
 // Rejoue l'animation sans recréer les éléments ni le lecteur audio.
 void garageView.offsetWidth;garageView.dataset.stage='intro';
 garageAfter(1780,()=>garageLabel('ATELIER OUVERT'));
 garageAfter(2450,garageFinish);
}
function arreterGarage(){garageClear();garageView.dataset.stage='idle';garageMenu.inert=true;garageDetail.close();garageDetail.hidden=true;}
function ouvrirVeille(){lastSelected=4;jouerSon('validation');transitionProfil(true,'veille');}
function garageOpen(i){if(garageMenu.inert)return;garageSelect(i);garageFocus=document.activeElement;document.getElementById('watch-detail-kicker').textContent=`DOSSIER 0${i+1} / 03`;document.getElementById('watch-detail-title').textContent=i===0?'Torque Vectoring':`Veille n°0${i+1}`;document.getElementById('watch-torque').hidden=i!==0;document.getElementById('watch-pending').hidden=i===0;garageDetail.hidden=false;garageDetail.showModal();garageDetail.querySelector(".watch-paper-body").scrollTop=0;jouerSon('validation');document.getElementById('watch-detail-close').focus({preventScroll:true});}
function garageClose(){if(garageDetail.hidden)return;garageDetail.close();garageDetail.hidden=true;jouerSon('fermeture');garageFocus?.focus({preventScroll:true});}
garageSkip.addEventListener('click',()=>{garageFinish();garageButtons[0].focus({preventScroll:true});});garageReplay.addEventListener('click',()=>{demarrerGarage();garageSkip.hidden||garageSkip.focus({preventScroll:true});});
garageButtons.forEach((b,i)=>{b.addEventListener('click',()=>garageOpen(i));b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!garageMenu.inert)garageSelect(i,true);});b.addEventListener('focus',()=>garageSelect(i));});
document.getElementById('watch-detail-close').addEventListener('click',garageClose);garageDetail.addEventListener('cancel',e=>{e.preventDefault();garageClose();});garageDetail.addEventListener('click',e=>{if(e.target===garageDetail)garageClose();});
document.querySelectorAll('[data-research]').forEach(b=>b.addEventListener('click',()=>{const i=b.dataset.research;document.querySelectorAll('[data-research]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelectorAll('[data-panel]').forEach(x=>x.hidden=x.dataset.panel!==i);jouerSon('navigation');}));
// Échap ferme d'abord le dossier ; la navigation reste indépendante de la radio.
document.addEventListener('keydown',e=>{if(!document.body.classList.contains('watch-active'))return;if(!garageDetail.hidden){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();garageClose();}else if(e.key==='Tab'){const list=[...garageDetail.querySelectorAll('button,a[href],input')].filter(x=>x.getClientRects().length&&!x.disabled);if(!list.length)return;const first=list[0],last=list.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}return;}if(garageMenu.inert||!panel.hidden||e.target.closest?.('footer,.radio-panel'))return;if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();garageSelect(garageSelected+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1),true);garageButtons[garageSelected].focus({preventScroll:true});}},{capture:true});
