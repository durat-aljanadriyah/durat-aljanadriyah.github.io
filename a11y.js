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
 /* every control gets a name in the page language: fixed English labels in the markup are translated, and a control whose
    words are hidden (icon-only at this width) is named from its own hidden words, its title or its image */
 const EN_AR={"Zoom in":"تكبير","Zoom out":"تصغير","Show all":"عرض المخطط كاملا","Full screen":"ملء الشاشة","Exit full screen":"الخروج من ملء الشاشة","Share":"مشاركة","Cancel":"إلغاء","Close":"إغلاق","prev":"السابق","next":"التالي","Previous":"السابق","Next":"التالي","Search":"بحث","Language":"اللغة","Journey":"خطوات الجولة","Reset view":"إعادة ضبط العرض","Rotate":"تدوير","Menu":"القائمة","Back":"رجوع","Play":"تشغيل","Pause":"إيقاف مؤقت","Filters":"التصفية","Saved":"المحفوظات","Compass":"البوصلة","Toggle":"تبديل","Show the area":"عرض المنطقة المحيطة","Day or night":"نهار أو ليل","Time of day":"وقت اليوم","Locate":"موقعي","Layers":"الطبقات","Durat Al Janadriyah by Waheej":"درة الجنادرية من وهيج العقارية","Durat Al Janadriyah":"درة الجنادرية"};
 const AR_EN={};for(const k in EN_AR)AR_EN[EN_AR[k]]=k;
 const BYID={zIn:["تكبير","Zoom in"],zOut:["تصغير","Zoom out"],zFit:["عرض المخطط كاملا","Show all"],zFull:["ملء الشاشة","Full screen"],hintX:["إلغاء","Cancel"],fShare:["مشاركة نتائج التصفية","Share these results"],todB:["وقت اليوم","Time of day"],copB:["اسأل يوفي","Ask Yovi"]};
 function nameAll(){const A=ar();
  document.querySelectorAll("[aria-label]").forEach(e=>{const v=e.getAttribute("aria-label");if(A&&EN_AR[v])e.setAttribute("aria-label",EN_AR[v]);else if(!A&&AR_EN[v])e.setAttribute("aria-label",AR_EN[v])});
  for(const id in BYID){const e=document.getElementById(id);if(e&&e.dataset.an!=="x"){const cur=e.getAttribute("aria-label");if(!cur||EN_AR[cur]||AR_EN[cur]||e.dataset.an==="1"){e.setAttribute("aria-label",BYID[id][A?0:1]);e.dataset.an="1"}}}
  document.querySelectorAll("button,[role=button],a[href],[role=tab],[role=menuitemradio],[role=menuitemcheckbox],[role=radio]").forEach(e=>{
   if(e.dataset.an==="1"&&e.dataset.anl===(A?"ar":"en"))return;
   const vis=(typeof e.innerText==="string"?e.innerText:e.textContent||"").replace(/\s+/g," ").trim();
   if(vis){if(e.dataset.an==="2"){e.removeAttribute("aria-label");delete e.dataset.an}return}
   if(e.dataset.an!=="2"&&(e.getAttribute("aria-label")||e.getAttribute("aria-labelledby")))return;
   const hid=(e.textContent||"").replace(/\s+/g," ").trim(),im=e.querySelector("img[alt]:not([alt=''])"),ti=e.getAttribute("title")||"";
   const nm=hid||ti||(im&&im.getAttribute("alt"))||"";if(nm){e.setAttribute("aria-label",nm);e.dataset.an="2";e.dataset.anl=A?"ar":"en"}})}
 let nt=0;const nameSoon=()=>{clearTimeout(nt);nt=setTimeout(nameAll,250)};
 function boot(){skip();label();nameAll();try{new MutationObserver(nameSoon).observe(document.body,{childList:true,subtree:true});addEventListener("resize",nameSoon)}catch(e){}
  new MutationObserver(nameAll).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});const m=document.getElementById("modal");if(m)watch(m);
  new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]})}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
