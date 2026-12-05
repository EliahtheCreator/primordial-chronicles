(() => {
 const viewport=document.querySelector('.atlas-space'), atlas=document.querySelector('#atlas');
 const stage=document.createElement('div');stage.className='map-stage';atlas.before(stage);stage.append(atlas);
 let zoom=1,baseWidth=100;
 function layout(){
  const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;
  baseWidth=Math.max(80,Math.min(w-32,(h-32)*1.5,1280));
  const sw=baseWidth*zoom,sh=sw/1.5;
  stage.style.width=Math.max(w,sw+32)+'px';stage.style.height=Math.max(h,sh+32)+'px';
  atlas.style.width=baseWidth+'px';atlas.style.height=baseWidth/1.5+'px';
  atlas.style.left=Math.max(16,(w-sw)/2)+'px';atlas.style.top=Math.max(16,(h-sh)/2)+'px';
  atlas.style.transform=`scale(${zoom})`;
  document.querySelector('#zoom').title=`适应窗口 · 当前 ${Math.round(zoom*100)}%`;
 }
 function reset(){zoom=1;layout();viewport.scrollTo(0,0);}
 window.resetAtlasView=reset;
 document.querySelector('#zoom').addEventListener('click',reset);
 viewport.addEventListener('wheel',e=>{
  if(!e.shiftKey)return;e.preventDefault();
  const delta=(e.deltaY||e.deltaX)*(e.deltaMode===1?16:e.deltaMode===2?viewport.clientHeight:1);
  const old=atlas.getBoundingClientRect(),vr=viewport.getBoundingClientRect();
  const px=(e.clientX-old.left)/old.width,py=(e.clientY-old.top)/old.height;
  zoom=Math.max(1,Math.min(5,zoom*Math.exp(-delta*.002)));layout();
  const next=atlas.getBoundingClientRect();
  viewport.scrollLeft+=next.left+px*next.width-e.clientX;
  viewport.scrollTop+=next.top+py*next.height-e.clientY;
 },{passive:false});
 new ResizeObserver(layout).observe(viewport);reset();
})();
