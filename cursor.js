(() => {
 if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
 const cursor=document.createElement('div');cursor.id='gold-cursor';cursor.setAttribute('aria-hidden','true');
 cursor.innerHTML='<span class="cursor-ring"></span><span class="cursor-core"></span><canvas width="88" height="128"></canvas>';
 document.body.append(cursor);document.body.classList.add('custom-cursor');
 const canvas=cursor.querySelector('canvas'),ctx=canvas.getContext('2d');
 const flame=document.createElement('video');flame.src='assets/cursor-flame.mov';flame.muted=true;flame.loop=true;flame.playsInline=true;flame.preload='auto';
 let visible=false,burning=false;
 document.addEventListener('pointermove',e=>{visible=true;cursor.style.left=e.clientX+'px';cursor.style.top=e.clientY+'px';cursor.classList.add('visible');},{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{visible=false;cursor.classList.remove('visible');});
 document.addEventListener('pointerdown',()=>cursor.classList.add('pressed'));
 document.addEventListener('pointerup',()=>cursor.classList.remove('pressed'));
 const intro=document.querySelector('#intro');
 function mode(){burning=intro.classList.contains('awaiting');cursor.classList.toggle('flame',burning);if(burning&&!document.hidden)flame.play().catch(()=>{});else flame.pause();}
 new MutationObserver(mode).observe(intro,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',mode);
 function draw(){requestAnimationFrame(draw);if(!burning||!visible||document.hidden||flame.readyState<2)return;
 ctx.clearRect(0,0,88,128);
 // Crop the black-background flame only, excluding the recording's interface.
 ctx.drawImage(flame,flame.videoWidth*.47,flame.videoHeight*.46,flame.videoWidth*.27,flame.videoHeight*.35,0,0,88,128);
 }requestAnimationFrame(draw);mode();
})();
