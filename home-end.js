window.dujEl=window.dujEl||function(e){var t=e&&e.target;return t&&t.nodeType===1?t:(t&&t.parentElement)||document.documentElement};/* waveU W2: an event target is not always an element (document, window, text) */
(function(){
 document.addEventListener("click",e=>{const b=dujEl(e).closest(".useg button");if(!b)return;const c=b.closest(".ucard");c.classList.toggle("street",b.dataset.v==="st");c.querySelectorAll(".useg button").forEach(x=>x.classList.toggle("on",x===b))});
 const M=window.DUJModels&&window.DUJModels();
 document.addEventListener("click",e=>{const b=dujEl(e).closest(".mb");if(!b)return;document.querySelectorAll(".mb").forEach(x=>x.setAttribute("aria-selected",x===b));M&&M.show(b.dataset.m)});
})();
(function(){const g=document.getElementById("gal");if(!g)return;let cur="villas",ix=0;const ar=()=>document.documentElement.lang==="ar";
const imgs=k=>[...g.querySelectorAll('img[data-g="'+k+'"]')];
function show(k,i){cur=k;document.querySelectorAll("#models .pg").forEach(x=>x.style.transform="scaleX(0)");const L=imgs(k);ix=(i+L.length)%L.length;g.querySelectorAll("img").forEach(x=>x.classList.toggle("on",x===L[ix]));
 const d=g.querySelector(".gdots");d.innerHTML=L.length>1?L.map((_,n)=>`<i class="${n===ix?"on":""}"></i>`).join(""):"";g.classList.toggle("one",L.length<2);
 document.querySelectorAll("#models .mb").forEach(b=>b.setAttribute("aria-selected",b.dataset.g===k))}
document.addEventListener("click",e=>{const b=dujEl(e).closest("#models .mb");if(b)return show(b.dataset.g,0);if(dujEl(e).closest("#gal .gn"))show(cur,ix+1);if(dujEl(e).closest("#gal .gp"))show(cur,ix-1)});
function txt(){const A=ar();document.querySelectorAll("#models .mb").forEach(b=>b.querySelector("span").textContent=A?b.dataset.ar:b.dataset.en);
 document.getElementById("galT").textContent=A?"استكشف درة الجنادرية.":"Explore Durat Al Janadriyah.";
 document.getElementById("galP").textContent=A?"صور تصميمية من المشروع لأغراض توضيحية: الفلل والعمارات والشريط التجاري والمجمع التجاري والجامع والحدائق.":"Design renders of the project, for illustration: villas, mixed-use buildings, the commercial strip and complex, the mosque and the parks.";
 {const ey=document.querySelector("#models .eyebrow");if(ey)ey.textContent=A?"معرض المشروع":"Project gallery"}document.getElementById("galN").textContent=A?"صور تصميمية لأغراض توضيحية.":"Design renders, for illustration.";
 if(typeof T!=="undefined"){T.ar.dmm="طريق الدمام";T.en.dmm="DAMMAM ROAD";T.ar.khr="طريق خريص";T.en.khr="KHURAIS ROAD"}
 document.querySelectorAll("[data-l-ar]").forEach(e=>e.textContent=A?e.dataset.lAr:e.dataset.lEn);try{dmDraw()}catch(e){}try{khDraw()}catch(e){}}
const ORD=[...document.querySelectorAll("#models .mb")].map(b=>b.dataset.g),DUR=5200;let hold=0,t0=performance.now();
function next(){const L=imgs(cur);if(ix+1<L.length)show(cur,ix+1);else show(ORD[(ORD.indexOf(cur)+1)%ORD.length],0);t0=performance.now()}
let gv=true,stop=0;try{new IntersectionObserver(e=>gv=e[0].isIntersecting).observe(g)}catch(e){}
function loop(now){const on=gv&&!stop&&!document.hidden;if(on&&now>hold){const p=Math.min(1,(now-t0)/DUR);const b=document.querySelector('#models .mb[aria-selected="true"] .pg');if(b){const L=imgs(cur);b.style.transform=`scaleX(${(ix+p)/L.length})`}if(p>=1)next()}else t0=now;requestAnimationFrame(loop)}requestAnimationFrame(loop);
const pause=()=>{hold=performance.now()+9000;t0=performance.now()};g.addEventListener("pointerdown",pause);g.addEventListener("mouseenter",pause);g.addEventListener("focusin",pause);
{/* WCAG 2.2.2: the slideshow can be stopped */const pb=document.createElement("button");pb.type="button";pb.className="gpause";pb.style.cssText="position:absolute;z-index:3;bottom:12px;inset-inline-start:12px;width:36px;height:36px;border-radius:10px;border:0;background:rgba(10,28,42,.6);color:#eaedf0;cursor:pointer;display:grid;place-items:center";
 const paint=()=>{const A=ar();pb.setAttribute("aria-label",stop?(A?"تشغيل العرض":"Play slideshow"):(A?"إيقاف العرض":"Pause slideshow"));pb.innerHTML=stop?'<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>':'<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>'};
 pb.onclick=e=>{e.stopPropagation();stop=stop?0:1;t0=performance.now();paint()};paint();if(getComputedStyle(g).position==="static")g.style.position="relative";g.appendChild(pb);
 new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]})}document.querySelector("#models .mdl").addEventListener("click",pause);
let sx=null;g.addEventListener("pointerdown",e=>sx=e.clientX);g.addEventListener("pointerup",e=>{if(sx!==null&&Math.abs(e.clientX-sx)>40)show(cur,ix+(e.clientX<sx?1:-1)*(ar()?-1:1));sx=null});
/* Khurais Road label on the location teaser */
const sv=document.querySelector(".dmsvg");let kt=null,kp=null;if(sv){const NS="http://www.w3.org/2000/svg";kp=document.createElementNS(NS,"path");kp.id="khr";kp.setAttribute("d","M900 1153 L970 1057 L1040 960 L1100 877 L1180 800 L1240 710 L1265 660 L1295 590 L1320 520 L1340 450 L1358 370 L1372 290");kp.setAttribute("fill","none");sv.appendChild(kp);kt=document.createElementNS(NS,"text");kt.setAttribute("dy","7");sv.appendChild(kt)}
window.khDraw=function(){if(!(kt&&window.roadLabel))return;const sec=document.getElementById("location"),S=sec.getBoundingClientRect(),avoid=[...sec.querySelectorAll("h2,.lede,.eyebrow,.panel,.lpin .lc")].map(e=>e.getBoundingClientRect()).filter(r=>r.width>0);const ar=lang==="ar";let best=null;for(let off=120;off<=960;off+=30){roadLabel(kt,kp,off,T[lang].khr,ar);const el=ar?kt._h:kt;if(!el)return;const r=el.getBoundingClientRect();if(!r.width)continue;const inside=r.top>S.top+8&&r.bottom<S.bottom-8&&r.left>S.left+8&&r.right<S.right-8;const clear=!avoid.some(a=>r.right>a.left-12&&r.left<a.right+12&&r.bottom>a.top-12&&r.top<a.bottom+12);if(inside&&clear){best=off;break}}if(best===null)roadLabel(kt,kp,600,T[lang].khr,ar)};addEventListener("scroll",()=>{clearTimeout(window.__khT);window.__khT=setTimeout(()=>{try{khDraw()}catch(e){}},120)},{passive:true});addEventListener("resize",()=>{try{khDraw()}catch(e){}});
new MutationObserver(txt).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});show("villas",0);txt()})();
(function(){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("go");io.unobserve(e.target)}}),{threshold:.35});document.querySelectorAll(".fzsep,#pbox").forEach(e=>io.observe(e))})();
