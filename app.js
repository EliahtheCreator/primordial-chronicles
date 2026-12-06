const intro = document.querySelector('#intro');
const world = document.querySelector('#world');
const canvas = document.querySelector('#fire');
const quotes = document.querySelectorAll('.quotation');
let start = performance.now();
let complete = false;
let gl;
let program;
let timeLocation;
let resolutionLocation;
let originLocation;
let burnStart = null;
let ready = false;
let animationId;
const ignite = document.querySelector('#ignite');
const openingTitle=document.querySelector('#opening-title');
let letteringTexture;
const sparkButton=document.querySelector('#spark-start');
let sparkStarted=false,titleStart=null;
const burnDuration = 6.5;


const stories = {
  podde: ['THE FALLEN CROWN', 'Poddé Kingdom', '波德王国 · 伊尔城', '庞都王朝宗室的旁支，在漫长岁月中衰落。三代王室守着伊尔城，直至红龙纪元9972年，强邻一夜攻破城池。', '德沙抱着七岁的女儿逃离火海。父母、妻子在城破时的乱兵中丧命，而散落故土的旧民仍在等待他们的王归来。'],
  vardun: ['THE BORDER OF WAR', 'Vardun Dominion', '瓦尔敦领国', '波德西南疆域的强大邻国。铁骑越过边境，伊尔城在一夜之间陷落。'],
  temple: ['THE PRICE OF BLOOD', 'Temple of Pamir', '帕冥雪山 · 雪神庙', '德沙跋涉至混元边缘，本想献出自己的性命，让女儿继承力量。神庙却要求献上他最爱的人。', '女儿误解了父亲的目光，于夜间独自登上祭坛。金色的维纳斯之池随之涌现，一滴黑色神血落入其中。德沙活了下来。'],
  pondo: ['THE FIRST THRONE', 'Pondo Dynasty', '庞都王朝', '人类的第一个王朝，也是混元大陆最强大的王朝。诸附庸国环绕其疆域，北方雪山俯瞰王都。', '女皇比洛琪曾在此登上权力之巅。她从统治中得出自己的判断：长久安稳会使文明腐化。她因此选择与混沌之神结盟。'],
  chaos: ['THE WILL OF CHAOS', 'Abiophler', '阿比奥弗勒 · 混沌之神', '造神者埃韦里亚维的混沌理念化身。祂相信危机会迫使生命团结、学习，并在一次次动荡中延续文明。', '祂与凡人女皇比洛琪生下半神托布勒格特瓦斯达，让懂得人性的神裔替祂在人间践行意志。'],
  purity: ['THE WILL OF PURITY', 'Riyava', '里亚瓦 · 无上之主', '造神者埃韦里亚维的本真理念化身。祂相信万物守住自身本性，文明便能自然演化，长久存续。', '德沙的扩张使半神的破界能量暴涨。为维持双神平衡，里亚瓦派出右手的化身伊切克罗莫诺，穿过浓烟与战火搜寻德沙。'],
  prologue: ['PROLOGUE · RED DRAGON ERA, 9972', 'The Lost Crown', '序章 · 失落的王冠', '世界是造神者的躯体，双神是祂遗留的两种心念。本真与混沌的拉扯，让混元长存，也让众生成了神明角力的参与者。', '德沙逃离覆灭的王国，带着女儿走向雪山。他准备牺牲自己，换她一个能够复国的未来。女儿却在误解中独自献祭，留下父亲承受神血与失去。', '万分之一神血赋予他统帅的头脑、超人的体魄与由内瓦解万物的力量。杀戮也使愤怒与野心积累。当愤怒和势力同时抵达极限，燃烧之心便会从内部将他吞噬。', '他的帝国壮大，半神的结界随之动摇。此刻，一只巨手悬在燃烧的城镇上空。距红龙纪元终结，尚余二十八年。']
};

