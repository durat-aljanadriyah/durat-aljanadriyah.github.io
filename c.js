window.dujEl=window.dujEl||function(e){var t=e&&e.target;return t&&t.nodeType===1?t:(t&&t.parentElement)||document.documentElement};/* waveU W2: an event target is not always an element (document, window, text) */
/* Prices: the CRM decides (crm.js sets window.ANARA_PRICES from the phase's "show prices" switch). Until it answers, prices stay hidden. */
window.ANARA_PRICES=false;
/* Sales WhatsApp: the 920 line has WhatsApp. Every wa.me link on the site uses this number. */
window.SALES_WA="966920066268";window.SALES_TEL="920066268";
/* ANALYTICS — GA4 measurement ID and Microsoft Clarity project ID.
   Privacy (PDPL): nothing is loaded from Google or Microsoft, and no visitor id is created, before the visitor accepts.
   After «رفض» nothing loads. Withdrawing consent stops measurement and clears its cookies and storage.
   Fonts are self-hosted (fonts.css), so no page makes a request to Google before consent. Add ?debug=1 to see every event in the console. */
const ANALYTICS={ga4:"G-CVTVVVGVFT",clarity:"zwwx2n21tv"};
(function(){const A=ANALYTICS,dbg=/[?&]debug=1/.test(location.search);
 const BASE=(document.currentScript&&document.currentScript.src)||location.href;
 /* inside the CRM (staff) or any other frame: never measure */
 /* release checks (selftest.js): a same-origin test frame with ?selftest=1 behaves like a top-level page (consent UI shows), but never loads an analytics tag */
 const SELFTEST=(function(){try{return /[?&]selftest=1(&|$)/.test(location.search)&&window.parent!==window&&window.parent.location.origin===location.origin}catch(e){return false}})();window.DUJ_SELFTEST=SELFTEST;
 /* our own full-screen layer (fs.js) is the visitor's page, not a frame on someone else's site */
 const FRAMED=window.parent!==window&&!SELFTEST&&!(window.DUJ_FS&&DUJ_FS.shell);
 window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
 const page=((location.pathname.split("/").pop()||"index.html").replace(".html","")||"index");
 const CK="duj-consent",CV="2026-12-22";
 const read=()=>{try{const c=JSON.parse(localStorage.getItem(CK)||"null");return c&&c.v===CV?c:null}catch(e){return null}};
 let C=read();
 let gaLoaded=false,gaOn=false,clLoaded=false,clOn=false;
 function loadGA(){if(!A.ga4||FRAMED||SELFTEST)return;window["ga-disable-"+A.ga4]=false;gaOn=true;
  if(gaLoaded){gtag("consent","update",{analytics_storage:"granted"});return}gaLoaded=true;window.gtag=gtag;
  gtag("consent","default",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
  const s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+A.ga4;document.head.appendChild(s);
  gtag("js",new Date());gtag("config",A.ga4,{page_title:document.title})}
 function loadClarity(){if(!A.clarity||FRAMED||SELFTEST)return;clBlock=false;clOn=true;if(clLoaded){try{clarity("consent")}catch(e){}return}clLoaded=true;
  (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script",A.clarity);try{clarity("consent")}catch(e){}}
 /* remove a cookie on every domain level it may have been set on */
 function killCookies(re){try{const hs=location.hostname.split("."),doms=[""];for(let i=0;i<hs.length-1;i++)doms.push("."+hs.slice(i).join("."));
  document.cookie.split(";").forEach(c=>{const n=c.split("=")[0].trim();if(!n||!re.test(n))return;doms.forEach(d=>{document.cookie=n+"=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/"+(d?";domain="+d:"")})})}catch(e){}}
 function stopGA(){if(A.ga4)window["ga-disable-"+A.ga4]=true;if(gaLoaded){try{gtag("consent","update",{analytics_storage:"denied"})}catch(e){}}gaOn=false;killCookies(/^(_ga|_gid|_gat|_gcl)/);
  try{localStorage.removeItem("duj_sid")}catch(e){}}
 /* once the visitor says no, nothing more goes to Clarity in this page view: its sends are refused first, then the tag is
    stopped and taken out. (Telling the tag "consent withdrawn" made it send once more, so that call is not made.) */
 let clBlock=false;const clHost=u=>{try{return /(^|\.)clarity\.ms$/i.test(new URL(String(u&&u.url||u),location.href).hostname)}catch(e){return false}};
 function guardClarity(){if(window.__dujClGuard)return;window.__dujClGuard=true;
  try{const sb=navigator.sendBeacon&&navigator.sendBeacon.bind(navigator);if(sb)navigator.sendBeacon=function(u,d){return clBlock&&clHost(u)?true:sb(u,d)}}catch(e){}
  try{const f=window.fetch&&window.fetch.bind(window);if(f)window.fetch=function(u,o){return clBlock&&clHost(u)?Promise.resolve(typeof Response==="function"?new Response(null,{status:204}):{ok:true,status:204,json:()=>Promise.resolve({}),text:()=>Promise.resolve("")}):f(u,o)}}catch(e){}
  try{const X=XMLHttpRequest.prototype,op=X.open,sd=X.send;X.open=function(m,u){this.__clU=u;return op.apply(this,arguments)};X.send=function(){if(clBlock&&clHost(this.__clU))return;return sd.apply(this,arguments)}}catch(e){}}
 function stopClarity(){clBlock=true;if(clLoaded){guardClarity();try{clarity("stop")}catch(e){}
   try{document.querySelectorAll('script[src*="clarity.ms"],iframe[src*="clarity.ms"]').forEach(x=>x.remove())}catch(e){}
   try{delete window.clarity}catch(e){window.clarity=undefined}clLoaded=false}
  clOn=false;killCookies(/^(_clck|_clsk|CLID|ANONCHK|MR|MUID|SM)$/);
  try{Object.keys(sessionStorage).forEach(k=>{if(/^_cl/.test(k))sessionStorage.removeItem(k)})}catch(e){}}
 function apply(c){if(c&&c.a)loadGA();else stopGA();if(c&&c.r)loadClarity();else stopClarity();
  try{document.dispatchEvent(new CustomEvent("duj-consent",{detail:{a:!!(c&&c.a),r:!!(c&&c.r)}}))}catch(e){}}
 /* no choice stored yet: nothing is measured, and cookies left by the old site (before consent existed) are cleared */
 if(C)apply(C);else{try{stopGA();stopClarity()}catch(e){}}
 window.dujConsent=()=>FRAMED?null:C;
 /* consent banner: accept / reject / choose (measurement, session recording); «إعدادات الخصوصية» on every page reopens it */
 const T=()=>document.documentElement.lang==="en"?{t:"Your privacy",p:"With your permission we measure visits (Google Analytics and our own visit log) and record sessions and heatmaps (Microsoft Clarity) to improve this site. Nothing is loaded or measured until you accept, and you can change your choice any time.",a:"Accept all",r:"Reject",s:"Choose",an:"Visit measurement (Google Analytics and our visit log)",rc:"Session recordings and heatmaps (Microsoft Clarity)",sv:"Save my choice",pol:"Privacy notice",set:"Privacy settings"}
  :{t:"خصوصيتك",p:"بإذنك نقيس الزيارات (Google Analytics وسجل الزيارات الخاص بنا) ونسجل الجلسات والخرائط الحرارية (Microsoft Clarity) لتحسين الموقع. لا نحمل ولا نقيس أي شيء قبل موافقتك، وتقدر تغير اختيارك في أي وقت.",a:"قبول الكل",r:"رفض",s:"اختيار",an:"قياس الزيارات (Google Analytics وسجل الزيارات الخاص بنا)",rc:"تسجيل الجلسات والخرائط الحرارية (Microsoft Clarity)",sv:"حفظ اختياري",pol:"إشعار الخصوصية",set:"إعدادات الخصوصية"};
 function save(a,r){C={a:!!a,r:!!r,v:CV,t:new Date().toISOString()};try{localStorage.setItem(CK,JSON.stringify(C))}catch(e){}apply(C);close();try{window.track&&track("consent_set",{analytics:C.a?1:0,recording:C.r?1:0})}catch(e){}}
 function close(){const b=document.getElementById("dujcb");if(b)b.remove()}
 function el(tag,attrs,txt){const e=document.createElement(tag);for(const k in attrs||{})e.setAttribute(k,attrs[k]);if(txt!=null)e.textContent=txt;return e}
 function css(){if(document.getElementById("dujcbS"))return;const l=el("link",{rel:"stylesheet",id:"dujcbS",href:new URL("consent.css?v=2",BASE).href});document.head.appendChild(l)}
 function open(det){close();css();const t=T(),b=el("div",{id:"dujcb",role:"dialog","aria-labelledby":"dujcbT"});b.dir=document.documentElement.lang==="en"?"ltr":"rtl";
  b.appendChild(el("b",{id:"dujcbT"},t.t));
  const p=el("p",null,t.p+" ");p.appendChild(el("a",{href:new URL("privacy.html",BASE).href},t.pol));b.appendChild(p);
  if(det){const d=el("div",{class:"det"});[["dujcbA",t.an,C&&C.a],["dujcbR",t.rc,C&&C.r]].forEach(x=>{const l=el("label"),i=el("input",{type:"checkbox",id:x[0]});i.checked=!!x[2];l.appendChild(i);l.appendChild(document.createTextNode(" "+x[1]));d.appendChild(l)});b.appendChild(d)}
  const row=el("div",{class:"row"});row.appendChild(el("button",{type:"button",class:"pri","data-c":"all"},t.a));row.appendChild(el("button",{type:"button","data-c":"no"},t.r));row.appendChild(el("button",{type:"button","data-c":det?"save":"det"},det?t.sv:t.s));b.appendChild(row);
  b.addEventListener("click",e=>{const k=dujEl(e).closest("[data-c]");if(!k)return;const v=k.dataset.c;if(v==="all")save(1,1);else if(v==="no")save(0,0);else if(v==="det")open(1);else save(b.querySelector("#dujcbA").checked,b.querySelector("#dujcbR").checked)});
  (document.body||document.documentElement).appendChild(b);if(det)b.querySelector("input").focus()}
 window.dujPrivacy=()=>open(1);
 /* pages without a footer (location, masterplan): a small «إعدادات الخصوصية» button in the header */
 function link(){if(FRAMED||document.querySelector("[data-privacy]"))return;const h=document.querySelector("header.hdr");if(!h)return;css();
  const b=el("button",{type:"button",class:"dujpv glass dark","data-privacy":""});
  const NS="http://www.w3.org/2000/svg",sv=document.createElementNS(NS,"svg");sv.setAttribute("viewBox","0 0 24 24");sv.setAttribute("aria-hidden","true");const pa=document.createElementNS(NS,"path");pa.setAttribute("d","M12 3 5 6v5.5c0 4.3 2.9 7.8 7 9.5 4.1-1.700 7-5.200 7-9.500V6l-7-3zM9.500 12l1.800 1.800 3.400-3.600");sv.appendChild(pa);b.appendChild(sv);
  const nm=()=>{const s=T().set;b.title=s;b.setAttribute("aria-label",s)};nm();new MutationObserver(nm).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});h.appendChild(b)}
 const boot=()=>{link();if(!C&&!FRAMED&&!/[?&]embed=1/.test(location.search))setTimeout(()=>open(0),900);
  document.addEventListener("click",e=>{const a=e.target.closest&&dujEl(e).closest("[data-privacy]");if(a){e.preventDefault();open(1)}})};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
 const seen={};
 /* events never carry what a visitor typed (questions, names, phones); nothing is sent to Google or Clarity unless that tool is switched on by consent */
 const STRIP=/^(q|query|text|message|name|phone|mobile|email|search_term)$/i;
 window.track=function(n,p,once){if(once){const k=n+JSON.stringify(p||{});if(seen[k])return;seen[k]=1}p=Object.assign({page_name:page,ui_lang:document.documentElement.lang||"",input:matchMedia("(pointer:coarse)").matches?"touch":"mouse"},p||{});
  const g={};for(const k in p)if(!STRIP.test(k))g[k]=p[k];
  if(dbg)console.log("[track]",n,g,gaOn?"ga":"",clOn?"clarity":"");try{if(gaOn)gtag("event",n,g)}catch(e){}try{if(clOn&&window.clarity){clarity("event",n);if(g.plot)clarity("set","plot",String(g.plot))}}catch(e){}};
 document.addEventListener("click",e=>{const a=e.target.closest&&dujEl(e).closest("a[href],[data-ev]");if(!a)return;
  if(a.dataset.ev){track(a.dataset.ev,{label:(a.textContent||"").trim().slice(0,40)});return}
  const h=a.getAttribute("href")||"";if(/^tel:/.test(h))track("call_click",{number:h.slice(4)});else if(/maps\.app\.goo|google\.[a-z.]+\/maps/.test(h))track("directions_click",{label:(a.closest("#pcard")&&a.closest("#pcard").querySelector("h3,b")||{}).textContent||""});else if(/wa\.me|whatsapp/.test(h))track("whatsapp_click");
  else if(/(location|masterplan)(\.html)?/.test(h))track("nav_click",{to:(h.match(/(location|masterplan)/)||[])[1],label:(a.textContent||"").trim().slice(0,40)})},true);
 document.addEventListener("click",e=>{const b=e.target.closest&&dujEl(e).closest(".lang .chip[data-l]");if(b&&b.getAttribute("aria-pressed")!=="true")track("language_change",{to:b.dataset.l})},true);
})();
/* embedded inside the CRM: confirmed by a postMessage handshake from the exact CRM origin (never by the referrer) */
(function(){window.DUJ_EMBED=false;if(window.parent===window)return;const OK=["https://durat-crm.pages.dev","https://demo.durat-crm.pages.dev"];
 addEventListener("message",e=>{if(OK.includes(e.origin)&&e.data&&e.data.type==="duj-embed"){window.DUJ_EMBED=true;window.DUJ_EMBED_ORIGIN=e.origin;try{document.dispatchEvent(new Event("duj-embed"))}catch(_){}}});
 try{parent.postMessage({type:"duj-hello"},"*")}catch(e){}})();
/* kiosk: big touch screens (or ?kiosk=1) get larger controls */
(function(){try{const q=new URLSearchParams(location.search).get("kiosk");if(q==="1")sessionStorage.setItem("dujKiosk","1");if(q==="0")sessionStorage.removeItem("dujKiosk")}catch(e){}
 function k(){let on=false;try{on=sessionStorage.getItem("dujKiosk")==="1"}catch(e){}on=on||(innerWidth>=1700&&matchMedia("(pointer:coarse)").matches);
  const r=document.documentElement;r.classList.toggle("kiosk",on);if(on)r.style.setProperty("--kz",Math.max(1.15,Math.min(2.2,Math.min(innerWidth/1420,innerHeight/800))).toFixed(3))}
 k();addEventListener("resize",k)})();
/* Compass: off → directions → qibla → sun. Shared by the location map and the masterplan.
   The compass itself only shows north; the guides are drawn on the map by the page (onMode). */
(function(){
const R=Math.PI/180,LAT=24.893,LON=46.884;
const brg=(a,b,c,d)=>{const y=Math.sin((d-b)*R)*Math.cos(c*R),x=Math.cos(a*R)*Math.sin(c*R)-Math.sin(a*R)*Math.cos(c*R)*Math.cos((d-b)*R);return(Math.atan2(y,x)/R+360)%360};
const QIBLA=brg(LAT,LON,21.4225,39.8262);
function sun(){const n=new Date(),d=Math.floor((n-new Date(n.getFullYear(),0,0))/864e5),dec=23.44*Math.sin(R*360/365*(d-81));
  const a=Math.acos(Math.sin(dec*R)/Math.cos(LAT*R))/R;const ha=Math.acos(-Math.tan(LAT*R)*Math.tan(dec*R))/R;
  const B=R*360/365*(d-81),eot=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B);const noon=12*60-4*(LON-45)-eot;
  const f=m=>{m=Math.round(m);const h=Math.floor(m/60),mm=m%60;return(h%12||12)+":"+String(mm).padStart(2,"0")};
  return{rise:a,set:360-a,peak:90-LAT+dec,riseT:f(noon-ha*4),setT:f(noon+ha*4)}}
const L={ar:{n:"ش",e:"ق",s:"ج",w:"غ",N:"الشمال",E:"الشرق",S:"الجنوب",W:"الغرب",m:["البوصلة","الاتجاهات","القبلة","الشمس اليوم"],next:["اضغط لإظهار الاتجاهات","اضغط لإظهار القبلة","اضغط لإظهار الشروق والغروب","اضغط للإخفاء"],rise:"الشروق",set:"الغروب",q:"القبلة",mk:"مكة المكرمة",am:"ص",pm:"م"},
         en:{n:"N",e:"E",s:"S",w:"W",N:"North",E:"East",S:"South",W:"West",m:["Compass","Directions","Qibla","Today's sun"],next:["Tap to show directions","Tap to show the qibla","Tap for sunrise and sunset","Tap to hide"],rise:"Sunrise",set:"Sunset",q:"Qibla",mk:"Makkah",am:"am",pm:"pm"}};
window.Compass=function(el,opt){
  let mode=0,north=0,open=0;const S=sun();
  const IC={1:'<path d="M12 3l3 9-3 9-3-9z" fill="currentColor" stroke="none" opacity=".95"/><circle cx="12" cy="12" r="9.2"/>',
    2:'<path d="M5 8.5 12 5l7 3.5v7L12 19l-7-3.5z"/><path d="M5 11l7 3.5 7-3.5"/>',
    3:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>'};
  el.classList.add("cmp");el.innerHTML=`<svg class="dial" viewBox="-30 -30 60 60"><circle r="25" fill="none" stroke="#b9cad6" stroke-opacity=".55" stroke-width=".9"/><circle r="21.5" fill="none" stroke="#b9cad6" stroke-opacity=".18" stroke-width=".7"/><g class="rose"></g></svg><span class="mi"></span><div class="cmenu glass dark" role="menu"></div>`;
  el.setAttribute("role","button");el.tabIndex=0;
  function draw(){const lg=L[opt.lang()],g=el.querySelector(".rose");let s="";
    [0,90,180,270].forEach(a=>s+=`<line x1="0" y1="-25" x2="0" y2="-21.5" stroke="#b9cad6" stroke-opacity="${a?.45:.95}" stroke-width="${a?.8:1.2}" transform="rotate(${a})"/>`);
    s+=`<text x="0" y="-15.2" font-size="6.6" font-weight="600" text-anchor="middle" dominant-baseline="central" fill="#b9cad6" style="font-family:var(--f)">${lg.n}</text>`;
    s+=`<path d="M0-10 2.6 0 0 1.6-2.6 0z" fill="#b9cad6"/><path d="M0 12 2.6 0 0-1.6-2.6 0z" fill="#eaedf0" fill-opacity=".28"/><circle r="1.5" fill="#0e283b" stroke="#b9cad6" stroke-width=".6"/>`;
    if(mode===2)s+=`<g transform="rotate(${QIBLA})"><path d="M0-3 0-19" stroke="#b9cad6" stroke-width="1" stroke-dasharray="1.2 1.6"/><circle cx="0" cy="-22" r="2" fill="#b9cad6"/></g>`;
    if(mode===3)[[S.rise,"#91b3cb"],[S.set,"#e8875a"]].forEach(([a,c])=>s+=`<circle cx="${(Math.sin(a*R)*23).toFixed(2)}" cy="${(-Math.cos(a*R)*23).toFixed(2)}" r="2.2" fill="${c}"/>`);
    g.innerHTML=s;g.setAttribute("transform",`rotate(${north})`);
    el.querySelector(".mi").innerHTML=mode?`<svg viewBox="0 0 24 24">${IC[mode]}</svg>`:"";el.classList.toggle("act",mode>0);
    el.querySelector(".cmenu").innerHTML=[1,2,3].map(k=>`<button class="ci" role="menuitemradio" aria-checked="${mode===k}" data-m="${k}"><svg viewBox="0 0 24 24">${IC[k]}</svg><span>${lg.m[k]}</span></button>`).join("");
    el.setAttribute("role","img");el.setAttribute("aria-label",lg.N)}
  const set=m=>{mode=m;draw();opt.onMode&&opt.onMode(api)};
  const tog=v=>{open=v;el.classList.toggle("open",!!v)};
  el.removeAttribute("role");el.removeAttribute("tabindex");el.classList.add("still");
  const api={get mode(){return mode},QIBLA,SUN:S,setNorth(n){north=n;draw()},redraw:draw,labels:()=>L[opt.lang()],setMode:set,guides(){return[]}};
  draw();return api};
/* shared renderer: guides drawn on a 2D canvas around a centre point. safe = {l,r,t,b} keeps labels clear of panels */
function pill(ctx,x,y,lab,sub,col,font,icon){ctx.font=`600 15px ${font}`;const w1=ctx.measureText(lab).width;ctx.font=`400 12px ${font}`;const w2=sub?ctx.measureText(sub).width:0;const iw=icon?32:0;const bw=Math.max(w1,w2)+32+iw,bh=sub?52:38;
  ctx.save();ctx.shadowColor="#0009";ctx.shadowBlur=14;ctx.fillStyle="#0b2131f2";ctx.beginPath();ctx.roundRect(x-bw/2,y-bh/2,bw,bh,15);ctx.fill();ctx.restore();ctx.strokeStyle=col;ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(x-bw/2,y-bh/2,bw,bh,15);ctx.stroke();
  const tx=x+iw/2;if(icon)icon(x-bw/2+22,y);ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=col;ctx.font=`600 15px ${font}`;ctx.fillText(lab,tx,sub?y-9:y);if(sub){ctx.fillStyle="#eaedf0cc";ctx.font=`400 12px ${font}`;ctx.fillText(sub,tx,y+11)}}
/* a line with a dark casing so it reads on bright renders */
function cased(ctx,x0,y0,x1,y1,col,w,dash){ctx.setLineDash(dash||[]);ctx.lineCap="round";ctx.strokeStyle="#071620b3";ctx.lineWidth=w+4;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.setLineDash([])}
function kaaba(ctx,x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle="#0b0b0b";ctx.strokeStyle="#85a2b6";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-7,-4);ctx.lineTo(0,-8);ctx.lineTo(7,-4);ctx.lineTo(7,5);ctx.lineTo(0,9);ctx.lineTo(-7,5);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle="#85a2b6";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-7,-1.5);ctx.lineTo(0,2.5);ctx.lineTo(7,-1.5);ctx.stroke();ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(0,9);ctx.moveTo(-7,-4);ctx.lineTo(0,0);ctx.lineTo(7,-4);ctx.strokeStyle="#85a2b666";ctx.stroke();ctx.restore()}
function rayEnd(cx,cy,dx,dy,W,H,sf){const m=sf;let tt=1e9;const c=[[(m.l+70-cx)/dx],[(W-m.r-70-cx)/dx],[(m.t+40-cy)/dy],[(H-m.b-40-cy)/dy]];c.forEach(([q])=>{if(q>0&&isFinite(q))tt=Math.min(tt,q)});return Math.max(60,tt)}
window.drawGuides=function(ctx,C,cx,cy,north,W,H,font,safe){const md=C.mode;if(!md)return;
  const sf=Object.assign({l:0,r:0,t:80,b:80},safe||{}),R0=Math.PI/180,lg=C.labels(),ar=/[؀-ۿ]/.test(lg.N);
  const GOLD="#b9cad6",GOLD2="#92a5b3",INK="#e8edf0";
  // keep the dial inside the free area
  const aw=W-sf.l-sf.r,ah=H-sf.t-sf.b,fl=.58;let r=Math.max(70,Math.min(aw*.30,ah*.42,260));r=Math.max(62,Math.min(r,cx-sf.l-34,W-sf.r-cx-34,(cy-sf.t-60)/fl,(H-sf.b-cy-50)/fl));
  cx=Math.max(sf.l+r+30,Math.min(W-sf.r-r-30,cx));cy=Math.max(sf.t+r*fl+60,Math.min(H-sf.b-r*fl-50,cy));
  const gp=(az,k=1)=>{const a=(az+north)*R0;return[cx+Math.sin(a)*r*k,cy-Math.cos(a)*r*k*fl]};
  ctx.save();
  // soft scrim so the guide reads on the bright render
  const sc=ctx.createRadialGradient(cx,cy,r*.2,cx,cy,Math.max(W,H)*.75);sc.addColorStop(0,"#091b2740");sc.addColorStop(.45,"#091b2766");sc.addColorStop(1,"#091b27a6");ctx.fillStyle=sc;ctx.fillRect(0,0,W,H);
  // ground dial
  ctx.save();ctx.translate(cx,cy);ctx.scale(1,fl);
  const dg=ctx.createRadialGradient(0,0,0,0,0,r);dg.addColorStop(0,"#0b213110");dg.addColorStop(.85,"#0b213130");dg.addColorStop(1,"#0b213155");ctx.fillStyle=dg;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
  ctx.lineWidth=1.2/1;ctx.strokeStyle=GOLD+"cc";ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke();
  ctx.strokeStyle=GOLD+"55";ctx.beginPath();ctx.arc(0,0,r*.86,0,7);ctx.stroke();
  ctx.rotate(north*R0);
  for(let d=0;d<360;d+=5){const big=d%90===0,mid=d%45===0;const a=d*R0,r1=r*(big?.80:mid?.83:.84),r2=r*.86;ctx.strokeStyle=GOLD+(big?"ee":mid?"aa":"55");ctx.lineWidth=big?1.6:1;ctx.beginPath();ctx.moveTo(Math.sin(a)*r1,-Math.cos(a)*r1);ctx.lineTo(Math.sin(a)*r2,-Math.cos(a)*r2);ctx.stroke()}
  ctx.restore();
  const txt=(t,x,y,sz,col,w=500,al="center")=>{ctx.font=`${w} ${sz}px ${font}`;ctx.textAlign=al;ctx.textBaseline="middle";ctx.lineJoin="round";ctx.strokeStyle="#071620d0";ctx.lineWidth=4;ctx.strokeText(t,x,y);ctx.fillStyle=col;ctx.fillText(t,x,y)};
  const medal=(x,y,rad,draw)=>{ctx.save();ctx.shadowColor="#000a";ctx.shadowBlur=14;ctx.fillStyle="#0e283bf0";ctx.beginPath();ctx.arc(x,y,rad,0,7);ctx.fill();ctx.restore();ctx.strokeStyle=GOLD;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x,y,rad,0,7);ctx.stroke();ctx.strokeStyle=GOLD+"44";ctx.beginPath();ctx.arc(x,y,rad+4,0,7);ctx.stroke();draw&&draw(x,y)};
  // cardinal letters on the dial
  const card=[[0,ar?"ش":"N"],[90,ar?"ق":"E"],[180,ar?"ج":"S"],[270,ar?"غ":"W"]];
  if(md===1){
    // north needle laid on the ground
    const n=gp(0,.74),s=gp(180,.74),e=gp(90,.07),w=gp(270,.07);
    ctx.fillStyle=GOLD;ctx.beginPath();ctx.moveTo(n[0],n[1]);ctx.lineTo(e[0],e[1]);ctx.lineTo(cx,cy);ctx.closePath();ctx.fill();ctx.fillStyle=GOLD2;ctx.beginPath();ctx.moveTo(n[0],n[1]);ctx.lineTo(w[0],w[1]);ctx.lineTo(cx,cy);ctx.closePath();ctx.fill();
    ctx.fillStyle="#e8edf055";ctx.beginPath();ctx.moveTo(s[0],s[1]);ctx.lineTo(e[0],e[1]);ctx.lineTo(w[0],w[1]);ctx.closePath();ctx.fill();
    card.forEach(([az,l])=>{const q=gp(az,1.16);const big=az===0;if(big)medal(q[0],q[1],17,()=>txt(l,q[0],q[1]+.5,15,GOLD,600));else txt(l,q[0],q[1],15,INK+"ee",600)});
    const nn=gp(0,1.16);txt(lg.N,nn[0],nn[1]+30,11.5,GOLD+"cc",500)}
  else card.forEach(([az,l])=>{const q=gp(az,1.12);txt(l,q[0],q[1],13,INK+"bb",600)});
  if(md===2){const a=C.QIBLA,e=gp(a,1),f=gp(a,1.32);
    // beam from the centre through the dial toward Makkah
    const g=ctx.createLinearGradient(cx,cy,f[0],f[1]);g.addColorStop(0,GOLD+"00");g.addColorStop(.35,GOLD+"cc");g.addColorStop(1,GOLD);
    ctx.strokeStyle=GOLD+"30";ctx.lineWidth=10;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(e[0],e[1]);ctx.stroke();
    ctx.strokeStyle=g;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(f[0],f[1]);ctx.stroke();
    // angle from north, on the ground
    ctx.save();ctx.translate(cx,cy);ctx.scale(1,fl);ctx.strokeStyle=GOLD+"bb";ctx.lineWidth=1.4;ctx.setLineDash([2,4]);ctx.beginPath();const a0=(north-90)*R0;ctx.arc(0,0,r*.38,a0,a0+a*R0);ctx.stroke();ctx.setLineDash([]);ctx.restore();
    const n0=gp(0,.5);ctx.strokeStyle=INK+"66";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(n0[0],n0[1]);ctx.stroke();
    // travelling light
    const ph=(performance.now()/2200)%1,q=[cx+(f[0]-cx)*ph,cy+(f[1]-cy)*ph];const lg2=ctx.createRadialGradient(q[0],q[1],0,q[0],q[1],10);lg2.addColorStop(0,"#e2ecf3");lg2.addColorStop(1,"#e2ecf300");ctx.fillStyle=lg2;ctx.beginPath();ctx.arc(q[0],q[1],10,0,7);ctx.fill();
    medal(f[0],f[1],22,(x,y)=>kaaba(ctx,x,y,1.05));
    const lab=[f[0],f[1]+40];txt(lg.q,lab[0],lab[1],14,GOLD,600);txt(Math.round(a)+"° · "+lg.mk,lab[0],lab[1]+18,11.5,INK+"bb",400)}
  if(md===3){const S=C.SUN,span=S.set-S.rise,peak=S.peak||55,ys=gp(180,1)[1],hmax=Math.max(60,ys-sf.t-24);
    const pts=[];for(let k=0;k<=72;k++){const u=k/72,g=gp(S.rise+span*u,1);pts.push([g[0],g[1]-Math.pow(Math.sin(Math.PI*u),.85)*hmax*Math.min(1,Math.sin(Math.max(30,peak)*R0)*1.25)])}
    // the arc of the day
    ctx.fillStyle="#91b3cb10";ctx.beginPath();ctx.moveTo(cx,cy);pts.forEach(p=>ctx.lineTo(p[0],p[1]));ctx.closePath();ctx.fill();
    const gr=ctx.createLinearGradient(pts[0][0],0,pts[72][0],0);gr.addColorStop(0,"#91b3cb");gr.addColorStop(.5,"#d5e4ee");gr.addColorStop(1,"#e8875a");
    ctx.strokeStyle="#07162099";ctx.lineWidth=4;ctx.beginPath();pts.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();ctx.strokeStyle=gr;ctx.lineWidth=2;ctx.setLineDash([]);ctx.lineCap="round";ctx.beginPath();pts.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();ctx.setLineDash([]);
    // the sun, east to west
    const u=(performance.now()/10000)%1,i=Math.round(u*72),p=pts[i],gq=gp(S.rise+span*u,1);
    ctx.strokeStyle="#d5e4ee55";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(gq[0],gq[1]);ctx.stroke();
    ctx.fillStyle="#d5e4ee";ctx.beginPath();ctx.arc(gq[0],gq[1],2.5,0,7);ctx.fill();
    const sg=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],30);sg.addColorStop(0,"#e8f0f5");sg.addColorStop(.25,"#9ebcd2cc");sg.addColorStop(1,"#9ebcd200");ctx.fillStyle=sg;ctx.beginPath();ctx.arc(p[0],p[1],30,0,7);ctx.fill();ctx.fillStyle="#f4f8fb";ctx.beginPath();ctx.arc(p[0],p[1],6.5,0,7);ctx.fill();
    // rise and set markers on the dial
    [[S.rise,lg.rise,S.riseT+" "+lg.am,"#91b3cb"],[S.set,lg.set,S.setT+" "+lg.pm,"#e8875a"]].forEach(([az,l,t2,c])=>{const g=gp(az,1);ctx.fillStyle=c;ctx.beginPath();ctx.arc(g[0],g[1],4,0,7);ctx.fill();ctx.strokeStyle="#071620";ctx.lineWidth=1.5;ctx.stroke();const o=gp(az,1.22);txt(l,o[0],o[1]+16,13,c,600);txt(t2,o[0],o[1]+33,11.5,INK+"bb",400)})}
  // centre jewel
  ctx.fillStyle="#0e283b";ctx.beginPath();ctx.arc(cx,cy,5,0,7);ctx.fill();ctx.strokeStyle=GOLD;ctx.lineWidth=1.4;ctx.stroke();
  ctx.restore()};
})();

