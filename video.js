(() => {
 const sources = {first:document.querySelector('#scene-video'),second:document.querySelector('#chapter-two-video'),prologue:document.querySelector('#prologue-video'),third:document.querySelector('#chapter-three-video'),await:document.querySelector('#await-background'),fourth:document.querySelector('#chapter-four-background')};
 const layers = Object.values(sources);
 const isVideo = element => element.tagName === 'VIDEO';
 const videos = layers.filter(isVideo), intro = document.querySelector('#intro');
 const location = document.querySelector('.scene-location'), status = document.querySelector('#scene-status');
 function updateLocation(video) {
  const captions = new Map([
   [sources.prologue, ['Flesh of my flesh', '本是同根生', '此消彼长，双生永恒']],
   [sources.first, ['Star-crossed', '茕茕孑立', '衔悲茹恨，向死而生']],
   [sources.second, ['Sacred Pool of Venus', '维纳斯之池', '神血初醒，命运易途。']],
   [sources.third, ['The Odyssey', '卧薪尝胆', '仇火未熄，王旗再起。']],
   [sources.fourth, ['Defiance against the divine', '破釜沉舟', '神罚临世，王心不屈。']]
  ]);
  const caption=captions.get(video);
  location.hidden=!caption;
  if(!caption)return;
  location.querySelector('span').textContent=caption[0];
  location.querySelector('p').textContent=caption[1];
  status.textContent=caption[2];
 }
 const ended = new Set();
 const slowTail = 1.5;
 function restart(video) {
  if(!isVideo(video))return;
  video.playbackRate = 1;
  video.currentTime = 0;
  ended.delete(video);
 }
 // A square-root velocity curve reaches the end in finite time, unlike
 // proportional slowing which would approach the final frame indefinitely.
 function easeEnding() {
  for (const video of videos) {
   if (video.paused || video.ended || !Number.isFinite(video.duration)) continue;
   const remaining = Math.max(0, video.duration - video.currentTime);
   const tail = Math.min(slowTail, video.duration);
   const rate = remaining >= tail ? 1 : Math.max(.0625, Math.sqrt(remaining / tail));
   if (Math.abs(video.playbackRate - rate) > .005) video.playbackRate = rate;
  }
  requestAnimationFrame(easeEnding);
 }
 let active=sources.prologue, outgoing=null, pending=null, switching=false, revealed=false, preparing=null;
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 videos.forEach(v=>{v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('webkit-playsinline','');v.loop=false;v.classList.add('background-video');v.addEventListener('ended',()=>{ended.add(v);v.pause();});});
 layers.forEach(layer=>layer.classList.add('background-video'));
 active.style.opacity='1';
 updateLocation(active);
 function syncPlayback(){
  const visible=intro.classList.contains('burning')||intro.classList.contains('finished');
  if(visible&&!revealed)restart(active);revealed=visible;
  const blocked=document.hidden||document.body.classList.contains('map-open')||!visible;
  videos.forEach(v=>{if(blocked||ended.has(v)||(v!==active&&v!==outgoing&&v!==preparing))v.pause();else v.play().catch(()=>{});});
 }
 function beginFromGesture(next){
  if(!isVideo(next))return;
  next.muted=true;next.defaultMuted=true;next.playsInline=true;
  if(next.networkState===HTMLMediaElement.NETWORK_EMPTY)next.load();
  restart(next);
  // Start in the click handler before awaiting data: iOS may not preload
  // inactive media and requires this gesture to begin loading/playback.
  next.play().catch(()=>{});
 }
 function ready(v){
  if(!isVideo(v))return v.decode();
  if(v.readyState>=2)return Promise.resolve();
  return new Promise((resolve,reject)=>{
   const cleanup=()=>{clearTimeout(timer);v.removeEventListener('loadeddata',done);v.removeEventListener('canplay',done);v.removeEventListener('playing',done);v.removeEventListener('error',fail);};
   const done=()=>{cleanup();resolve();},fail=()=>{cleanup();reject(new Error('Video unavailable'));};
   const timer=setTimeout(fail,15000);v.addEventListener('loadeddata',done);v.addEventListener('canplay',done);v.addEventListener('playing',done);v.addEventListener('error',fail);
  });
 }
 async function drain(){
  if(switching)return;switching=true;
  while(pending){
   const key=pending;pending=null;const next=sources[key];
   try{
    preparing=next;
    if(isVideo(next)&&next.paused&&!ended.has(next))next.play().catch(()=>{});
    await ready(next);
    // Coalesce rapid clicks before starting the next transition.
    if(pending){preparing=null;syncPlayback();continue;}
    if(next===active){preparing=null;syncPlayback();continue;}
    outgoing=active;
    layers.forEach(v=>{v.style.zIndex=v===next?'1':'0';if(v!==next&&v!==outgoing)v.style.opacity='0';});
    next.style.transition='none';next.style.opacity='0';
    if(isVideo(next)&&next.seeking)await new Promise(resolve=>{
     const done=()=>{clearTimeout(timer);next.removeEventListener('seeked',done);resolve();};
     const timer=setTimeout(done,2500);next.addEventListener('seeked',done,{once:true});
    });
    active=next;preparing=null;syncPlayback();
    next.getBoundingClientRect();next.style.transition='opacity .8s ease-in-out';next.style.opacity='1';
    updateLocation(next);
    await sleep(850);
    outgoing.style.transition='none';outgoing.style.opacity='0';if(isVideo(outgoing))outgoing.pause();outgoing=null;syncPlayback();
   }catch(error){preparing=null;status.textContent='视频暂未能播放，保留当前背景。';outgoing=null;syncPlayback();}
  }
  switching=false;
 }
 document.querySelectorAll('[data-video]').forEach(b=>b.addEventListener('click',()=>{pending=b.dataset.video;preparing=sources[pending];beginFromGesture(preparing);drain();}));
 document.addEventListener('visibilitychange',syncPlayback);
 const observer=new MutationObserver(syncPlayback);observer.observe(document.body,{attributes:true,attributeFilter:['class']});observer.observe(intro,{attributes:true,attributeFilter:['class']});
 document.querySelector('#intro').addEventListener('click',syncPlayback);
 sources.first.addEventListener('error',()=>{status.textContent='视频暂未能播放，当前显示静态预览。';});
 syncPlayback();
 requestAnimationFrame(easeEnding);
})();
