// SP4WN RADIO — fichier autonome. Le lecteur ne redémarre pas à la fermeture du panneau.
(() => {
  const $ = id => document.getElementById(id);
  const player = $('music-player'), panel = $('radio-panel'), radio = $('radio');
  const play = $('play-track'), prev = $('prev-track'), next = $('next-track'), seek = $('seek');
  const playlist = $('radio-playlist');
  const miniPlay=$('mini-play'),miniPrev=$('mini-prev'),miniNext=$('mini-next');
  // La playlist du propriétaire est définie dans playlist.js.
  const tracks = Array.isArray(window.SP4WN_PLAYLIST) ? [...window.SP4WN_PLAYLIST] : [];
  // Le morceau d'ouverture reste prioritaire, même si le catalogue est réordonné.
  const first = tracks.findIndex(t => t.title.trim().toLowerCase() === 'color your night');
  if(first>0) tracks.unshift(tracks.splice(first,1)[0]);
  let current = -1;
  let startupPending = true;
  let playAttempt = 0;
  const status = $('radio-status');
  function startupHint(on){
    miniPlay.title=on?'Cliquer pour activer la musique':'Lecture / pause';
    miniPlay.classList.toggle('awaiting-audio',on);
  }
  const pref = (key, fallback) => { try { const v=localStorage.getItem('sp4wn.'+key); return v===null?fallback:Math.max(0,Math.min(100,Number(v)||0)); } catch { return fallback; } };
  const save = (key, value) => { try { localStorage.setItem('sp4wn.'+key,value); } catch {} };
  const time = sec => Number.isFinite(sec) ? `${Math.floor(sec/60)}:${String(Math.floor(sec%60)).padStart(2,'0')}` : '0:00';
  function volume(id,key,fallback,apply) {
    const input=$(id+'-volume'), output=$(id+'-value');
    input.value=pref(key,fallback);
    function update(){ const n=Number(input.value); output.textContent=n+'%'; apply(n/100); save(key,n); }
    input.addEventListener('input',update); update();
  }
  volume('music','music.v4',25,v=>player.volume=v);
  function render(){
    const has=tracks.length>0;
    play.disabled=prev.disabled=next.disabled=miniPlay.disabled=miniPrev.disabled=miniNext.disabled=!has;
    $('playlist-count').textContent=`${tracks.length} titre${tracks.length>1?'s':''}`;
    playlist.replaceChildren();
    tracks.forEach((t,i)=>{
      const li=document.createElement('li'), btn=document.createElement('button');
      btn.textContent=`${String(i+1).padStart(2,'0')} / ${t.title}`;
      btn.setAttribute('aria-current',i===current?'true':'false');
      btn.addEventListener('click',()=>load(i,true)); li.append(btn); playlist.append(li);
    });
  }
  // Lancer au chargement si autorisé. Sinon, réessayer au premier geste réel.
  async function start(){
    const attempt=++playAttempt;
    player.preload='metadata';
    if(!player.getAttribute('src')&&tracks[current])player.src=tracks[current].src;
    try {
      await player.play();
      if(attempt!==playAttempt)return;
      startupPending=false;startupHint(false);status.textContent='';
    } catch(error) {
      if(attempt!==playAttempt)return;
      if(error.name==='NotAllowedError'){
        startupPending=true;startupHint(true);
        status.textContent='Clique ou appuie sur une touche pour activer la musique.';
      } else if(error.name!=='AbortError'){
        startupPending=false;startupHint(false);
        status.textContent='Lecture impossible : vérifie le fichier audio.';
      }
    }
  }
  function togglePlay(){
    if(player.paused)start();
    else{startupPending=false;++playAttempt;startupHint(false);player.pause();}
  }
  function unlockAudio(e){
    if(document.body.classList.contains('intro-active')||!startupPending||!tracks.length||!e.isTrusted)return;
    // Les boutons audio gèrent eux-mêmes le geste : ne pas lancer puis mettre en pause.
    if(e.target?.closest?.('#mini-play,#play-track,#mini-prev,#mini-next,#prev-track,#next-track,#radio-playlist button'))return;
    if(e.type==='keydown'&&(e.repeat||['Shift','Control','Alt','Meta','Escape','Tab'].includes(e.key)))return;
    start();
  }
  document.addEventListener('click',unlockAudio,true);
  document.addEventListener('keydown',unlockAudio,true);
  function load(i,autoplay=false){
    if(!tracks.length)return;
    current=(i+tracks.length)%tracks.length;
    const t=tracks[current];
    // Sur l’écran-titre, ne télécharger aucun morceau avant le geste d’entrée.
    if(!(startupPending&&!autoplay&&document.body.classList.contains('intro-active'))){player.src=t.src;player.load();}
    $('track-title').textContent=t.title; $('mini-title').textContent=t.title; $('track-detail').textContent=t.artist||'Fichier local';
    seek.value=0; seek.disabled=true; $('elapsed').textContent=$('duration').textContent='0:00'; render();
    if(autoplay) start();
  }
  play.onclick=miniPlay.onclick=togglePlay;
  prev.onclick=miniPrev.onclick=()=>load(current-1,startupPending||!player.paused);
  next.onclick=miniNext.onclick=()=>load(current+1,startupPending||!player.paused);
  $('repeat-track').onclick=()=>{player.loop=!player.loop;$('repeat-track').setAttribute('aria-pressed',String(player.loop));};
  seek.addEventListener('input',()=>{if(Number.isFinite(player.duration)&&player.duration>0)player.currentTime=Number(seek.value)/100*player.duration;});
  function updateTime(){
    const valid=Number.isFinite(player.duration)&&player.duration>0;
    seek.disabled=!valid; seek.value=valid?player.currentTime/player.duration*100:0;
    $('elapsed').textContent=time(player.currentTime); $('duration').textContent=time(player.duration);
  }
  ['timeupdate','loadedmetadata','durationchange'].forEach(e=>player.addEventListener(e,updateTime));
  function playing(){
    const active=!player.paused&&!player.ended; panel.classList.toggle('is-playing',active);
    radio.classList.toggle('is-playing',active); play.setAttribute('aria-label',active?'Pause':'Lire'); miniPlay.setAttribute('aria-label',active?'Pause':'Lire');
  }
  ['play','pause','ended','emptied'].forEach(e=>player.addEventListener(e,playing));
  player.addEventListener('ended',()=>{if(tracks.length&&!player.loop)load(current+1,true);});
  player.addEventListener('error',()=>{$('radio-status').textContent='Ce fichier ne peut pas être lu.';});
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();toggle(false);radio.focus();}});
  document.addEventListener('sp4wn:enter',()=>{if(tracks.length)start();});
  render();if(tracks.length)load(0,!document.body.classList.contains('intro-active'));
})();
