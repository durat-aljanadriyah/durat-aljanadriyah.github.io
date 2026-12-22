/* Accessibility helpers shared by every page: names for icon-only buttons (in the page language), a skip link,
   and focus handling for pop-up dialogs (move focus in, keep Tab inside, give it back on close). */
(function(){
 const ar=()=>document.documentElement.lang!=="en";
 const LB={cSave:["حفظ القطعة","Save plot"],cShare:["مشاركة","Share"],cClose:["إغلاق البطاقة","Close card"],fClose:["إغلاق التصفية","Close filters"],mX:["إغلاق","Close"],trayGo:["قارن القطع","Compare plots"],pcG:["الاتجاهات في خرائط Google","Directions in Google Maps"]};
 function label(){for(const id in LB){const e=document.getElementById(id);if(e&&!e.textContent.trim())e.setAttribute("aria-label",LB[id][ar()?0:1])}
  const m=document.getElementById("modal");if(m&&document.getElementById("mT"))m.setAttribute("aria-labelledby","mT");
  const map=document.getElementById("map");if(map&&map.getAttribute("role")==="application"){map.removeAttribute("role");map.setAttribute("aria-label",ar()?"المخطط التفاعلي، استخدم قائمة النتائج للتنقل بلوحة المفاتيح":"Interactive plan. Use the results list to browse with the keyboard")}
  const sk=document.getElementById("skipL");if(sk)sk.textContent=ar()?"تخط إلى المحتوى":"Skip to content"}
 function skip(){if(document.getElementById("skipL"))return;const t=document.querySelector("main,[role=main],#map,section");if(!t)return;if(!t.id)t.id="mainC";t.setAttribute("tabindex","-1");
  const a=document.createElement("a");a.id="skipL";a.href="#"+t.id;a.style.cssText="position:fixed;z-index:2147483001;top:-60px;inset-inline-start:12px;background:#eaedf0;color:#0a1c2a;padding:8px 14px;border-radius:10px;font:600 14px var(--f,Almarai,sans-serif);transition:top .15s";
  a.addEventListener("focus",()=>a.style.top="12px");a.addEventListener("blur",()=>a.style.top="-60px");document.body.prepend(a)}
 const FOC='a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';
 let last=null;
 function watch(d){new MutationObserver(()=>{const on=d.classList.contains("on");if(on&&!d._open){d._open=1;last=document.activeElement;setTimeout(()=>{const f=d.querySelector(".mb "+FOC)||d.querySelector(FOC);f&&f.focus({preventScroll:true})},60)}else if(!on&&d._open){d._open=0;try{last&&last.focus({preventScroll:true})}catch(e){}}}).observe(d,{attributes:true,attributeFilter:["class"]});
  d.addEventListener("keydown",e=>{if(e.key!=="Tab"||!d.classList.contains("on"))return;const f=[...d.querySelectorAll(FOC)].filter(x=>x.offsetParent!==null);if(!f.length)return;const a=f[0],b=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus()}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}})}
 function boot(){skip();label();const m=document.getElementById("modal");if(m)watch(m);
  new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]})}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
