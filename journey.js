// SP4WN LINE — trois stations, trajet de trois secondes, puis ouverture des portes.
// Les sons et le panorama sont synchronisés avec les phases du trajet.
const journeyStops=[
 {short:'BAC PRO SN',date:'2022 — 2025',type:'DIPLÔME OBTENU',name:'Bac Pro SN RISC',place:'Lycée Louis Armand',logo:'louis-armand.webp',description:'Mes débuts dans les systèmes numériques : matériel informatique, réseaux et dépannage. Baccalauréat obtenu avec mention Bien.',company:'Compucity Informatique',companyLogo:'compucity-complet.svg',period:'Janvier et décembre 2024 · Villefranche-sur-Saône',missions:['Montage de PC personnalisés et vente de matériel','Récupération de données et dépannage informatique'],tags:['Mention Bien','Hardware','Réseaux']},
 {short:'BTS SIO',date:'2025 — 2027',type:'EN COURS',name:'BTS SIO — SLAM',place:'Business School CSND · Limas',logo:'business.webp',description:'Je me spécialise dans le développement d’applications : programmation, bases de données, conception de sites et découverte des frameworks.',company:'Rougevert Communication',companyLogo:'rougevert.webp',period:'25 mai – 26 juin 2026 · Stage de première année',attestation:'assets/documents/attestation-stage-bts-sio-1.pdf',missions:['Création de sites WordPress et intégration CSS','Maintenance de sites web, débogage et optimisation SEO'],tags:['PHP / SQL','Laravel','Développement web']},
 {short:'FUTUR',date:'2027 ET APRÈS',type:'OBJECTIF',name:'En construction…',place:'Prochaine destination',logo:null,description:'Mon objectif est de poursuivre en licence informatique générale en alternance, afin de développer mes compétences et de gagner en expérience professionnelle.',tags:['Licence informatique','Alternance','À suivre…']}
];
const journeyScene=document.querySelector('#journey-scene'), journeyDetail=document.querySelector('#journey-detail'), journeyButtons=[...document.querySelectorAll('.journey-stop')], journeyTrain=document.querySelector('#journey-train'), journeyPrev=document.querySelector('#journey-prev'), journeyNext=document.querySelector('#journey-next'), journeySkip=document.querySelector('#journey-skip');
let journeyIndex=0,journeyTarget=0,journeyPhase='idle',journeyTimer=null,journeyGeneration=0;
// Sons du métro : les fichiers ont été adaptés à la durée des mouvements.
const journeySounds=Object.fromEntries(Object.entries({roulement:'roulement.mp3',ouverture:'ouverture.mp3',fermeture:'fermeture.mp3'}).map(([type,file])=>{const sound=new Audio('assets/parcours/audio/'+file);sound.preload='auto';sound.volume=type==='roulement'?.14:.22;return [type,sound];}));
let journeyAudio=null;
// Précharge les décors : aucune image ne doit être décodée au milieu du trajet.
const journeyScenery=[0,1,2].map(i=>{const img=new Image();img.src='assets/parcours/station-'+i+'.svg';return img;});
const journeyView=document.querySelector('#journey-view');
const journeyBuilding=document.querySelector('#journey-building');
const journeyDeparture=document.querySelector('#journey-departure');
function journeyVisualPhase(phase){journeyView.dataset.phase=phase;}