/* haptics: Android vibrate API; iPhone (Safari 18+) via the native switch control tick. Touch devices only. */
(function(){const coarse=matchMedia("(pointer:coarse)").matches;let lab=null,last=0;
 function ios(){if(!lab){lab=document.createElement("label");lab.setAttribute("aria-hidden","true");lab.style.cssText="position:fixed;left:-99px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden";const i=document.createElement("input");i.type="checkbox";i.setAttribute("switch","");i.tabIndex=-1;lab.appendChild(i);lab.addEventListener("click",e=>e.stopPropagation());document.body.appendChild(lab)}lab.click()}
 const P={tick:6,tap:10,ok:[12,40,12],edge:18};
 window.hap=function(k){if(!coarse)return;const n=performance.now();if(n-last<(k==="tick"?32:60))return;last=n;try{if(navigator.vibrate){navigator.vibrate(P[k]||P.tap);return}ios();if(k==="ok")setTimeout(ios,80)}catch(e){}};
 document.addEventListener("click",e=>{const t=e.target;if(t&&t.closest&&t.closest("button,.chip,[role=button],a.btn,a.cta,summary")&&!t.closest("[data-nohap]"))hap("tap")},true)})();
/* page description follows the chosen language (search engines + link previews) */
(function(){const P=((location.pathname.split("/").pop()||"index.html").replace(".html","")||"index");
 const D={index:{ar:"درة الجنادرية من وهيج العقارية: مخطط متكامل بمساحة 1.5 مليون م² في حي الجنادرية شرق الرياض على طريق خريص، يضم قطعا للفلل والعمارات والاستخدام التجاري.",en:"Durat Al Janadriyah by Waheej: a 1.5 million m² master-planned community in Al Janadriyah, east Riyadh, on Khurais Road, with villa, apartment and commercial plots."},location:{ar:"موقع درة الجنادرية من وهيج العقارية في شرق الرياض على طريق خريص: المدارس والمستشفيات والمراكز التجارية والطرق القريبة، مع أوقات القيادة.",en:"Where Durat Al Janadriyah by Waheej sits in east Riyadh on Khurais Road: nearby schools, hospitals, malls and main roads, with drive times."},app:{ar:"المخطط العام التفاعلي لدرة الجنادرية: اختر قطعتك واطلع على مساحتها وواجهتها وموقعها.",en:"Durat Al Janadriyah interactive masterplan: pick your plot and see its area, frontage and position."}}[P];if(!D)return;
 const set=()=>{const l=document.documentElement.lang==="en"?"en":"ar";let m=document.querySelector('meta[name="description"]');if(!m){m=document.createElement("meta");m.name="description";document.head.appendChild(m)}m.content=D[l];const o=document.querySelector('meta[property="og:description"]');if(o)o.content=D[l]};
 set();new MutationObserver(set).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]})})();
