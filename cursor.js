(() => {
 const touches=new Map();
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touches.set(e.pointerId,{x:e.clientX,y:e.clientY});},{passive:true});
 document.addEventListener('pointercancel',e=>touches.delete(e.pointerId),{passive:true});
 document.addEventListener('pointerup',e=>{
  const point=touches.get(e.pointerId);touches.delete(e.pointerId);
  if(!point||Math.hypot(e.clientX-point.x,e.clientY-point.y)>12)return;
  const ripple=document.createElement('div');ripple.className='touch-ripple';ripple.setAttribute('aria-hidden','true');ripple.setAttribute('popover','manual');
  ripple.style.left=e.clientX+'px';ripple.style.top=e.clientY+'px';ripple.innerHTML='<i></i><i></i><i></i>';
  document.body.append(ripple);ripple.showPopover();setTimeout(()=>ripple.remove(),950);
 },{passive:true});
 if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
 const cursor=document.createElement('div');cursor.id='gold-cursor';cursor.setAttribute('aria-hidden','true');cursor.setAttribute('popover','manual');
 cursor.innerHTML='<span class="cursor-ring"></span><span class="cursor-core"></span><canvas width="88" height="128"></canvas>';
 document.body.append(cursor);cursor.showPopover();document.body.classList.add('custom-cursor');
 const core=cursor.querySelector('.cursor-core'),canvas=cursor.querySelector('canvas'),ctx=canvas.getContext('2d');
 const frames=window.flameFrames,flame=new Image();
 flame.onload=()=>cursor.classList.add('flame-loaded');
 flame.src=frames.src;
 let flameStart=0;
 let visible=false,burning=false,x=-100,y=-100,rx=x,ry=y,previous=0,pulse;
 document.addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;if(!visible){rx=x;ry=y;}visible=true;cursor.classList.add('visible');},{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{visible=false;cursor.classList.remove('visible');});
 document.addEventListener('pointerdown',e=>{if(e.target.closest('button,a')){clearTimeout(pulse);cursor.classList.add('pressed');pulse=setTimeout(()=>cursor.classList.remove('pressed'),450);}});
 const intro=document.querySelector('#intro');
 let modeInitialized=false;
 function mode(){const next=!intro.classList.contains('finished')&&(intro.classList.contains('spark-lit')||intro.classList.contains('awaiting'));
  if(modeInitialized&&next===burning&&!document.hidden)return;
  modeInitialized=true;burning=next;cursor.classList.toggle('flame',burning);
  if(burning)flameStart=performance.now();
 }
 new MutationObserver(mode).observe(intro,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',mode);
 // Reinsert into the browser's top layer after a modal opens.
 new MutationObserver(()=>{cursor.hidePopover();cursor.showPopover();}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 // Top-layer order follows opening order, not CSS z-index.
 document.addEventListener('toggle',e=>{
  if(e.target!==cursor&&e.newState==='open'){
   cursor.hidePopover();cursor.showPopover();
  }
 },true);
 function draw(now){requestAnimationFrame(draw);const dt=Math.min(50,now-previous||16);previous=now;const follow=1-Math.exp(-dt/90);rx+=(x-rx)*follow;ry+=(y-ry)*follow;
 cursor.style.left=rx+'px';cursor.style.top=ry+'px';core.style.translate=`${x-rx}px ${y-ry}px`;canvas.style.translate=`${x-rx}px ${y-ry}px`;
 if(!burning||!visible||document.hidden||!flame.complete||!flame.naturalWidth)return;
 const f=Math.floor((now-flameStart)/1000*frames.fps)%frames.frames;
 ctx.clearRect(0,0,88,128);ctx.drawImage(flame,(f%frames.columns)*88,Math.floor(f/frames.columns)*128,88,128,0,0,88,128);
 }requestAnimationFrame(draw);mode();
})();