const dialog = document.querySelector('#story');
function openStory(key, anchor) {
  const [kicker, title, subtitle, ...paragraphs] = stories[key];
  document.querySelector('#story-kicker').textContent = kicker;
  document.querySelector('#story-title').textContent = title;
  document.querySelector('#story-subtitle').textContent = subtitle;
  document.querySelector('#story-body').replaceChildren(...paragraphs.map(text => {
    const p = document.createElement('p'); p.textContent = text; return p;
  }));
  if(!dialog.open)dialog.show();
  const rect=anchor.getBoundingClientRect();
  const right=innerWidth-rect.right, left=rect.left;
  const side=right>=left?'right':'left';
  const space=side==='right'?right:left;
  const width=Math.max(150,Math.min(320,space-24,innerWidth-24));
  dialog.style.width=width+'px';
  const x=side==='right'?rect.right+12:rect.left-width-12;
  dialog.style.left=Math.max(10,Math.min(innerWidth-width-10,x))+'px';
  const height=dialog.getBoundingClientRect().height;
  dialog.style.top=Math.max(12,Math.min(innerHeight-height-12,rect.top+rect.height/2-height/2))+'px';
  dialog.animate([{opacity:0,translate:side==='right'?'-8px 0':'8px 0'},{opacity:1,translate:'0 0'}],{duration:230,easing:'ease-out'});
}
document.querySelectorAll('[data-place]').forEach(button => button.addEventListener('click', () => openStory(button.dataset.place,button)));

document.querySelector('#close-story').addEventListener('click', () => dialog.close());
document.addEventListener('click',e=>{if(dialog.open&&!dialog.contains(e.target)&&!e.target.closest('[data-place]'))dialog.close();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dialog.open){dialog.close();e.preventDefault();}});
document.querySelector('.atlas-space').addEventListener('scroll',()=>{if(dialog.open)dialog.close();});
addEventListener('resize',()=>{if(dialog.open)dialog.close();});

function finish() {
  complete = true; ready = false;
  cancelAnimationFrame(animationId);
  intro.className = 'finished';
  world.classList.add('visible'); world.inert = false;
  ignite.tabIndex = -1;
}
document.querySelector('#skip').addEventListener('click', e => {e.stopPropagation(); finish();});
document.querySelector('#replay').addEventListener('click', () => {
  showMap(false);
  cancelAnimationFrame(animationId);
  complete = false; ready = false; burnStart = null; start = performance.now();
  window.resetOpeningMusic?.();
  sparkStarted=false;titleStart=null;sparkButton.disabled=false;
  intro.className = ''; canvas.classList.remove('active');
  world.classList.remove('visible'); world.inert = true; ignite.tabIndex = -1;
  quotes.forEach(q => q.classList.remove('active'));
  animationId = requestAnimationFrame(frame);
});
sparkButton.addEventListener('click',e=>{
 e.stopPropagation();if(sparkStarted)return;
 sparkStarted=true;sparkButton.disabled=true;intro.classList.remove('spark-ready');intro.classList.add('spark-lit');
 window.beginSparkMusic?.();
});
const openingAudio=document.querySelector('#background-music');
openingAudio.addEventListener('error',()=>{if(sparkStarted&&titleStart===null){sparkStarted=false;sparkButton.disabled=false;intro.classList.remove('spark-lit');}});
openingAudio.addEventListener('timeupdate',()=>{
 if(sparkStarted&&titleStart===null&&!complete&&openingAudio.currentTime>=7)titleStart=performance.now();
});
function lightVeil(x, y) {
  if (!ready || burnStart !== null || complete) return;
 
  try{captureOpeningLettering();}catch(error){console.warn('Opening lettering unavailable',error);}
  burnStart = performance.now(); ready = false;
  ignite.tabIndex = -1; intro.classList.remove('awaiting');
  if (gl) gl.uniform2f(originLocation, x / innerWidth, 1 - y / innerHeight);
  intro.classList.add('burning'); canvas.classList.add('active'); world.classList.add('visible');
}
intro.addEventListener('click', e => {
  if (e.target.closest('#skip')) return;
  lightVeil(e.detail === 0 ? innerWidth / 2 : e.clientX, e.detail === 0 ? innerHeight / 2 : e.clientY);
});

