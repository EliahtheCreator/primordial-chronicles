(() => {
 const dialog=document.querySelector('#chronicle'),article=document.querySelector('#chronicle-text');
 for(const lang of ['en','zh']){
  const section=document.createElement('section');section.lang=lang==='en'?'en':'zh-CN';
  const label=document.createElement('h2');label.textContent=lang==='en'?'The Primordial Chronicle':'混元 · 前言总序';section.append(label);
  for(const row of window.chronicleData){const p=document.createElement(row.heading?'h3':'p');p.textContent=row[lang];section.append(p);}
  article.append(section);
 }
 document.querySelector('#prologue').addEventListener('click',()=>{dialog.showModal();dialog.scrollTop=0;dialog.classList.add('unfold');});
 document.querySelector('#close-chronicle').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>dialog.classList.remove('unfold'));
})();
