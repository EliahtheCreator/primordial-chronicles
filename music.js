(() => {
 const player=document.createElement('div');player.id='music-player';player.setAttribute('popover','manual');player.setAttribute('role','group');player.setAttribute('aria-label','背景音乐播放器');
 const icon=(body)=>`<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
 const play=icon('<path d="m8 5 11 7-11 7z"/>'),pause=icon('<path d="M8 5v14M16 5v14"/>');
 const volumeIcon=icon('<path d="M11 5 6 9H3v6h3l5 4zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>');
 player.innerHTML=`<div id="music-title" aria-live="polite"></div><div class="music-timeline"><input id="music-progress" type="range" min="0" max="1000" step="1" value="0" aria-label="音乐播放进度"><button id="music-volume-button" aria-label="调节音量" title="调节音量" aria-expanded="false" aria-controls="music-volume-panel">${volumeIcon}</button><div id="music-volume-panel" hidden><input id="music-volume" type="range" min="0" max="100" value="25" aria-label="音量"><output id="music-volume-value">25%</output></div></div><div class="music-controls"><button id="music-prev" aria-label="上一首" title="上一首">${icon('<path d="M6 5v14M18 5 8 12l10 7z"/>')}</button><button id="music-play" aria-label="播放" title="播放">${play}</button><button id="music-next" aria-label="下一首" title="下一首">${icon('<path d="M18 5v14M6 5l10 7-10 7z"/>')}</button></div><span id="music-status" class="sr-only" aria-live="polite"></span>`;
 document.body.append(player);
 const audio=new Audio();audio.id='background-music';audio.preload='auto';audio.volume=.25;document.body.append(audio);
 const toggle=player.querySelector('#music-play'),progress=player.querySelector('#music-progress'),status=player.querySelector('#music-status');let track=0;
 const titles=['Superhero','Viva la Vida','Whisper my name','moog city','Torches'];
 const tracks=['superhero-v2.m4a','track-2.m4a','whisper-v2.m4a','track-4.m4a','torches.m4a'];
 function load(index){track=(index+tracks.length)%tracks.length;audio.src=`assets/music/${tracks[track]}`;progress.value=0;paint();player.querySelector('#music-title').textContent=titles[track];status.textContent=`${titles[track]}，第 ${track+1} 首，共 ${tracks.length} 首`;}
 function paint(){progress.style.setProperty('--progress',`${progress.value/10}%`);}
 function update(){toggle.innerHTML=audio.paused?play:pause;toggle.setAttribute('aria-label',audio.paused?'播放':'暂停');toggle.title=audio.paused?'播放':'暂停';}
 const volumeButton=player.querySelector('#music-volume-button'),volumePanel=player.querySelector('#music-volume-panel'),volumeSlider=player.querySelector('#music-volume');
 let context,gain;
 const iOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 function setVolume(){const value=Number(volumeSlider.value)/100;audio.volume=gain?1:value;if(gain)gain.gain.value=value;player.querySelector('#music-volume-value').textContent=Math.round(value*100)+'%';volumeButton.title=`音量 ${Math.round(value*100)}%`;volumeButton.style.opacity=value===0?'.45':'.85';}
 volumeButton.addEventListener('click',()=>{volumePanel.hidden=!volumePanel.hidden;volumeButton.setAttribute('aria-expanded',String(!volumePanel.hidden));});
 volumeSlider.addEventListener('input',setVolume);
 function start(userInitiated=false){
  // iOS ignores media-element volume; route it through a gain node on first tap.
  if(iOS&&!context&&(userInitiated||navigator.userActivation?.hasBeenActive)){try{context=new (window.AudioContext||window.webkitAudioContext)();gain=context.createGain();context.createMediaElementSource(audio).connect(gain);gain.connect(context.destination);setVolume();}catch(error){context=null;gain=null;}}
  if(context&&context.state==='suspended')context.resume().catch(()=>{});
audio.play().catch(()=>{status.textContent='暂时无法播放，请再点一次播放。';});}
 toggle.addEventListener('click',e=>{e.stopPropagation();if(audio.paused)start(true);else audio.pause();});
 player.querySelector('#music-prev').addEventListener('click',()=>{load(track-1);start(true);});
 player.querySelector('#music-next').addEventListener('click',()=>{load(track+1);start(true);});
 progress.addEventListener('input',()=>{if(Number.isFinite(audio.duration))audio.currentTime=Number(progress.value)/1000*audio.duration;paint();});
 audio.addEventListener('timeupdate',()=>{if(Number.isFinite(audio.duration)){progress.value=audio.currentTime/audio.duration*1000;paint();}});
 audio.addEventListener('play',update);audio.addEventListener('pause',update);audio.addEventListener('ended',()=>{load(track+1);start(true);});
 audio.addEventListener('error',()=>{status.textContent='音频加载失败，请切换歌曲重试。';});
 player.addEventListener('click',e=>e.stopPropagation());
 // Modal dialogs make ordinary background nodes inert. Keep this single player
 // inside the active dialog, and reinsert it into the top layer above that dialog.
 const intro=document.querySelector('#intro');
 let openingTimer;
 window.scheduleOpeningMusic=()=>{
  clearTimeout(openingTimer);
  openingTimer=setTimeout(()=>{if(audio.paused)start();},8000);
 };
 function keepAccessible(){
  if(!intro.classList.contains('finished')){if(player.matches(':popover-open'))player.hidePopover();return;}
  const modal=[...document.querySelectorAll('dialog[open]')].find(d=>d.matches(':modal'));const parent=modal||document.body;if(player.parentElement!==parent){player.hidePopover();parent.append(player);player.showPopover();}else if(!player.matches(':popover-open'))player.showPopover();}
 const observer=new MutationObserver(keepAccessible);observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});observer.observe(intro,{attributes:true,attributeFilter:['class']});
 load(0);update();keepAccessible();
})();