function captureOpeningLettering(){
 if(!gl)return;
 const sheet=document.createElement('canvas');sheet.width=canvas.width;sheet.height=canvas.height;
 const ctx=sheet.getContext('2d'),ratio=sheet.width/innerWidth;ctx.scale(ratio,ratio);
 for(const element of [...openingTitle.querySelectorAll('span,p'),ignite]){
  const rect=element.getBoundingClientRect(),style=getComputedStyle(element),size=parseFloat(style.fontSize);
  ctx.font=`${style.fontWeight} ${size}px ${style.fontFamily}`;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.letterSpacing=style.letterSpacing==='normal'?'0px':style.letterSpacing;
  const gradient=ctx.createLinearGradient(rect.left,rect.top,rect.right,rect.bottom);
  gradient.addColorStop(0,'#896128');gradient.addColorStop(.32,'#c8a566');gradient.addColorStop(.48,'#ecd6a4');gradient.addColorStop(.65,'#a57a36');gradient.addColorStop(1,'#d7b570');
  ctx.fillStyle=gradient;ctx.fillText(element.textContent,rect.left+rect.width/2,rect.top+rect.height/2);
 }
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,letteringTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet);
}
function initFire() {
  gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
  if (!gl) return;
  const vertex = 'attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}';
  const fragment = `precision highp float;
uniform vec2 resolution;uniform vec2 origin;uniform float time;uniform sampler2D lettering;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.;float a=.5;for(int i=0;i<3;i++){v+=a*noise(p);p=p*2.03+7.1;a*=.5;}return v;}
float front(vec2 p,float r){return length(p)-r+(fbm(p*6.)-.5)*.12+(noise(p*37.)-.5)*.014;}
float secondary(vec2 p, vec2 center, float delay){
 if(time<delay)return 100.;
 vec2 aspect=resolution/min(resolution.x,resolution.y);
 vec2 q=p+(origin-center)*aspect;
 return length(q)-pow(max(time-delay,0.),1.15)*.20+.018*(noise(q*32.)-.5);
}
float burnField(vec2 p,float radius){
 float d=front(p,radius);
 d=min(d,secondary(p,vec2(.16,.77),1.15));
 d=min(d,secondary(p,vec2(.84,.28),1.8));
 d=min(d,secondary(p,vec2(.78,.82),2.35));
 d=min(d,secondary(p,vec2(.23,.21),2.7));
 return d;
}
void main(){
vec2 aspect=resolution/min(resolution.x,resolution.y);
vec2 p=(gl_FragCoord.xy/resolution-origin)*aspect;
vec2 farCorner=max(origin,1.-origin)*aspect;
float progress=clamp(time/${burnDuration.toFixed(1)},0.,1.);
float radius=mix(-.04,length(farCorner)+.16,pow(progress,1.12));
float d=burnField(p,radius);
float grain=noise(gl_FragCoord.xy*.6);
float cover=smoothstep(-.001,.002,d);
float ember=exp(-abs(d)*650.);
// Sample the combustion edge below each pixel: narrow tongues rise from it.
float tongues=0.;
for(int i=1;i<=5;i++){
 float h=float(i)*.007;
 float drift=(noise(vec2(p.x*45.,p.y*18.-time*2.5))-.5)*h*.85;
 float source=burnField(p-vec2(drift,h),radius);
 float plume=noise(vec2(p.x*160.+drift*20.,p.y*60.-time*5.));
 float hot=exp(-abs(source)*420.)*pow(1.-h/.045,1.35);
 tongues=max(tongues,hot*smoothstep(.26,.7,plume)*1.8);
}
float heat=max(ember,tongues);
float glow=exp(-abs(d)*110.)*.14;
vec3 fire=mix(vec3(.42,.13,.009),vec3(.78,.43,.065),smoothstep(.05,.6,heat));
fire=mix(fire,vec3(.93,.67,.22),smoothstep(.65,1.,heat));
vec3 soot=vec3(.026,.018,.009)*exp(-max(d,0.)*60.)*(.5+grain*.5);
float alpha=max(cover,clamp(heat+glow,0.,1.));
vec3 color=mix(soot,fire,clamp(heat,0.,1.))+vec3(.19,.09,.008)*glow;
vec4 letters=texture2D(lettering,vec2(gl_FragCoord.x/resolution.x,1.-gl_FragCoord.y/resolution.y));
color=mix(color,letters.rgb,letters.a*cover);
float fade=1.-smoothstep(.97,1.,progress);
gl_FragColor=vec4(color,alpha*fade);
}`;
  function shader(type, source) { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  program = gl.createProgram(); gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex)); gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment)); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(program, 'position'); gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  timeLocation = gl.getUniformLocation(program,'time'); resolutionLocation = gl.getUniformLocation(program,'resolution'); originLocation = gl.getUniformLocation(program,'origin');
  letteringTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,letteringTexture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));
  gl.uniform1i(gl.getUniformLocation(program,'lettering'),0);
  resize();
}
function resize() { if (!gl) return; const ratio = Math.min(devicePixelRatio, 1.25,1600/innerWidth); canvas.width = innerWidth*ratio; canvas.height = innerHeight*ratio; gl.viewport(0,0,canvas.width,canvas.height); gl.uniform2f(resolutionLocation,canvas.width,canvas.height); }
addEventListener('resize',resize);
setTimeout(()=>{try { initFire(); } catch (error) { console.warn(error); gl=null; }},1200);
function frame(now) {
  if (complete) return;
  const seconds = (now-start)/1000;
  quotes[0].classList.toggle('active', seconds > .5 && seconds < 5);
  quotes[1].classList.toggle('active', seconds > 6.2 && seconds < 13.5);
  if(burnStart===null){
   const titleSeconds=titleStart===null?-1:(now-titleStart)/1000;
   const t=Math.max(0,Math.min(1,titleSeconds/4.8));
   const ease=t*t*(3-2*t);
   openingTitle.style.opacity=String(ease);openingTitle.style.transform=`scale(${.88+.12*ease})`;
   if(titleSeconds>=0&&!intro.classList.contains('title-visible'))intro.classList.add('title-visible');
   intro.classList.toggle('spark-ready',seconds>=15.2&&!sparkStarted);
   intro.classList.toggle('spark-scene',seconds>=14.8&&!sparkStarted);
   sparkButton.tabIndex=seconds>=15.2&&!sparkStarted?0:-1;
  }
  if (titleStart!==null && now-titleStart>=5800 && burnStart === null) {
    if(!ready){ready=true;intro.classList.add('awaiting');ignite.tabIndex=0;}
  }
  if (burnStart !== null) {
    const elapsed = (now-burnStart)/1000;
    if (gl) { gl.uniform1f(timeLocation, elapsed); gl.drawArrays(gl.TRIANGLES,0,6); }
    else { intro.style.opacity = Math.max(0,1-elapsed/3); }
    if (elapsed >= (gl ? burnDuration : 3)) { intro.style.opacity=''; finish(); return; }
  }
  animationId = requestAnimationFrame(frame);
}
// Opening text must never depend on a large, unrelated map asset.
start=performance.now();
window.resetOpeningMusic?.();
  sparkStarted=false;titleStart=null;sparkButton.disabled=false;
