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
 }
 function reset(){zoom=1;layout();viewport.scrollTo(0,0);}
 window.resetAtlasView=reset;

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
 const pointers=new Map();let gesture=null,moved=false;
 const distance=()=>{const a=[...pointers.values()];return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);};
 viewport.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;
  if(pointers.size===2){if(e.isTrusted)viewport.setPointerCapture(e.pointerId);gesture={distance:distance(),zoom};}
 });
 viewport.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  const old=pointers.get(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(Math.hypot(e.clientX-old.x,e.clientY-old.y)>2){moved=true;if(e.isTrusted)viewport.setPointerCapture(e.pointerId);}
  if(pointers.size===1){viewport.scrollLeft-=e.clientX-old.x;viewport.scrollTop-=e.clientY-old.y;}
  else if(gesture){
   const pts=[...pointers.values()],cx=(pts[0].x+pts[1].x)/2,cy=(pts[0].y+pts[1].y)/2;
   const rect=atlas.getBoundingClientRect(),px=(cx-rect.left)/rect.width,py=(cy-rect.top)/rect.height;
   zoom=Math.max(1,Math.min(5,gesture.zoom*distance()/gesture.distance));layout();
   const next=atlas.getBoundingClientRect();viewport.scrollLeft+=next.left+px*next.width-cx;viewport.scrollTop+=next.top+py*next.height-cy;
  }
 });
 const release=e=>{pointers.delete(e.pointerId);if(pointers.size<2)gesture=null;};
 viewport.addEventListener('pointerup',release);viewport.addEventListener('pointercancel',release);
 viewport.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false;}},true);
 new ResizeObserver(layout).observe(viewport);reset();
})();
