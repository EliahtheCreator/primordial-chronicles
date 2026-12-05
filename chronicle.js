(() => {
 const dialog=document.querySelector('#chronicle'),article=document.querySelector('#chronicle-text');
 const title=document.createElement('h2');title.textContent='前言总序 · The Primordial Chronicle';article.append(title);
 for(const row of window.chronicleData){
  const pair=document.createElement('div');pair.className='chronicle-pair';
  for(const lang of ['en','zh']){const p=document.createElement(row.heading?'h3':'p');p.lang=lang==='en'?'en':'zh-CN';p.textContent=row[lang];pair.append(p);}
  article.append(pair);
 }
 document.querySelector('#prologue').addEventListener('click',()=>{dialog.showModal();dialog.scrollTop=0;dialog.classList.add('unfold');});
 document.querySelector('#close-chronicle').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>dialog.classList.remove('unfold'));
})();
