(() => {
 const player=document.createElement('div');player.id='music-player';player.setAttribute('popover','manual');player.setAttribute('role','group');player.setAttribute('aria-label','背景音乐播放器');
 const icon=(body)=>`<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
 const play=icon('<path d="m8 5 11 7-11 7z"/>'),pause=icon('<path d="M8 5v14M16 5v14"/>');
 player.innerHTML=`<button id="music-prev" aria-label="上一首" title="上一首">${icon('<path d="M6 5v14M18 5 8 12l10 7z"/>')}</button><button id="music-play" aria-label="播放" title="播放">${play}</button><input id="music-progress" type="range" min="0" max="1000" step="1" value="0" aria-label="音乐播放进度"><button id="music-next" aria-label="下一首" title="下一首">${icon('<path d="M18 5v14M6 5l10 7-10 7z"/>')}</button><span id="music-status" class="sr-only" aria-live="polite"></span>`;
 document.body.append(player);player.showPopover();
 const audio=new Audio();audio.id='background-music';audio.preload='metadata';audio.volume=.55;document.body.append(audio);
 const toggle=player.querySelector('#music-play'),progress=player.querySelector('input'),status=player.querySelector('#music-status');let track=0;
 function load(index){track=(index+4)%4;audio.src=`assets/music/track-${track+1}.m4a`;progress.value=0;paint();status.textContent=`第 ${track+1} 首，共 4 首`;}
 function paint(){progress.style.setProperty('--progress',`${progress.value/10}%`);}
 function update(){toggle.innerHTML=audio.paused?play:pause;toggle.setAttribute('aria-label',audio.paused?'播放':'暂停');toggle.title=audio.paused?'播放':'暂停';}
 function start(){audio.play().catch(()=>{status.textContent='暂时无法播放，请再点一次播放。';});}
 toggle.addEventListener('click',e=>{e.stopPropagation();if(audio.paused)start();else audio.pause();});
 player.querySelector('#music-prev').addEventListener('click',()=>{load(track-1);start();});
 player.querySelector('#music-next').addEventListener('click',()=>{load(track+1);start();});
 progress.addEventListener('input',()=>{if(Number.isFinite(audio.duration))audio.currentTime=Number(progress.value)/1000*audio.duration;paint();});
 audio.addEventListener('timeupdate',()=>{if(Number.isFinite(audio.duration)){progress.value=audio.currentTime/audio.duration*1000;paint();}});
 audio.addEventListener('play',update);audio.addEventListener('pause',update);audio.addEventListener('ended',()=>{load(track+1);start();});
 audio.addEventListener('error',()=>{status.textContent='音频加载失败，请切换歌曲重试。';});
 player.addEventListener('click',e=>e.stopPropagation());
 // Modal dialogs make ordinary background nodes inert. Keep this single player
 // inside the active dialog, and reinsert it into the top layer above that dialog.
 function keepAccessible(){const modal=[...document.querySelectorAll('dialog[open]')].find(d=>d.matches(':modal'));const parent=modal||document.body;if(player.parentElement!==parent){player.hidePopover();parent.append(player);player.showPopover();}else if(!player.matches(':popover-open'))player.showPopover();}
 new MutationObserver(keepAccessible).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 load(0);update();
})();
