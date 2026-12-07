// Écran-titre : une fois par session, ?intro=1 pour le rejouer à volonté.
(() => {
  const intro=document.querySelector('#intro');
  const screen=document.querySelector('#screen');
  const start=document.querySelector('#intro-start');
  const skip=document.querySelector('#intro-skip');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let phase='title',timer;
  let seen=false;
  try {seen=sessionStorage.getItem('sp4wn.intro.seen')==='1';} catch {}
  const replay=new URLSearchParams(location.search).get('intro')==='1';
  function finish(){
    if(phase==='done')return;
    phase='done';clearTimeout(timer);
    intro.hidden=true;skip.hidden=true;screen.inert=false;
    document.body.classList.remove('intro-active','intro-entering');
    try{sessionStorage.setItem('sp4wn.intro.seen','1');}catch{}
    if(document.activeElement===start||document.activeElement===skip)document.activeElement.blur();
  }
  if(seen&&!replay){finish();return;}
  screen.inert=true;
  document.querySelectorAll('.menu-item').forEach((item,i)=>item.style.setProperty('--intro-order',i));
  function enter(){
    if(phase!=='title')return;
    phase='entering';
    // Déclenché directement par le clic/la touche : autorisation audio du navigateur.
    document.dispatchEvent(new Event('sp4wn:enter'));
    jouerSon('validation');
    document.body.classList.add('intro-entering');intro.classList.add('entering');
    skip.hidden=false;start.disabled=true;
    timer=setTimeout(finish,reduced.matches?0:2450);
  }
  start.addEventListener('click',enter);
  intro.addEventListener('click',e=>{if(phase==='title')enter();});
  skip.addEventListener('click',finish);
  document.addEventListener('keydown',e=>{
    if(phase==='done'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||['Tab','Shift','Control','Alt','Meta'].includes(e.key))return;
    if(phase==='title'){e.preventDefault();e.stopImmediatePropagation();enter();if(e.key==='Escape')finish();}
    else if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish();}
  },true);
})();
