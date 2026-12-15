/* Cinemáticas con el mismo formato que el menú principal: pantalla completa, fondo ilustrado difuminado y escena centrada. */
(function(){
  const css=document.createElement('style');
  css.textContent=`
    body.cine-menu::before{content:"";position:fixed;inset:-24px;z-index:20;background:#07050a var(--mm-img) center/cover no-repeat;filter:blur(16px) brightness(.5) saturate(1.1)}
    body.cine-menu #wrap{position:fixed!important;inset:0!important;z-index:21;width:auto!important;max-width:none!important;padding:0!important;margin:0!important;display:grid!important;place-items:center;background:transparent!important}
    body.cine-menu #wrap::after{display:none!important}
    body.cine-menu canvas{width:min(100vw,calc(100vh*1.6))!important;height:auto!important;border:0!important;border-radius:0!important;box-shadow:0 0 60px #000!important;filter:none!important}
    @supports(height:100dvh){body.cine-menu canvas{width:min(100vw,calc(100dvh*1.6))!important}}
  `;
  document.head.appendChild(css);
  let on=false;
  (function watch(){
    let now=false;
    now=typeof CN!=='undefined'&&state==='cine';
    if(now!==on){on=now;document.body.classList.toggle('cine-menu',on)}
    requestAnimationFrame(watch);
  })();
})();
