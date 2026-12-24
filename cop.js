window.dujEl=window.dujEl||function(e){var t=e&&e.target;return t&&t.nodeType===1?t:(t&&t.parentElement)||document.documentElement};/* waveU W2: an event target is not always an element (document, window, text) */
/* Durat Al Janadriyah masterplan copilot (Yovi). Rule based in the page, with an AI fallback (CRM buyer assistant) for questions the rules don't cover.
   Every fact comes from the plot data on this page (measured from the approved plan 4068) or from the approved
   project facts in know(). No audio upload. The AI fallback receives only the typed question and the last few turns, never personal data unless the visitor offers it to register interest.
   Prices are never spoken while window.DUJ_PRICES===false (price on request). */
(function(){
"use strict";
/* one source of truth for prices: the CRM switch applied by crm.js (window.DUJ_PRICES), read live */
const POL={get price(){return window.DUJ_PRICES!==false},set price(v){},status:true,counts:true};
const shown=u=>!!(POL.price&&u&&u.price>0&&u.st!=="s");
const TELN="920066268";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const isAr=s=>/[؀-ۿ]/.test(s);
let L="ar";/* language of the current reply */
const tr=(ar,en)=>L==="ar"?ar:en;
/* drive-time data (252 KB) loads only when the assistant is opened, or after the page has settled */
let LOCP=null;function locLoad(){if(locLoad.p)return;locLoad.p=1;try{fetch("loc/loc.json?v=d18").then(r=>r.json()).then(d=>{LOCP=d.places||null}).catch(()=>{locLoad.p=0})}catch(e){}}
addEventListener("load",()=>setTimeout(()=>{(window.requestIdleCallback||setTimeout)(locLoad)},8000));
/* drive times come from the same data as the location map, so every surface says the same number */
const OFFK=[["airport",/مطار|airport/],["naif-university",/نايف|naif/],["imam-university",/الامام|imam/],["pnu",/نوره|nourah|nora|pnu/],["habib-hospital",/الحبيب|habib|مستشفي|مستشفى|hospital/],["park-avenue-mall",/بارك|park avenue/],["granada-mall",/غرناطه|granada/],["british-school",/البريطانيه|british/],["equestrian-club",/الفروسيه|equestrian/],["sports-boulevard",/المسار الرياضي|sports boulevard/],["expo-2030",/اكسبو|expo/],["dammam-road",/طريق الدمام|dammam/]];
function offAns(n){if(!LOCP)return null;const P=c=>LOCP.find(p=>p.c===c);const hit=OFFK.filter(([c,re])=>re.test(n)).map(([c])=>P(c)).filter(Boolean);const one=p=>[`${p.n.ar} على بعد حوالي ${p.t} دقيقة بالسيارة (${p.m} كم)`,`${p.n.en} is about ${p.t} minutes by car (${p.m} km)`];
 if(hit.length){const L2=hit.map(one);return[L2.map(x=>x[0]).join("، و")+". المسارات الفعلية مرسومة في صفحة الموقع.",L2.map(x=>x[1]).join("; ")+". The real driving routes are drawn on the location page."]}
 const all=LOCP.slice().sort((a,b)=>a.t-b.t);return["أوقات القيادة من درة الجنادرية: "+all.map(p=>`${p.n.ar} ${p.t} د`).join("، ")+". المسارات الفعلية مرسومة في صفحة الموقع.","Driving times from Durat Al Janadriyah: "+all.map(p=>`${p.n.en} ${p.t} min`).join(", ")+". The real routes are drawn on the location page."]}
const N=n=>new Intl.NumberFormat("en-US").format(n);

/* ---------- text normalisation ---------- */
const DIG="٠١٢٣٤٥٦٧٨٩",DIG2="۰۱۲۳۴۵۶۷۸۹";
function nz(s){return (" "+s+" ").toLowerCase()
 .replace(/[-ـ]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي")
 .replace(/[٠-٩]/g,d=>DIG.indexOf(d)).replace(/[۰-۹]/g,d=>DIG2.indexOf(d)).replace(/٫/g,".").replace(/٬/g,",")
 .replace(/(\d),(?=\d{3})/g,"$1").replace(/(\d)\s*[-–—]\s*(?=\d)/g,"$1 الي ").replace(/م²|م٢|m²/g," م2 ")
 .replace(/(\d)\.(?=\d)/g,"$1§").replace(/[^\w؀-ۿ§\s]/g," ").replace(/§/g,".").replace(/_/g," ").replace(/\s+/g," ").trim()}
const PRE="(?:^| )(?:و|ف)?(?:ب|ل|لل|ك|ع)?(?:ال)?";
const _rx={};const rx=a=>_rx[a]||(_rx[a]=new RegExp(PRE+"(?:"+a+")(?= |$)"));
const rxg=a=>new RegExp(PRE+"(?:"+a+")(?= |$)","g");
const has=(n,a)=>rx(a).test(n);

/* ---------- vocabulary (land uses, amenities in the plan, roads) ---------- */
const TY={M:"مختلط|مختلطه|سكني (?:ال)?تجاري|سكنيه (?:ال)?تجاريه|mixed|mixed use|residential (?:and )?commercial",
 C:"تجاري|تجاريه|تجاريات|commercial|retail|shop|shops|showroom|showrooms|محل|محلات|معارض",
 V:"فلل|فله|فيلا|فيلات|سكني|سكنيه|villa|villas|residential|house|houses"};
const CPX="مجمع (?:ال)?تجاري|مجمع|commercial complex|shopping complex|complex";
const AM={jami:"جامع|جامع رييسي|الجامع الرييسي|مسجد جامع|مسجد الجمعه|main mosque|friday mosque|grand mosque|jami|jame|jamia",
 mosque:"مسجد|مساجد|مسيد|mosque|mosques|masjid",
 park:"حديقه|حدائق|حدايق|منتزه|منتزهات|بارك|park|parks|garden|gardens|green space|green spaces|green area",
 school:"مدرسه|مدارس|تعليم|تعليمي|تعليميه|مرفق تعليمي|مواقع تعليميه|school|schools|education|educational",
 health:"صحي|صحيه|مستوصف|مستشفي|مركز صحي|مرفق صحي|عياده|clinic|health|hospital|medical|healthcare",
 mall:"مول|مولات|سوق|اسواق|mall|malls|shopping|shopping centre|shopping center",
 municipal:"بلدي|بلديه|مرفق بلدي|موقع بلدي|municipal|municipality"};
const KH="طريق خريص|خريص|khurais road|khurais|khurays",LT="طريق الليطاني|الليطاني|ليطاني|al litani road|litani road|al litani|litani";
const UNIT="قطع|قطعه|ارض|اراضي|اراض|land|lands|plot|plots|lot|lots|unit|units|وحده|وحدات|فلل|فله|فيلا|villa|villas|options|خيارات";
const FIND="ابي|ابغي|ابغا|ودي|نبي|نبغي|دور|ادور|ندور|دورلي|ورني|وريني|ورينا|اعرض|اعرضلي|شوفلي|صف|صفي|صفلي|فلتر|فلترلي|اقترح|رشح|رشحلي|ابحث|show|find|want|need|looking|filter|search|suggest|recommend|list|give";
const REFINE="^(?:و|بس|وبس|كمان|وكمان|ايضا|زود|only|also|and|plus|just) ";
const NEARW="قريب|قريبه|قرب|جنب|بجنب|بجانب|عند|حول|مقابل|يطل|تطل|near|close|next|beside|by|walking distance|overlooking|facing the";
/* «مساحتها»، «شوارعها»، "its area": the plot we were just talking about */
const PRON=/(?:^| )(?:و|ف|ب|ل|ك)?(?:مساحت|واجهت|ابعاد|شوارع|شارع|سعر|حالت|عرض|طول|عمق|بلوك|رقم|حدود|موقع|خدمات|جيران|اتجاه|قيمت|مقاس|ضمان)(?:ها|ه)(?= |$)|(?:^| )(?:احفظها|شاركها|قارنها|ورني اياها|وريني اياها)(?= |$)|(?:^| )its(?= |$)/;
/* questions about paying (always answered from the one approved plan, never deflected and never a reason to open the form) */
const PAYQ=/دفع|دفعه|دفعات|سداد|ضمان|عربون|مقدم|تقسيط|قسط|اقساط|ضريبه|deposit|payment|(?:^| )pay(?= |$)|guarantee|installments?|instalments?|(?:^| )tax(?= |$)|(?:^| )vat(?= |$)/;
/* who may own: the assistant never confirms eligibility */
const ELIG=/غير (?:ال)?سعودي|غير (?:ال)?سعوديين|مو سعودي|مش سعودي|لست سعودي|(?:^| )(?:ال)?(?:اجنبي|اجانب|مقيم|مقيمين|وافد|وافدين|خليجي|خليجيين)(?= |$)|(?:^| )(?:ال)?اقامه(?= |$)|(?:^| )يحق (?:لي|ل)|هل يسمح|مسموح (?:لي|ل)|(?:^| )اهليه|non ?saudis?|not (?:a )?saudi|foreigners?|foreign (?:buyer|national|owner|ownership|investor|citizen)s?|expats?|expatriates?|(?:^| )residents?(?= |$)|(?:^| )iqama(?= |$)|(?:^| )gcc(?= |$)|eligib|allowed to (?:buy|own)|ownership rules|who can (?:buy|own)|can anyone (?:buy|own)/;
const HOWBUY=/كيف (?:اشتري|احجز|اتملك|اسجل)|كيف (?:ال)?(?:شراء|حجز|تملك)|(?:طريقه|خطوات|اجراءات|الي[هة]) (?:ال)?(?:شراء|حجز|تملك|بيع)|how (?:do|can|could|would|to) (?:i |we |you )?(?:buy|book|reserve|purchase)|(?:buying|booking|purchase|reservation) (?:process|steps|procedure)|steps to (?:buy|book|reserve)|what is the process/;
/* the form opens only when the visitor asks for it, never as an answer to a question */
const REGASK=/(?:^| )(?:سجلني|سجلي|سجل اهتمامي|سجلوني|احجزلي|احجز لي|حولني|حولي|وصلني|كلموني|دقوا علي|اتصلوا|خلهم يكلموني|خليهم يكلموني|مهتم|مهتمه)(?= |$)|(?:^| )(?:ابي|ابغي|ابغا|اريد|ودي|حاب|حابه|ممكن|ياليت|لو سمحت|ارغب)(?: اني| ان)? ?(?:اسجل|احجز|ازور|اشتري|اشوف|موعد|زياره|معاينه|اتواصل|اكلم|تسجل|تحجز|احد يكلمني|مندوب)|register me|sign me up|call me|contact me|book me|(?:i|we) (?:want|would like|d like|wanna|need|wish)(?: to)? (?:to )?(?:register|book|buy|visit|reserve|speak|talk|see|a visit|an appointment|a callback)|(?:i m|i am|we are) interested|open the (?:registration )?form|افتح (?:لي )?(?:ال)?(?:نموذج|تسجيل)/;
let QM=0;/* the message carried a question mark (answer() splits on it before clause() runs) */
const ISQ=raw=>!!QM||/[?؟]\s*$/.test(String(raw).trim())||/^ ?(?:و)?(?:هل|كيف|متي|وين|اين|وش|ايش|ليش|لماذا|كم|شلون|can|could|how|what|when|where|is|are|do|does|may|should|who|why|am) /.test(nz(raw)+" ");
const DEIX="هذي|هذا|هذه|هاذي|ذي|هالقطعه|هالارض|نفسها|عليها|فيها|لها|this|it|this one|that one|selected|current";

/* ---------- numbers ---------- */
function money(n){/* every money mention with its position: [{v,i,e}] */
 n=n.replace(/(\d+(?:\.\d+)?) (و|and|الي|to|ل|لين) (\d+(?:\.\d+)?) ?(مليون|ملايين|million|mil|mn|m)(?= |$)/g,"$1 $4 $2 $3 $4");
 const out=[];const re=/(?:^| )(?:و|ب|ل)?(?:(\d+(?:\.\d+)?) ?(مليون|ملايين|million|mil|mn|m|الف|الاف|k|thousand)?|(مليونين|مليون|نص مليون|نصف مليون|half a million))(?: و ?(نص|نصف|ربع|(\d+) ?(?:الف|k)?))?(?= |$)/g;let m;
 while((m=re.exec(n))){let v=null;const u=m[2];
  if(m[3])v=m[3]==="مليونين"?2e6:/نص|half/.test(m[3])?5e5:1e6;
  else{const x=+m[1];if(u==="m"&&(x>=50||/^ (?:street|streets|road|wide|frontage|width|شارع|عرض)/.test(n.slice(m.index+m[0].length))))continue;if(u&&/مليون|ملايين|million|mil|mn|^m$/.test(u))v=x*1e6;else if(u)v=x*1e3;else if(x>=1e5)v=x;else continue}
  if(m[4]){if(/نص|نصف/.test(m[4]))v+=5e5;else if(m[4]==="ربع")v+=2.5e5;else if(m[5])v+=(+m[5])*(+m[5]<1000?1e3:1)}
  out.push({v,i:m.index,e:m.index+m[0].length})}
 return out}
const MAXW="اقل|اصغر|ارخص|smaller|lower|cheaper|تحت|دون|يتجاوز|تتجاوز|اقصي|الي|الين|لين|لحد|لغايه|حدود|ميزانيتي|ميزانيه|ميزانيتنا|under|below|less|upto|up to|max|maximum|within|budget|not more";
const MINW="اكثر|اكبر|اوسع|larger|bigger|greater|wider|فوق|اعلي|تبدا|يبدا|ابتداء|above|over|more|min|minimum|least|starting|from|at least";
function cmpOf(n,i){const b=n.slice(Math.max(0,i-26),i+1);const mx=b.search(new RegExp("(?:"+MAXW+")(?: من| than)? ?$")),mn=b.search(new RegExp("(?:"+MINW+")(?: من| than)? ?$"));return mx>=0?"max":mn>=0?"min":""}
function rangeOf(n,vals){/* vals: [{v,i,e}] */
 if(!vals.length)return null;
 if(vals.length>=2&&/بين|between|من .* (?:الي|ل|لين|حتي)|from .* to|الي| to /.test(n.slice(Math.max(0,vals[0].i-12),vals[1].e))){const a=vals[0].v,b=vals[1].v;return[Math.min(a,b),Math.max(a,b)]}
 const c=cmpOf(n,vals[0].i),v=vals[0].v;return c==="max"?[null,v]:c==="min"?[v,null]:[v,v]}

/* ---------- slots ---------- */
function dirs(n){const o=[];let s=n.replace(/(شمال|جنوب)[ء-ي]* ?(?:ال)?(شرق|غرب)[ء-ي]*/g,(m,a,b)=>{o.push((a==="شمال"?"N":"S")+(b==="شرق"?"E":"W"));return " "})
 .replace(/(north|south)[ -]?(east|west)(?:ern)?/g,(m,a,b)=>{o.push((a==="north"?"N":"S")+(b==="east"?"E":"W"));return " "}).replace(/(?:^| )(nw|ne|sw|se)(?= |$)/g,(m,a)=>{o.push(a.toUpperCase());return " "});
 s.replace(/(?:^| )(?:و)?(?:ال|لل|بال)?(شمال|جنوب|شرق|غرب)(?:ي|يه)?(?= |$)/g,(m,a)=>{o.push({شمال:"N",جنوب:"S",شرق:"E",غرب:"W"}[a])});
 s.replace(/(?:^| )(north|south|east|west)(?:ern|wards?)?(?= |$)/g,(m,a)=>{o.push(a[0].toUpperCase())});return [...new Set(o)]}
const LENU="م|متر|امتار|m|meter|metre|meters|metres|mtr";
const ROADW=()=>[...new Set(U.map(u=>u.front).filter(Boolean))];
function swSet(w,plus,s){/* engine buckets 15/18/20/30(+); exact widths above 20 use the copilot's exact-width filter */
 if(plus){if(w<=20){[["15",15],["18",18],["20",20],["30",21]].filter(b=>b[1]>=w).forEach(b=>s.sw.add(b[0]))}else s.xw=[w,999];return}
 if(w===15||w===18||w===20){s.sw.add(String(w));return}
 if(ROADW().includes(w)){s.xw=[w,w];return}
 s.sw.add(w<=15?"15":w<=18?"18":w<=20?"20":"30")}
function slots(n0){const s={plots:[],bad:[],ty:new Set(),st:new Set(),zn:"",fc:new Set(),pr:null,ar:null,sw:new Set(),xw:null,nr:new Set(),mun:0,corner:0,land:0,park:0,rd:"",blk:0,sup:"",supAm:"",k:0};
 let n=" "+String(n0).trim()+" ";
 n=n.replace(/([ء-لن-ي])(\d)/g,"$1 $2").replace(/(\d)(م2|m2|sqm|م|m|متر)(?= )/g,"$1 $2")
  .replace(/ (?:متر|امتار|م) مربع(?= )| sq ?m(?= )| square (?:meters?|metres?|m)(?= )| sqm(?= )| m2(?= )/g," م2");
 n=n.replace(/ 360 ?(?:درجه|degrees?|°)?(?= (?:tour|tours|جوله|view|عرض|virtual))| (?:جوله|tour|view) 360(?= )/g," tour ");
 /* phase */
 n=n.replace(/ (?:و)?(?:في |ب|ل|لل)?(?:ال)?مرحله (?:ال)?(اولي|اول|1|واحد|ثانيه|ثاني|2|اثنين)(?= )| (?:in )?phase (1|one|i|2|two|ii)(?= )| (first|second) phase(?= )| (p1|p2)(?= )/g,(m,a,b,c,d)=>{const x=a||b||c||d;s.zn=/^(?:اولي|اول|1|واحد|one|i|first|p1)$/.test(x)?"P1":"P2";s.k++;return " "});
 /* block */
 n=n.replace(/ (?:في |ب)?(?:ال)?(?:بلوك|بلك|block|blk) ?(?:رقم |no |number )?(\d{1,3})(?= )/g,(m,a)=>{if(U.some(u=>u.x&&u.x.b===+a)){s.blk=+a;s.k++}return " "});
 /* named roads */
 if(has(n,KH)){s.rd="khurais";s.k++;n=n.replace(rxg(KH)," ")}else if(has(n,LT)){s.rd="litani";s.k++;n=n.replace(rxg(LT)," ")}
 n=n.replace(rxg("طريق الدمام|الدمام|dammam road|dammam")," ").replace(/ (?:شرق|غرب|شمال|جنوب) ?(?:ال)?رياض| (?:east|west|north|south)(?:ern)? riyadh/g," riyadh ");
 /* amenities, then land uses */
 const near=has(n,NEARW);
 if(has(n,AM.jami)){s.nr.add("jami");s.k++;n=n.replace(rxg(AM.jami)," ")}
 if(has(n,CPX)){if(near||has(n,AM.mall))s.nr.add("mall");else s.ty.add("X");s.k++;n=n.replace(rxg(CPX)," ")}
 ["mosque","park","school","health","mall"].forEach(k=>{if(!s.nr.has(k)&&has(n,AM[k])){s.nr.add(k);s.k++}});
 if(has(n,AM.municipal))s.mun=1;
 {let t=0;if(has(n,TY.M)){s.ty.add("M");t=1;n=n.replace(rxg(TY.M)," ")}if(has(n,TY.C)){s.ty.add("C");t=1}if(has(n,TY.V)){s.ty.add("V");t=1}if(t)s.k++}
 if(has(n,"متاح|متاحه|متاحات|متوفر|متوفره|فاضي|فاضيه|available|free|vacant")){s.st.add("a");s.k++}
 if(has(n,"محجوز|محجوزه|reserved|booked|on hold")){s.st.add("r");s.k++}
 if(has(n,"مباع|مباعه|مبيوع|مبيوعه|sold")){s.st.add("s");s.k++}
 /* facing: direction of the widest street frontage */
 {const d=dirs(n);if(d.length){d.forEach(x=>s.fc.add(x));s.k++}}
 /* frontage layout */
 if(/(?:^| )(?:را[سٔ]|ر[ؤوء]و?س|روس) (?:ال)?بلو?ك|(?:^| )(?:علي |ب)?(?:3|ثلاث|ثلاثه) (?:شوارع|جهات|واجهات)|block head|three streets|3 streets|three sides/.test(n)){s.head=1;s.k++}
 if(/شارعين متقابلين|(?:من )?الامام و ?الخلف|امام و ?خلف|من الجهتين|front and back|front and rear|streets front and back|through plot|double fronted|back street/.test(n)){s.land=1;s.k++}
 else if(/(?:^| )(?:علي |ب)?شارعين(?= |$)|(?:^| )(?:two|2) (?:streets|street frontages|frontages)|(?:^| )واجهتين(?= |$)|double frontage/.test(n)){s.park=1;s.k++}
 if(has(n,"ركن|ركنيه|ركنيات|زاويه|زوايا|corner|corners")){s.corner=1;s.k++}
 /* numbers: plot numbers, areas, street widths, money */
 const mv=POL.price?money(n):[];if(mv.some(x=>x.v>=1e5)){s.pr=rangeOf(n,mv.filter(x=>x.v>=1e5));s.k++}
 const areaCtx=/ (?:مساحه|المساحه|مساحتها|مساحات|area|size|sized|م2)(?= )/.test(n);
 const PW=/(?:^| )(?:ال)?(?:قطعه|قطع|رقم|ارض|اراضي|plot|plots|lot|lots|number|numbers|no|unit|units|nos)(?: رقم| no| number| numbers| رقمها| رقمه)? ?$/;
 const WW=/(?:^| )(?:ال)?(?:شارع|شوارع|street|streets|road|عرض|عرضه|عرضها|width|wide)(?: (?:رييسي|الرييسي|امامي|main|front|of|about|حوالي|تقريبا|علي)){0,2} ?$/;
 const AW=/(?:^| )(?:ال)?(?:مساحه|مساحتها|مساحات|area|size|sized)(?: (?:الارض|ارض|القطعه|of|about|حوالي|تقريبا|من|than|the|plot|land|is)){0,3} ?$/;
 const GO=/(?:ودني|وديني|روح|خذني|انتقل|take me|go|jump|fly)(?: (?:الي|ل|لل|to|للقطعه))? ?$/;
 const LINK=/^ ?(?:و|and|or|او|with|مع|vs|versus|ضد|الي|to|,)? ?$/;
 const vals=[];let prev=null;const re=/ (\d+(?:\.\d+)?)(?= )/g;let m;
 while((m=re.exec(n))){const v=+m[1],i=m.index,e=i+m[0].length;const bef=n.slice(Math.max(0,i-40),i+1),aft=n.slice(e,e+28);let c;
  if(mv.some(x=>x.v>=1e5&&i+1>=x.i&&i<x.e))c="money";
  else if(WW.test(bef)||new RegExp("^ ?(?:(?:"+LENU+") )?(?:شارع|street|road|wide|عرض)").test(aft))c="width";
  else if(/^ ?م2(?= |$)/.test(aft))c="area";
  else if(new RegExp("^ ?(?:"+LENU+")(?= |$)").test(aft))c=(v<=84&&ROADW().includes(v)&&!areaCtx)?"width":"area";
  else if(PW.test(bef)||GO.test(bef)||(prev&&prev.c==="plot"&&LINK.test(n.slice(prev.e,i+1))))c="plot";
  else if(AW.test(bef))c="area";
  else if(v<=20&&/^(?: [^\d ]+){0,2} (?:ال)?(?:قطع|قطعه|اراضي|plots|lots|units|options|results|خيارات)(?= |$)/.test(aft))c="count";
  else if(prev&&prev.c==="area"&&LINK.test(n.slice(prev.e,i+1)))c="area";
  else if(new RegExp("^ ?(?:و|and|to|الي|او|or) ?\\d+(?:\\.\\d+)? ?(?:م2|"+LENU+"|sqm)(?= |$)").test(aft))c="area";
  else if(cmpOf(n,i)&&(areaCtx||v>=100))c="area";
  else c="plot";
  const o={v,i,e,c};vals.push(o);prev=o}
 vals.filter(x=>x.c==="plot").forEach(x=>{if(byN[x.v]){if(!s.plots.includes(x.v))s.plots.push(x.v)}else if(String(x.v).length<=5&&Number.isInteger(x.v))s.bad.push(x.v)});
 {const av=vals.filter(x=>x.c==="area");if(av.length){const r=rangeOf(n,av);s.ar=r[0]!=null&&r[0]===r[1]?[Math.floor(r[0]*.95),Math.ceil(r[0]*1.05)]:r;s.k++}}
 {const wv=vals.find(x=>x.c==="width");if(wv){const aft=n.slice(wv.e,wv.e+30);const plus=new RegExp("^ ?(?:(?:"+LENU+") )?(?:(?:او|or|و|and) )?(?:اكبر|اوسع|اعرض|اكثر|فوق|more|wider|bigger|above|plus)").test(aft)||cmpOf(n,wv.i)==="min";swSet(wv.v,plus,s);s.k++}
  else if(/شارع (?:عريض|واسع|وسيع|كبير)|شوارع (?:عريضه|واسعه)|wide (?:street|road)|wider (?:street|road)|big street/.test(n)){s.sw.add("30");s.k++}}
 /* superlatives */
 const n2=n.replace(/(?:او|or) (?:اكبر|اوسع|اعرض|more|wider|bigger)/g," ");
 if(POL.price&&/(?:^| )(?:ال)?(?:ارخص|رخيص|رخيصه|اقتصادي)(?= |$)|اقل سعر|cheap|cheapest|lowest price|least expensive|affordable/.test(n2)&&!s.pr)s.sup="cheap";
 else if(POL.price&&/اغلي|اعلي سعر|most expensive|highest price/.test(n2))s.sup="exp";
 else if(/(?:^| )(?:ال)?(?:اكبر|اوسع|largest|biggest)(?= |$)(?! (?:من|than))/.test(n2)&&!s.ar)s.sup="big";
 else if(/(?:^| )(?:ال)?(?:اصغر|smallest)(?= |$)(?! (?:من|than))/.test(n2)&&!s.ar)s.sup="small";
 else if(/اقرب|nearest|closest/.test(n2)&&s.nr.size&&has(n,UNIT)&&!/(?:قطعه|القطعه|plot|رقم) ?\d+/.test(n2)){s.sup="near";s.supAm=[...s.nr][0]}
 return s}

/* ---------- facts ---------- */
const TYN={V:["أراضي الفلل","villa plots"],M:["الأراضي السكنية التجارية","mixed-use plots"],C:["الأراضي التجارية","commercial plots"],X:["أرض المجمع التجاري","the commercial complex plot"]};
const TYL=k=>V[k]?V[k].L[L==="ar"?1:0]:k;
const RN={khurais:["طريق خريص","Khurais Road"],litani:["طريق الليطاني","Al-Litani Road"]};
const AMA={mosque:"مسجد",jami:"الجامع",park:"حديقة عامة",school:"موقع تعليمي",health:"المرفق الصحي",mall:"المجمع التجاري",municipal:"الموقع البلدي"};
const AME={mosque:"a mosque",jami:"the jami (main mosque)",park:"a public park",school:"an education site",health:"the health facility",mall:"the commercial complex",municipal:"the municipal site"};
const amName=k=>T[L].am[k]||k;const amThe=k=>L==="ar"?AMA[k]:AME[k];
const r5=m=>Math.round(m/5)*5||5;const dist=m=>m<=10?tr("مجاورة له","right next to it"):tr(`حوالي ${r5(m)} م بخط مستقيم`,`about ${r5(m)} m in a straight line`);
const faceN=f=>FACE[f]?FACE[f][L==="ar"?1:0]:"";const faceL=f=>L==="ar"?faceN(f):faceN(f).toLowerCase();
const CONF=()=>tr("قيد التأكيد مع فريق المبيعات","being confirmed with the sales team");
const aN=w=>/^(?:8|11|18|80|84)(?:\D|$)/.test(String(w))?"an":"a";
function nearList(u,max=3){if(!u.nr)return[];return Object.entries(u.nr).filter(x=>x[1]!=null).sort((a,b)=>a[1]-b[1]).slice(0,max)}
function sideS(s,dirs){const ar=L==="ar",nm=s[4]&&RN[s[4]]?RN[s[4]][ar?0:1]:null,w=s[1]?fA(s[1]):null,ds=(dirs&&dirs.length?dirs:[s[2]]).filter(d=>d&&FACE[d]),dir=ds.length>1?tr(" من جهتي "+ds.map(faceN).join(" و")," on the "+ds.map(faceL).join(" and ")+" sides"):ds.length?tr(" من جهة "+faceN(ds[0])," on the "+faceL(ds[0])+" side"):"";
 if(nm)return w?tr(`${nm} بعرض ${w} م${dir}`,`${nm} (${w} m)${dir}`):tr(`${nm}${dir} (العرض ${CONF()})`,`${nm}${dir} (width ${CONF()})`);
 if(s[0]==="p")return tr("حديقة"+dir,"a park"+dir);
 const k=s[0]==="w"?tr("ممر مشاة","walkway"):tr("شارع","street");
 return w?tr(`${k} عرضه ${w} م${dir}`,`${aN(w)} ${w} m ${k}${dir}`):tr(`${k}${dir} (العرض ${CONF()})`,`a ${k}${dir} (width ${CONF()})`)}
function streetsS(u){const x=u.x||{},l=window.roadsOf?window.roadsOf(x):(x.s||[]).map(q=>({q,dirs:[q[2]]})),SS=l.map(r=>sideS(r.q,r.dirs));let t=l.length?tr(`تطل على ${SS.join("، و")}.`,`It borders ${SS.join(", ")}.`):tr(`الشوارع المحيطة بها ${CONF()}.`,`Its surrounding streets are ${CONF()}.`);
 if(u.head)t+=" "+(window.headL?headL(u.x,L==="ar"):tr("رأس بلوك","Block head"))+"."+(u.cr?tr(" وهي قطعة زاوية."," It is a corner plot."):"");else if(u.corner&&u.land)t+=tr(" وهي قطعة زاوية، وعلى شارعين متقابلين."," It is a corner plot with streets front and back.");else if(u.corner)t+=tr(" وهي قطعة زاوية."," It is a corner plot.");else if(u.land)t+=tr(" وهي على شارعين متقابلين."," It has streets front and back.");return t}
function dimS(u){const d=(u.x&&u.x.d)||[];return d[0]&&d[1]?tr(`حوالي ${fA(d[0])} × ${fA(d[1])} م (الواجهة × العمق)`,`about ${fA(d[0])} × ${fA(d[1])} m (frontage × depth)`):CONF()}
/* money as the CRM sends it: halalas only when there are any */
const M=v=>window.DUJ_PRICING?DUJ_PRICING.money(v):N(v);
/* the price of a plot in words, from the figures the CRM sent (crm.js): price per m², land price (rate × area), and the total with tax, brokerage and its VAT */
function priceS(u){if(!shown(u))return "";const p=u.x&&(u.x.rate||u.x.ppm),q=u.q;
 return q?tr(`، سعر المتر ${M(p)} ر.س وقيمة الأرض ${M(u.price)} ر.س، والإجمالي ${M(q.total)} ر.س بعد إضافة ضريبة التصرفات العقارية 5% (${M(q.rett)}) وعمولة السعي 2.5% (${M(q.brk)}) وضريبة القيمة المضافة على السعي 15% (${M(q.vat)})`,`, at SAR ${M(p)}/m²: land price SAR ${M(u.price)}; total SAR ${M(q.total)} with the 5% real-estate transaction tax (${M(q.rett)}), the 2.5% brokerage commission (${M(q.brk)}) and 15% VAT on the brokerage (${M(q.vat)})`)
  :tr(`، وسعرها ${N(u.price)} ر.س${p?` (${N(p)} ر.س/م²)`:""}`,`, listed at SAR ${N(u.price)}${p?` (SAR ${N(p)}/m²)`:""}`)}
/* a price question about one plot (QA 23 Dec 2026, W13/W14). Asked for the total, the full price, "all in" or the detail:
   every line and the TOTAL. Asked just "how much": land price, rate and the total in one line. Figures are the CRM's, to the halala,
   written by the same formatter as the plot card; the guarantee is never rounded to the riyal. */
const TOTQ=/اجمالي|الاجمالي|الكلي|كليا|شامل|شامله|كامل|بالكامل|بالتفصيل|تفصيل|تفاصيل السعر|مع الضريبه|مع السعي|كم ادفع|كم بدفع|كم راح ادفع|المطلوب دفعه|total|all[- ]?in|in full|altogether|including|breakdown|in detail|how much (?:do|will|would) i pay|final price|full price/;
function priceAns(u,full){const p=u.x&&(u.x.rate||u.x.ppm),q=u.q,g=q&&q.g!=null?q.g:(window.DUJ_PRICING?DUJ_PRICING.linesFor(u.price).guarantee:u.price*.05);
 if(!q)return tr(`قيمة أرض القطعة ${u.n} ${M(u.price)} ر.س${p?` (سعر المتر ${M(p)} ر.س)`:""} طال عمرك. ضمان الحجز 5% من قيمة الأرض يعادل ${M(g)} ر.س ويرد لك عند الإفراغ. الضريبة والسعي يؤكدهما لك فريق المبيعات.`,`Plot ${u.n}: land price SAR ${M(u.price)}${p?` (SAR ${M(p)}/m²)`:""}. The reservation guarantee, 5% of the land price, is SAR ${M(g)} and is paid back at title transfer. The sales team confirms the tax and brokerage.`);
 const gl=tr(` ضمان الحجز 5% من قيمة الأرض يعادل ${M(g)} ر.س، وليس جزءا من السعر ويرد لك عند الإفراغ.`,` The reservation guarantee, 5% of the land price, is SAR ${M(g)}; it is not part of the price and is paid back at title transfer.`);
 return full?tr(`القطعة ${u.n} طال عمرك: سعر المتر ${M(p)} ر.س × ${fA(u.area)} م² = قيمة الأرض ${M(u.price)} ر.س. يضاف عليها ضريبة التصرفات العقارية 5% (${M(q.rett)} ر.س) وعمولة السعي 2.5% (${M(q.brk)} ر.س) وضريبة القيمة المضافة على السعي 15% (${M(q.vat)} ر.س). الإجمالي ${M(q.total)} ر.س.`,`Plot ${u.n}: SAR ${M(p)}/m² × ${fA(u.area)} m² = land price SAR ${M(u.price)}. On top: real-estate transaction tax 5% (SAR ${M(q.rett)}), brokerage commission 2.5% (SAR ${M(q.brk)}) and 15% VAT on the brokerage (SAR ${M(q.vat)}). Total SAR ${M(q.total)}.`)+gl
  :tr(`قيمة أرض القطعة ${u.n} ${M(u.price)} ر.س (سعر المتر ${M(p)} ر.س) طال عمرك، والإجمالي مع ضريبة التصرفات والسعي وضريبته ${M(q.total)} ر.س.`,`Plot ${u.n}: land price SAR ${M(u.price)} (SAR ${M(p)}/m²); total with the transaction tax, the brokerage and its VAT SAR ${M(q.total)}.`)+gl}
function plotFacts(u){const x=u.x||{};
 const a=tr(`القطعة ${u.n}: ${TYL(u.ty)} في ${ZN[u.z][1]}${x.b?`، بلوك ${x.b}`:""}. مساحتها ${fA(u.area)} م²، وأبعادها ${dimS(u)}.`,`Plot ${u.n} is a ${TYL(u.ty).replace(/^./,c=>c.toLowerCase())} in ${ZN[u.z][0]}${x.b?`, block ${x.b}`:""}. Area ${fA(u.area)} m², dimensions ${dimS(u)}.`);
 const f=u.face?tr(` واجهتها باتجاه ${faceN(u.face)}، وهو اتجاه أعرض شارع عليها.`,` It faces ${faceL(u.face)}, the direction of its widest street frontage.`):tr(` واجهتها ${CONF()}.`,` Its facing is ${CONF()}.`);
 const nl=nearList(u);const b=nl.length?tr(" وأقرب الخدمات لها بخط مستقيم: "+nl.map(([k,m])=>`${amName(k)} ${m<=10?"مجاور لها":"حوالي "+r5(m)+" م"}`).join("، ")+".",` Nearest services in a straight line: ${nl.map(([k,m])=>`${amName(k).toLowerCase()} ${m<=10?"next to it":"about "+r5(m)+" m"}`).join(", ")}.`):"";
 return a+f+" "+streetsS(u)+b}
/* use summary, computed from the plot data */
/* Phase 2 plots are not loaded on the plan (not on sale yet), so they are counted from the plan file, never as 0 */
function cntBy(k,v){if(k==="z"&&v==="P2"&&window.P2N&&P2N.size)return P2N.size;return U.filter(u=>u[k]===v).length}
function arR(k){const a=U.filter(u=>!k||u.ty===k).map(u=>u.area).filter(x=>x>0);return a.length?[Math.min(...a),Math.max(...a)]:[0,0]}
function useLine(k){const c=cntBy("ty",k);if(!c)return "";const [a,b]=arR(k);const ar=L==="ar";
 if(k==="X")return tr(`أرض مجمع تجاري واحدة مساحتها ${N(Math.round(b))} م²`,`one commercial complex plot of ${N(Math.round(b))} m²`);
 let most="";if(k==="V"){const v=U.filter(u=>u.ty==="V"),m=v.filter(u=>u.area>=250&&u.area<=500).length;if(m/v.length>=.5)most=tr("، وأغلبها بين 250 و500 م²",", most between 250 and 500 m²")}
 const nm={V:["أرض فلل سكنية","villa plots"],M:["أرض سكني تجاري","mixed-use plots"],C:["أرض تجارية","commercial plots"]}[k];
 return tr(`${N(c)} ${nm[0]} (من ${fA(a)} إلى ${fA(b)} م²${most})`,`${N(c)} ${nm[1]} (${fA(a)} to ${fA(b)} m²${most})`)}
function useSummary(ks){ks=(ks&&ks.length?ks:["V","M","C","X"]).filter(k=>cntBy("ty",k));return tr("في درة الجنادرية ","Durat Al Janadriyah has ")+ks.map(useLine).join(tr("، و",", "))+"."}
function fDesc(){const p=[];const ar=L==="ar";
 if(F.ty.size<4)p.push([...F.ty].map(k=>TYN[k][ar?0:1]).join(ar?" و":" and "));
 if(F.st.size<3)p.push([...F.st].map(k=>T[L].st[k]).join(ar?" و":" and "));
 if(F.zn)p.push(ZN[F.zn][ar?1:0]);
 if(F.blk)p.push(tr("بلوك "+F.blk,"block "+F.blk));
 if(F.fc.size)p.push(tr("الواجهة باتجاه ","facing ")+[...F.fc].map(faceL).join(ar?" أو ":" or "));
 if(POL.price&&(F.pr[0]>LIM.pr[0]||F.pr[1]<LIM.pr[1]))p.push(F.pr[0]>LIM.pr[0]&&F.pr[1]<LIM.pr[1]?tr(`السعر من ${N(F.pr[0])} إلى ${N(F.pr[1])} ر.س`,`price SAR ${N(F.pr[0])} to ${N(F.pr[1])}`):F.pr[1]<LIM.pr[1]?tr(`السعر حتى ${N(F.pr[1])} ر.س`,`price up to SAR ${N(F.pr[1])}`):tr(`السعر من ${N(F.pr[0])} ر.س`,`price from SAR ${N(F.pr[0])}`));
 if(F.ar[0]>LIM.ar[0]||F.ar[1]<LIM.ar[1])p.push(F.ar[0]>LIM.ar[0]&&F.ar[1]<LIM.ar[1]?tr(`المساحة من ${N(F.ar[0])} إلى ${N(F.ar[1])} م²`,`area ${N(F.ar[0])} to ${N(F.ar[1])} m²`):F.ar[1]<LIM.ar[1]?tr(`المساحة حتى ${N(F.ar[1])} م²`,`area up to ${N(F.ar[1])} m²`):tr(`المساحة من ${N(F.ar[0])} م²`,`area from ${N(F.ar[0])} m²`));
 if(F.sw.size)p.push(tr("الشارع الرئيسي ","main street ")+["15","18","20","30"].filter(k=>F.sw.has(k)).map(k=>k==="30"?tr("أعرض من 20 م","wider than 20 m"):k==="15"?tr("15 م أو أقل","15 m or less"):k+tr(" م"," m")).join(ar?" أو ":" or "));
 if(F.xw)p.push(F.xw[0]===F.xw[1]?tr(`على شارع ${F.xw[0]} م`,`on a ${F.xw[0]} m street`):tr(`الشارع الرئيسي ${F.xw[0]} م أو أعرض`,`main street ${F.xw[0]} m or wider`));
 if(F.rd)p.push(tr("على "+RN[F.rd][0],"on "+RN[F.rd][1]));
 if(F.nr.size)p.push(tr("خلال 300 م بخط مستقيم من ","within 300 m (straight line) of ")+[...F.nr].map(amThe).join(ar?" و":" and "));
 if(F.corner)p.push(tr("قطع زاوية","corner plots"));if(F.land)p.push(tr("على شارعين متقابلين","streets front and back"));if(F.park)p.push(tr("زاوية على شارعين","corner on two streets"));if(F.head)p.push(tr("رأس بلوك","block heads"));
 return p.join(ar?"، ":", ")||tr("كل القطع","all plots")}
/* «زاوية» and «رأس بلوك» are two different things (audit of 23 Dec 2026, mp/units.json x.k): a corner has two streets that meet; a block head is the end plot of a block, open on three sides. */
function headNote(){let h=0;try{U.forEach(u=>{if(u.head&&u.st==="a")h++})}catch(e){}return h?tr(` وللعلم: «رأس البلوك» غير «الزاوية»؛ رأس البلوك قطعة في نهاية البلوك مفتوحة من ثلاث جهات، والمتاح منها ${N(h)}.`,` Note: a block head is not a corner; it is the end plot of a block, open on three sides. ${N(h)} are available.`):""}
function fReset(){F.st=new Set(["a","r","s"]);F.ty=new Set(["V","M","C","X"]);F.zn="";F.pr=[...LIM.pr];F.ar=[...LIM.ar];F.fc=new Set();F.sw=new Set();F.nr=new Set();F.corner=0;F.land=0;F.park=0;F.head=0;F.rd="";F.xw=null;F.blk=0}
function fApply(){try{vbDraw()}catch(e){}try{barDraw()}catch(e){}try{chips()}catch(e){}try{ranges()}catch(e){}applyF()}
function fSet(s){if(window.BLK_MODE&&window.blkSetMode){blkSetMode(false);F.pr=[...LIM.pr];F.ar=[...LIM.ar]}/* the assistant looks for plots: the plan goes back to plots */if(fSet._m&&s.nr.size){s=Object.assign({},s,{nr:new Set([...F.nr,...s.nr])})}if(s.ty.size)F.ty=new Set(s.ty);if(s.st.size)F.st=new Set(s.st);if(s.zn)F.zn=s.zn;if(s.fc.size)F.fc=new Set(s.fc);
 if(s.pr)F.pr=[Math.max(LIM.pr[0],s.pr[0]==null?LIM.pr[0]:s.pr[0]===s.pr[1]?LIM.pr[0]:s.pr[0]),Math.min(LIM.pr[1],s.pr[1]==null?LIM.pr[1]:s.pr[1])];
 if(s.ar)F.ar=[Math.max(LIM.ar[0],s.ar[0]==null?LIM.ar[0]:s.ar[0]),Math.min(LIM.ar[1],s.ar[1]==null?LIM.ar[1]:s.ar[1])];
 if(s.sw.size){F.sw=new Set(s.sw);F.xw=null}if(s.xw){F.xw=s.xw;F.sw=new Set()}if(s.nr.size)F.nr=new Set(s.nr);if(s.corner)F.corner=1;if(s.land)F.land=1;if(s.park)F.head=1;if(s.head)F.head=1;if(s.rd)F.rd=s.rd;if(s.blk)F.blk=s.blk}
/* the copilot's extra conditions (named road, exact street width, block) sit on top of the engine's match() */
const xMatch=u=>(!F.rd||((u.x&&u.x.s)||[]).some(q=>q[4]===F.rd))&&(!F.xw||(u.front>=F.xw[0]&&u.front<=F.xw[1]))&&(!F.blk||(u.x&&u.x.b)===F.blk);
const onList=()=>U.filter(u=>u.on);
const inV=u=>!!(u&&u.p&&u.bb);
function bestView(l){const c={};l.forEach(u=>{if(u&&u.v)c[u.v]=(c[u.v]||0)+1});return Object.keys(c).sort((a,b)=>c[b]-c[a])[0]||""}
/* run f once the plan shows the view that holds most of these plots */
function inView(l,f){const v=bestView(l);if(v&&v!==VW&&l.filter(inV).length<l.length*.5){Promise.resolve(setView(v)).then(()=>setTimeout(f,80)).catch(()=>f())}else f()}
function fitOn(){MA=1;const l=onList();if(!l.length||l.length>=U.length){try{fitSite(900)}catch(e){}return}
 inView(l,()=>{const m=onList().filter(inV);if(m.length)go(fitBox(bbox(m),.86),1100);else fitSite(900)})}
function matchS(u,s){return u.st==="a"&&(!s.ty.size||s.ty.has(u.ty))&&(!s.zn||u.z===s.zn)&&(!s.fc.size||s.fc.has(u.face))&&(!s.corner||u.corner||u.cr)&&(!s.nr.size||[...s.nr].every(k=>u.nr&&u.nr[k]<=NEAR_M))&&(!s.land||u.land)&&(!s.park||u.park>=2||u.head>=2)&&(!s.head||u.head>=2)&&(!s.rd||((u.x&&u.x.s)||[]).some(q=>q[4]===s.rd))&&(!s.blk||(u.x&&u.x.b)===s.blk)&&(!s.ar||((s.ar[0]==null||u.area>=s.ar[0])&&(s.ar[1]==null||u.area<=s.ar[1])))&&(!s.sw.size||s.sw.has(swK(u.front)))&&(!s.xw||(u.front>=s.xw[0]&&u.front<=s.xw[1]))}

/* ---------- reply object ---------- */
const R=()=>({t:[],cards:[],chips:[],run:[]});
const chipQ=(ar,en)=>({q:tr(ar,en)});
const SALES=()=>({l:tr("سجل اهتمامك","Register interest"),a:"reg:"+(sel||"")});
const LOCC=()=>({l:tr("افتح صفحة الموقع","Open the location page"),a:"href:location.html"});
const CALLS=()=>tr(`الرقم الموحد ${TELN} أو واتساب على الرقم نفسه`,`the unified number ${TELN}, or WhatsApp on the same number`);const WAC=()=>({l:tr("واتساب المبيعات","WhatsApp sales"),a:"wa"});

/* ---------- approved knowledge (DUJ project facts) ---------- */
const DRIVE=[["dammam","طريق الدمام|الدمام|dammam road|dammam",6,"طريق الدمام","Dammam Road"]];
const dline=d=>tr(`${d[3]} على بعد حوالي ${d[2]} دقائق بالسيارة من درة الجنادرية`,`${d[4]} is about ${d[2]} minutes by car from Durat Al Janadriyah`);
const AMEN=()=>tr("في مخطط درة الجنادرية: 9 مساجد منها الجامع، و4 مواقع تعليمية، ومرفق صحي، وموقع بلدي، وحدائق عامة مساحتها 56,101 م²، وممرات مشاة مساحتها 14,533 م²، إضافة إلى أرض المجمع التجاري.","The Durat Al Janadriyah plan includes 9 mosques including the main jami, 4 education sites, a health facility, a municipal site, public parks of 56,101 m², pedestrian walkways of 14,533 m², and the commercial complex plot.");
const LOCT=()=>tr("درة الجنادرية في حي الجنادرية شرق الرياض. واجهتها الشرقية على طريق خريص (عرضه 84 م)، وطريق الليطاني (60 م) يعبر المخطط ويمتد على جانبه الجنوبي الغربي، وطريق الدمام على بعد حوالي 6 دقائق بالسيارة.","Durat Al Janadriyah is in Al Janadriyah district, east Riyadh. Its eastern frontage is on Khurais Road (84 m wide), Al-Litani Road (60 m) crosses the plan and runs along its southwest side, and Dammam Road is about 6 minutes away by car.");
function know(n,ty){know.ty=ty||null;/* returns [{i,t,chips,run}] in order of appearance */
 const out=[];const add=(re,ar,en,extra)=>{const m=n.search(re);if(m>=0)out.push(Object.assign({i:m,t:tr(ar,en)},extra||{}))};
 const sales=[SALES()];
 add(/(?:عن|مين|وش|ايش|من هي) (?:شركه )?وهيج|(?:^| )وهيج(?= |$)|waheej|about the (?:developer|company)/,"درة الجنادرية من تطوير شركة وهيج العقارية، وهي المطور والمسوق الحصري للمشروع.","Durat Al Janadriyah is developed by Waheej for Real Estate (شركة وهيج العقارية), the developer and exclusive marketer of the project.",{id:"dev"});
 if(!out.some(x=>x.id==="dev"))add(/(?:مين|من|منهو|وش|ايش) ?(?:هو|هي)? ?(?:ال)?(?:مطور|مطورين|مسوق)|(?:^| )(?:ال)?(?:مطور|المسوق)(?= |$)|تطوير (?:من|مين)|من (?:طور|يسوق)|developer|developed by|who (?:built|develop|is behind|markets|sells)|marketer/,"درة الجنادرية من تطوير شركة وهيج العقارية، وهي المطور والمسوق الحصري للمشروع.","Durat Al Janadriyah is developed by Waheej for Real Estate (شركة وهيج العقارية), the developer and exclusive marketer of the project.");
 add(/(?:وش|ايش|ما) اسم(?:ك| حضرتك)|من انت|مين انت|انت مين|your name|who are you(?= |$)|what are you(?= |$)/,"أنا يوفي، مساعدك في مشروع درة الجنادرية.","I am Yovi, your assistant for Durat Al Janadriyah.");
 add(/اسم المشروع|وش المشروع|ايش المشروع|project name|name of the project|what is this (?:project|place)|وش هذا المكان/,"اسمه درة الجنادرية، مخطط أراض في حي الجنادرية شرق الرياض من شركة وهيج العقارية.","It is Durat Al Janadriyah, a land masterplan in Al Janadriyah district, east Riyadh, by Waheej for Real Estate.");
 add(/(?:وش|ايش) تقدر|تقدر تسوي|وش تسوي|كيف تساعد|تساعدني|what can you do|how can you help|help me$|^ ?help ?$|^ ?مساعده ?$/,"أقدر أعرفك بالمشروع، وأصفي لك القطع على المخطط حسب الاستخدام والمساحة والواجهة وعرض الشارع والمرحلة والقرب من الخدمات، وأوديك لأي قطعة، وأقارن بين القطع، وأحولك لفريق المبيعات.","I can explain the project, filter the plots on the plan by use, area, facing, street width, phase and nearby services, take you to any plot, compare plots, and connect you with sales.");
 add(/كم كيلو|كيلومتر|كيلو متر|kilomet|how many km|(?:^| )km(?= |$)/,"ما نذكر الكيلومترات، نعطيك الوقت بالسيارة: طريق الدمام على بعد حوالي 6 دقائق بالسيارة.","We give driving time only: Dammam Road is about 6 minutes away by car.",{id:"km"});
 if(!out.some(x=>x.id==="km"))DRIVE.forEach(d=>{const m=n.search(rx(d[1]));if(m>=0)out.push({i:m,t:dline(d)+tr("، تقريبا.",", approximately.")})});
 add(rx(KH),"طريق خريص عرضه 84 م، وهو الواجهة الشرقية لدرة الجنادرية.","Khurais Road is 84 m wide and forms the eastern frontage of Durat Al Janadriyah.",{chips:[chipQ("ورني القطع على طريق خريص","Show plots on Khurais Road")]});
 add(rx(LT),"طريق الليطاني عرضه 60 م، يعبر المخطط ويمتد على جانبه الجنوبي الغربي.","Al-Litani Road is 60 m wide; it crosses the plan and runs along its southwest side.",{chips:[chipQ("ورني القطع على طريق الليطاني","Show plots on Al-Litani Road")]});
 add(/(?:وش|ايش|ما هي) (?:اللي )?(?:حول|حوالين|قريب من|يحيط)|الخدمات (?:المحيطه|القريبه|حول|اللي حول)|وش القريب|المحيط|الجوار|surrounding|nearby (?:services|places|landmarks)|what is (?:near|nearby|around|close)|what s (?:near|nearby|around)|landmarks|neighbou?rhood|الاماكن القريبه|الاماكن اللي قريب|اماكن قريبه|الوجهات|وجهات قريبه|اوقات القياده|nearby places|drive times|driving times|جامعه|جامعات|مطار|مستشفيات|مستشفي|مستشفى|اكسبو|expo|غرناطه|granada|بارك افينيو|park avenue|الفروسيه|equestrian|نايف|naif|نوره|nourah|المدرسه البريطانيه|british school|المسار الرياضي|sports boulevard|hospital|mall in riyadh|university|airport/,(offAns(n)||["ما عندي أوقات مؤكدة لوجهات خارج المشروع غير طريق الدمام (حوالي 6 دقائق بالسيارة). وداخل المخطط: 9 مساجد منها الجامع، و4 مواقع تعليمية، ومرفق صحي، وموقع بلدي، وحدائق عامة، وممرات مشاة، والمجمع التجاري. تبي أوريك شي منها على المخطط؟","I do not have confirmed times for places outside the project other than Dammam Road (about 6 minutes by car). Inside the plan there are 9 mosques including the main jami, 4 education sites, a health facility, a municipal site, public parks, walkways and the commercial complex. Shall I show you any of them on the plan?"])[0],(offAns(n)||["ما عندي أوقات مؤكدة لوجهات خارج المشروع غير طريق الدمام (حوالي 6 دقائق بالسيارة). وداخل المخطط: 9 مساجد منها الجامع، و4 مواقع تعليمية، ومرفق صحي، وموقع بلدي، وحدائق عامة، وممرات مشاة، والمجمع التجاري. تبي أوريك شي منها على المخطط؟","I do not have confirmed times for places outside the project other than Dammam Road (about 6 minutes by car). Inside the plan there are 9 mosques including the main jami, 4 education sites, a health facility, a municipal site, public parks, walkways and the commercial complex. Shall I show you any of them on the plan?"])[1],{id:"sur",chips:[LOCC(),chipQ("وين الجامع؟","Where is the jami?")]});
 add(/(?:الاوقات|الوقت|الازمنه|times?) (?:دقيق|مضبوط|exact|accurate)|exact times|are the times/,"الأوقات تقريبية وتتغير حسب الزحمة.","The times are approximate and depend on traffic.");
 add(/(?:المسافات|المسافه|الابعاد|القياسات|المقاسات) (?:دقيقه|مضبوطه|من وين|مصدرها|كيف)|(?:كيف|من وين) (?:حسبت|قست|جبت) (?:المسافات|المسافه|الابعاد)|خط مستقيم|straight line|how (?:accurate|exact) (?:are|is)|where (?:do|does) (?:the )?(?:distances?|dimensions|measurements) come|measured/,"أبعاد القطع وعروض الشوارع والواجهات مقاسة من المخطط المعتمد رقم 4068، والمسافات للخدمات بخط مستقيم من حد القطعة إلى حد الخدمة، مو مسافة طريق.","Plot dimensions, street widths and facing are measured from the approved plan 4068. Distances to services are straight-line, from the plot edge to the service edge, not driving distance.");
 add(/وين (?:يقع )?(?:حي )?الجنادريه|where is al ?janadriyah|حي الجنادريه وين/,"حي الجنادرية يقع في شرق الرياض.","Al Janadriyah district is in east Riyadh.",{id:"jd"});
 if(!out.some(x=>x.id==="jd"))add(/وين (?:موقع )?(?:المشروع|دره الجنادريه|الدره|موقعكم|مكانكم)|موقع المشروع|(?:المشروع|دره الجنادريه) (?:وين|فين)|وين (?:يقع|تقع|مكان)|(?:وش|ايش|اي) (?:الحي|المنطقه|حي)|في اي حي|where is (?:the project|durat|durrat|it)|which district|what (?:district|area) is|project location|^ ?(?:location|الموقع) ?$/,LOCT().replace(/^/,""),LOCT(),{chips:[LOCC(),chipQ("وش الخدمات داخل المخطط؟","What services are in the plan?")]});
 add(/اسعار الحي|district prices|prices in the (?:area|district)/,"ما عندي معلومات عن أسعار الحي طال عمرك. أنا هنا لخدمتك في درة الجنادرية فقط.","I do not have information on district prices. I am here to help with Durat Al Janadriyah only.",{id:"dp"});
 add(/كم (?:دور|طابق)|عدد (?:ال)?ادوار|اشتراطات|نظام البناء|ارتداد|ارتدادات|نسبه البناء|وش اقدر ابني|ايش اقدر ابني|كم اقدر ابني|setback|building (?:code|regulations|rules|permit)|how many (?:floors|storeys|stories|levels)|what can i build|coverage ratio|(?:^| )far(?= |$)/,"اشتراطات البناء (عدد الأدوار والارتدادات ونسب البناء) حسب استخدام القطعة يأكدها لك فريق المبيعات طال عمرك.","Building regulations (floors, setbacks and coverage) depend on the plot's use and are confirmed by the sales team.",{chips:sales,sens:1});
 add(/(?:ساعات|اوقات|مواعيد) (?:ال)?(?:دوام|عمل|زياره)|متي (?:تفتحون|تقفلون|الدوام)|working hours|opening hours|open(?:ing)? times|when (?:are you|do you) open/,"مواعيد الزيارة يرتبها لك فريق المبيعات طال عمرك، سجل اهتمامك ويتواصلون معك.","Visiting times are arranged by the sales team. Register your interest and they will contact you.",{chips:sales,sens:1});
 add(/(?:وين|فين|مكان|موقع|عنوان) (?:مكتب|مركز|معرض) (?:ال)?(?:مبيعات|بيع)|مكتب المبيعات|مركز المبيعات|sales (?:office|cent(?:er|re)|gallery)/,"مكان مكتب المبيعات ومواعيده يأكدها لك فريق المبيعات طال عمرك، ويرتبون لك الزيارة.","The sales team will confirm the sales office location and hours, and arrange your visit.",{chips:sales,sens:1});
 add(/مرخص|ترخيص|رخصه|تراخيص|(?:^| )فال(?= |$)|(?:^| )fal(?= |$)|rega|الهييه العامه للعقار|عقد (?:ال)?وساطه|brokerage|licen[sc]e|licensed|(?:^| )(?:ال)?صك(?:وك)?(?= |$)|title deed|(?:^| )deed(?= |$)|(?:^| )(?:ال)?معتمد(?= |$)|رقم المخطط|approved plan|plan number|4068/,"المخطط معتمد برقم 4068 على صك واحد. ورخصة الإعلان العقاري من الهيئة العامة للعقار رقم 7201245176، وترخيص فال رقم 1200024739، وعقد الوساطة رقم 6201196075. وصك كل قطعة وإجراءات الإفراغ عند فريق المبيعات.","The plan is approved under no. 4068 on a single title deed. The REGA real estate advertising licence is 7201245176, the FAL licence is 1200024739 and the brokerage contract is 6201196075. Each plot's deed and transfer process are handled by the sales team.",{chips:sales});
 add(/بنيه تحتيه|البنيه التحتيه|كهرباء|(?:^| )(?:ال)?ماء(?= |$)|(?:^| )(?:ال)?مويه(?= |$)|صرف صحي|سفلته|مسفلته|انار[ةه]|infrastructure|utilities|electricity|water supply|sewage|sewer|paved|asphalt/,"حالة البنية التحتية والخدمات (الكهرباء والمياه والصرف والسفلتة) يأكدها لك فريق المبيعات طال عمرك.","The status of infrastructure and utilities (power, water, sewage and paving) is confirmed by the sales team.",{chips:sales,sens:1});
 add(/بروشور|بروشر|كتيب|ملف المشروع|brochure|(?:^| )pdf(?= |$)|(?:ارسل|ارسلي|ارسلوا|ابعث|send)(?: لي| me)? (?:ال|the )?(?:مخطط|مخططات|تفاصيل|plan|plans|details)/,"أبشر طال عمرك، فريق المبيعات يرسل لك ملف المشروع والمخطط. سجل اهتمامك ويتواصلون معك.","Sure. The sales team will send you the project file and plan. Register your interest and they will contact you.",{chips:sales,sens:1});
 add(/(?:^| )(?:ال)?(?:مجمع|مشروع|حي|مخطط) (?:مغلق|مسور|مسكر)|(?:^| )(?:حراسه|حراسات|حارس|سكيورتي|بوابات امنيه)(?= |$)|gated|security|guards?(?= |$)/,"تفاصيل الأمن والبوابات يأكدها لك فريق المبيعات طال عمرك.","Security and gate arrangements are confirmed by the sales team.",{chips:sales,sens:1});
 add(/دعم (?:ال)?سكني|الدعم السكني|(?:^| )سكني(?= (?:دعم|برنامج))|الصندوق العقاري|صندوق التنميه|housing support|sakani|redf/,"برامج الدعم السكني والتمويل عند فريق المبيعات طال عمرك، يوضحون لك المتاح.","Housing support and financing programmes are handled by the sales team, who will explain what is available.",{chips:sales,sens:1});
 add(/كم (?:مدخل|بوابه)|عدد (?:ال)?(?:مداخل|بوابات)|how many (?:entrances|gates|entries)/,"درة الجنادرية واجهتها الشرقية على طريق خريص، وعدد المداخل وتفاصيلها يأكدها لك فريق المبيعات.","Durat Al Janadriyah's eastern frontage is on Khurais Road. The number of entrances and their details are confirmed by the sales team.",{chips:sales,sens:1});
 add(/الموقع (?:الالكتروني|الرسمي)|موقعكم (?:الالكتروني|الرسمي|علي النت)|رابط الموقع|(?:^| )(?:الويب|ويب سايت|website|web site|site address|url)(?= |$)|(?:^| )(?:ايميل|email)(?= |$)/,`هذا هو موقع المخطط التفاعلي، وروابط وهيج العقارية الرسمية في أسفل الصفحة الرئيسية. والرقم الموحد ${TELN}.`,`This is the interactive plan site; Waheej Real Estate's official links are at the foot of the home page. The unified number is ${TELN}.`,{id:"web"});
 /* sensitive topics: always the sales team */
 const S2=(re,ar,en)=>add(re,ar,en,{chips:sales,sens:1});
 S2(/تقسيط|اقساط|قسط|دفعات|خطه (?:ال)?دفع|خطط (?:ال)?دفع|طريقه (?:ال)?(?:دفع|سداد)|جدول (?:ال)?(?:دفع|سداد|دفعات)|كيف (?:ادفع|اسدد|الدفع|السداد)|installments?|instalments?|payment (?:plan|schedule|terms|options)|how (?:do|can) i pay/,"السداد طال عمرك على خطوتين بلا أقساط: ضمان حجز 5% تحوله خلال 24 ساعة من توقيع نموذج الضمان، وهو ليس جزءا من قيمة الأرض ويرد لك عند الإفراغ. ثم تسدد كامل قيمة الأرض 100% عند الإفراغ (قيمة الأرض = سعر المتر × المساحة). ويضاف عليها عند الإفراغ: ضريبة التصرفات العقارية 5%، وعمولة السعي 2.5%، وضريبة القيمة المضافة على السعي 15%. فريق المبيعات يؤكد لك التفاصيل.","Payment is in two steps, with no instalments: a 5% reservation guarantee transferred within 24 hours of signing the guarantee form. It is not part of the land price and is paid back to you at title transfer. You then pay the full land price (100%) at title transfer (land price = price per m² × area). Added on top at title transfer: the 5% real-estate transaction tax, the 2.5% brokerage commission, and 15% VAT on the brokerage. The sales team confirms the details.");
 S2(/عربون|مقدم|(?:ال)?دفعه (?:ال)?اولي|اول دفعه|ضمان (?:ال)?حجز|(?:^| )(?:ال)?ضمان(?= |$)|(?:يحتاج|يبي|يتطلب|لازم|فيه|في) (?:دفعه|دفع|مبلغ)|(?:^| )(?:دفعه|مبلغ) (?:ال)?حجز|deposit|down ?payment|first payment|initial payment|guarantee|(?:need|require)[a-z ]{0,12}(?:pay|payment)/,"ضمان الحجز 5% من قيمة الأرض (سعر المتر × المساحة) بلا ضريبة ولا سعي، تحوله خلال 24 ساعة من توقيع نموذج ضمان الحجز إلى الحساب البنكي المذكور في النموذج. الضمان ليس جزءا من قيمة الأرض: يرد لك عند الإفراغ بعد سداد كامل قيمة الأرض 100%. وتفاصيل الشروط عند فريق المبيعات.","The reservation guarantee is 5% of the land price (price per m² × area), with no tax or brokerage in it, transferred within 24 hours of signing the guarantee form to the bank account stated on the form. It is not part of the land price: it is paid back to you at title transfer, once you pay the full land price (100%). The sales team explains the terms.");
 S2(/خصم|خصومات|تخفيض|عرض خاص|discount|offer|promotion/,"الخصومات عند فريق المبيعات، ما أقدر أأكد خصما.","Only the sales team can confirm discounts.");
 S2(/تمويل|بنك|بنوك|قرض|رهن|financ|bank|mortgage|loan/,"التمويل والبنوك المعتمدة عند فريق المبيعات.","Financing and approved banks are handled by the sales team.");
 S2(/(?:متي|موعد|وقت|تاريخ) .{0,18}افراغ|when .{0,30}(?:title|transfer|deed)/,"موعد الإفراغ يحدده فريق المبيعات لكل قطعة بعد توقيع العقد، وما عندي تاريخ معلن. قيمة الأرض تسدد كاملة وقت الإفراغ، ويرد لك ضمان الحجز.","The sales team sets the title-transfer date for each plot after the contract is signed; I have no announced date. The full land price is paid at title transfer, and your reservation guarantee is paid back then.");
 S2(/ضريبه|ضرايب|رسوم|سعي|افراغ|عموله|tax|(?:^| )vat(?= |$)|fees|commission|transfer fee/,"يضاف على قيمة الأرض عند الإفراغ: ضريبة التصرفات العقارية 5%، وعمولة السعي 2.5%، وضريبة القيمة المضافة على السعي 15%. وقد تتحمل الدولة ضريبة التصرفات عن المسكن الأول وفق شروط هيئة الزكاة والضريبة والجمارك. ما أقدم استشارة ضريبية، وفريق المبيعات يوضح لك الرسوم والإفراغ.","Added to the land price at title transfer: the 5% real-estate transaction tax, the 2.5% brokerage commission, and 15% VAT on the brokerage. The state may cover the transaction tax for a first home under ZATCA's conditions. I can't give tax advice; the sales team explains the fees and the title transfer.");
 S2(/كاش|نقد|نقدي|cash/,"الدفع النقدي عند فريق المبيعات.","Cash payment is handled by the sales team.");
 S2(/جاهز|جاهزه|تسليم|التسليم|متي (?:تخلص|تجهز|يخلص|استلم)|ready|handover|hand over|delivery|completion/,"حالة الجاهزية والتسليم عند فريق المبيعات، أحولك لهم للتأكد.","Readiness and handover are confirmed by the sales team.");
 S2(/علي الخارطه|علي الخريطه|بيع الخارطه|off ?plan/,"تفاصيل البيع على الخارطة عند فريق المبيعات.","Off-plan details are handled by the sales team.");
 S2(/عايد|عوايد|ارباح|ربح|تضمن|return|roi|yield|guarantee|profit/,"ما أقدر أعطيك عائدا مؤكدا، وفريق المبيعات يوضح لك التفاصيل.","I cannot give you a confirmed return. The sales team will explain the details.");
 S2(/(?:غير|مو|مب|ليس|لست) سعودي|اجنبي|اجانب|مقيم|اقامه|foreigner|non.?saudi|expat|resident permit|iqama/,"تملك غير السعوديين للعقار له شروط ومناطق يحددها النظام، فما أقدر أأكد لك الأهلية. فريق المبيعات يتحقق لك من حالتك قبل أي خطوة.","Property ownership by non-Saudis has conditions and designated areas set by law, so I can't confirm eligibility. The sales team will check your case before any step.");
 S2(/محامي|قانوني|عقد قانوني|legal advice|lawyer|قضيه/,"ما أقدم استشارة قانونية، وفريق المبيعات يزودك بنموذج العقد والشروط.","I can't give legal advice; the sales team will share the contract and terms.");
 S2(/استثمار|استثمر|invest/,"ما أقدر أعطي رأيا ماليا، لكن ننصحك بزيارة المشروع، وفريق المبيعات يوضح لك التفاصيل.","I cannot give a financial opinion, but I recommend visiting the project. The sales team will explain the details.");
 {const av=U.filter(u=>u.st==="a").length;add(/(?:^| )كم (?:عدد )?(?:ال)?(?:قطع|قطعه|اراضي|ارض|وحدات|وحده)|عدد (?:ال)?(?:قطع|اراضي|وحدات)|(?:^| )كم (?:باقي|بقي|متاح|متوفر)|how many (?:plots|lots|units|lands)|how many (?:are )?(?:left|available)|number of plots/,`في درة الجنادرية ${N(U.length+(window.P2N?P2N.size:0))} قطعة. المرحلة الأولى معروضة للبيع الآن وفيها ${N(U.length)} قطعة: ${useSummary().replace(/^في درة الجنادرية /,"")} والمتاح منها ${N(av)} قطعة. والمرحلة الثانية ${window.P2N?N(P2N.size)+" قطعة ":""}قريبا. التوفر يتغير، وفريق المبيعات يأكده لك.`,`Durat Al Janadriyah has ${N(U.length+(window.P2N?P2N.size:0))} plots. Phase 1 is on sale now with ${N(U.length)} plots: ${useSummary().replace(/^Durat Al Janadriyah has /,"")} ${N(av)} of them are available. Phase 2${window.P2N?" ("+N(P2N.size)+" plots)":""} is coming soon. Availability changes, so the sales team confirms it.`,{chips:[Object.assign(chipQ("ورني القطع المتاحة","Show available plots"),{y:1}),SALES()]})}
 if(!out.some(x=>x.id==="dp")){const re=/^(?!.*(?:deposit|guarantee|down ?payment|ضمان|عربون|مقدم)).*(?:سعر|اسعار|بكم|كم (?:قيمه|قيمتها|تكلف)|price|prices|cost|how much)/;const pl=U.filter(u=>shown(u)&&u.st==="a"&&(!know.ty||!know.ty.size||know.ty.has(u.ty)));
  if(pl.length){const mn=Math.min(...pl.map(u=>u.price));const nm=know.ty&&know.ty.size===1?TYN[[...know.ty][0]][L==="ar"?0:1]:tr("القطع","plots");add(re,`أسعار ${nm} المتاحة على المخطط تبدأ من ${N(mn)} ر.س طال عمرك، وكل قطعة سعرها ظاهر في بطاقتها. عطني رقم القطعة وأعطيك سعرها. وطريقة السداد واحدة: ضمان حجز 5% يرد لك عند الإفراغ، ثم كامل قيمة الأرض عند الإفراغ.`,`Available ${nm} on the plan start from SAR ${N(mn)}, and each plot shows its price on its card. Give me a plot number for its price. There is one way to pay: a 5% reservation guarantee that is paid back at title transfer, then the full land price at title transfer.`,{sens:1,price:1,chips:[SALES()]})}
  else S2(re,"السعر عند الطلب، وفريق المبيعات يعطيك السعر لأي قطعة تختارها.","Prices are on request. The sales team will give you the price of any plot you choose.")}
 /* project */
 add(/مرافق|خدمات (?:المشروع|المخطط|داخل)|وش فيه|ايش فيه|وش يميز|مميزات|amenit|facilities|what is (?:in|inside) (?:the project|the plan)|features|services in the plan/,AMEN().replace(/\.$/,"")+". قل لي أي واحد منها وأوريك مكانه على المخطط، أو أصفي لك القطع القريبة منه.",AMEN()+" Name one and I will show you where it is on the plan, or filter the plots close to it.",{chips:[chipQ("وين الجامع؟","Where is the jami?"),chipQ("قطع قريبة من حديقة","Plots near a park")],run:()=>amTour(["jami","mosque","school","health","mall","municipal","park"],tr("خدمات المخطط","Services in the plan"))});
 add(/مساحه المشروع|مساحه المخطط|مساحه الدره|المساحه الاجماليه|كم مساحه (?:المشروع|المخطط)|project area|size of the (?:project|plan)|how big is (?:the project|the plan|durat)|total area/,"مساحة مخطط درة الجنادرية الإجمالية 1,500,594.17 م² على صك واحد، والمخطط معتمد برقم 4068.","Durat Al Janadriyah covers a total of 1,500,594.17 m² on a single title deed, under approved plan no. 4068.");
 add(/مساحات خضراء|المسطحات الخضراء|نسبه الخضر|ممرات (?:ال)?مشاه|ممشي|green (?:space|area)|walkway|walking path/,"الحدائق العامة في المخطط مساحتها 56,101 م²، وممرات المشاة 14,533 م².","Public parks in the plan cover 56,101 m², and pedestrian walkways 14,533 m².",{chips:[chipQ("قطع قريبة من حديقة","Plots near a park")]});
 add(/كم مرحله|المراحل|مراحل المشروع|how many phases|which phases|the phases|(?:^| )phases(?= |$)/,`المخطط على مرحلتين: المرحلة الأولى مساحتها 1,032,109 م² وفيها ${N(cntBy("z","P1"))} قطعة، والمرحلة الثانية مساحتها 468,485 م² وفيها ${N(cntBy("z","P2"))} قطعة.`,`The plan has two phases: Phase 1 covers 1,032,109 m² with ${N(cntBy("z","P1"))} plots, and Phase 2 covers 468,485 m² with ${N(cntBy("z","P2"))} plots.`,{chips:[chipQ("ودني المرحلة الأولى","Take me to Phase 1"),chipQ("ودني المرحلة الثانية","Take me to Phase 2")]});
 /* courtesy and scope */
 add(/^ ?(?:كيف الحال|كيف حالك|كيفك|شلونك|شلونكم|شخبارك|علومك|وش علومك|how are you|how is it going|how are things)(?: |$)/,"بخير الحمد لله، الله يسلمك. أنا يوفي مساعدك في درة الجنادرية، وش تحب تشوف؟","I am well, thank you. I am Yovi, your assistant for Durat Al Janadriyah. What would you like to see?",{greet:1});
 add(/^ ?(?:هلا|هلا والله|مرحبا|السلام عليكم|سلام|اهلا|هاي|صباح الخير|مساء الخير|hi|hello|hey|good (?:morning|evening|afternoon)|salam)(?: |$)/,"هلا بك طال عمرك، أنا يوفي مساعدك في درة الجنادرية. وش تبي تشوف؟","Welcome. I am Yovi, your assistant for Durat Al Janadriyah. What would you like to see?",{greet:1});
 add(/شكرا|مشكور|يعطيك العافيه|تسلم|ما قصرت|thanks|thank you|thx|appreciate/,"العفو طال عمرك، حاضرين.","You are welcome.");
 add(/مع السلامه|(?:^| )باي(?= |$)|في امان الله|(?:^| )bye(?= |$)|goodbye|see you/,"في أمان الله طال عمرك.","Goodbye, and thank you for visiting Durat Al Janadriyah.");
 add(/طقس|جو اليوم|نكته|اخبار|النصر|الهلال|مطعم|weather|joke|news|restaurant|football|al ?nassr|al ?hilal/,"هذا خارج اختصاصي طال عمرك، لكن أقدر أساعدك تلقى قطعتك في درة الجنادرية. تبي أوريك القطع المتاحة أو أوصف لك موقع المشروع؟","That is outside what I can help with, but I can help you find your plot at Durat Al Janadriyah. Shall I show the available plots or describe the location?",{off:1,chips:[chipQ("ورني القطع المتاحة","Show available plots"),chipQ("وين المشروع؟","Where is the project?")]});
 out.sort((a,b)=>a.i-b.i);const seen=new Set();return out.filter(x=>!seen.has(x.t)&&seen.add(x.t))}

/* ---------- actions on the page ---------- */
function showPlot(n,fast){MA=1;try{ping(n)}catch(e){}seen(n);select(n,{from:"copilot",fast:!!fast})}
function openReg(n,pref){const u=n&&byN[n];if(u){if(sel!==u.n)showPlot(u.n,1);setTimeout(()=>{$("#cReg").click();if(pref){const b=$$("#rPf button")[pref];b&&b.click()}},sel===u.n?60:(inV(u)?420:1500));return}
 /* no plot chosen: general interest form (same fields, same CRM-first sending and consent as the plot form) */
 window.__openLeadForm&&window.__openLeadForm(null,pref||0)}
function flyAm(k){MA=1;const pts=(S&&S.am&&S.am[k])||[];if(!pts.length)return 0;const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const pad=pts.length>1?.03:.06;go(fitBox([Math.min(...xs)-pad,Math.min(...ys)-pad,Math.max(...xs)+pad,Math.max(...ys)+pad],.8),1200);
 setTimeout(()=>$$("#pins .am").forEach(el=>{if(el.innerHTML.includes(AMI[k].slice(0,40))){el.classList.add("copP");setTimeout(()=>el.classList.remove("copP"),3600)}}),700);return pts.length}
/* amenities live on the detailed views only (the whole-plan view shows the phases), so switch first when needed */
function amTour(ks,title){MA=1;const run=()=>{const it=amItems(ks);if(it.length>1){if(sel)deselect();spot(it,title,{hold:2400})}else if(ks[0])flyAm(ks[0])};
 if(!flyOK(ks[0])&&!ks.some(flyOK)){Promise.resolve(setView("02")).then(()=>setTimeout(run,150)).catch(()=>{})}else run()}
function doCompare(list){cmp.length=0;list.slice(0,3).forEach(n=>cmp.push(n));trayDraw();if(sel)deselect();setTimeout(openCmp,250)}

/* ---------- spotlight: a guided camera over points on the plan ---------- */
let SP=null;
/* MA: an answer moved the map. On a phone the chat then steps aside into a small bubble by the mic so the plan is seen. */
let MA=0,PK=null,PKT=0,PG=[];
function ping(n){const it=plotItem(n);if(!it||matchMedia("(prefers-reduced-motion: reduce)").matches)return;PG.forEach(g=>g.el.remove());PG=[];const m=document.createElement("div");m.className="copPing";m.innerHTML="<i></i><i></i><i></i>";$("#pins").appendChild(m);const g={el:m,p:it.p};PG.push(g);setTimeout(()=>{m.remove();PG=PG.filter(x=>x!==g)},4600)}
function peekOff(){clearTimeout(PKT);if(PK){const e=PK;PK=null;e.classList.remove("on");setTimeout(()=>e.remove(),320)}}
function peek(txt){peekOff();txt=String(txt||"").trim();if(!txt)return;setTimeout(()=>{try{window.dispatchEvent(new Event("duj-peek"))}catch(e){}},0);const e=document.createElement("div");e.id="copPk";e.className="glass";e.dir=cl()==="ar"?"rtl":"ltr";
 e.innerHTML=`<p></p><span class="mo">${tr("فتح المحادثة","Open chat")}<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></span><button type="button" aria-label="${tr("إغلاق","Close")}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button><i class="life"></i>`;
 e.querySelector("p").textContent=txt;e.onclick=ev=>{ev.stopPropagation();if(dujEl(ev).closest("button")){peekOff();return}peekOff();toggle(1,1)};
 ["pointerdown","pointerup"].forEach(v=>e.addEventListener(v,x=>x.stopPropagation()));
 document.body.appendChild(e);PK=e;requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add("on")));
 const life=()=>{clearTimeout(PKT);PKT=setTimeout(()=>{if(SP){life();return}peekOff()},16000)};life()}
function spotStop(fin){if(!SP)return;const ff=fin&&SP.final;SP.t.forEach(clearTimeout);SP.mk.forEach(m=>m.remove());$$("#pins .am.copOn,#pins .am.copAct").forEach(e=>e.classList.remove("copOn","copAct"));document.body.classList.remove("copSp","copSpA");const c=$("#copCap");c&&c.remove();SP=null;try{frame()}catch(e){}if(ff){try{ff()}catch(e){}}}
function spot(items,title,opt){MA=1;opt=opt||{};spotStop();items=items.filter(it=>it&&it.p);if(!items.length)return;
 const veil=$("#copVeil")||(()=>{const v=document.createElement("div");v.id="copVeil";$("#map").insertBefore(v,$("#pins"));return v})();
 SP={items,i:-1,t:[],mk:[],veil,final:opt.done||null};
 items.forEach((it,i)=>{if(it.el)it.el.classList.add("copOn");else{const m=document.createElement("div");m.className="copMk";m.innerHTML=`<i></i>${it.label?`<b>${esc(it.label)}</b>`:""}`;m.onclick=e=>{e.stopPropagation();if(it.n){spotStop();showPlot(it.n)}};$("#pins").appendChild(m);it.mk=m;SP.mk.push(m)}});
 const cap=document.createElement("div");cap.id="copCap";cap.className="glass";cap.dir=cl()==="ar"?"rtl":"ltr";cap.innerHTML=`<b></b><span class="num"></span><button type="button" aria-label="${tr("إيقاف","Stop")}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`;document.body.appendChild(cap);cap.querySelector("button").onclick=()=>spotStop();
 const paint=()=>{const it=items[SP.i];cap.querySelector("b").textContent=(it&&it.label)||title||"";cap.querySelector("span").textContent=it&&items.length>1?(SP.i+1)+" / "+items.length:"";items.forEach((x,j)=>{const on=j===SP.i;if(x.el)x.el.classList.toggle("copAct",on);if(x.mk)x.mk.classList.toggle("act",on)})};
 const all=ms=>{const xs=items.map(x=>x.p[0]),ys=items.map(x=>x.p[1]),pad=opt.pad||.035;go(fitBox([Math.min(...xs)-pad,Math.min(...ys)-pad,Math.max(...xs)+pad,Math.max(...ys)+pad],.82),ms||1100)};
 const end=()=>{if(!SP)return;SP.i=-1;paint();document.body.classList.remove("copSpA");if(items.length>1)all(1200);if(opt.done){const f=opt.done;SP.t.push(setTimeout(()=>{spotStop();f()},items.length>1?1300:200))}else SP.t.push(setTimeout(spotStop,opt.linger||9000))};
 const step=i=>{if(!SP)return;if(i>=items.length)return end();SP.i=i;paint();const it=items[i],d=it.d||opt.d||.028;go(fitBox([it.p[0]-d,it.p[1]-d,it.p[0]+d,it.p[1]+d],.9),opt.fly||1250);document.body.classList.add("copSpA");
  if(items.length===1&&!opt.done){SP.t.push(setTimeout(spotStop,opt.linger||9000));return}
  SP.t.push(setTimeout(()=>step(i+1),it.hold||opt.hold||2700))};
 document.body.classList.add("copSp");paint();
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){all(1);if(opt.done)opt.done();SP.t.push(setTimeout(spotStop,9000));return}
 if(items.length===1||opt.quick)step(0);else{all(1100);SP.t.push(setTimeout(()=>step(0),1500))}}
