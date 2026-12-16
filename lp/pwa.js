/* Truth Files · als App installieren */
(() => {
'use strict';
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
const btns = [...document.querySelectorAll('.inst')];
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let ev = null;
const show = on => btns.forEach(b => b.hidden = !on);
show(false);
if (standalone) return;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; show(true); });
addEventListener('appinstalled', () => { ev = null; show(false); });
if (ios) show(true);
btns.forEach(b => b.addEventListener('click', async () => {
  if (ev){ ev.prompt(); try{ await ev.userChoice; }catch(e){} ev = null; show(false); return; }
  if (ios){
    let box = document.querySelector('.insthint');
    if (!box){
      box = document.createElement('div'); box.className = 'insthint'; box.setAttribute('role', 'dialog');
      box.innerHTML = '<p></p><button type="button">OK</button>';
      box.querySelector('p').textContent = b.dataset.ios || '';
      box.querySelector('button').addEventListener('click', () => box.remove());
      document.body.appendChild(box);
    }
  }
}));
})();