function sonMetro(type){stopMetro();const sound=journeySounds[type];if(!sound)return;journeyAudio=sound;sound.currentTime=0;sound.play().catch(()=>{});}
function stopMetro(){if(journeyAudio){journeyAudio.pause();journeyAudio.currentTime=0;journeyAudio=null;}}
function journeyText(id,value){document.getElementById(id).textContent=value;}
function renderJourney(i){const d=journeyStops[i];renderJourneyAttestation(d);journeyText('journey-date',d.date);journeyText('journey-type',d.type);journeyText('journey-name',d.name);journeyText('journey-place',d.place);journeyText('journey-description',d.description);const logo=document.querySelector('#journey-logo');logo.hidden=!d.logo;if(d.logo){logo.src='assets/parcours/'+d.logo;logo.alt='Logo — '+d.place;}const exp=document.querySelector('#journey-experience');exp.hidden=!d.company;if(d.company){journeyText('journey-company',d.company);journeyText('journey-period',d.period);document.querySelector('#journey-company-logo').src='assets/parcours/'+d.companyLogo;document.querySelector('#journey-missions').replaceChildren(...d.missions.map(t=>{const el=document.createElement('li');el.textContent=t;return el;}));}document.querySelector('#journey-tags').replaceChildren(...d.tags.map((t,idx)=>{const el=document.createElement('span');el.textContent=t;el.style.setProperty('--tag-index',idx);return el;}));}
function journeyControls(){const busy=journeyPhase!=='arrived';journeyButtons.forEach((b,i)=>{b.disabled=busy;b.toggleAttribute('data-target',i===journeyTarget);if(!busy&&i===journeyIndex)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});journeyPrev.disabled=busy||journeyIndex===0;journeyNext.disabled=busy||journeyIndex===2;journeySkip.hidden=!['closing','moving'].includes(journeyPhase);}
// Le trajet ne modifie jamais les textes. La fiche reste invisible jusqu'à l'ouverture complète.
function arriveJourney(token,immediate=false){
  if(token!==journeyGeneration || journeyPhase==='arrived')return;
  clearTimeout(journeyTimer);stopMetro();
  journeyPhase='opening';journeyIndex=journeyTarget;
  journeyVisualPhase('opening');
  journeyTrain.style.transition='none';journeyTrain.style.left=(journeyIndex*50)+'%';journeyTrain.style.opacity=0;
  journeyScene.classList.remove('travelling','first-trip');
  journeyBuilding.src=journeyScenery[journeyIndex].src;
  journeyText('journey-platform-sign','0'+(journeyIndex+1)+' / '+journeyStops[journeyIndex].short);
  journeyText('journey-display','ARRIVÉE · '+journeyStops[journeyIndex].short);
  journeyText('journey-status','Arrivée en station');
  sonMetro('ouverture');renderJourney(journeyIndex);
  journeyScene.classList.add('doors-open');journeyControls();
  const done=()=>{
    if(token!==journeyGeneration)return;
    journeyPhase='arrived';journeyVisualPhase('arrived');
    journeyDetail.setAttribute('aria-busy','false');
    journeyDetail.classList.add('arrived');
    journeyText('journey-status','Vous êtes ici · 0'+(journeyIndex+1));
    journeyControls();
  };
  // « Passer » saute le roulement mais laisse les portes s'ouvrir avant la fiche.
  if(reducedMotion.matches)done();else journeyTimer=setTimeout(done,1060);
}
function travelJourney(target,first=false){
  if(!first&&(journeyPhase!=='arrived'||target===journeyIndex))return;
  if(target<0||target>2)return;
  clearTimeout(journeyTimer);const token=++journeyGeneration;
  journeyTarget=target;journeyPhase='closing';journeyVisualPhase(first?'boarding':'closing');
  journeyScene.classList.remove('doors-open','travelling','first-trip');
  journeyScene.style.setProperty('--direction',first||target>=journeyIndex?-1:1);
  journeyDetail.setAttribute('aria-busy','true');journeyDetail.classList.remove('arrived');
  journeyText('journey-status','Départ vers '+journeyStops[target].short);
  journeyText('journey-display','PROCHAIN ARRÊT · '+journeyStops[target].short);
  journeyControls();if(!first)sonMetro('fermeture');
  const move=()=>{
    if(token!==journeyGeneration)return;
    journeyPhase='moving';journeyVisualPhase('moving');
    journeyDeparture.src=journeyScenery[journeyIndex].src;
    journeyBuilding.src=journeyScenery[target].src;
    journeyScene.classList.toggle('first-trip',first);
    journeyScene.classList.add('travelling');
    journeyTrain.style.transition='none';journeyTrain.style.left=(first?-17:journeyIndex*50)+'%';journeyTrain.style.opacity=1;
    void journeyTrain.offsetWidth;
    journeyTrain.style.transition='left 3s cubic-bezier(.42,0,.58,1)';journeyTrain.style.left=(target*50)+'%';
    journeyText('journey-status','En route · '+journeyStops[target].short);
    sonMetro('roulement');journeyControls();
    journeyTimer=setTimeout(()=>arriveJourney(token),3000);
  };
  if(reducedMotion.matches){arriveJourney(token,true);return;}
  if(first)move();else journeyTimer=setTimeout(move,1060);
}
function demarrerParcours(){
  journeyIndex=0;journeyVisualPhase('boarding');
  journeyDetail.classList.remove('arrived');journeyDetail.setAttribute('aria-busy','true');
  journeyBuilding.src=journeyScenery[0].src;renderJourney(0);travelJourney(0,true);
}
function arreterParcours(){
  clearTimeout(journeyTimer);journeyGeneration++;journeyPhase='idle';journeyVisualPhase('idle');stopMetro();
  journeyDetail.classList.remove('arrived');journeyDetail.setAttribute('aria-busy','true');
  journeyScene.classList.remove('travelling','doors-open','first-trip');
}
function ouvrirParcours(){lastSelected=2;jouerSon('validation');transitionProfil(true,'parcours');}
journeyButtons.forEach((b,i)=>b.addEventListener('click',()=>travelJourney(i)));journeyPrev.addEventListener('click',()=>travelJourney(journeyIndex-1));journeyNext.addEventListener('click',()=>travelJourney(journeyIndex+1));journeySkip.addEventListener('click',()=>arriveJourney(journeyGeneration,true));
document.addEventListener('keydown',e=>{if(!document.body.classList.contains('journey-active')||!panel.hidden||journeyPhase!=='arrived'||e.target.closest?.('footer'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();travelJourney(journeyIndex+(e.key==='ArrowRight'?1:-1));}});

function renderJourneyAttestation(d){
  const exp=document.querySelector('#journey-experience');
  exp.querySelector('.journey-attestation')?.remove();
  if(!d.attestation)return;
  const link=document.createElement('a');
  link.className='journey-attestation';
  link.textContent='Attestation de stage — bientôt disponible';
  link.setAttribute('aria-disabled','true');
  exp.append(link);
  fetch(d.attestation,{method:'HEAD',cache:'no-cache'}).then(response=>{
    if(!response.ok||!response.headers.get('content-type')?.includes('application/pdf'))return;
    link.href=d.attestation;
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.removeAttribute('aria-disabled');
    link.textContent='Consulter l’attestation de stage ↗';
  }).catch(()=>{});
}