function amItems(ks){const o=[];let i=0;const am=PE.filter(x=>x.k==="am");Object.entries(S.am||{}).forEach(([k,arr])=>arr.forEach((q,ii)=>{if(ks.includes(k))o.push({p:q,el:am[i]&&am[i].el,k,label:amName(k)});i++}));o.sort((a,b)=>cl()==="ar"?b.p[0]-a.p[0]:a.p[0]-b.p[0]);return o}
function plotItem(n,hold){const u=byN[n];if(!inV(u))return null;const w=Math.max(u.bb[2]-u.bb[0],u.bb[3]-u.bb[1]);return{p:[(u.bb[0]+u.bb[2])/2,(u.bb[1]+u.bb[3])/2],n,d:Math.max(.012,w*2.6),hold,label:tr("القطعة ","Plot ")+n+(shown(u)?" · "+N(u.price)+tr(" ر.س"," SAR"):"")}}
function spotPlots(list,title,opt){const go1=()=>{const it=list.map(n=>plotItem(n,(opt&&opt.hold)||1900)).filter(Boolean);if(it.length<2){if(opt&&opt.done)opt.done();else if(list[0])showPlot(list[0]);return}if(sel)deselect();spot(it,title,Object.assign({pad:.02},opt))};inView(list.map(n=>byN[n]).filter(Boolean),go1)}

