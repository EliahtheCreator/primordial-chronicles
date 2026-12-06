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
 const flame=document.createElement('video');flame.src='assets/cursor-flame.mov';flame.muted=true;flame.loop=true;flame.playsInline=true;flame.preload='auto';
 let visible=false,burning=false,x=-100,y=-100,rx=x,ry=y,previous=0,pulse;
 document.addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;if(!visible){rx=x;ry=y;}visible=true;cursor.classList.add('visible');},{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{visible=false;cursor.classList.remove('visible');});
 document.addEventListener('pointerdown',e=>{if(e.target.closest('button,a')){clearTimeout(pulse);cursor.classList.add('pressed');pulse=setTimeout(()=>cursor.classList.remove('pressed'),450);}});
 const intro=document.querySelector('#intro');
 let modeInitialized=false;
 flame.addEventListener('loadeddata',()=>cursor.classList.add('flame-loaded'));
 function mode(){const next=!intro.classList.contains('finished')&&(intro.classList.contains('spark-lit')||intro.classList.contains('awaiting'));
  if(modeInitialized&&next===burning&&!document.hidden)return;
  modeInitialized=true;burning=next;cursor.classList.toggle('flame',burning);
  if(burning&&!document.hidden){flame.play().then(()=>cursor.classList.add('flame-loaded')).catch(()=>cursor.classList.remove('flame-loaded'));}else flame.pause();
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
 if(!burning||!visible||document.hidden||flame.readyState<2)return;ctx.clearRect(0,0,88,128);ctx.drawImage(flame,flame.videoWidth*.47,flame.videoHeight*.46,flame.videoWidth*.27,flame.videoHeight*.35,0,0,88,128);
 // Convert the recording's black matte to real alpha, including soft flame edges.
 const pixels=ctx.getImageData(0,0,88,128),data=pixels.data;
 for(let i=0;i<data.length;i+=4){
  const brightness=Math.max(data[i],data[i+1],data[i+2]);
  const alpha=Math.max(0,Math.min(1,(brightness-22)/233));
  data[i+3]=Math.round(alpha*255);
  if(alpha>0){data[i]=Math.min(255,data[i]/alpha);data[i+1]=Math.min(255,data[i+1]/alpha);data[i+2]=Math.min(255,data[i+2]/alpha);}
 }
 ctx.putImageData(pixels,0,0);
 }requestAnimationFrame(draw);mode();
})();
