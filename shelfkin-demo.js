(function(){
 var v=document.getElementById('sk-video'); if(!v||!('IntersectionObserver' in window)) return;
 var calm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(calm) return;
 var io=new IntersectionObserver(function(es){es.forEach(function(en){
  if(en.isIntersecting){ if(v.preload!=='auto') v.preload='auto'; var p=v.play(); if(p&&p.catch) p.catch(function(){}); }
  else { v.pause(); }
 });},{threshold:0.35});
 io.observe(v);
})();