/* ---------- understanding one clause ---------- */
let lastList=[],lastIdx=-1;let lastPlot=null,lastWasFilter=0,pendYes=null,lastA="",recent=[],fbN=0;
const seen=n=>{recent=recent.filter(x=>x!==n);recent.push(n);if(recent.length>4)recent.shift()};
const plotsN=m=>m===1?tr("قطعة واحدة","1 plot"):m===2?tr("قطعتين","2 plots"):tr(`${N(m)} ${m<=10?"قطع":"قطعة"}`,`${N(m)} plots`);
function clause(raw){const n=nz(raw),r=R(),s=slots(n);const words=n.split(" ").length;
 const pron=PRON.test(n);const deix=has(n,DEIX)||pron||(!!sel&&/(?:^| )(?:ال(?:قطعه|ارض|وحده)|هي|هو|the (?:plot|land|lot|unit))(?= |$)/.test(n));const ctx=s.plots[0]||sel||((has(n,DEIX)||pron||/(?:^| )(?:is|does) (?:it|this)|(?:^| )(?:save|share) (?:it|this)/.test(n))&&lastPlot&&byN[lastPlot]?lastPlot:null)||null;const cu=ctx&&byN[ctx];
 const unit=has(n,UNIT),find=has(n,FIND),refine=new RegExp(REFINE).test(n+" ");const faceW=has(n,"واجهه|واجهتها|واجهته|اتجاه|اتجاهها|facing|faces|face|orientation");/* a question about paying (plan, guarantee, tax) is a general question even with a plot open: the open plot must not hijack it (23 Dec 2026) */const payOnly=PAYQ.test(n)&&!/سعر|بكم|price|cost/.test(n);const plotQ=!payOnly&&!!(s.plots.length||deix||(sel&&!unit&&!find&&s.k<2&&!s.ty.size));
 /* the project's electricity stations as a whole (a single plot's station is answered further down) */
 if(!s.plots.length&&/كهرب|محول|electric|power|transformer|substation/.test(n)&&/محطات|غرف|محولات|(?:كم|عدد) (?:ال)?(?:محط|غرف)|(?:في|ب)(?:ال)?(?:مشروع|مخطط|مرحله)|(?:^| )(?:وين|اين|فين)(?= |$)|stations|rooms|substations|transformers|how many|in the (?:project|plan|phase)|where/.test(n)){const ids=new Set();let np=0;U.forEach(u=>{const E=u.x&&u.x.el;if(E&&E.length){np++;E.forEach(e=>ids.add(e.id))}});
  r.t.push(tr(`حسب بيان محطات المخطط 4068، على حدود قطع المرحلة الأولى ${N(ids.size)} محطة توزيع كهرباء مقاس كل منها 2.5 × 5 م، تمس ${N(np)} قطعة. تظهر على المخطط بمستطيل أصفر، وبطاقة كل قطعة توضح إن كان على حدها محطة. عطني رقم قطعة وأقول لك عنها.`,`Per the plan 4068 station schedule, ${N(ids.size)} electricity distribution stations (2.5 × 5 m each) sit on the edges of Phase 1 plots, touching ${N(np)} plots. They show as a yellow rectangle on the masterplan, and each plot card says whether a station is on its edge. Give me a plot number and I will tell you.`));return r}
 /* 0 short conversational turns */
 if(/^(?:ايه|اي|ايوه|ايوا|نعم|اكيد|تمام|اوكي|اوك|ok|okay|yes|yeah|yep|sure|please|يلا|ياليت|ابي|ابغي|تكفي|yes please)$/.test(n)){const p=pendYes;pendYes=null;if(p&&p.q)return clause(p.q);if(p&&p.a){r.run.push(()=>act(p.a));r.t.push(tr("أبشر.","Sure."));return r}r.t.push(tr("حاضر طال عمرك. وش تبي تشوف؟","Sure. What would you like to see?"));r.chips.push(...starters().slice(0,3));return r}
 if(/^(?:لا|لا شكرا|مو الحين|بعدين|خلاص|no|nope|no thanks|not now|later|never mind)$/.test(n)){pendYes=null;r.t.push(tr("تمام طال عمرك، أنا حاضر متى ما احتجت.","No problem. I am here whenever you need me."));return r}
 if(/^(?:طيب|زين|حلو|ممتاز|جميل|اها|كويس|fine|good|great|nice|cool|alright|perfect)$/.test(n)){r.t.push(tr("حاضر طال عمرك. تبي أوريك شي ثاني؟","Glad to help. Is there anything else you would like to see?"));return r}
 if(/^(?:عيد|اعد|عيدها|كرر|مره ثانيه|repeat|again|say (?:that|it) again|come again)$/.test(n)&&lastA){r.t.push(lastA);r.rep=1;return r}
 if(/ما فهمت|مو فاهم|ما وضح|وضح لي|وش تقصد|(?:do not|don t|dont|didn t) understand|not clear|what do you mean/.test(n)){r.t.push(tr("أبسطها لك طال عمرك: قل لي وش تدور عليه وأنا أوريك إياه على المخطط. مثلا: «قطع زاوية فوق 600 م²»، «ودني للقطعة 151»، «قارن 151 و 152»، أو «سجل اهتمامي».","Let me make it simple: tell me what you are looking for and I will show it on the plan. For example: \"corner plots over 600 m²\", \"take me to plot 151\", \"compare 151 and 152\", or \"register my interest\"."));r.chips.push(...starters().slice(0,4));return r}
 /* «زاوية» و«رأس بلوك» و«على شارعين متقابلين»: the three are different (Osama, 23 Dec 2026). Asked what the difference is, or what one of
   them means: the definitions from the survey classes, and how many of each are in the released plots. Never a plot comparison. (QA W15) */
  {const cT=/زاويه|زوايا|ركن|corner/,hT=/راس (?:ال)?بلوك|رووس (?:ال)?بلوك|راس البلوك|block ?heads?|head of (?:the )?block/,tT=/شارعين متقابلين|نافذه|through plot|front and back/,dQ=/فرق|الفرق|يختلف|تختلف|اختلاف|وش يعني|ما معني|ايش معني|يعني ايش|وش معني|شنو يعني|difference|differ|versus|(?:^| )vs(?= |$)|what (?:is|are|does)[a-z ]{0,20}(?:mean|a block head|block heads|a corner plot)|meaning of|define/;
   const hits=[cT,hT,tT].filter(x=>x.test(n)).length;
   if(dQ.test(n)&&hits>=1&&(hits>=2||hT.test(n)||/وش يعني|ما معني|ايش معني|وش معني|what (?:is|does)|meaning|define/.test(n))&&!/\d{2,}/.test(n)){let c=0,h=0,t2=0,i2=0,ca=0,ha=0,ta=0;try{U.forEach(u=>{if(u.corner){c++;if(u.st==="a")ca++}if(u.head){h++;if(u.st==="a")ha++}if(u.land&&!u.corner&&!u.head){t2++;if(u.st==="a")ta++}if(u.isl)i2++})}catch(e){}
    r.t.push(tr(`الثلاثة مختلفة طال عمرك. «الزاوية»: قطعة على شارعين يلتقيان عند ركنها. «رأس البلوك»: القطعة في نهاية البلوك، مفتوحة من ثلاث جهات. «على شارعين متقابلين»: لها شارع من الأمام وشارع من الخلف. في القطع المطروحة بالمرحلة الأولى: ${N(c)} قطعة زاوية (المتاح ${N(ca)})، و${N(h)} رأس بلوك (المتاح ${N(ha)})، و${N(t2)} على شارعين متقابلين (المتاح ${N(ta)})${i2?`، و${N(i2)} قطع تشغل البلوك كاملا`:""}. تبي أوريك أي نوع على المخطط؟`,`They are three different things. A corner plot has two streets that meet at its corner. A block head is the end plot of a block, open on three sides. A through plot has a street at the front and another at the back. In the released Phase 1 plots there are ${N(c)} corner plots (${N(ca)} available), ${N(h)} block heads (${N(ha)} available) and ${N(t2)} through plots (${N(ta)} available)${i2?`, plus ${N(i2)} whole-block plots`:""}. Which would you like to see on the plan?`));
    r.chips.push(chipQ("ورني قطع الزاوية","Show corner plots"),chipQ("ورني رؤوس البلوكات","Show the block heads"),chipQ("ورني القطع على شارعين متقابلين","Show through plots"));return r}}
  if(/^(?:رجعني|ارجع|رجوع|رجع|back|go back)$/.test(n)){r.run.push(()=>{if(sel)deselect();fitSite(900)});r.t.push(tr("رجعتك للمخطط كاملا.","Back to the whole plan."));return r}
 if(/امسح كل شي|ابدا من جديد|نبدا من جديد|من البدايه|start over|clear (?:everything|all)|reset everything/.test(n)){fReset();cmp.length=0;r.run.push(()=>{if(sel)deselect();trayDraw();fApply();fitSite(900)});r.t.push(tr("أبشر، بدأنا من جديد والمخطط يعرض كل القطع.","Done. We are starting fresh and the plan shows all plots."));lastWasFilter=0;return r}
 if(/غير (?:ال)?(?:زاويه|منظر|عرض)|زاويه (?:ثانيه|غير)|منظر (?:ثاني|غير)|(?:another|next|change|switch|different) (?:the )?(?:view|angle)/.test(n)){const o=["01","02","03","04"],nx=o[(o.indexOf(VW)+1)%4],nm=(T[L].views.find(x=>x[1]===nx)||[""])[0];r.run.push(()=>setView(nx));r.t.push(tr(`أبشر، هذا المنظر: ${nm}.`,`Here is the view: ${nm}.`));r.chips.push(chipQ("غير المنظر","Change the view"));return r}
 if(/^(?:وش|ايش|شنو) (?:هذا|هذي|ذا|ذي)$|^what is this$|^what am i looking at$/.test(n)&&!sel){r.t.push(tr("هذا المخطط العام التفاعلي لدرة الجنادرية، والمخطط المعتمد برقم 4068. لون القطعة يبين حالتها حسب بيانات المخطط. اضغط على أي قطعة لتشوف مساحتها وأبعادها وشوارعها، أو قل لي وش تدور عليه وأصفيه لك.","This is the interactive masterplan of Durat Al Janadriyah (approved plan 4068). Each plot's colour shows its status in the plan data. Tap any plot for its area, dimensions and streets, or tell me what you are looking for and I will filter it."));r.chips.push(...starters().slice(0,3));return r}

 /* 0a who may own: never a yes or no from the assistant, and the form is only offered */
 if(ELIG.test(n)){r.t.push(tr("تملك غير السعوديين للعقار في المملكة تحكمه الأنظمة المعمول بها وشروطها، وما أقدر أأكد لك الأهلية من هنا. فريق المبيعات يراجع حالتك ويوضح لك المطلوب. تبي أوصلك بهم؟","Property ownership by non-Saudis in the Kingdom is governed by the regulations in force and their conditions, so I can't confirm eligibility here. The sales team will review your case and explain what is required. Would you like me to connect you with them?"));r.chips.push(Object.assign(SALES(),{y:1}),{l:tr("اتصل الآن","Call now"),a:"tel"});return r}
 /* 0b how buying works: an explanation, not the form */
 if(HOWBUY.test(n)&&!REGASK.test(n)){r.t.push(tr("الخطوات طال عمرك: تختار القطعة، ثم يصدر لك فريق المبيعات نموذج ضمان الحجز وتوقعه، وتحول ضمان الحجز 5% خلال 24 ساعة من التوقيع إلى الحساب البنكي المذكور في النموذج، ثم تسدد كامل قيمة الأرض 100% عند الإفراغ ويرد لك ضمان الحجز. وتضاف ضريبة التصرفات العقارية 5%. فريق المبيعات يؤكد لك التفاصيل. تبي أسجل اهتمامك؟","The steps: you choose a plot, the sales team issues the reservation guarantee form and you sign it, you transfer the 5% reservation guarantee within 24 hours of signing to the bank account stated on the form, then you pay the full land price (100%) at title transfer and the guarantee is paid back to you. A 5% real-estate transaction tax is added. The sales team confirms the details. Shall I register your interest?"));r.chips.push(Object.assign(SALES(),{y:1}),chipQ("ورني القطع المتاحة","Show available plots"));return r}
 /* 0e «أو» between two different conditions. The plan filter can only narrow, so the two conditions are counted separately and together, and the visitor picks which to show. */
 {const mo=/^(.+?) (?:او|or) (.+)$/.exec(n);if(mo&&!s.plots.length){const sa=slots(mo[1]),sb=slots(mo[2]);const sig=x=>["ty","st","fc","sw","nr"].filter(k=>x[k].size).concat(["zn","pr","ar","xw","corner","land","park","head","rd","blk"].filter(k=>x[k]));const ga=sig(sa),gb=sig(sb);
   /* one list said in two halves («فلل شمالية أو جنوبية», «فلل أو تجارية») is a plain multi-choice the filter handles itself; anything else is a real either/or */
   const SETK=["ty","st","fc","sw"],sub=(x,y)=>x.every(k=>y.includes(k)),shared=ga.filter(k=>gb.includes(k)),oneList=(sub(ga,gb)||sub(gb,ga))&&shared.length>0&&shared.every(k=>SETK.includes(k));
   if(ga.length&&gb.length&&!sa.pr&&!sb.pr&&(!oneList||(ga.join()==="nr"&&gb.join()==="nr"))){
    const A=U.filter(u=>matchS(u,sa)),B=U.filter(u=>matchS(u,sb)),inB=new Set(B.map(u=>u.n)),both=A.filter(u=>inB.has(u.n)),un=[...A,...B.filter(u=>!A.includes(u))];
    const rawP=String(raw).replace(/[?؟]/g," ").split(/\s+(?:أو|او|or)\s+/i),pa=(rawP[0]||"").trim(),pb=rawP.slice(1).join(tr(" أو "," or ")).trim();
    if(!un.length){r.t.push(tr("ما لقيت قطعا متاحة تطابق أيا من الشرطين. خفف الشروط شوي وأدور لك من جديد.","No available plots match either condition. Loosen the conditions and I will search again."));return r}
    r.t.push(tr(`لقيت ${N(un.length)} قطعة متاحة تطابق أحد الشرطين: ${N(A.length)} للشرط الأول، و${N(B.length)} للشرط الثاني${both.length?`، منها ${N(both.length)} تطابق الشرطين معا`:""}. المخطط يعرض شرطا واحدا كل مرة، فاختر أيهما أعرضه لك.`,`I found ${N(un.length)} available plots that match either condition: ${N(A.length)} for the first and ${N(B.length)} for the second${both.length?`, of which ${N(both.length)} match both`:""}. The plan shows one condition at a time, so pick which one to show.`));
    const top=(both.length?both:un).slice().sort((x,y)=>y.area-x.area).slice(0,3).map(u=>u.n);r.cards.push(...top);lastList=un.map(u=>u.n);lastIdx=-1;lastPlot=null;
    if(pa)r.chips.push({q:pa});if(pb)r.chips.push({q:/قطع|اراضي|أراضي|plots?|land/i.test(pb)?pb:(ga.join()==="nr"&&gb.join()==="nr"&&!/قريب|جنب|near|close/i.test(pb)?tr("قطع قريبة من ","Plots near "):tr("قطع ","Plots "))+pb});return r}}}
 /* 0c next and previous in the last list */
 {const q=n.trim();if(/^(?:كمل|التالي|التاليه|اللي بعدها|اللي بعده|بعدها|غيرها|غيره|وحده ثانيه|واحده ثانيه|فيه غيرها|ورني غيرها|next|next one|the next one|another|another one|more|show me another|show another|السابق|السابقه|اللي قبلها|قبلها|previous|previous one|prev)$/.test(q)){
   const back=/السابق|قبلها|prev/.test(q);let list=lastList.length?lastList:(onList().length<U.length?onList().slice(0,40).map(u=>u.n):[]);
   if(!list.length){r.t.push(tr("قل لي وش تدور عليه أول طال عمرك، وأمشيك على الخيارات وحدة وحدة.","Tell me what you are looking for first, and I will walk you through the options one by one."));r.chips.push(chipQ("ورني قطع الزوايا","Show corner plots"),chipQ("وش أكبر قطعة فلل؟","Which is the largest villa plot?"));return r}
   lastList=list;lastIdx=(lastIdx+(back?-1:1)+list.length)%list.length;const u=byN[list[lastIdx]];r.run.push(()=>showPlot(u.n));lastPlot=u.n;r.t.push(tr(`هذي القطعة ${u.n}، ${lastIdx+1} من ${list.length}. `,`This is plot ${u.n}, ${lastIdx+1} of ${list.length}. `)+plotFacts(u));r.cards.push(u.n);r.chips.push(chipQ("اللي بعدها","Next one"),chipQ("قارن بينهم","Compare them"));return r}}
 /* 0d relative to the plot in hand: cheaper, bigger, same but facing south */
 if(cu&&!s.plots.length){const q=n.trim();const rel=/(?:^| )(ارخص|اقل سعر|اغلي|اكبر|اوسع|اصغر)(?: شوي)?(?: من(?:ها|ه| هذي| هذا| كذا)?)?$/.exec(q)||/(?:^| )(cheaper|pricier|more expensive|bigger|larger|smaller)(?: one| option| plot| lot)?(?: than (?:this|that|it)(?: one)?)?$/.exec(q);
  const fcs=new Set(s.fc);const same=/نفسها|نفسه|زيها|مثلها|(?:^| )same(?= |$)|like (?:this|it)/.test(q)&&(fcs.size||s.zn||s.corner);
  if(rel||same){let pool,lab;
   if(rel){const w=rel[1];const kind=/ارخص|اقل|cheaper/.test(w)?"cheap":/اغلي|pricier|expensive/.test(w)?"exp":/اصغر|smaller/.test(w)?"small":"big";const pr=kind==="cheap"||kind==="exp";
    if(pr&&!shown(cu)){r.t.push(tr("الأسعار عند الطلب، وفريق المبيعات يعطيك السعر لأي قطعة. أقدر أوريك قطعا أكبر أو أصغر منها.","Prices are on request; the sales team gives the price of any plot. I can show you larger or smaller plots instead."));r.chips.push(chipQ("أكبر منها","Bigger than this"),SALES());return r}
    const ok=u=>kind==="cheap"?(shown(u)&&u.price<cu.price):kind==="exp"?(shown(u)&&u.price>cu.price):kind==="big"?u.area>cu.area:u.area<cu.area;const val=u=>pr?Math.abs(u.price-cu.price):Math.abs(u.area-cu.area);
    pool=U.filter(u=>u!==cu&&u.st==="a"&&ok(u));const sm=pool.filter(u=>u.ty===cu.ty);if(sm.length)pool=sm;pool.sort((a,b)=>val(a)-val(b));lab={cheap:tr("أقل سعرا","lower priced"),exp:tr("أعلى سعرا","higher priced"),big:tr("أكبر مساحة","larger"),small:tr("أصغر مساحة","smaller")}[kind]}
   else{pool=U.filter(u=>u!==cu&&u.st==="a"&&u.ty===cu.ty&&(!fcs.size||fcs.has(u.face))&&(!s.corner||u.corner||u.cr)&&(!s.zn||u.z===s.zn)).sort((a,b)=>Math.abs(a.area-cu.area)-Math.abs(b.area-cu.area));lab=[fcs.size?tr("واجهتها باتجاه ","facing ")+[...fcs].map(faceL).join(tr(" أو "," or ")):"",s.corner?tr("زاوية","corner"):"",s.zn?tr("في "+ZN[s.zn][1],"in "+ZN[s.zn][0]):""].filter(Boolean).join(tr("، ",", "))}
   if(pool.length){const top=pool.slice(0,3).map(u=>u.n);r.run.push(()=>top.length>1?spotPlots(top.slice().reverse(),"",{quick:1,hold:1700,done:()=>showPlot(top[0])}):showPlot(top[0]));lastList=top;lastIdx=0;lastPlot=top[0];
    r.t.push(tr(`هذي أقرب الخيارات المتاحة للقطعة ${cu.n}، ${lab}، ومن نفس الاستخدام إن وجد. أولها القطعة ${top[0]}.`,`These are the closest available options to plot ${cu.n}, ${lab}, of the same use where possible. The first is plot ${top[0]}.`));r.cards.push(...top);r.chips.push(chipQ("قارن بينهم","Compare them"),chipQ("اللي بعدها","Next one"));return r}
   r.t.push(tr(`ما لقيت قطعة متاحة ${lab} من القطعة ${cu.n}.`,`I could not find an available plot ${lab} compared with plot ${cu.n}.`));r.chips.push(chipQ("ورني القطع المتاحة","Show available plots"));return r}}
 /* 1 reset */
 if(/(?:امسح|الغ|الغي|شيل|احذف|صفر|رجع|اعاده|reset|clear|remove)[ء-يa-z ]{0,18}(?:فلتر|فلاتر|تصفيه|ضبط|filters?)|^ ?(?:اعاده الضبط|reset) ?$|(?:ورني|اعرض|show)(?: me)? (?:الكل|كل شي|كل القطع|كل الاراضي|all|everything)(?: plots)?$/.test(n)){fReset();r.run.push(()=>{fApply();fitSite(900)});r.t.push(tr("أبشر، رجعت المخطط يعرض كل القطع.","Done. The plan shows all plots again."));lastWasFilter=0;return r}
 /* 2 compare */
 if(has(n,"قارن|قارني|قارنها|قارنلي|مقارنه|compare|comparison|versus|vs")||/الفرق بين|difference between|فرق بين/.test(n)){
  if(/(?:ضيف|اضف|زود|حط|add)/.test(n)&&cu&&!s.plots.length){if(!cmp.includes(cu.n)&&cmp.length<3){cmp.push(cu.n);r.run.push(trayDraw)}r.t.push(tr(`أضفت القطعة ${cu.n} للمقارنة. اختر قطعة ثانية أو قل لي رقمها.`,`Plot ${cu.n} is added to the comparison. Pick another plot or tell me its number.`));return r}
  let list=[...s.plots];if(list.length===1&&sel&&sel!==list[0])list.unshift(sel);
  if(!list.length&&cmp.length<2&&recent.length>=2&&/بينهم|بينها|بينهما|الثنتين|الاثنين|هذولي|them|these|those|the two|both/.test(n))list=recent.slice(-2);
  if(list.length>=2){const ls=list.slice(0,3);r.run.push(()=>spotPlots(ls,tr("مقارنة","Compare"),{quick:1,hold:1500,fly:1000,done:()=>doCompare(ls)}));r.t.push(tr(`أبشر، هذي مقارنة القطع ${ls.join(" و")}.`,`Here is the comparison of plots ${ls.join(" and ")}.`)+" "+ls.map(x=>{const u=byN[x];return tr(`${u.n}: ${TYL(u.ty)}، ${fA(u.area)} م²${u.face?"، الواجهة باتجاه "+faceN(u.face):""}${u.front?"، شارع "+fA(u.front)+" م":""}${u.corner||u.cr?"، زاوية":""}`,`${u.n}: ${TYL(u.ty).toLowerCase()}, ${fA(u.area)} m²${u.face?", facing "+faceL(u.face):""}${u.front?", "+fA(u.front)+" m street":""}${u.corner||u.cr?", corner":""}`)}).join(tr("؛ ","; "))+".");seen(ls[0]);seen(ls[1]);return r}
  if(s.ty.size>=2||(!list.length&&/انواع|الانواع|استخدامات|الاستخدامات|uses|types|land use/.test(n))){r.t.push(useSummary(s.ty.size>=2?[...s.ty]:null));r.chips.push(...(s.ty.size?[...s.ty]:["V","C"]).slice(0,2).map(k=>chipQ("ورني "+TYN[k][0],"Show "+TYN[k][1])));return r}
  if(cmp.length>=2){r.run.push(openCmp);r.t.push(tr("هذي المقارنة.","Here is the comparison."));return r}
  if(list.length===1){if(!cmp.includes(list[0]))cmp.push(list[0]);r.run.push(trayDraw);r.t.push(tr(`أضفت القطعة ${list[0]} للمقارنة. عطني رقم القطعة الثانية.`,`Plot ${list[0]} is added. Give me the second plot number.`));return r}
  r.t.push(tr("أبشر، عطني أرقام القطع اللي تبي تقارن بينها، مثل: قارن 151 و 152.","Sure. Give me the plot numbers to compare, for example: compare 151 and 152."));return r}
 /* 3 sales number (only when asked) */
 if(/(?:رقم|جوال|هاتف|تلفون|واتس|واتساب|number|phone|whatsapp)[ء-يa-z ]{0,16}(?:مبيعات|تواصل|sales|contact|موحد|unified)|رقم التواصل|رقمكم|ارقامكم|الرقم الموحد|contact number|phone number|sales number|unified number|رقم المبيعات|كيف (?:اتواصل|اكلم)|how (?:do|can) i contact/.test(n)){r.t.push(tr(`الرقم الموحد لدرة الجنادرية ${TELN} طال عمرك، وعليه واتساب أيضا.`,`The Durat Al Janadriyah unified number is ${TELN}; it is on WhatsApp too.`));r.chips.push({l:tr("اتصل الآن","Call now"),a:"tel"},WAC(),SALES());return r}
 /* 4 register, visit, sales */
 if(has(n,"سجل|سجلني|سجلي|تسجيل|مهتم|مهتمه|اهتمام|اهتمامي|احجز|احجزلي|حجز|ازور|زياره|موعد|معاينه|حولني|حولي|register|interested|interest|book|booking|reserve|visit|appointment|viewing|callback")||/(?:كلم|اكلم|تواصل|اتواصل|وصلني)[ء-ي ]{0,10}(?:مبيعات|المبيعات)|فريق المبيعات|(?:talk|speak|contact|connect)[a-z ]{0,10}sales|sales team|call me|contact me|sign me up|اشتري|ابي اشتري|(?:^| )buy(?= |$)|يكلمني|يكلمنا|يتصل (?:بي|علي|فيني)|اتصلوا|كلموني|دقوا علي|call ?back|someone (?:to )?call/.test(n)){
  const visit=has(n,"احجز|احجزلي|حجز|ازور|زياره|موعد|معاينه|book|booking|visit|appointment|viewing");const pn=s.plots[0]||sel||null;
  /* a question (or anything about paying) is answered, not turned into the form. The form opens only on a clear request. */
  if(PAYQ.test(n)&&!REGASK.test(n)){const K=know(n,s.ty).filter(x=>x.sens);if(K.length){K.slice(0,2).forEach(k=>r.t.push(k.t));r.chips.push(Object.assign(SALES(),{y:1}));return r}}
  if(ISQ(raw)&&!REGASK.test(n)){r.t.push(visit?tr("الزيارة والحجز يرتبها فريق المبيعات: تسجل اهتمامك ويتواصلون معك لتحديد الموعد، والحجز يتم بتوقيع نموذج ضمان الحجز وتحويل ضمان 5% خلال 24 ساعة من التوقيع، ويرد لك الضمان عند الإفراغ. تبي أفتح لك نموذج التسجيل؟","Visits and reservations are arranged by the sales team: you register your interest and they contact you to set a time. A reservation is made by signing the reservation guarantee form and transferring the 5% guarantee within 24 hours of signing; the guarantee is paid back to you at title transfer. Shall I open the registration form?"):tr("التسجيل يوصل طلبك لفريق المبيعات ويتواصلون معك، وما فيه أي التزام. تبي أفتح لك نموذج التسجيل؟","Registering sends your request to the sales team and they contact you, with no commitment. Shall I open the registration form?"));r.chips.push({l:tr("افتح نموذج التسجيل","Open the registration form"),a:"reg:"+(pn||""),y:1},{l:tr("اتصل الآن","Call now"),a:"tel"});return r}
  r.t.push(visit?tr("أبشر، فريق المبيعات يرتب لك الموعد، أحولك لهم الحين.","Sure, the sales team arranges the appointment. I'll connect you now."):tr("أبشر، أفتح لك نموذج التسجيل الحين.","Sure, I'm opening the registration form now."));
  r.run.push(()=>openReg(pn,0));return r}
 /* 5 tours: these are land plots */
 if(has(n,"جوله|جولات|tour|tours|360|walkthrough")||/(?:ادخل|دخلني|ندخل|من جوا|من الداخل|step inside|go inside|see inside|look inside)/.test(n)){
  const k=cu&&!s.ty.size?cu.n:null;r.t.push(tr("درة الجنادرية مخطط أراض، فما فيه مبان أدخلك فيها. "+(k?`أقدر أطير بك فوق القطعة ${k} على المخطط وأعطيك أبعادها وشوارعها.`:"أقدر أوديك لأي قطعة على المخطط وأعطيك أبعادها وشوارعها وأقرب الخدمات لها."),"Durat Al Janadriyah is a land masterplan, so there are no buildings to step inside. "+(k?`I can fly you over plot ${k} on the plan and give you its dimensions and streets.`:"I can take you to any plot on the plan and give you its dimensions, streets and nearest services.")));if(k)r.run.push(()=>showPlot(k));else r.chips.push(chipQ("ودني للقطعة 151","Take me to plot 151"));return r}
 /* 6 zoom and whole plan */
 {if(/(?:^| )(?:قرب|قربلي|كبر|كبرلي)(?: |$)|zoom in|closer/.test(n)&&!s.nr.size&&!unit){r.run.push(()=>{const v=map.getBoundingClientRect();zoomAt(1.6,v.width/2,v.height/2,500)});r.t.push(tr("قربت لك.","Zoomed in."));return r}
  if(/zoom out|(?:^| )(?:ابعد|بعد الكاميرا|صغر)(?: |$)/.test(n)&&!unit){r.run.push(()=>{const v=map.getBoundingClientRect();zoomAt(.6,v.width/2,v.height/2,500)});r.t.push(tr("بعدت لك.","Zoomed out."));return r}
  if(/(?:المشروع|المخطط|الخريطه) (?:كامل|كامله|كله|كلها)|whole (?:site|project|plan|map)|reset (?:the )?(?:view|map)|full (?:view|map|plan)|رجع(?:ني)? (?:للبدايه|للمخطط)/.test(n)){r.run.push(()=>{if(sel)deselect();Promise.resolve(setView("01")).then(()=>fitSite(1000))});r.t.push(tr("هذا المخطط كاملا بمرحلتيه.","Here is the whole plan with both phases."));return r}
 /* 6b "show me the map / masterplan" and "show me the location": the map itself, never the sales form */
 {const SH=/(?:^| )(?:وين|where is|where's|ورني|وريني|ورينا|اعرض|اعرضلي|افتح|افتحلي|شوف|اشوف|ابي اشوف|ودني|رجعني|ارجع|رجع|خلني اشوف|show|open|see|view|display|take me|go back|back to|bring up|pull up|let me see)(?: |$)/;
  const LOC=/(?:^| )(?:ال)?موقع(?: المشروع)?(?: علي الخريطه| بالخريطه)?$|الموقع علي الخريطه|الحي والخدمات|وش حوله|ايش حوله|location|neighbou?rhood|surroundings|what is (?:around|nearby)|nearby places|area map/;
  const MAP=/(?:^| )(?:ال|لل|ل|بال)?(?:خريطه|خارطه|ماب|ماستر ?بلان|مخطط عام|مخطط|المخطط العام)(?: |$)|(?:^| )(?:map|master ?plan|site ?plan|the plan|plan)(?: |$)/;
  const offPlan=/علي الخارطه|بيع الخارطه|off ?plan|رقم المخطط|plan number|approved plan|معتمد|4068/.test(n);
  if(!unit&&!faceW&&!offPlan&&!s.k&&LOC.test(n)&&(SH.test(n)||words<=3)&&!/وين (?:موقع )?(?:المشروع|الدره)|where is (?:the project|durat|durrat)/.test(n)){r.t.push(tr("أبشر طال عمرك، أفتح لك صفحة الموقع: الحي والطرق حول درة الجنادرية على الخريطة.","Opening the location page: the district and roads around Durat Al Janadriyah on the map."));r.run.push(()=>setTimeout(()=>{location.href="location.html?lang="+L},900));return r}
  if(!unit&&!faceW&&!offPlan&&!s.k&&MAP.test(n)&&(SH.test(n)||words<=3)){r.run.push(()=>{if(sel)deselect();fitSite(1000)});r.t.push(tr("أبشر، هذا المخطط العام. المس أي قطعة وأعطيك تفاصيلها، أو قل لي وش تدور عليه وأصفي لك.","Here is the masterplan. Tap any plot for its details, or tell me what you are looking for and I will filter it."));r.chips.push(chipQ("قطع زاوية فوق 600 م²","Corner plots over 600 m²"),chipQ("أراضي تجارية على طريق خريص","Commercial plots on Khurais Road"));return r}}
}
 if(/(?:وين|اتجاه|جهه) (?:ال)?شمال|الشمال (?:وين|من وين)|اتجاه (?:المخطط|المشروع|القبله)|which way is north|where is north|direction of (?:the )?(?:master ?plan|project|plan)|orientation of (?:the )?(?:master ?plan|project|plan)|compass/.test(n)&&!unit){const a=((((S&&S.north)||0)%360)+360)%360,i=Math.round(a/45)%8;
  r.t.push(tr(`الشمال في هذا المنظر باتجاه ${["أعلى الشاشة","أعلى يمين الشاشة","يمين الشاشة","أسفل يمين الشاشة","أسفل الشاشة","أسفل يسار الشاشة","يسار الشاشة","أعلى يسار الشاشة"][i]}، والبوصلة على المخطط تبينه. وإذا تبي قطعا واجهتها باتجاه معين، قل لي الاتجاه وأصفيها لك.`,`In this view, north points to the ${["top","top right","right","bottom right","bottom","bottom left","left","top left"][i]} of the screen; the compass on the plan shows it. If you want plots facing a particular way, tell me and I will filter them.`));r.chips.push(chipQ("قطع واجهتها شمالية","Plots facing north"));return r}
 /* 7 saved, share, similar */
 if(/محفوظ|المحفوظه|المفضله|saved|favou?rites/.test(n)&&!/احفظ|save this/.test(n)){r.run.push(()=>$("#svOpen").click());r.t.push(tr("هذي القطع المحفوظة.","Here are your saved plots."));return r}
 if(/(?:^| )(?:احفظ|احفظها|احفظلي|save|bookmark)(?: |$)/.test(n)&&cu){r.run.push(()=>{if(sel!==cu.n)showPlot(cu.n,1);setTimeout(()=>{if($("#cSave").getAttribute("aria-pressed")!=="true")$("#cSave").click()},inV(cu)?450:1500)});r.t.push(tr(`حفظت لك القطعة ${cu.n}.`,`Plot ${cu.n} is saved.`));return r}
 if(/مشابه|مشابهه|زيها|مثلها|بديل|بدايل|similar|alternative|like this|like it/.test(n)&&cu){const bg=/اكبر|اوسع|bigger|larger/.test(n);let sm=simOf(cu).map(x=>x[0].n);
  if(bg){sm=U.filter(u=>u!==cu&&u.st==="a"&&u.ty===cu.ty&&u.xy&&cu.xy&&u.area>cu.area).map(u=>[u,Math.hypot(u.xy[0]-cu.xy[0],u.xy[1]-cu.xy[1])]).sort((a,b)=>a[1]-b[1]).slice(0,3).map(x=>x[0].n);
   r.t.push(sm.length?tr(`هذي قطع متاحة من نفس استخدام القطعة ${cu.n} وبمساحة أكبر، الأقرب لها أولا.`,`These are available plots of the same use as plot ${cu.n} with a larger area, nearest first.`):tr("ما لقيت قطعة متاحة من نفس الاستخدام بهالشرط.","I could not find an available plot of the same use that fits."));r.cards.push(...sm);return r}if(sm.length){r.t.push(tr(`هذي قطع متاحة قريبة من القطعة ${cu.n} ومن نفس الاستخدام.`,`These available plots are close to plot ${cu.n} and of the same use.`));r.cards.push(...sm.slice(0,3))}else r.t.push(tr("ما لقيت قطعا مشابهة قريبة.","I could not find similar plots nearby."));return r}
 /* 8 questions about one plot */
 if(cu&&plotQ){const ask={price:/سعر|بكم|كم (?:قيمه|قيمتها)|(?:ال)?اجمالي(?!ه)|الكلي|كم (?:ادفع|بدفع|راح ادفع)|price|cost|how much|total(?! area)/,status:/متاح|متاحه|محجوز|مباع|حالتها|حاله|available|reserved|sold|status|taken/,dims:/ابعاد|ابعادها|طول|طولها|عمق|عمقها|مقاس|مقاسات|dimension|dimensions|frontage|depth|length|how wide is (?:it|the plot)/,area:/مساحه|مساحتها|كم متر|area|size|how big/,face:/واجه|اتجاه|تفتح|شمالي|جنوبي|شرقي|غربي|facing|faces|orientation|which way/,street:/شارع|شوارع|طريق(?!ه)|street|streets|road|ممر|walkway/,corner:/زاويه|ركن|ركنيه|corner/,zone:/مرحله|اي حي|وين تقع|في اي|phase|which district|where is it/,block:/بلوك|block/,near:/قريب|قرب|جنب|حول|يبعد|تبعد|المسافه|بعدها|near|close|around|nearby|how far|distance|far from/,power:/كهرب|محطه|محطة|محول|transformer|substation|electric|power station/,type:/استخدام|استخدامها|نوعها|وش نوع|تجاريه ولا|سكنيه ولا|use|zoning|what type|which type|commercial or|residential or/,info:/معلومات|تفاصيل|(?:وش|عطني|كلمني|قل لي) عنها|details|about (?:it|this|that|the plot|plot)|tell me about|info/};
  const hit=Object.keys(ask).filter(k=>ask[k].test(n));const ext=hit.length===1&&hit[0]==="near"&&!s.nr.size&&know(n).length>0;
  if(hit.length&&!s.sup&&!ext){const u=cu;if(sel!==u.n)r.run.push(()=>showPlot(u.n));lastPlot=u.n;const p=[];
   for(const k of hit){
    if(k==="price")p.push(shown(u)?priceAns(u,TOTQ.test(n)):u.st==="s"?tr(`القطعة ${u.n} مباعة طال عمرك. تبي أرشح لك قطعا مشابهة متاحة؟`,`Plot ${u.n} is sold. Would you like similar available plots?`):tr(`سعر القطعة ${u.n} عند الطلب، وفريق المبيعات يعطيك السعر.`,`The price of plot ${u.n} is on request; the sales team will give it to you.`));
    else if(k==="status")p.push(POL.status?tr(`القطعة ${u.n} ${T.ar.st[u.st]} حسب بيانات المخطط${u.st==="a"?"، وفريق المبيعات يؤكد لك الحجز.":"."}`,`Plot ${u.n} is ${T.en.st[u.st].toLowerCase()} in the plan data${u.st==="a"?"; the sales team confirms the booking.":"."}`):tr(`حالة القطعة ${u.n} ظاهرة في بطاقتها، وفريق المبيعات يأكدها لك.`,`The status of plot ${u.n} is shown on its card; the sales team confirms it.`));
    else if(k==="dims")p.push(tr(`أبعاد القطعة ${u.n} ${dimS(u)}، ومساحتها ${fA(u.area)} م².`,`Plot ${u.n} measures ${dimS(u)}, with an area of ${fA(u.area)} m².`));
    else if(k==="area"&&!hit.includes("dims"))p.push(tr(`مساحة القطعة ${u.n} ${fA(u.area)} م²، وأبعادها ${dimS(u)}.`,`Plot ${u.n} has an area of ${fA(u.area)} m², dimensions ${dimS(u)}.`));
    else if(k==="face")p.push(u.face?tr(`واجهة القطعة ${u.n} باتجاه ${faceN(u.face)}، وهو اتجاه أعرض شارع عليها.`,`Plot ${u.n} faces ${faceL(u.face)}, the direction of its widest street frontage.`):tr(`واجهة القطعة ${u.n} ${CONF()}.`,`The facing of plot ${u.n} is ${CONF()}.`));
    else if(k==="street"||k==="corner"){if(!p.some(x=>x.indexOf(streetsS(u))>=0))p.push(tr(`القطعة ${u.n}: `,`Plot ${u.n}: `)+streetsS(u)+(u.corner||u.cr||k!=="corner"?"":tr(" وهي مو قطعة زاوية حسب المخطط."," It is not a corner plot in the plan.")))}
    else if(k==="power"){const E=(u.x&&u.x.el)||[];p.push(E.length?E.map(e=>tr(`على حد القطعة ${u.n} محطة توزيع كهرباء رقم ${e.id} مقاسها 2.5 × 5 م${e.s?` على شارع ${e.s} م`:""}${e.w&&e.w.length?`، مشتركة مع القطعة ${e.w[0]}`:""}، وحصة القطعة منها نحو ${fA(e.a)} م² حسب بيان محطات المخطط 4068.`,`Plot ${u.n} has electricity distribution station ${e.id} (2.5 × 5 m) on its edge${e.s?` on the ${e.s} m street`:""}${e.w&&e.w.length?`, shared with plot ${e.w[0]}`:""}; about ${fA(e.a)} m² of the plot, per the plan 4068 station schedule.`)).join(" "):tr(`ما فيه محطة كهرباء على حدود القطعة ${u.n} حسب بيان محطات المخطط 4068.`,`Plot ${u.n} has no electricity station on its edges in the plan 4068 station schedule.`))}
    else if(k==="zone")p.push(tr(`القطعة ${u.n} في ${ZN[u.z][1]}${u.x&&u.x.b?`، بلوك ${u.x.b}`:""}.`,`Plot ${u.n} is in ${ZN[u.z][0]}${u.x&&u.x.b?`, block ${u.x.b}`:""}.`));
    else if(k==="block")p.push(u.x&&u.x.b?tr(`القطعة ${u.n} في بلوك ${u.x.b}.`,`Plot ${u.n} is in block ${u.x.b}.`):tr(`بلوك القطعة ${u.n} ${CONF()}.`,`The block of plot ${u.n} is ${CONF()}.`));
    else if(k==="near"&&s.nr.size&&u.nr){p.push([...s.nr].map(a=>{const m=u.nr[a],C=amThe(a)[0].toUpperCase()+amThe(a).slice(1);if(m==null)return tr(`المسافة إلى ${amThe(a)} ${CONF()}.`,`The distance to ${amThe(a)} is ${CONF()}.`);return m<=10?tr(`${amThe(a)} مجاور للقطعة ${u.n}.`,`${C} is right next to plot ${u.n}.`):tr(`أقرب ${amThe(a)} يبعد عن القطعة ${u.n} حوالي ${r5(m)} م بخط مستقيم.`,`${C} is about ${r5(m)} m from plot ${u.n} in a straight line.`)}).join(" "))}
    else if(k==="near"&&s.mun)p.push(tr(`ما عندي مسافة مقاسة من القطعة ${u.n} إلى الموقع البلدي، وأقدر أوريك مكانه على المخطط.`,`I do not have a measured distance from plot ${u.n} to the municipal site, but I can show you where it is on the plan.`));
    else if(k==="near"){const nl=nearList(u,4);p.push(nl.length?tr(`أقرب الخدمات للقطعة ${u.n} بخط مستقيم: `+nl.map(([a,m])=>`${amName(a)} ${m<=10?"مجاور":"حوالي "+r5(m)+" م"}`).join("، ")+".",`Nearest services to plot ${u.n} in a straight line: `+nl.map(([a,m])=>`${amName(a).toLowerCase()} ${m<=10?"next to it":"about "+r5(m)+" m"}`).join(", ")+"."):tr(`المسافات للقطعة ${u.n} ${CONF()}.`,`Distances for plot ${u.n} are ${CONF()}.`))}
    else if(k==="type")p.push(tr(`القطعة ${u.n} ${TYL(u.ty)}.`,`Plot ${u.n} is a ${TYL(u.ty).replace(/^./,c=>c.toLowerCase())}.`));
    else if(k==="info")p.push(plotFacts(u)+priceS(u).replace(/^، /,tr(" و"," ")))}
   r.t.push([...new Set(p)].join(" "));r.cards.push(u.n);return r}}
 {const set=(cmp.length>=2?[...cmp]:recent.slice(-2)).map(x=>byN[x]).filter(Boolean);
  if(s.sup&&set.length>=2&&/ايهم|ايهما|اي وحده|اي واحده|مين فيهم|فيهم|بينهم|which (?:one|is|of)|of (?:them|the two)/.test(n)){const key={cheap:u=>u.price||9e9,exp:u=>-(u.price||0),big:u=>-u.area,small:u=>u.area,near:u=>u.nr&&s.supAm&&u.nr[s.supAm]!=null?u.nr[s.supAm]:9e9}[s.sup];const b=set.slice().sort((x,y)=>key(x)-key(y))[0];
   const line=u=>s.sup==="cheap"||s.sup==="exp"?(shown(u)?tr(`القطعة ${u.n} بسعر ${N(u.price)} ر.س`,`plot ${u.n} at SAR ${N(u.price)}`):tr(`القطعة ${u.n} سعرها عند المبيعات`,`plot ${u.n} priced by the sales team`)):s.sup==="near"?tr(`القطعة ${u.n} ${u.nr&&u.nr[s.supAm]!=null?"على بعد حوالي "+r5(u.nr[s.supAm])+" م":CONF()}`,`plot ${u.n} ${u.nr&&u.nr[s.supAm]!=null?"about "+r5(u.nr[s.supAm])+" m away":CONF()}`):tr(`القطعة ${u.n} مساحتها ${fA(u.area)} م²`,`plot ${u.n} with ${fA(u.area)} m²`);
   {const kv=set.map(key);if(kv.every(v=>v===kv[0])){r.t.push(tr(`متساويتان في هذا: ${set.map(line).join("، و")}.`,`They are equal on that: ${set.map(line).join(", ")}.`));return r}}
   r.t.push(tr(`بينهم، ${{cheap:"الأرخص",exp:"الأغلى",big:"الأكبر مساحة",small:"الأصغر مساحة",near:"الأقرب"}[s.sup]} القطعة ${b.n}. ${set.map(line).join("، و")}.`,`Of these, plot ${b.n} is the ${{cheap:"cheapest",exp:"most expensive",big:"largest",small:"smallest",near:"closest"}[s.sup]}: ${set.map(line).join(", ")}.`));r.run.push(()=>showPlot(b.n));r.cards.push(b.n);return r}}
 /* 9 best match */
 if(s.sup){const tmp=s;const pool=U.filter(u=>matchS(u,tmp)&&(s.sup==="near"||!tmp.nr.size||[...tmp.nr].every(k=>u.nr&&u.nr[k]!=null&&u.nr[k]<=NEAR_M))&&(s.sup!=="near"||(u.nr&&u.nr[s.supAm]!=null)));
  /* "the biggest" right after a search: pick among the plots found */
  let FF=0;if(lastWasFilter&&!tmp.ty.size&&!tmp.zn&&!tmp.fc.size&&!tmp.corner&&!tmp.rd&&!tmp.nr.size&&!s.plots.length){const oa=onList().filter(u=>u.st==="a");if(oa.length){pool.length=0;pool.push(...oa);FF=1}}
  const key={cheap:u=>u.price||9e9,exp:u=>-(u.price||0),big:u=>-u.area,small:u=>u.area,near:u=>u.nr?u.nr[s.supAm]:9e9}[s.sup];const ranked=pool.slice().sort((a,b)=>key(a)-key(b)),best=ranked[0];
  if(best){const sc=[tmp.ty.size===1?TYN[[...tmp.ty][0]][L==="ar"?0:1]:"",tmp.zn?ZN[tmp.zn][L==="ar"?1:0]:"",tmp.corner?tr("زاوية","corner"):"",tmp.rd?tr("على "+RN[tmp.rd][0],"on "+RN[tmp.rd][1]):"",tmp.fc.size?tr("الواجهة باتجاه ","facing ")+[...tmp.fc].map(faceL).join(tr(" أو "," or ")):""].filter(Boolean).join(tr("، ",", "));
   {const top=ranked.slice(0,3).map(u=>u.n);r.run.push(()=>top.length>1?spotPlots(top.slice().reverse(),"",{quick:1,hold:1700,done:()=>showPlot(best.n)}):showPlot(best.n));lastList=top;lastIdx=0}lastPlot=best.n;
   const among=FF?tr("بين القطع المتاحة اللي لقيتها لك","among the available plots I found"):tr("بين القطع المتاحة","among the available plots");
   r.t.push(({cheap:()=>tr(`هذي القطعة ${best.n}، أقل سعر ${among}${sc?" ("+sc+")":""}${shown(best)?": "+N(best.price)+" ر.س":""}.`,`This is plot ${best.n}, the lowest price ${among}${sc?" ("+sc+")":""}${shown(best)?": SAR "+N(best.price):""}.`),
    exp:()=>tr(`هذي القطعة ${best.n}، أعلى سعر ${among}${sc?" ("+sc+")":""}${shown(best)?": "+N(best.price)+" ر.س":""}.`,`This is plot ${best.n}, the highest price ${among}${sc?" ("+sc+")":""}${shown(best)?": SAR "+N(best.price):""}.`),
    big:()=>tr(`هذي القطعة ${best.n}، أكبر مساحة ${among}${sc?" ("+sc+")":""}: ${fA(best.area)} م².`,`This is plot ${best.n}, the largest area ${among}${sc?" ("+sc+")":""}: ${fA(best.area)} m².`),
    small:()=>tr(`هذي القطعة ${best.n}، أصغر مساحة ${among}${sc?" ("+sc+")":""}: ${fA(best.area)} م².`,`This is plot ${best.n}, the smallest area ${among}${sc?" ("+sc+")":""}: ${fA(best.area)} m².`),
    near:()=>tr(`هذي القطعة ${best.n}، أقرب قطعة متاحة إلى ${amThe(s.supAm)}${sc?" ("+sc+")":""}، ${dist(best.nr[s.supAm])}.`,`This is plot ${best.n}, the closest available plot to ${amThe(s.supAm)}${sc?" ("+sc+")":""}, ${dist(best.nr[s.supAm])}.`)})[s.sup]());
   r.cards.push(...ranked.slice(0,3).map(u=>u.n));if(ranked.length>1)r.t.push(tr("وتحتها الخيارات اللي بعدها مباشرة.","The next closest options are listed below it."));return r}
  r.t.push(tr("ما لقيت قطعة متاحة بهالمواصفات.","I could not find an available plot that matches."));return r}
 /* 10 phase */
 if(s.zn==="P2"&&!unit){r.t.push(tr(`المرحلة الثانية فيها ${N(cntBy("z","P2"))} قطعة على مساحة 468,485 م²، ولم تطرح للبيع بعد، وما عندي موعد معلن لها. المعروض الآن قطع المرحلة الأولى. إذا حاب نبلغك وقت الطرح، سجل اهتمامك أو كلم فريق المبيعات على 920066268.`,`Phase 2 has ${N(cntBy("z","P2"))} plots over 468,485 m². It is not on sale yet and I have no announced date. Phase 1 plots are on sale now. To hear when Phase 2 opens, register your interest or call the sales team on 920066268.`));return r}
 /* «كم سعر بلوك 17»: the value of the block, land and all-in, then the range of one plot. Never said while prices are on request */
 if(s.blk&&!unit&&!s.pr&&POL.price&&/سعر|قيمه|بكم|price|value|cost|worth|how much/.test(n)&&window.DujPlot){const L_=U.filter(u=>u.x&&u.x.b===s.blk),v=DujPlot.blockValue(L_),M_=x=>window.DUJ_PRICING?DUJ_PRICING.money(x):N(Math.round(x));if(v){const P_=L_.filter(u=>u.st==="a"&&u.price>0).map(u=>u.price),lo=Math.min(...P_),hi=Math.max(...P_);r.run.push(()=>{try{blkSelect(s.blk)}catch(e){}});
  r.t.push(tr(`${v.all?`بلوك ${s.blk} كاملا إجمالي قيمة أرضه`:`المتاح في بلوك ${s.blk} (${v.n} من ${v.of} قطعة) إجمالي قيمة أرضه`} ${M_(v.land)} ر.س${v.total!=null?`، والإجمالي شامل الضريبة والسعي ${M_(v.total)} ر.س`:""}.${v.n>1?` وقيمة أرض القطعة الواحدة من ${M_(lo)} إلى ${M_(hi)} ر.س.`:""} فريق المبيعات يأكد لك الأرقام على 920066268.`,`${v.all?`All of block ${s.blk}`:`What is available in block ${s.blk} (${v.n} of ${v.of} plots)`} has a total land value of SAR ${M_(v.land)}${v.total!=null?`, or SAR ${M_(v.total)} with tax and brokerage`:""}.${v.n>1?` One plot is SAR ${M_(lo)} to ${M_(hi)} for the land.`:""} The sales team confirms the figures on 920066268.`));return r}}
 /* «كم مساحة بلوك 17»: the block's own total area, its plots and their range */
 if(s.blk&&!unit&&!s.ar&&/مساح|حجم|كبر|area|size|how big/.test(n)){const L_=U.filter(u=>u.x&&u.x.b===s.blk);if(L_.length){const A_=L_.map(u=>u.area),tot=Math.round(A_.reduce((x,y)=>x+y,0)),lo=Math.min(...A_),hi=Math.max(...A_);r.run.push(()=>{try{blkSelect(s.blk)}catch(e){}});r.t.push(tr(`بلوك ${s.blk} إجمالي مساحته ${N(tot)} م²، وفيه ${plotsN(L_.length)}${L_.length>1?`، مساحة القطعة من ${N(Math.floor(lo))} إلى ${N(Math.ceil(hi))} م²`:""}.`,`Block ${s.blk} is ${N(tot)} m² in total, with ${plotsN(L_.length)}${L_.length>1?`, each from ${N(Math.floor(lo))} to ${N(Math.ceil(hi))} m²`:""}.`));return r}}
 if(s.zn&&s.k===1&&!unit){r.run.push(()=>goZone(s.zn));r.t.push(tr(`أبشر، هذي ${ZN[s.zn][1]}: ${N(cntBy("z",s.zn))} قطعة، ومساحتها ${s.zn==="P1"?"1,032,109":"468,485"} م².`,`Here is ${ZN[s.zn][0]}: ${N(cntBy("z",s.zn))} plots over ${s.zn==="P1"?"1,032,109":"468,485"} m².`));return r}
 if(/رقم (?:ال)?قطعه|plot number/.test(n)&&!s.plots.length){r.t.push(sel?tr(`رقم القطعة ${sel}.`,`The plot number is ${sel}.`):tr("اضغط على أي قطعة في المخطط ويظهر لك رقمها، أو عطني الرقم وأوديك لها.","Tap any plot on the plan to see its number, or give me the number and I will take you there."));return r}
 if(s.ty.size===1&&!s.plots.length&&!s.ar&&!find&&/(?:مساحه|مساحات|حجم|كم) (?:ال)?(?:ارض|اراضي|قطع)|مساحات|land (?:size|area)|plot (?:size|area)s?|size of the (?:land|plot)|how big (?:are|is)/.test(n)){const k=[...s.ty][0],[a,b]=arR(k);r.t.push(a===b?tr(`${TYN[k][0]} مساحتها ${fA(a)} م².`,`${TYN[k][1].replace(/^./,c=>c.toUpperCase())}: ${fA(a)} m².`):tr(`مساحات ${TYN[k][0]} من ${fA(a)} إلى ${fA(b)} م² حسب القطعة. `,`${TYN[k][1].replace(/^./,c=>c.toUpperCase())} range from ${fA(a)} m² to ${fA(b)} m² depending on the plot. `)+useSummary([k]));r.chips.push(chipQ("أكبر قطعة من "+TYN[k][0],"Largest of the "+TYN[k][1]),chipQ("ورني "+TYN[k][0],"Show "+TYN[k][1]));return r}
 if(/(?:^| )(?:شارك|شاركها|مشاركه|ارسلها|share)(?= |$)/.test(n)&&!/بروشور|brochure/.test(n)){if(cu){r.run.push(()=>{if(sel!==cu.n)showPlot(cu.n,1);setTimeout(()=>{const b=$("#cShare");b&&b.click()},sel===cu.n?0:(inV(cu)?700:1600))});r.t.push(tr(`أبشر، هذي مشاركة القطعة ${cu.n}.`,`Sure, sharing plot ${cu.n}.`))}else r.t.push(tr("اختر القطعة اللي تبي تشاركها أول، أو عطني رقمها.","Pick the plot you want to share first, or give me its number."));return r}
 if(s.ty.size&&s.k===1&&!find&&!s.plots.length&&/مساحه|area|size|how big|معلومات|تفاصيل|(?:^| )عن(?: |$)|about|tell me|details|وش هي|what (?:is|are)/.test(n)){const ks=[...s.ty];r.t.push(useSummary(ks));r.chips.push(...ks.slice(0,2).map(k=>chipQ("ورني "+TYN[k][0],"Show "+TYN[k][1])));return r}
 {const Kp=!s.pr&&s.k>0&&s.k===(s.ty.size?1:0)+(s.st.size?1:0)&&!find?know(n,s.ty).find(x=>x.price):null;
  if(Kp){r.t.push(Kp.t);if(s.ty.size)r.chips.push(...[...s.ty].map(k=>chipQ("ورني "+TYN[k][0]+" المتاحة","Show available "+TYN[k][1])));r.chips.push(...Kp.chips);return r}}
 if(!s.rd&&!/dammam|الدمام/.test(n)&&/شارع (?:ال)?(?:رييسي|عام)|(?:ال)?شوارع الرييسيه|(?:ال)?طرق الرييسيه|main (?:street|road)s?|high street|(?:^| )roads?(?= |$)|الطرق/.test(n)&&!unit){r.t.push(tr("الطرق الرئيسية حول المخطط: طريق خريص (84 م) على الواجهة الشرقية، وطريق الليطاني (60 م) يعبر المخطط ويمتد على جانبه الجنوبي الغربي. وأقدر أصفي لك القطع حسب عرض الشارع الرئيسي: 15، 18، 20 م، أو أعرض.","The main roads: Khurais Road (84 m) on the eastern frontage, and Al-Litani Road (60 m), which crosses the plan and runs along its southwest side. I can also filter plots by main street width: 15, 18, 20 m or wider."));r.chips.push(chipQ("قطع على طريق خريص","Plots on Khurais Road"),chipQ("قطع على طريق الليطاني","Plots on Al-Litani Road"),chipQ("قطع على شارع 18","Plots on an 18 m street"));return r}
 if(!unit&&!sel&&/(?:وين|فين) (?:ال)?(?:مدخل|بوابه|مداخل)|مدخل (?:المشروع|الدره)|بوابه المشروع|(?:project|main) (?:entrance|gate)|where is the (?:entrance|gate)/.test(n)){r.t.push(tr("درة الجنادرية واجهتها الشرقية على طريق خريص طال عمرك، وتفاصيل المداخل يأكدها لك فريق المبيعات.","Durat Al Janadriyah's eastern frontage is on Khurais Road. The sales team can confirm the entrance details."));r.chips.push(SALES(),LOCC());return r}
 if(/كيف (?:اوصل|اجي|اروح|نوصل|الوصول)|الطريق (?:ل|الي) (?:المشروع|الدره)|لوكيشن|وصف الموقع|الاتجاهات|directions|how (?:do i|to|can i) (?:get|reach)|route to|google maps|location pin/.test(n)){r.t.push(LOCT()+tr(" وصفحة الموقع فيها الخريطة والطرق، تفضل."," The location page has the map and roads."));r.chips.push(LOCC());return r}
 /* "narrow it down": ask what to add */
 if(!s.k&&/(?:^| )(?:ضيق|ضيقه|ضيقها|ضيقلي|اضيق|نضيق|حدد|narrow|refine)(?: |$)/.test(n)&&words<=4){r.t.push(tr("أبشر طال عمرك، وش أضيف للبحث؟","Sure. What should I add to the search?"));r.chips.push(chipQ("الزوايا فقط","Corner only"),chipQ("على شارع 20","On a 20 m street"),chipQ("المرحلة الأولى فقط","Phase 1 only"),chipQ("قريبة من مسجد","Near a mosque"));return r}
 /* street widths for the plots in view */
 if(!s.plots.length&&!sel&&!s.k&&/(?:كم|وش|ايش) (?:عرض )?(?:ال)?(?:شارع|شوارع)|(?:عرض|عروض) (?:ال)?(?:شارع|شوارع)|علي (?:شارع|شوارع) كم|(?:شارع|شوارع)ها كم|how wide (?:is|are) (?:the )?streets?|street widths?|what street/.test(n)){const l0=(lastWasFilter&&onList().length?onList():U),l=l0.filter(u=>u.front),noF=l0.length-l.length;const g={};l.forEach(u=>{const k=fA(u.front);g[k]=(g[k]||0)+1});const ks=Object.keys(g).sort((a,b)=>g[b]-g[a]).slice(0,3).sort((a,b)=>a-b),rest=l.length-ks.reduce((x,k)=>x+g[k],0);
  r.t.push(tr(`عرض الشارع الرئيسي ${lastWasFilter?"للقطع اللي صفيتها":"في درة الجنادرية"}: `+ks.map(k=>`${k} م (${N(g[k])} قطعة)`).join("، ")+(rest?`، و${N(rest)} على شوارع أخرى منها طريق خريص 84 م وطريق الليطاني 60 م`:"")+(noF?`، و${N(noF)} على ممرات أو بدون شارع رئيسي محدد`:"")+`. المجموع ${N(l0.length)} قطعة.`,`Main street widths ${lastWasFilter?"for the plots shown":"in Durat Al Janadriyah"}: `+ks.map(k=>`${k} m (${N(g[k])} plots)`).join(", ")+(rest?`, ${N(rest)} on other streets, including Khurais Road (84 m) and Al-Litani Road (60 m)`:"")+(noF?`, and ${N(noF)} on walkways or without a set main street`:"")+`. Total ${N(l0.length)} plots.`));r.chips.push(...ks.slice(0,2).map(k=>chipQ("قطع على شارع "+k,"Plots on a "+k+" m street")));return r}
 /* 11 filters */
 const countQ=/(?:^| )كم (?:عدد|باقي|بقي)|عدد (?:ال)?(?:قطع|اراضي|وحدات)|how many/.test(n)&&s.k===0;
 const amenOnly=s.k>0&&s.k===s.nr.size&&!unit&&!has(n,NEARW);
 if(s.k>0&&!amenOnly&&!countQ&&(unit||find||refine||lastWasFilter||s.k>=2||s.pr||s.ar||s.rd&&s.ty.size||s.blk||s.fc.size&&faceW||s.corner||s.head)&&!(s.rd&&s.k===1&&!unit&&!find)){
  const K=know(n,s.ty).filter(x=>x.sens&&!s.pr);
  const follow=/(?:^| )(?:منها|منهم|من (?:هذي|هذه|هذا|هذول|هاذي|هالـ?) ?|من ?(?:ال|هال)(?:خيارات|تصفيه|نتايج|نتائج|قائمه|قطع)|فقط|بس|لا هنت|of (?:them|these|those)|from (?:these|those|them)|among (?:them|these)|only|ones|those|these|just)(?= |$)/.test(n)||/^ ?(?:only|just) /.test(n);const refined=!!(refine||(lastWasFilter&&(follow||(!unit&&!find&&words<=3))));if(!refined)fReset();fSet._m=refined;fSet(s);fSet._m=0;
  U.forEach(u=>u.on=match(u));let m=onList().length;if(!m&&refined&&!refine){fReset();fSet(s);U.forEach(u=>u.on=match(u));m=onList().length}lastWasFilter=1;lastPlot=null;
  if(!m){const d=fDesc(),wasCorner=F.corner&&!F.head;fReset();r.run.push(fApply);r.t.push(tr(`ما لقيت قطعا بهالمواصفات (${d}). خفف الشروط شوي وأدور لك من جديد.`,`No plots match (${d}). Loosen the conditions and I will search again.`)+(wasCorner?headNote():""));if(wasCorner)r.chips.push(chipQ("ورني رؤوس البلوكات","Show the block heads"));lastWasFilter=0;return r}
  r.run.push(()=>{if(sel)deselect();fApply();const l=onList();if(l.length>=2&&l.length<=6)spotPlots(l.map(u=>u.n),"",{hold:1700});else if(l.length===1)showPlot(l[0].n);else fitOn()});lastList=onList().slice(0,40).map(u=>u.n);lastIdx=-1;
  r.t.push(tr(`أبشر، صفيت لك المخطط: ${fDesc()}. لقيت ${plotsN(m)} مطابقة، وهي ظاهرة لك الحين${m<=3?".":". تبي أضيق البحث أكثر أو أفتح لك القائمة؟"}`,`Done. The plan is filtered: ${fDesc()}. I found ${plotsN(m)}, showing on the plan now.${m<=3?"":" Shall I narrow it further or open the list?"}`)+(F.nr.size?tr(" المسافات بخط مستقيم."," Distances are straight-line."):"")+(F.corner&&!F.head?headNote():"")+(K.length&&!K[0].price?" "+K[0].t:""));
  if(F.corner&&!F.head)r.chips.push(chipQ("ورني رؤوس البلوكات","Show the block heads"));
  if(m<=3)r.cards.push(...onList().slice(0,3).map(u=>u.n));
  r.chips.push({l:tr("عرض القائمة","Show the list"),a:"list"},{l:tr("إعادة الضبط","Reset"),a:"reset"});return r}
 lastWasFilter=0;
 /* 12 knowledge */
 const K=know(n,s.ty);
 /* an amenity inside the plan */
 if((s.nr.size||s.mun)&&(amenOnly||s.mun&&!s.k||!K.length)&&!K.some(x=>x.id==="sur")){const ks=s.nr.size?[...s.nr]:["municipal"],k=ks[0];const fact={mosque:tr("في المخطط 9 مساجد منها الجامع.","The plan has 9 mosques, including the main jami."),jami:tr("في المخطط جامع رئيسي، ضمن 9 مساجد.","The plan has a main jami, one of its 9 mosques."),park:tr("في المخطط حدائق عامة مساحتها 56,101 م².","The plan has public parks covering 56,101 m²."),school:tr("في المخطط 4 مواقع تعليمية.","The plan has 4 education sites."),health:tr("في المخطط مرفق صحي.","The plan has a health facility."),mall:tr("في المخطط أرض مجمع تجاري مساحتها "+N(Math.round(arR("X")[1]))+" م².","The plan has a commercial complex plot of "+N(Math.round(arR("X")[1]))+" m²."),municipal:tr("في المخطط موقع بلدي.","The plan has a municipal site.")}[k];
  r.run.push(()=>amTour(ks,amName(k)));r.t.push(fact+tr(" خلني أوريك مكانه على المخطط."," Let me show you where on the plan."));if(k!=="municipal")r.chips.push(chipQ("ورني القطع القريبة من "+AMA[k],"Show plots near "+AME[k]));return r}
 if(K.length){if(K.every(k=>k.off))r.off=1;K.forEach(k=>{r.t.push(k.t);if(k.chips)r.chips.push(...k.chips);if(k.run)r.run.push(k.run)});if(K.some(k=>k.greet))r.chips.push(...starters());return r}
 if(s.ty.size&&!s.plots.length){r.t.push(useSummary([...s.ty]));r.chips.push(...[...s.ty].slice(0,2).map(k=>chipQ("ورني "+TYN[k][0],"Show "+TYN[k][1])));return r}
 if(/انواع|الانواع|استخدامات|الاستخدامات|(?:^| )uses(?= |$)|land uses|plot types|types of plots|(?:the|what|which) types|^ ?types ?$/.test(n)){r.t.push(useSummary());r.chips.push(chipQ("ورني الأراضي التجارية","Show commercial plots"),chipQ("ورني أراضي الفلل","Show villa plots"));return r}
 if(/غرف|غرفه|دوره مياه|دورات|حمام|حمامات|مطبخ|مجلس|صاله|ملحق|درج|سطح|bedroom|bathroom|toilet|kitchen|majlis|living room|floor ?plan|design|تصميم|بناء جاهز|فيلا جاهزه|ready villa|built villa/.test(n)){r.t.push(tr("درة الجنادرية مخطط أراض للبيع، فما فيه تصاميم مبان جاهزة. والبناء على القطعة حسب اشتراطات البناء لاستخدامها، وفريق المبيعات يأكدها لك.","Durat Al Janadriyah sells land plots, so there are no ready building designs. What you can build follows the building regulations for the plot's use, which the sales team confirms."));r.chips.push(SALES());return r}
 if(/احسن|افضل|انصحني|تنصحني|تنصح|وش رايك|ايش رايك|الانسب|يناسبني|best|recommend|which (?:plot|one) should|advise|suits me|right for me/.test(n)){r.weak=1;r.t.push(tr("الأنسب يعتمد على احتياجك طال عمرك. قل لي الاستخدام (فلل، سكني تجاري، تجاري)، والمساحة اللي تبيها تقريبا، والمرحلة أو الواجهة إن كان يهمك، وأصفي لك من المتاح على المخطط.","The right one depends on what you need. Tell me the use (villa, mixed-use, commercial), the rough area, and the phase or facing if it matters, and I will filter from what is available on the plan."));r.chips.push(chipQ("أراضي فلل 300 إلى 400 م²","Villa plots 300 to 400 m²"),chipQ("قطع زاوية واجهتها شمالية","Corner plots facing north"),chipQ("أراضي تجارية على طريق الليطاني","Commercial plots on Al-Litani Road"));return r}
 if(!s.plots.length&&(unit||/عندكم|المتوفر|الخيارات|options|what do you have|what have you got/.test(n))&&words<=5&&(find||/وش|ايش|what/.test(n))){r.t.push(tr("أبشر. ","Sure. ")+useSummary()+tr(" وش الاستخدام والمساحة اللي تبيها؟"," What use and area are you looking for?"));r.chips.push(chipQ("ورني القطع المتاحة","Show available plots"),chipQ("قطع زاوية فوق 600 م²","Corner plots over 600 m²"),chipQ("أراضي تجارية على طريق خريص","Commercial plots on Khurais Road"));return r}
 if(/كم (?:يبعد|تبعد|المسافه)|يبعد عن|بعيد عن|how far|distance (?:to|from)|how long to/.test(n)){r.weak=1;r.t.push(tr("ما عندي وقت مؤكد لهذي الوجهة طال عمرك. اللي عندي: طريق الدمام على بعد حوالي 6 دقائق بالسيارة، والمشروع على طريق خريص وطريق الليطاني. ولكل قطعة مسافاتها بخط مستقيم للخدمات داخل المخطط.","I do not have a confirmed time for that destination. What I have: Dammam Road is about 6 minutes away by car, and the project sits on Khurais Road and Al-Litani Road. Each plot also has straight-line distances to the services inside the plan."));r.chips.push(LOCC());return r}
 /* 13 a plot number alone */
 if(s.plots.length){const u=byN[s.plots[0]];r.run.push(()=>showPlot(u.n));lastPlot=u.n;r.t.push(tr("أبشر. ","Here you go. ")+plotFacts(u)+(POL.status?tr(` وهي ${T.ar.st[u.st]} حسب بيانات المخطط${priceS(u)}.`,` It is ${T.en.st[u.st].toLowerCase()} in the plan data${priceS(u)}.`):"")+tr(" تبي أقارنها بقطعة ثانية، أو أسجل اهتمامك؟"," Shall I compare it with another plot, or register your interest?"));r.cards.push(u.n);return r}
 if(s.bad.length&&(/قطعه|رقم|plot|number|lot/.test(n)||words<=2)){const ns=U.map(u=>u.n);r.t.push(tr(`ما فيه قطعة برقم ${s.bad[0]} على المخطط. أرقام القطع من ${Math.min(...ns)} إلى ${Math.max(...ns)}، تأكد من الرقم طال عمرك.`,`There is no plot ${s.bad[0]} on the plan. Plot numbers run from ${Math.min(...ns)} to ${Math.max(...ns)}; please check the number.`));return r}
 if(!cu&&words<=8&&(has(n,"هذي|هذا|هذه|هاذي|ذي|هالقطعه|هالارض|this|it|this one|that one")||/مساحتها|واجهتها|احفظها|شاركها|ابعادها/.test(n))){r.t.push(tr("أي قطعة تقصد طال عمرك؟ اخترها من المخطط أو عطني رقمها.","Which plot do you mean? Pick it on the plan or give me its number."));r.chips.push(chipQ("ورني القطع المتاحة","Show available plots"),chipQ("وش أكبر قطعة؟","Which is the largest plot?"));return r}
 /* 14 area without a plot */
 if(/مساحه|مساحات|كم متر|area|size|how big|sizes/.test(n)){r.t.push(tr("مساحات القطع تختلف حسب الاستخدام. ","Plot areas depend on the use. ")+useSummary()+tr(" عطني رقم القطعة وأعطيك مساحتها وأبعادها بالضبط، أو قل لي المساحة اللي تبيها وأصفي لك."," Give me a plot number for its exact area and dimensions, or tell me the size you want and I will filter."));r.chips.push(chipQ("قطع فوق 600 م²","Plots over 600 m²"));return r}
 return null}
function flyOK(k){return !!(S&&S.am&&S.am[k]&&S.am[k].length)}
/* suggestion chips are only offered when the data has at least one matching plot */
function starters(){const has=f=>{try{return U.some(f)}catch(e){return false}};return [has(u=>(u.corner||u.cr)&&u.area>600&&u.st==="a")?chipQ("قطع زاوية فوق 600 م²","Corner plots over 600 m²"):has(u=>u.corner&&u.st==="a")?chipQ("ورني قطع الزوايا","Show corner plots"):chipQ("وش أكبر قطعة فلل؟","Which is the largest villa plot?"),chipQ("أراضي تجارية على طريق خريص","Commercial plots on Khurais Road"),chipQ("قطع قريبة من الجامع","Plots near the jami"),chipQ("وين المشروع؟","Where is the project?"),chipQ("سجل اهتمامي","Register my interest")]}

const ALIAS=[[/^(?:رجع|رجعلي|رجعها|رجعه)(?: لي)? (?:كل شي|كل شيء|المخطط|الخريطه|زي ما كان|زي اول)$|^شيل كل شي$|^ورني الكل$/,"امسح الفلاتر","clear filters"],
 [/(?:دور|لف|حرك|دور) (?:لي )?(?:ال)?(?:مخطط|خريطه|منظر|كاميرا)|rotate(?: the)? (?:plan|map|view|camera|masterplan)|turn the (?:plan|map)|^spin/,"غير الزاويه","change the view"],
 [/^(?:بعد|ابعد شوي|بعد شوي|صغر شوي|ابعد الكاميرا|بعد)$/,"ابعد","zoom out"],[/^(?:قرب شوي|قرب اكثر|كبر شوي|قرب)$/,"قرب","zoom in"],
 [/^(?:only |just )?available(?: only| ones| plots| lots| units)?$|^(?:what|which)(?: is| are| plots are)? available$|^(?:ال)?متاح(?:ه)?(?: بس| فقط)?$|^(?:وش|ايش) (?:ال)?متاح(?:ه)?$/,"ورني القطع المتاحه","show available plots"],
 [/^how many (?:are |plots (?:are )?|were |have been )?sold$/,"ورني القطع المباعه","show sold plots"],[/^how many (?:are |plots (?:are )?)?reserved$/,"ورني القطع المحجوزه","show reserved plots"],
 [/كم (?:نوع|استخدام)|how many (?:types|uses|kinds)/,"ايش انواع القطع","what plot types do you have"],
 [/where exactly|exact location|exactly where|located exactly/,"وين المشروع","where is the project"],
 [/شامل(?:ه)? (?:ال)?ضريبه|مع الضريبه|بدون ضريبه|includ\w* (?:the )?(?:vat|tax)|(?:vat|tax) included/,"كم الضريبه","vat"],
 [/تفاوض|يتفاوض|اخر سعر|نهايي السعر|negotia|best price|final price|last price/,"خصم","discount"]];
const DEALASK=/(?:^| )(?:ال)?(?:خصم|خصومات|تخفيض|تخفيضات)(?=[ ؟?]|$)|تفاوض|يتفاوض|اخر سعر|نهايي السعر|(?:تنزل|تنزلون|نزلو|نزلوا|ينزل)[ء-ي ]{0,10}(?:السعر|سعر)|(?:تحجز|احجز|حجز|تمسك|امسك|خل|خلو|خلوا)(?:ون|و|وا)?(?:ها|ه)? لي[ء-ي ]{0,24}(?:لين|الي|حتي|لمده|اسبوع|شهر|ايام|يوم)|(?:^| )discounts?(?=[ ?]|$)|negotia|best price|final price|last price|lower (?:the )?price|hold (?:it|this|the plot|that)(?: plot)? for me|keep (?:it|this|the plot) for me|reserve (?:it|this) for me until/;
const HUN={ثلاث:300,اربع:400,أربع:400,خمس:500,ست:600,سبع:700,ثمان:800,ثمن:800,تسع:900};
function fixQ(raw){let t=String(raw).replace(/[،,.!؛…]+(?=\s|$)/g," ").replace(/\s+/g," ").trim()
  .replace(/^(?:ألو|الو|آلو|الوو|allo|alo|hallo)(?=\s|$)/i,"هلا")
  .replace(/(^|\s)(?:أتاج|اتاج|تاج|أحتاج|احتاج|نحتاج|محتاج)(?=\s)/g,"$1ابي")
  .replace(/شناليه|شنالية|شمالييه|شماليه/g,"شمالية")
  .replace(/(ثلاث|أربع|اربع|خمس|ست|سبع|ثمان|ثمن|تسع)(?:ة|ه)? ?م(?:ئ|ي|ا)(?:ة|ه)/g,(m,a)=>String(HUN[a]))
  .replace(/(?:^|\s)(?:ألفين|الفين)(?=\s+(?:متر|م\b|m))/g," 2000").replace(/(?:^|\s)(?:ألف|الف)(?=\s+(?:متر|م\b|m))/g," 1000")
  .replace(/(?:خمس(?:ة|ه)? ?طعش|خمسطعش|خمسة عشر|خمس عشرة|fifteen)/gi,"15")
  .replace(/(?:ثمان(?:ي|ية|يه)? ?عشر|ثمنطعش|ثمانطعش|ثمنتعش|eighteen)/gi,"18").replace(/(?:^|\s)(?:عشرين|عشرينة|twenty)(?=\s|$)/gi," 20").replace(/(?:خمس(?:ة|ه)? و ?عشرين|twenty[- ]five)/gi,"25").replace(/(?:ثلاثين|thirty)/gi,"30").replace(/(?:ستين|sixty)/gi,"60")
  .replace(/(\d{2}) ?(?:م|متر|m)? ?(?:بلس|plus|\+)/gi,"$1 او اكبر")
  .replace(/(?:شارع|شوارع|street)( (?:عرضه|عرضها|عرض))? ?(?:اكبر|أكبر|اعرض|أعرض|اوسع|أوسع|فوق|more than|wider than|over|above|bigger than) (?:من )?(\d{2})/gi,"شارع $2 او اكبر")
  .replace(/(?:انت|إنت|أنت) من وين|من وين (?:انت|إنت|أنت)|where are you from|who (?:made|built|created) you/gi,"من انت");
 const q=nz(t).trim();if(!(lastWasFilter&&/(?:^| )(?:only|just|ones|of them|منها|منهم|فقط|بس)(?= |$)/.test(" "+q+" ")))for(const a of ALIAS)if(a[0].test(q))return tr(a[1],a[2]);
 return t}

/* ---------- a whole message ---------- */
function answer(raw){QM=/[؟?]/.test(String(raw))?1:0;L=isAr(raw)?"ar":/[a-z]/i.test(raw)?"en":L||cl();if(L!==cl()){CL=L;try{labels();greet()}catch(e){}}micL="";try{raw=fixQ(raw)}catch(e){}
 /* a discount, a price negotiation or "hold it for me": decided by the sales team only. No promise, and a real way to reach them. */
 {const qd=nz(raw);if(DEALASK.test(qd)&&!ELIG.test(qd)){const r=R();r.t.push(tr(`الخصم ومدة الحجز يقررهما فريق المبيعات وحده طال عمرك، وما أقدر أوعدك بخصم ولا بحجز القطعة من هنا. كلمهم على ${CALLS()}، أو سجل اهتمامك ويتواصلون معك ويعطونك الجواب.`,`Discounts and how long a plot can be held are decided by the sales team only, so I cannot promise a discount or hold the plot from here. Reach them on ${CALLS()}, or register your interest and they will contact you with an answer.`));r.chips.push(Object.assign(SALES(),{y:1}),{l:tr("اتصل الآن","Call now"),a:"tel"},WAC());return r}}
 /* prices are on request: any price, budget or cheapest question goes to the sales team */
 if(!POL.price){const qn=nz(raw);if(/سعر|اسعار|بكم|بكام|قيمه|تكلف|ميزاني|مليون|ملايين|الف ريال|ريال|(?:^| )ر س(?= |$)|(?:^| )(?:ال)?(?:ارخص|رخيص|رخيصه|غالي|غاليه|اغلي)(?= |$)|(?:^| )(?:ال)?(?:خصم|خصومات)(?= |$)|عرض سعر|price|cost|budget|how much|million|riyal|(?:^| )sar(?= |$)|cheap|expensive|afford|discount|per (?:m2|meter|metre|sqm|square)/.test(qn)&&!PAYQ.test(qn)&&!ELIG.test(qn)){const r=R();r.t.push(tr(`الأسعار عند الطلب طال عمرك، وفريق المبيعات يعطيك سعر أي قطعة تختارها على ${CALLS()}. وطريقة السداد واحدة: ضمان حجز 5% يرد لك عند الإفراغ، ثم سداد كامل قيمة الأرض 100% عند الإفراغ. سجل اهتمامك ويتواصلون معك.`,`Prices are on request. The sales team will give you the price of any plot you choose, on ${CALLS()}. There is one way to pay: a 5% reservation guarantee that is paid back to you at title transfer, then the full land price (100%) at title transfer. Register your interest and they will contact you.`));r.chips.push(SALES(),chipQ("ورني القطع المتاحة","Show available plots"));if(sel)r.cards.push(sel);return r}}
 const parts=raw.split(/[؟?\n]+|\s+(?:ثم|وبعدين|وبعدها|and then|then|after that)\s+|\s+(?=و(?:سجل|قارن|ودني|ورني|افتح|احجز|امسح)[ء-ي]*(?:\s|$))|\s+and\s+(?=(?:register|compare|show|open|take|book|clear|reset)\b)/i).map(x=>x.trim()).filter(Boolean);
 const out=R();let any=0,unk=0;
 {const PL=/^ ?(?:حياك الله|الله يحييك|يا هلا|كيف الحال|كيف حالك|شلونك|شخبارك|طال عمرك|يا طويل العمر|لو سمحت|الله يعافيك|please|how are you)(?: |$)/;const k=parts.filter(p=>!PL.test(nz(p).trim()));if(k.length&&k.length<parts.length){parts.length=0;parts.push(...k)}}
 for(const p of parts.slice(0,4)){let r=null;try{r=clause(p)}catch(e){console.warn("copilot",e)}if(r){any=1;if(r.off)out.off=1;if(r.weak)out.weak=1;out.t.push(...r.t);out.cards.push(...r.cards);out.chips.push(...r.chips);out.run.push(...r.run)}else unk++}
 if(!any){const qn=nz(raw),isQ=/[؟?]/.test(raw)||/(?:^| )(?:وش|ايش|كم|متي|ليش|كيف|هل|وين|مين|what|how|when|why|where|who|is|are|does|do|can)(?= |$)/.test(qn);fbN++;
  out.t.push(isQ?[tr(`ما عندي هذي المعلومة طال عمرك، وفريق المبيعات يفيدك فيها على ${CALLS()}. تبي أحولك لهم؟`,`I do not have that information, but the sales team can help on ${CALLS()}. Shall I connect you?`),tr(`هذي ما عندي عنها معلومة مؤكدة، والأفضل تسمعها من فريق المبيعات على ${CALLS()}. أسجل اهتمامك؟`,`I have no confirmed information on that; it is best heard from the sales team on ${CALLS()}. Shall I register your interest?`)][fbN%2]:[tr("ما وضح لي طلبك طال عمرك. جرب مثلا: «قطع زاوية فوق 600 م²» أو «ودني للقطعة 151».","I did not quite catch that. Try, for example: \"corner plots over 600 m²\" or \"take me to plot 151\"."),tr(`ممكن تعيدها بطريقة ثانية؟ أقدر أصفي القطع، أوديك لقطعة، أو أقارن. ولأي سؤال ثاني فريق المبيعات على ${CALLS()}.`,`Could you put that another way? I can filter plots, take you to a plot, or compare. For anything else, the sales team is on ${CALLS()}.`)][fbN%2]);
  out.chips.push(Object.assign(SALES(),isQ?{y:1}:{}),...starters().slice(0,3));out.unk=1}
 else if(unk)out.t.push(tr(`وباقي سؤالك ما عندي عنه معلومة مؤكدة، فريق المبيعات يفيدك فيه على ${CALLS()}.`,`For the rest of your question I have no confirmed information; the sales team can help on ${CALLS()}.`));
 {const seen=new Set();out.chips=out.chips.filter(c=>{const k=c.a||c.q;return !seen.has(k)&&seen.add(k)}).slice(0,5);out.cards=[...new Set(out.cards)].slice(0,3)}
 {const txt=out.t.join(" ");if(!out.t.some((x,i)=>out.t.indexOf(x)!==i))lastA=txt||lastA;pendYes=out.chips.find(c=>c.y)||null;out.t=[...new Set(out.t)]}
 return out}

const CSS=`
#copPk{position:fixed;z-index:45;inset-inline-start:calc(var(--g) + 54px);bottom:calc(var(--copY,122px) + env(safe-area-inset-bottom));max-width:calc(100vw - 2*var(--g) - 54px - 52px);min-height:46px;padding:9px 34px 9px 14px;border-radius:18px;border-end-start-radius:6px;display:grid;gap:3px;color:var(--ink,#eaedf0);background:linear-gradient(180deg,#0e283bf5,#0a1c2af7);box-shadow:inset 0 0 0 1px #eaedf01f,inset 0 1px 0 #eaedf02e,0 22px 44px -20px #000;font-family:var(--f);cursor:pointer;overflow:hidden;opacity:0;transform:translateY(10px) scale(.92);transform-origin:0 100%;transition:opacity .3s,transform .55s cubic-bezier(.22,1.28,.36,1),bottom .4s}
#copPk[dir=rtl]{padding:9px 14px 9px 34px;transform-origin:100% 100%}
#copPk.on{opacity:1;transform:none}
body.sel #copPk{bottom:calc(var(--copC,400px) + 10px)}
body:has(#modal.on) #copPk,body:has(#fp:not(.hide)) #copPk{opacity:0;pointer-events:none}
#copPk p{margin:0;font-size:13px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#copPk .mo{display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--gold-300,#bcc4ca)}
#copPk svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#copPk button{position:absolute;top:4px;inset-inline-end:4px;width:28px;height:28px;display:grid;place-items:center;border:0;background:none;color:var(--ink-3,#eaedf080);cursor:pointer}
#copPk .life{position:absolute;left:0;right:0;bottom:0;height:2px;background:linear-gradient(90deg,#b5c1ca,#8696a1);transform-origin:0 50%;animation:copLife 16s linear both}
#copPk[dir=rtl] .life{transform-origin:100% 50%}
@keyframes copLife{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.copPing{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;z-index:3}
.copPing i{position:absolute;left:-22px;top:-22px;width:44px;height:44px;border-radius:50%;border:2px solid #b5c1ca;box-shadow:0 0 18px #b5c1ca80;opacity:0;animation:copPing 2.2s cubic-bezier(.2,.7,.2,1) 2 both}
.copPing i:nth-child(2){animation-delay:.35s}.copPing i:nth-child(3){animation-delay:.7s}
@keyframes copPing{0%{transform:scale(.3);opacity:.95}100%{transform:scale(2.4);opacity:0}}

#copB{position:fixed;z-index:44;inset-inline-end:calc(var(--g) + 58px);bottom:var(--g);width:48px;height:48px;padding:0;display:grid;place-items:center;border-radius:50%;font:600 14px var(--f);color:#0b2131;background:linear-gradient(180deg,#c9d2d8,#8696a1);box-shadow:inset 0 1px 0 #ffffff80,0 14px 30px -12px #000d;cursor:pointer;transition:transform .5s var(--swell),opacity .3s,max-width .5s var(--ease),padding .5s var(--ease);}
#copB svg{width:22px;height:22px;flex:none}#copB:hover{transform:translateY(-2px)}#copB:active{transform:scale(.95)}
#copB .pl{position:absolute;inset:0;border-radius:inherit;box-shadow:0 0 0 0 #b5c1caaa;animation:copPulse 2.6s ease-out 1.2s 3;pointer-events:none}
@keyframes copPulse{0%{box-shadow:0 0 0 0 #b5c1ca99}100%{box-shadow:0 0 0 18px #b5c1ca00}}
body.copO #copB,body:has(#modal.on) #copB,body:has(#fp:not(.hide)) #copB{opacity:0;pointer-events:none;transform:scale(.8)}
#cop{position:fixed;z-index:60;inset-inline-end:calc(var(--g) + 58px);bottom:calc(var(--g) + 58px);width:380px;height:min(600px,calc(100svh - 190px));display:flex;flex-direction:column;border-radius:24px;overflow:hidden;opacity:0;visibility:hidden;transform:translateY(18px) scale(.96);transform-origin:var(--copO,0%) 100%;transition:opacity .28s,transform .5s var(--ease),visibility 0s .5s}
html[dir=rtl] #cop{--copO:0%}html[dir=ltr] #cop{--copO:100%}
body.copO #cop{opacity:1;visibility:visible;transform:none;transition:opacity .28s,transform .55s var(--ease),visibility 0s}
#cop .hd{display:flex;align-items:center;gap:10px;padding:14px 14px 12px 16px;border-bottom:1px solid var(--rule)}
#cop .av{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(180deg,#c9d2d8,#8696a1);color:#0b2131;flex:none}#cop .av svg{width:20px;height:20px}
#cop .hd b{display:block;font-size:16px;font-weight:600;line-height:1.3}#cop .hd .yl{height:.86em;width:auto;display:inline-block;vertical-align:-.04em;margin:0 .15em}#cop .hd small{display:block;font-size:12px;color:var(--ink-3);line-height:1.3}
#cop .hd .x{margin-inline-start:auto;width:36px;height:36px;border-radius:12px;display:grid;place-items:center;color:var(--ink-2);transition:background .2s}#cop .hd .x:hover{background:#ffffff14}
#cop .log{flex:1;overflow-y:auto;padding:14px 14px 6px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:#ffffff30 transparent;overscroll-behavior:contain}
#cop .m{max-width:88%;padding:10px 13px;border-radius:16px;font-size:14px;line-height:1.75;animation:copIn .45s var(--ease) both;overflow-wrap:anywhere}
#cop .m.u{align-self:flex-end;background:linear-gradient(180deg,#b5c1ca,#8f9ea8);color:#0b2131;border-end-end-radius:5px;font-weight:500}
#cop .m.a{align-self:flex-start;background:#ffffff12;border:1px solid #ffffff14;border-end-start-radius:5px}
#cop .m.a p{margin:0}#cop .m.a p+p{margin-top:6px}
@keyframes copIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
#cop .ty{align-self:flex-start;display:flex;gap:5px;padding:13px 14px;border-radius:16px;background:#ffffff12;animation:copIn .3s var(--ease) both}
#cop .ty i{width:6px;height:6px;border-radius:50%;background:var(--ink-2);animation:copDot 1.1s infinite ease-in-out}#cop .ty i:nth-child(2){animation-delay:.15s}#cop .ty i:nth-child(3){animation-delay:.3s}
@keyframes copDot{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}
#cop .pc{align-self:stretch;display:grid;grid-template-columns:76px 1fr;gap:10px;padding:8px;border-radius:16px;background:#ffffff0d;border:1px solid #ffffff14;animation:copIn .5s var(--ease) both;text-align:start;cursor:pointer;transition:background .2s,border-color .2s}
#cop .pc:hover{background:#ffffff17;border-color:#b5c1ca55}#cop .pc img{width:76px;height:76px;border-radius:11px;object-fit:cover}
#cop .pc b{display:flex;align-items:center;gap:7px;font-size:14px;font-weight:600}#cop .pc b .n{padding:1px 8px;border-radius:999px;background:#b5c1ca;color:#0b2131;font-size:12px}
#cop .pc small{display:block;font-size:12px;color:var(--ink-2);line-height:1.6;margin-top:2px}
#cop .pc .sp{display:flex;align-items:center;gap:6px;font-size:12px;margin-top:3px}#cop .pc .sp i{width:7px;height:7px;border-radius:50%}
#cop .pa{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}
#cop .pa button{flex:1;min-width:86px;height:34px;border-radius:10px;font-size:12px;font-weight:500;background:#ffffff14;border:1px solid #ffffff14;transition:background .2s}#cop .pa button:hover{background:#ffffff24}#cop .pa button.g{background:linear-gradient(180deg,#b5c1ca,#8696a1);color:#0b2131;border:0;font-weight:600}
#cop .ch{display:flex;flex-wrap:wrap;gap:6px;animation:copIn .5s var(--ease) .08s both}
#cop .ch button{height:34px;padding:0 13px;border-radius:999px;font-size:12px;font-weight:500;border:1px solid #b5c1ca50;color:var(--gold-200);background:#b5c1ca0f;transition:background .2s,transform .3s var(--swell)}#cop .ch button:hover{background:#b5c1ca26}#cop .ch button:active{transform:scale(.95)}
#cop form{display:flex;align-items:center;gap:8px;padding:10px 12px calc(12px + env(safe-area-inset-bottom));border-top:1px solid var(--rule)}
#cop input{flex:1;min-width:0;height:44px;padding:0 15px;border-radius:14px;background:#ffffff12;border:1px solid #ffffff14;font-size:16px;outline:none;transition:border-color .2s,background .2s}#cop input:focus{border-color:#b5c1ca80;background:#ffffff18}#cop input::placeholder{color:var(--ink-3)}
#cop .snd{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(180deg,#b5c1ca,#8696a1);color:#0b2131;flex:none;transition:transform .35s var(--swell),opacity .2s}#cop .snd:active{transform:scale(.9)}#cop .snd:disabled{opacity:.4}#cop .snd svg{width:20px;height:20px}html[dir=rtl] #cop .snd svg{transform:scaleX(-1)}
#cop .ml{min-width:44px;padding:0 10px;height:44px;border-radius:12px;flex:none;font:600 12.5px var(--f);color:var(--gold-200);background:#b5c1ca12;border:1px solid #b5c1ca40}
#cop .mic{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;flex:none;background:#ffffff12;border:1px solid #ffffff14;color:var(--ink);transition:background .2s,transform .35s var(--swell)}#cop .mic svg{width:20px;height:20px}#cop .mic:active{transform:scale(.9)}
body.copL #cop form input{border-color:#d9534f99;box-shadow:0 0 0 3px #d9534f22}
#cop .mic[aria-pressed=true]{background:#d9534f;border-color:#d9534f;color:#fff;animation:copMic 1.2s ease-in-out infinite}@keyframes copMic{0%,100%{box-shadow:0 0 0 0 #d9534f99}50%{box-shadow:0 0 0 9px #d9534f00}}
#cop .fb{align-self:flex-start;display:flex;gap:4px;margin-top:-4px;opacity:.55;transition:opacity .2s}#cop .fb:hover{opacity:1}#cop .fb button{width:30px;height:26px;border-radius:9px;display:grid;place-items:center;color:var(--ink-2)}#cop .fb button:hover{background:#ffffff14}#cop .fb button[aria-pressed=true]{color:#b5c1ca;background:#b5c1ca1f}#cop .fb svg{width:15px;height:15px}
#pins .am.copP .dot{animation:copPin 1.2s ease-in-out 3}@keyframes copPin{0%,100%{box-shadow:0 0 0 0 #b5c1cacc}50%{box-shadow:0 0 0 14px #b5c1ca00}}
#copVeil{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .7s}
#copVeil:before,#copVeil:after{content:"";position:absolute;inset:0;transition:opacity .7s}
#copVeil:before{background:#06121a66}
#copVeil:after{background:radial-gradient(circle at var(--sx,50%) var(--sy,50%),#06121a00 0,#06121a00 110px,#06121ab3 300px);opacity:0}
body.copSp #copVeil{opacity:1}body.copSpA #copVeil:before{opacity:0}body.copSpA #copVeil:after{opacity:1}
body.copSp #pins .am:not(.copOn){opacity:.14!important;pointer-events:none!important}
body.copSp #pins .px,body.copSp #pins .zl{opacity:0!important;pointer-events:none!important}
#pins .am.copOn{opacity:1!important;pointer-events:auto!important;z-index:3}
#pins .am.copOn .dot{background:#b5c1ca;box-shadow:0 0 0 2px #0b2131,0 0 0 4px #b5c1caaa,0 8px 22px -4px #000c;transform:translate(-50%,-50%) scale(1.12)}
#pins .am.copOn .dot svg{stroke:#0b2131}
#pins .am.copAct{z-index:5}#pins .am.copAct .dot{transform:translate(-50%,-50%) scale(1.45);animation:copRing 1.5s ease-out infinite}
@keyframes copRing{0%{box-shadow:0 0 0 2px #0b2131,0 0 0 4px #b5c1ca,0 0 0 4px #b5c1caaa}100%{box-shadow:0 0 0 2px #0b2131,0 0 0 4px #b5c1ca,0 0 0 30px #b5c1ca00}}
.copMk{position:absolute;left:0;top:0;width:0;height:0;pointer-events:auto;cursor:pointer;z-index:3}
.copMk i{position:absolute;left:-13px;top:-13px;width:26px;height:26px;border-radius:50%;border:2px solid #b5c1ca;background:#b5c1ca33;box-shadow:0 0 0 0 #b5c1ca99;transition:transform .5s var(--swell,ease)}
.copMk b{position:absolute;left:0;bottom:26px;transform:translateX(-50%) translateY(6px);opacity:0;white-space:nowrap;font:600 12.5px var(--f);color:#0b2131;background:linear-gradient(180deg,#d6dbde,#9aa8b2);padding:6px 11px;border-radius:999px;box-shadow:0 8px 22px -6px #000c;transition:opacity .35s,transform .45s var(--swell,ease);font-feature-settings:"tnum"}
.copMk.act{z-index:5}.copMk.act i{transform:scale(1.9);animation:copRing2 1.4s ease-out infinite}.copMk.act b{opacity:1;transform:translateX(-50%)}
@keyframes copRing2{0%{box-shadow:0 0 0 0 #b5c1caaa}100%{box-shadow:0 0 0 16px #b5c1ca00}}
#copCap{position:fixed;z-index:60;top:92px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;height:40px;padding:0 6px 0 16px;border-radius:999px;font:500 13.5px var(--f);color:var(--ink,#eaedf0);animation:copIn .45s both;max-width:calc(100vw - 32px)}
#copCap[dir=rtl]{padding:0 16px 0 6px}
#copCap b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}#copCap span{flex:none;white-space:nowrap}#copCap span{color:var(--gold-200,#b5c1ca);font-size:12px}
#copCap button{width:30px;height:30px;border-radius:50%;border:0;background:#ffffff1a;color:inherit;display:grid;place-items:center;cursor:pointer;flex:none}
#copCap svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round}
@media (max-width:760px){#copCap{top:118px}}
@media (prefers-reduced-motion:reduce){#pins .am.copAct .dot,.copMk.act i{animation:none}}
@media (max-width:860px){
 #copB{inset-inline-end:auto;inset-inline-start:var(--g);bottom:calc(var(--copY,122px) + env(safe-area-inset-bottom));width:46px;height:46px}
 body.sel #copB{bottom:calc(var(--copC,400px) + 10px)}
 #cop{inset-inline:0;bottom:var(--kb,0px);width:auto;height:min(54svh,480px,calc(var(--vvh,100svh) - 70px));border-radius:24px 24px 0 0;transform:translateY(105%);transform-origin:50% 100%}
 #cop .hd{padding:10px 12px 9px 14px}#cop .hd::before{content:"";position:absolute;top:6px;left:50%;width:38px;height:4px;margin-left:-19px;border-radius:9px;background:#ffffff38}
 #cop .hd{position:relative;padding-top:16px}
 body.copO #bar,body.copO #ctrl,body.copO #todB,body.copO #hint,body.copO #tray{opacity:0!important;pointer-events:none!important}
 body.copO #card{opacity:0!important;pointer-events:none!important}
}
/* between phone and desktop there is no room for the plot card beside the open assistant: the card steps aside (as on phones) and never slides off the edge */
@media (min-width:861px) and (max-width:960px){body.copO #card{opacity:0!important;pointer-events:none!important}}
@media (prefers-reduced-motion:reduce){#cop,#copB,#cop .m,#cop .pc,#cop .ch{animation:none!important;transition:opacity .2s!important}#copB .pl{display:none}}
#cop .mic[hidden]{display:none!important}
`;
const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2l1.6 4.2a3 3 0 0 0 1.8 1.8l4.2 1.6-4.2 1.6a3 3 0 0 0-1.8 1.8L12 18.4l-1.6-4.2a3 3 0 0 0-1.8-1.8l-4.2-1.6 4.2-1.6a3 3 0 0 0 1.8-1.8z"/><path d="M19 16.5v3.4M17.3 18.2h3.4"/></svg>';
let el,log,inp,micB,open=0,greeted=0,hist=[],busy=0,rec=null,listening=0;
/* voice: the browser's own Web Speech API only. No recording leaves the device through this script; without the API the mic is hidden. */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function micStop(hard){listening=0;document.body.classList.remove("copL");micB&&micB.setAttribute("aria-pressed","false");inp.placeholder=UI().ph;const r0=rec;if(r0){if(hard)r0.dead=micStart.n;try{r0.stop()}catch(e){}}if(hard)rec=null}
let micL="";
function micLang(){return micL||cl()}
function micPaint(){const b=el.querySelector(".ml");if(!b)return;const to=cl()==="ar"?"en":"ar";b.textContent=to==="ar"?"العربية":"English";b.setAttribute("aria-label",to==="ar"?"التحويل إلى العربية":"Switch to English");b.lang=to}
function freshChat(){try{spotStop()}catch(e){}hist=[];log.innerHTML="";greeted=1;greet();log.scrollTop=0}
/* a language switch keeps the conversation: only an untouched chat (greeting alone) is started again in the new language */
const talked=()=>hist.some(h=>/class="m u\b/.test(h));
function setChatLang(l){CL=l;L=l;micL="";labels();if(!talked())freshChat();else{try{
  const a=log.querySelector(".m.a.g"),c=log.querySelector(".ch.g"),d=cl()==="ar"?"rtl":"ltr";
  if(a){const p=a.querySelector("p");if(p)p.textContent=GREET();a.dir=d}
  if(c){c.innerHTML=starters().map(x=>`<button type="button" data-q="${esc(x.q)}">${esc(x.q)}</button>`).join("");c.dir=d}
  hist=[...log.children].filter(x=>!x.classList.contains("ty")).map(x=>x.outerHTML)}catch(e){}}save()}
function micStart(){if(!SR){post("a",`<p>${tr("المتصفح هذا ما يدعم الإدخال الصوتي. اكتب سؤالك طال عمرك.","This browser does not support voice input. Please type your question.")}</p>`);return}
 const prev=rec;micStop(true);let r1;try{r1=micStart.R||(micStart.R=new SR())}catch(e){return}const my=(micStart.n=(micStart.n||0)+1);rec=r1;r1.t0=Date.now();const ML=micLang();r1.lang=ML==="en"?"en-US":"ar-SA";r1.interimResults=true;r1.continuous=false;r1.maxAlternatives=4;let heard="",sent=0,live=0,tm=[];
 const hint=(ar,en)=>{clearTimeout(micStart.ht);inp.placeholder=ML==="ar"?ar:en;micStart.ht=setTimeout(()=>{if(!listening)inp.placeholder=UI().ph},4500)};clearTimeout(micStart.ht);
 const done=()=>{tm.forEach(clearTimeout);if(rec===r1)rec=null;listening=0;micB.setAttribute("aria-pressed","false");document.body.classList.remove("copL");inp.placeholder=UI().ph};
 /* pick the reading the assistant understands best: plot numbers, uses, filters */
 const best=res=>{let top="",sc=-1;for(let i=0;i<res.length;i++){const t=(res[i].transcript||"").trim();if(!t)continue;let k=0;try{const s=slots(nz(fixQ(t)));k=s.k*2+s.plots.length*3+(s.sup?2:0)}catch(e){}k+=(res[i].confidence||0)+(i===0?.3:0);if(k>sc){sc=k;top=t}}return top};
 r1.onstart=r1.onaudiostart=r1.onsoundstart=r1.onspeechstart=()=>{r1.cur=my;live=1};
 r1.onresult=e=>{if(rec!==r1||sent||micStart.n!==my||r1.dead===my)return;r1.cur=my;live=1;r1.t=Date.now();const x=e.results[e.results.length-1];if(!x)return;heard=(x.isFinal?best(x):(x[0]&&x[0].transcript||"")).trim()||heard;inp.value=heard;
  /* iPhone often never fires end after a final phrase: finish here so the next tap starts fresh */
  if(x.isFinal&&heard){sent=1;done();try{r1.stop()}catch(_){}const v=heard.trim();inp.value="";if(v&&!busy){inp.placeholder=UI().ph;ask(v,1)}}};
 r1.onend=()=>{if(rec!==r1||sent||r1.cur!==my||r1.dead===my)return;sent=1;done();const v=(heard||"").trim();inp.value="";if(v&&!busy){inp.placeholder=UI().ph;ask(v,1)}else if(!v)hint("ما سمعت شي. اضغط المايك وتكلم.","I did not hear anything. Tap the mic and speak.")};
 r1.onerror=e=>{if(rec!==r1||r1.cur!==my||r1.dead===my)return;const c=e.error;if(c==="no-speech"||c==="aborted")return;/* onend follows and reports */
  sent=1;done();inp.value="";
  if(c==="service-not-allowed"&&/iPhone|iPad|Macintosh/.test(navigator.userAgent)&&"ontouchend" in document)post("a",`<p>${tr("فعل Siri والإملاء من الإعدادات عشان يشتغل المايك، أو اكتب سؤالك.","Voice needs Siri & Dictation turned on in Settings. Or type your question.")}</p>`);else if(c==="not-allowed"||c==="service-not-allowed")post("a",`<p>${tr("اسمح للمتصفح باستخدام المايكروفون عشان أسمعك، أو اكتب سؤالك.","Please allow microphone access so I can hear you, or type your question.")}</p>`);
  else if(c==="audio-capture")post("a",`<p>${tr("ما لقيت مايكروفون شغال على جهازك. اكتب سؤالك طال عمرك.","I could not find a working microphone on this device. Please type your question.")}</p>`);
  else if(c==="network")post("a",`<p>${tr("خدمة التعرف على الصوت في المتصفح ما اتصلت. جرب مرة ثانية أو اكتب سؤالك.","The browser's voice service could not connect. Please try again or type your question.")}</p>`);
  else if(c==="language-not-supported")post("a",`<p>${tr("المتصفح هذا ما يدعم الصوت بهاللغة. اكتب سؤالك طال عمرك.","This browser does not support voice in this language. Please type your question.")}</p>`);
  else hint("ما ضبط الصوت. اضغط المايك مرة ثانية.","Voice did not start. Tap the mic again.")};
 const begin=retry=>{if(rec!==r1||listening)return;try{r1.start();listening=1;micB.setAttribute("aria-pressed","true");document.body.classList.add("copL");inp.value="";inp.placeholder=ML==="ar"?"أسمعك بالعربي… تكلم":"Listening in English… speak now";
   tm.push(setTimeout(()=>{if(rec===r1&&!live&&!sent){sent=1;try{r1.stop()}catch(e){}done();hint("ما اشتغل المايك. اضغطه مرة ثانية.","The mic did not start. Tap it again.")}},12000));
   tm.push(setTimeout(()=>{if(rec===r1&&!sent){try{r1.stop()}catch(e){}setTimeout(()=>{if(rec===r1&&!sent){sent=1;const v=(heard||'').trim();done();inp.value='';if(v&&!busy)ask(v,1)}},1500)}},15000))}
  catch(e){if(prev&&!retry){setTimeout(()=>begin(1),300);return}done();hint("ما اشتغل المايك. اضغطه مرة ثانية.","The mic did not start. Tap it again.")}};
 /* a recognition that is still closing makes the next one fail, so give it a moment */
 begin()}
let CL="";const cl=()=>CL||lang;
const UI=()=>({name:cl()==="ar"?"يوفي":"Yovi",sub:cl()==="ar"?"مساعد ذكي لدرة الجنادرية":"AI assistant for Durat Al Janadriyah",ask:cl()==="ar"?"اسأل يوفي":"Ask Yovi",ph:cl()==="ar"?"اكتب سؤالك أو طلبك…":"Type a question or a request…",close:cl()==="ar"?"إغلاق":"Close",send:cl()==="ar"?"إرسال":"Send"});
function build(){const st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
 const b=document.createElement("button");b.id="copB";b.type="button";b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5l1.6 4.4 4.4 1.6-4.4 1.6L10 15.5l-1.6-4.4L4 9.5l4.4-1.6z"/><path d="M17.5 13.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg><i class="pl"></i>`;document.body.appendChild(b);b.onclick=()=>toggle(1);
 el=document.createElement("section");el.id="cop";el.className="glass card";el.setAttribute("role","dialog");el.setAttribute("aria-label","Yovi");
 el.innerHTML=`<div class="hd"><span class="av"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5l1.6 4.4 4.4 1.6-4.4 1.6L10 15.5l-1.6-4.4L4 9.5l4.4-1.6z"/><path d="M17.5 13.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg></span><div><b></b><small></small></div><button class="x" type="button"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="log" aria-live="polite"></div><form autocomplete="off"><input type="text" enterkeyhint="send" maxlength="240"><button class="ml" type="button" aria-label="Voice language"></button><button class="mic" type="button" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg></button><button class="snd" type="submit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>`;
 document.body.appendChild(el);log=el.querySelector(".log");inp=el.querySelector("input");
 el.querySelector(".x").onclick=()=>toggle(0);inp.addEventListener("keydown",e=>{if(listening&&e.key.length===1){micStop(true);inp.value="";inp.placeholder=UI().ph}});micB=el.querySelector(".mic");
 if(SR)micB.onclick=()=>{if(listening&&rec&&Date.now()-(rec.t||rec.t0||0)<20000)micStop();else micStart()};else{micB.hidden=true;micB.style.display="none"}
 /* a tap or click outside the chat closes it (a drag on the map does not) */
 {let dn=null;document.addEventListener("pointerdown",e=>{dn=[e.clientX,e.clientY,e.target]},true);document.addEventListener("pointerup",e=>{if(!open||!dn)return;const t=dn[2],mv=Math.hypot(e.clientX-dn[0],e.clientY-dn[1]);dn=null;if(mv>8||!t||!t.closest)return;if(t.closest("#cop,#copB,#modal,#toast,.ats,#ats,#pano"))return;toggle(0)},true)}
 el.querySelector("form").onsubmit=e=>{e.preventDefault();const v=inp.value.trim();if(listening)micStop(true);if(!v)return;inp.value="";ask(v)};el.querySelector(".ml").onclick=()=>{const was=listening;if(was)micStop(true);setChatLang(cl()==="ar"?"en":"ar");if(was)micStart()};micPaint();
 el.addEventListener("click",e=>{const f=dujEl(e).closest("[data-fb]");if(f){const [id,v]=f.dataset.fb.split(":");f.parentNode.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b===f));window.track&&track("copilot_feedback",{id,v:+v});askSend("askrate",{qid:id,v:+v===1?1:-1});return}const q=dujEl(e).closest("[data-q]");if(q&&!busy){ask(q.dataset.q);return}const a=dujEl(e).closest("[data-a]");if(a){e.stopPropagation();act(a.dataset.a);return}const pc=dujEl(e).closest(".pc");if(pc){const n=+pc.dataset.n;showPlot(n);if(mob())toggle(0)}});
 ["pointerdown","wheel","touchstart","touchmove"].forEach(ev=>el.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&open&&!$("#modal").classList.contains("on"))toggle(0)});
 if(window.visualViewport){const kb=()=>{const v=visualViewport;const k=Math.max(0,innerHeight-v.height-v.offsetTop);el.style.setProperty("--kb",k+"px");el.style.setProperty("--vvh",v.height+"px");if(open)log.scrollTop=log.scrollHeight};visualViewport.addEventListener("resize",kb);visualViewport.addEventListener("scroll",kb)}
 labels();
 /* keep the button clear of the plot card on phones */
 new MutationObserver(()=>{if(mob()&&document.body.classList.contains("sel"))requestAnimationFrame(()=>document.documentElement.style.setProperty("--copC",(card.offsetHeight||400)+"px"))}).observe(document.body,{attributes:true,attributeFilter:["class"]});
 try{const s=JSON.parse(sessionStorage.getItem("duj-cop")||"null");if(s&&s.h&&s.h.length&&s.l===cl()){log.textContent="";safeNodes(s.h.join("")).forEach(n=>log.appendChild(n));hist=[...log.children].map(x=>x.outerHTML);if(!hist.length)throw 0;greeted=1;if(s.o&&!mob())toggle(1,1)}}catch(e){}}
