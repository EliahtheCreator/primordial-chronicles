(() => {
 const close=document.querySelector('#close-map'),prologue=document.querySelector('#prologue');
 prologue.textContent='前言总序';
 const nav=document.createElement('div');nav.className='map-top-actions';close.before(nav);nav.append(close,prologue);
})();