if(matchMedia('(prefers-reduced-motion: reduce)').matches||new URLSearchParams(location.search).has('map'))finish();
else animationId=requestAnimationFrame(frame);

const mapPanel = document.querySelector('#map-panel');
const templeView = document.querySelector('#temple-view');
let mapTransitioning=false;
async function showMap(open) {
 if(mapTransitioning)return;mapTransitioning=true;
 const veil=document.querySelector('#map-transition');
 veil.classList.add('opaque');await new Promise(r=>setTimeout(r,400));
 mapPanel.hidden=!open;mapPanel.inert=!open;templeView.inert=open;
 document.body.classList.toggle('map-open',open);
 if(open){window.resetAtlasView();document.querySelector('#atlas').animate([{opacity:0,transform:'scale(.72)'},{opacity:1,transform:'scale(1)'}],{duration:1300,easing:'cubic-bezier(.2,.65,.2,1)'});}
 veil.classList.remove('opaque');
 (open?document.querySelector('#close-map'):document.querySelector('#view-map')).focus();
 await new Promise(r=>setTimeout(r,400));mapTransitioning=false;
}
document.querySelector('#view-map').addEventListener('click',()=>showMap(true));
document.querySelector('#close-map').addEventListener('click',()=>showMap(false));
addEventListener('keydown',e=>{if(e.key==='Escape' && !e.defaultPrevented && !dialog.open && !mapPanel.hidden)showMap(false);});
document.querySelector('#scene-replay').addEventListener('click',()=>document.querySelector('#replay').click());
let titleTimer;
function setChapterTitle(text) {
 const title = document.querySelector('#chapter-title');
 const line = document.createElement('span');
 const initial = document.createElement('span');
 initial.className = 'chapter-initial';
 initial.textContent = text.charAt(0);
 line.append(initial, document.createTextNode(text.slice(1)));
 title.replaceChildren(line);
}
setChapterTitle(document.querySelector('#chapter-title').textContent);
document.querySelectorAll('.chapter:not(:disabled)').forEach(button=>button.addEventListener('click',()=>{
 document.querySelectorAll('.chapter').forEach(b=>{b.classList.remove('active');b.removeAttribute('aria-current');});
 button.classList.add('active');button.setAttribute('aria-current','true');
 const title=document.querySelector('#chapter-title');
 clearTimeout(titleTimer); title.classList.add('changing');
 titleTimer=setTimeout(()=>{setChapterTitle(button.dataset.title);title.classList.remove('changing');},180);
}));
if(new URLSearchParams(location.search).has('map')) showMap(true);