/* Saved chat is data, not markup: it is parsed in an inert document and rebuilt node by node from an allow-list
   (known tags and attributes only, images only from img/, links only tel:, WhatsApp or the site's own pages). Scripts, handlers and anything else are dropped. */
const SAFE_T={DIV:1,P:1,B:1,STRONG:1,I:1,SPAN:1,SMALL:1,BDI:1,UL:1,LI:1,IMG:1,BUTTON:1,A:1,BR:1},SAFE_S={svg:1,path:1,rect:1,circle:1},
 SAFE_A=/^(class|dir|data-q|data-a|data-n|data-fb|aria-label|aria-pressed|aria-hidden|alt|title)$/,SAFE_SA=/^(viewBox|d|fill|stroke|stroke-width|stroke-linecap|stroke-linejoin|x|y|width|height|rx|cx|cy|r|class|aria-hidden)$/;
function safeNode(n,svg){if(n.nodeType===3)return document.createTextNode(n.nodeValue);if(n.nodeType!==1)return null;const ln=n.localName,isS=svg||ln==="svg";
 if(isS?!SAFE_S[ln]:!SAFE_T[n.tagName])return null;
 const e=isS?document.createElementNS("http://www.w3.org/2000/svg",ln):document.createElement(ln);
 for(const at of [...n.attributes]){const k=at.name,v=at.value;
  if(isS){if(SAFE_SA.test(k)&&!/url\(|javascript:/i.test(v))e.setAttribute(k,v);continue}
  if(SAFE_A.test(k))e.setAttribute(k,v);
  else if(k==="type"&&ln==="button")e.setAttribute("type","button");
  else if(k==="src"&&ln==="img"&&/^img\/[\w.\-\/]+$/.test(v)&&!/\.\./.test(v))e.setAttribute("src",v);
  else if(k==="href"&&ln==="a"&&(/^tel:[+\d]+$/.test(v)||/^https:\/\/wa\.me\//.test(v)||/^[\w\-]+\.html(\?[\w=&\-]*)?$/.test(v))){e.setAttribute("href",v);if(/^https:/.test(v)){e.setAttribute("target","_blank");e.setAttribute("rel","noopener")}}
  else if(k==="style"&&ln==="i"){const m=/^background:\s*(#[0-9a-f]{3,8})$/i.exec(v.trim());if(m)e.style.background=m[1]}}
 if(ln==="button"&&!e.hasAttribute("type"))e.setAttribute("type","button");
 for(const c of [...n.childNodes]){const x=safeNode(c,isS);if(x)e.appendChild(x)}return e}
function safeNodes(html){const d=new DOMParser().parseFromString("<body>"+String(html||"").slice(0,4e5)+"</body>","text/html"),out=[];for(const c of [...d.body.children]){if(c.tagName!=="DIV")continue;const x=safeNode(c,false);if(x)out.push(x)}return out}
function labels(){const u=UI();$("#copB").setAttribute("aria-label",u.ask);$("#copB").title=u.ask;el.dir=cl()==="ar"?"rtl":"ltr";el.querySelector(".hd b").innerHTML=(cl()==="ar"?"اسأل ":"Ask ")+'<img class="yl" src="img/yovilogo.png" alt="YOVI">';el.querySelector(".hd small").textContent=u.sub;inp.placeholder=u.ph;el.querySelector(".x").setAttribute("aria-label",u.close);el.querySelector(".snd").setAttribute("aria-label",u.send);micB&&micB.setAttribute("aria-label",cl()==="ar"?"تحدث":"Speak");try{micPaint()}catch(e){}}
const GREET=()=>tr("هلا بك طال عمرك، أنا يوفي مساعدك في درة الجنادرية. اسألني عن المشروع، أو قل لي وش تدور عليه من القطع وأوريك إياه على المخطط.","Welcome. I am Yovi, your assistant for Durat Al Janadriyah. Ask me about the project, or tell me what kind of plot you are looking for and I will show it on the plan.");
function greet(){L=cl();log.querySelectorAll(".g").forEach(x=>x.remove());const a=document.createElement("div");a.className="m a g";a.innerHTML=`<p>${esc(GREET())}</p>`;
 const c=document.createElement("div");c.className="ch g";c.innerHTML=starters().map(x=>`<button type="button" data-q="${esc(x.q)}">${esc(x.q)}</button>`).join("");log.prepend(a,c);[a,c].forEach(x=>x.dir=cl()==="ar"?"rtl":"ltr");hist=[...log.children].filter(x=>!x.classList.contains("ty")).map(x=>x.outerHTML);if(log.children.length<=2)log.scrollTop=0}
function save(){try{sessionStorage.setItem("duj-cop",JSON.stringify({h:hist.slice(-40),o:open,l:cl()}))}catch(e){}}
function toggle(v,quiet){open=v?1:0;if(open)locLoad();if(open)peekOff();document.body.classList.toggle("copO",!!open);if(open){try{fp(false)}catch(e){}barShut&&barShut();if(!quiet)window.track&&track("copilot_open",{});
  if(!greeted){greeted=1;greet()}
  setTimeout(()=>{log.scrollTop=log.scrollHeight;if(!mob())inp.focus();if(sel&&!mob()){try{cardPos()}catch(e){}}},80)}
 else{if(listening)micStop(true);inp.blur();if(sel)requestAnimationFrame(()=>{try{cardPos()}catch(e){}})}save();requestAnimationFrame(()=>{try{frame()}catch(e){}})}
function post(role,html,cls){const d=document.createElement("div");d.className=cls||("m "+role);d.innerHTML=html;log.appendChild(d);hist.push(d.outerHTML);log.scrollTo({top:log.scrollHeight,behavior:"smooth"});return d}
function chipsRow(list){if(!list.length)return;const h=list.map(c=>c.q?`<button type="button" data-q="${esc(c.q)}">${esc(c.q)}</button>`:`<button type="button" data-a="${esc(c.a)}">${esc(c.l)}</button>`).join("");post("a",h,"ch")}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function plotCard(n){const u=byN[n];if(!u)return;const v=V[u.ty],x=u.x||{},d=x.d||[];
 post("a",`<img src="img/${v.img}.webp" alt=""><div><b>${esc(TYL(u.ty))}<span class="n num">${u.n}</span></b><small>${tr("المساحة","Area")} <bdi><span class="num">${fA(u.area)}</span> ${tr("م²","m²")}</bdi>${d[0]&&d[1]?` · <span class="num">${fA(d[0])} × ${fA(d[1])}</span> ${tr("م","m")}`:""}${u.face?` · ${tr("الواجهة","Faces")} ${esc(faceN(u.face))}`:""}${u.front?` · ${tr("شارع","Street")} <span class="num">${fA(u.front)}</span> ${tr("م","m")}`:""}</small><div class="sp"><i style="background:${ST[u.st]}"></i>${T[L].st[u.st]} · ${esc(ZN[u.z][L==="ar"?1:0])}${shown(u)?` · <span class="num">${N(u.price)}</span> ${tr("ر.س","SAR")}`:` · ${tr("السعر عند الطلب","Price on request")}`}</div></div><div class="pa"><button type="button" class="g" data-a="go:${u.n}">${tr("على المخطط","On the plan")}</button><button type="button" data-a="reg:${u.n}">${u.st==="s"?tr("اطلب مشابهة","Request similar"):tr("سجل اهتمامك","Register interest")}</button><button type="button" data-a="cmp:${u.n}">${tr("قارن","Compare")}</button></div>`,"pc").dataset.n=n;
 {const d=log.lastChild;d.setAttribute("data-n",n);hist[hist.length-1]=d.outerHTML}}
function act(a){const [k,v]=a.split(":");const n=+v;
 if(k==="go"&&byN[n]){showPlot(n);if(mob())toggle(0)}
 else if(k==="reg"){openReg(byN[n]?n:(sel||null))}
 else if(k==="cmp"&&byN[n]){if(!cmp.includes(n)){if(cmp.length>=3)cmp.shift();cmp.push(n)}trayDraw();if(cmp.length>=2){doCompare([...cmp])}else{post("a",`<p>${tr(`أضفت القطعة ${n} للمقارنة. اختر قطعة ثانية أو قل لي رقمها.`,`Plot ${n} is added to the comparison. Pick another plot or tell me its number.`)}</p>`);save()}}
 else if(k==="list"){toggle(0);setTimeout(()=>{fp(true);const b=$('#fp [data-tab="l"]');b&&b.click()},200)}
 else if(k==="reset"){fReset();fApply();fitSite(900);post("a",`<p>${tr("رجعت المخطط يعرض كل القطع.","The plan shows all plots again.")}</p>`);save()}
 else if(k==="lang"){setChatLang(v);try{if(SR)micStart()}catch(e){}return}
 else if(k==="tel"){location.href="tel:"+TELN}else if(k==="wa"){try{window.open("https://wa.me/"+(window.SALES_WA||"966920066268"),"_blank","noopener")}catch(e){location.href="https://wa.me/"+(window.SALES_WA||"966920066268")}}else if(k==="href"){location.href=v+"?lang="+lang}
 window.track&&track("copilot_action",{action:k})}
let lastQ="",lastQT=0;
let viaMic=0;
/* AI fallback: when the rules don't understand a question (or it is open-ended), the CRM's buyer assistant answers from approved public facts.
   It never sees or gives prices; plots it mentions are shown on the plan. If the service is unreachable the rule-based reply stands. */
/* monitoring: every question and reply goes to the CRM's assistant log (personal details are masked there), so the team can see what visitors ask and improve the answers */
const ASK_EMB=window.parent!==window&&/durat-crm/.test(document.referrer||"");
var COP_SELFTEST=(function(){try{return /[?&]selftest=1(&|$)/.test(location.search)&&window.parent!==window&&window.parent.location.origin===location.origin}catch(e){return false}})();
function askSend(path,body){if(ASK_EMB||COP_SELFTEST)return;try{fetch((window.DUJ_CRM||"https://durat-crm.pages.dev")+"/api/public/"+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),keepalive:true}).catch(()=>{})}catch(e){}}
function askLog(o){let sid="";try{sid=localStorage.getItem("duj_sid")||""}catch(e){}askSend("asklog",Object.assign({sid,page:(location.pathname.split("/").pop()||"index").replace(/\.html$/,"")||"index"},o))}
/* AI replies: never show a price the platform doesn't show; render light markdown (bold, bullets) instead of raw asterisks */
let recentCards=[];
function aiClean(t){t=String(t||"");if(!POL.price){t=t.replace(/(?:السعر(?: المعلن)?|بسعر|سعرها|سعره|price(?: is)?|listed at|priced at)?\s*:?\s*(?:SAR\s*)?[\d٠-٩][\d٠-٩,٬.\s]{2,}\s*(?:ريال(?: سعودي)?|ر\.?\s?س|SAR|riyals?)(?:\s*\(?[\d٠-٩,٬.]+\s*(?:ر\.?\s?س|SAR)\s*\/\s*(?:م²|m²)\)?)?/gi,()=>L==="ar"?"السعر عند الطلب":"price on request").replace(/(?:listed at|priced at|price(?: is)?:?)?\s*(?:SAR|ر\.?\s?س)\s*[\d٠-٩][\d٠-٩,٬.]{3,}/gi,()=>L==="ar"?" السعر عند الطلب":" price on request")}return t}
function mdLine(x){return esc(x).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/(^|\s)\*([^*\s][^*]*)\*(?=\s|$)/g,"$1$2").replace(/^#{1,4}\s*/,"")}
function mdRender(lines){let h="",ul=0;for(const raw of lines){const m=/^\s*(?:[-•*]|\d{1,2}[.)])\s+(.+)/.exec(raw);if(m){if(!ul){h+="<ul>";ul=1}h+=`<li>${mdLine(m[1])}</li>`}else{if(ul){h+="</ul>";ul=0}h+=`<p>${mdLine(raw)}</p>`}}if(ul)h+="</ul>";return h}
let AIH=[];const AIQ=/(?:^| )(?:ليش|لماذا|وش الفرق|ما الفرق|انصحني|نصيحه|نصيحة|ايش افضل|أيش أفضل|ايهما|أيهما|اقترح|ساعدني|why|recommend|suggest|advise|which is better|difference)(?= |$)/i;
async function aiAsk(q){if(COP_SELFTEST)return null;try{const c=new AbortController();const tm=setTimeout(()=>c.abort(),20000);const r=await fetch((window.DUJ_CRM||"https://durat-crm.pages.dev")+"/api/public/ask",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({q,lang:L,sel:sel||null,history:AIH,prices_shown:!!POL.price}),signal:c.signal});clearTimeout(tm);if(!r.ok)return null;const j=await r.json();window.track&&track("copilot_ai",{ok:j&&j.text?1:0,plots:(j&&j.plots||[]).length});return j}catch(e){return null}}
let askQ=null;function ask(text,mic){if(busy){askQ=[text,mic];return}try{spotStop(1)}catch(e){}peekOff();viaMic=mic?1:0;text=String(text||"").replace(/\s+/g," ").trim();{const h=text.split(" ");if(h.length>=4&&h.length%2===0&&h.slice(0,h.length/2).join(" ")===h.slice(h.length/2).join(" "))text=h.slice(0,h.length/2).join(" ")}const now=Date.now();if(!text||(text===lastQ&&now-lastQT<4000))return;lastQ=text;lastQT=now;busy=1;post("u",esc(text));const ty=document.createElement("div");ty.className="ty";ty.innerHTML="<i></i><i></i><i></i>";log.appendChild(ty);log.scrollTo({top:log.scrollHeight,behavior:"smooth"});
 let r;try{r=answer(text)}catch(e){console.warn("copilot",e);L=isAr(text)?"ar":"en";r=R();r.t.push(tr("ما قدرت أجهز الرد على هذا السؤال. اكتبه بصياغة ثانية، أو تواصل مع المبيعات على 920066268.","I couldn't answer that one. Try wording it differently, or call sales on 920066268."))}
 if(mic&&r.unk&&SR){const o=L==="ar"?"en":"ar";r.t.push(o==="ar"?"إذا كنت تتكلم بالعربي، اضغط «العربية» وتكلم من جديد.":"If you were speaking English, tap English and speak again.");r.chips.unshift({l:o==="ar"?"العربية":"English",a:"lang:"+o})}
 window.track&&track("copilot_ask",{ok:r.unk?0:1,len:text.length,reply_lang:L,voice:viaMic,q:text.slice(0,160)});
 const qid="q"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 const t0=Date.now();let eng=r.unk?"none":"rule";setTimeout(async()=>{if(r.unk||AIQ.test(text)){const a=await aiAsk(text);if(a&&a.text){eng="ai";r.t=aiClean(a.text).split(/\n+/).filter(Boolean);r.unk=0;const ns=(a.plots||[]).filter(n=>byN[n]&&!recentCards.includes(n));r.cards=ns.slice(0,3);if(ns[0])r.run.push(()=>showPlot(ns[0]));if(a.registered)r.chips=[];AIH.push({role:"user",content:text},{role:"assistant",content:a.text});AIH=AIH.slice(-8)}}ty.remove();
  /* when the live status could not be read, an answer that calls plots available says so: the status shown may be out of date */
  if(window.DUJ_STATUS_STALE&&r.t.length&&/متاح|متوفر|available/i.test(r.t.join(" "))&&!/غير محدث|not up to date/i.test(r.t.join(" ")))r.t.push(tr("تنبيه: حالة القطع المعروضة قد تكون غير محدثة الآن، فأكد التوفر مع فريق المبيعات قبل أي قرار.","Note: the plot status shown may not be up to date right now, so confirm availability with the sales team before deciding."));
  if(r.t.length)post("a",mdRender(r.t));askLog({qid,q:text,a:r.t.join("\n"),engine:eng,lang:L,plot:sel||null,voice:!!viaMic,ms:Date.now()-t0});MA=0;r.run.forEach(f=>{try{f()}catch(e){console.warn("copilot run",e)}});const moved=MA&&r.run.length&&!r.unk;{const cs=r.cards.filter(n=>(mob()||n!==sel||r.cards.length>1)&&!recentCards.includes(n));cs.forEach(plotCard);recentCards=[...cs,...recentCards].slice(0,6)}chipsRow(r.chips);post("a",`<button type="button" data-fb="${qid}:1" aria-label="Helpful"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11v9H4v-9zM7 11l4-8a2.5 2.5 0 0 1 2.5 2.5V9h5a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.300 20H7"/></svg></button><button type="button" data-fb="${qid}:-1" aria-label="Not helpful"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M17 13V4h3v9zM17 13l-4 8a2.5 2.5 0 0 1-2.500-2.500V15h-5a2 2 0 0 1-2-2.300l1.200-7A2 2 0 0 1 6.700 4H17"/></svg></button>`,"fb");busy=0;save();if(askQ){const q=askQ;askQ=null;setTimeout(()=>ask(q[0],q[1]),250)}if(moved&&open&&mob()&&!$("#modal.on")){const t=r.t.join(" ");setTimeout(()=>{if(!open||busy)return;toggle(0,1);peek(t);try{frame()}catch(e){}},viaMic?350:900)}},viaMic?60:Math.min(700,300+text.length*6))}

/* ---------- wiring into the page ---------- */
function hook(){{const _go=window.go;if(typeof _go==="function")window.go=function(){MA=1;return _go.apply(this,arguments)}}
 /* the copilot's extra filters (named road, exact street width, block) on top of the engine's own */
 {const _m=window.match;if(typeof _m==="function")window.match=function(u){return _m(u)&&xMatch(u)};
  const fr=$("#fReset");if(fr)fr.addEventListener("click",()=>{if(F.rd||F.xw||F.blk){F.rd="";F.xw=null;F.blk=0;applyF()}})}
/* leave room for the chat when the map frames something */
 const _in=window.insets;window.insets=function(){const I=_in();if(open){if(mob())I.b=Math.max(I.b,el.offsetHeight+10);else{const r=el.getBoundingClientRect();if(r.left<innerWidth/2)I.l=Math.max(I.l,r.right+8);else I.r=Math.max(I.r,innerWidth-r.left+8)}}return I};
 const _av=window.availX;window.availX=function(w){let [a,b]=_av(w);if(open&&!mob()){const r=el.getBoundingClientRect();if(r.left<w/2)a=Math.max(a,r.right+8);else b=Math.min(b,r.left-8)}return[a,b]};
 /* a plot tapped on the map while the chat is open on a phone: show it in the chat, since the card is hidden */
 const _sel=window.select;window.select=function(n,o){_sel(n,o);if(byN[n])seen(n);if(open&&mob()&&byN[n]&&!(o&&o.from==="copilot")){lastPlot=n;seen(n);plotCard(n);save()}};
 const _p=window.pins;window.pins=function(){_p.apply(this,arguments);try{PG.forEach(g=>{g.el.style.transform=`translate(${g.p[0]*IW*view.s+view.x}px,${g.p[1]*IW*view.s+view.y}px)`})}catch(e){}if(!SP)return;try{const sc=view.s;for(let i=0;i<SP.items.length;i++){const it=SP.items[i];if(it.el&&!it.el.isConnected){spotStop();return}const x=it.p[0]*IW*sc+view.x,y=it.p[1]*IW*sc+view.y;if(it.mk)it.mk.style.transform=`translate(${x}px,${y}px)`;if(i===SP.i){SP.veil.style.setProperty("--sx",x+"px");SP.veil.style.setProperty("--sy",y+"px")}}}catch(e){}};
 /* the visitor takes the map back: the guided camera lets go */
 {const m=$("#map");const off=e=>{if(SP&&!(e.target.closest&&dujEl(e).closest(".copMk,.am.copOn")))spotStop()};m.addEventListener("pointerdown",off,true);m.addEventListener("wheel",off,{capture:true,passive:true});document.addEventListener("keydown",e=>{if(e.key==="Escape")spotStop()})}
 const _r=window.render;let _pl=lang;window.render=function(){_r.apply(this,arguments);try{if(lang!==_pl){_pl=lang;CL="";L=lang;micL="";labels();if(greeted&&!talked())freshChat();save()}else labels()}catch(e){}}}
function start(){if(typeof U==="undefined"||!U.length||typeof S==="undefined"||!S){return setTimeout(start,250)}build();hook();window.DujCopilot={ask:t=>{toggle(1);ask(t)},answer:t=>{try{spotStop(1)}catch(e){}return answer(t)},open:()=>toggle(1),close:()=>toggle(0)}}
start();
})();

/* Keep the assistant's short answer bubble above the plot card: measure the card and publish its real height
   (the bubble used a fixed 400px guess, so a taller card covered the answer). */
(function(){const c=document.getElementById("card");if(!c)return;const R=document.documentElement;
 function set(){if(!document.body.classList.contains("sel")){R.style.removeProperty("--copC");return}
  const r=c.getBoundingClientRect(),vh=window.innerHeight||0;if(!r.height||!vh)return;
  const pk=document.getElementById("copPk"),p=pk&&pk.getBoundingClientRect(),docked=r.bottom>=vh-40,
   side=p&&p.width?(p.left<r.right&&p.right>r.left):true;
  const used=(docked||side)?Math.max(0,vh-r.top):112,h=Math.min(Math.round(used),Math.max(120,vh-150));R.style.setProperty("--copC",h+"px")}
 window.addEventListener("duj-peek",()=>setTimeout(set,30));
 try{new MutationObserver(()=>{set();setTimeout(set,350);setTimeout(set,700)}).observe(document.body,{attributes:true,attributeFilter:["class"]})}catch(e){}
 try{window.ResizeObserver&&new ResizeObserver(set).observe(c)}catch(e){}
 addEventListener("resize",set);
})();
