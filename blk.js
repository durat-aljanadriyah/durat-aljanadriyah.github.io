window.dujEl=window.dujEl||function(e){var t=e&&e.target;return t&&t.nodeType===1?t:(t&&t.parentElement)||document.documentElement};/* waveU W2: an event target is not always an element (document, window, text) */
/* Durat Al Janadriyah · block mode for the masterplan (YOVI)
   - "Plots | Blocks" switch; in block mode the map paints whole blocks with a number pill each
   - search by plot or block ("12", "ب12", "b12", "بلوك 12")
   - block card: summary, mini plan, its plots, share link + one-page block brochure (PDF / image) */
(function () {
"use strict";
const AR = () => lang === "ar", tx = (a, e) => AR() ? a : e;
const f0 = v => new Intl.NumberFormat("en-US", { maximumFractionDigits: Number.isInteger(v) || v >= 1000 ? 0 : 2 }).format(v);
const BL = () => { const m = {}; for (const u of U) { const b = u.x && u.x.b; if (b == null) continue; (m[b] = m[b] || []).push(u) } for (const b in m) m[b].sort((a, c) => a.n - c.n); return m };
let BM = null; const blocks = () => BM || (BM = BL());
window.BLK_MODE = false; window.__bsel = null; window.__bh = null;

/* ---------- styles ---------- */
const css = document.createElement("style"); css.textContent = `
#modeSw{position:fixed;z-index:25;display:flex;gap:3px;padding:3px;height:40px;box-sizing:border-box;border-radius:14px;background:rgba(11,31,47,.82);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 8px 24px -10px #000,inset 0 0 0 1px rgba(235,239,246,.14)}
#modeSw button{all:unset;cursor:pointer;padding:0 13px;height:34px;border-radius:11px;font-size:12px;font-weight:600;color:#c6d2dc;white-space:nowrap;display:flex;align-items:center;gap:6px}
#modeSw button svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#modeSw button[aria-pressed=true]{background:#EBEFF6;color:#0E1F2F}
#bcard{position:fixed;z-index:40;top:84px;bottom:86px;inset-inline-start:16px;width:min(380px,calc(100vw - 24px));display:flex;flex-direction:column;border-radius:18px;background:#0E1F2F;color:#EBEFF6;box-shadow:0 30px 70px -20px #000,inset 0 0 0 1px rgba(235,239,246,.12);transform:translateX(calc(var(--dir,1) * 24px));opacity:0;pointer-events:none;transition:opacity .25s,transform .35s cubic-bezier(.2,.9,.2,1);overflow:hidden}
#bcard{--dir:-1}[dir=rtl] #bcard{--dir:1}
@media (min-width:861px) and (max-width:1180px){#bcard{bottom:142px}}
#bcard .kf .w,#bcard .kf .pr{grid-column:1/-1}#bcard .kf small{font-size:12px;font-weight:400;color:#a9b8c4}#bcard .val{margin:2px 0 12px}#bcard .val b{display:block;font-size:26px;font-weight:700;line-height:1.35;color:#fff}#bcard .val small{font-size:13px;font-weight:400;color:#a9b8c4}#bcard .val>span{display:block;font-size:13px;line-height:1.6;color:#a9b8c4}#bcard .val .alltx strong{font-weight:700;color:#e6ebee;white-space:nowrap}#bcard .pls .pp{display:block;margin-top:2px;font-size:12px;font-weight:600;color:#dfe7ee}
@media (min-width:600px) and (max-width:860px){#bcard .pls{grid-template-columns:repeat(6,1fr)!important}#bcard .kf{grid-template-columns:repeat(auto-fit,minmax(110px,1fr))!important}#bcard .kf .w{grid-column:auto!important}#bcard .plan{max-width:560px;margin-inline:auto}}
#bcard.on{opacity:1;transform:none;pointer-events:auto}
#bcard .hd{position:relative;padding:16px 18px 14px;background:#0E1F2F;border-bottom:2px solid #FEA470}
#bcard .hd::after{content:"";position:absolute;left:0;right:0;bottom:-12px;height:10px;background:url(img/fence_h.png) center/auto 100% repeat-x;opacity:.35}
#bcard .eb{font-size:12px;font-weight:600;color:#FEA470;display:flex;align-items:center;gap:7px}
#bcard .eb i{width:7px;height:7px;background:#FEA470;transform:rotate(45deg)}
#bcard h3{margin:2px 0 0;font-size:34px;font-weight:700;line-height:1.1}
#bcard .uses{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:6px;font-size:12px;color:#c6d2dc}
#bcard .uses span{display:flex;align-items:center;gap:6px}#bcard .uses i{width:9px;height:9px;border-radius:50%}
#bcard .tb{position:absolute;top:14px;inset-inline-end:14px;display:flex;gap:6px}
#bcard .tb button{all:unset;cursor:pointer;width:34px;height:34px;border-radius:11px;background:rgba(235,239,246,.1);display:grid;place-items:center;color:#EBEFF6}
#bcard .tb button:hover{background:rgba(235,239,246,.18)}
#bcard .tb svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#bcard .bd{flex:1;overflow:auto;padding:18px 16px 16px;scrollbar-width:thin}
#bcard .plan{border-radius:14px;overflow:hidden;background:#1b3042}
#bcard .plan canvas{display:block;width:100%;height:auto}
#bcard .kf{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:12px}
#bcard .kf div{padding:10px 12px;border-radius:12px;background:rgba(235,239,246,.06);box-shadow:inset 0 0 0 1px rgba(235,239,246,.08)}
#bcard .kf b{display:block;font-size:16px;font-weight:700;direction:ltr;text-align:left}[dir=rtl] #bcard .kf b{text-align:right}#bcard .kf span{display:block;text-align:start}
#bcard .kf span{font-size:12px;color:#a9b8c4}
#bcard .sh{margin:16px 2px 8px;font-size:12px;font-weight:600;color:#c6d2dc;display:flex;justify-content:space-between}
#bcard .pls{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
#bcard .pls button{all:unset;cursor:pointer;position:relative;padding:8px 9px 7px;border-radius:10px;background:rgba(235,239,246,.07);box-shadow:inset 0 0 0 1px rgba(235,239,246,.08)}
#bcard .pls button:hover{background:rgba(235,239,246,.14)}
#bcard .pls b{display:block;font-size:16px;font-weight:700}
#bcard .pls small{font-size:12px;color:#a9b8c4}
#bcard .pls em{position:absolute;top:8px;inset-inline-end:8px;display:flex;gap:3px}
#bcard .pls em i{width:8px;height:8px;border-radius:50%}
#bcard .pls .st{position:absolute;bottom:8px;inset-inline-end:8px;width:7px;height:7px;border-radius:50%}
#bcard .ft{padding:12px 16px 14px;border-top:1px solid rgba(235,239,246,.1);display:flex;gap:8px}
#bcard .ft button{all:unset;cursor:pointer;flex:1;text-align:center;padding:11px 10px;border-radius:12px;font-size:13px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:8px}
#bcard .ft .p{background:#FEA470;color:#0E1F2F}#bcard .ft .s{background:rgba(235,239,246,.1);color:#EBEFF6}
#bcard .ft svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#bcard .lg{display:flex;gap:14px;margin-top:8px;font-size:12px;color:#a9b8c4}#bcard .lg span{display:flex;align-items:center;gap:5px}#bcard .lg i{width:8px;height:8px;border-radius:50%}
@media (max-width:860px){#bcard{top:auto;bottom:0;inset-inline-start:0;width:100vw;max-height:72vh;border-radius:20px 20px 0 0;transform:translateY(30px)}#bcard.on{transform:none}#bcard .pls{grid-template-columns:repeat(4,1fr)}}
body.bcon #wb{display:none!important}
#bcard.min .bd,#bcard.min .ft{display:none}#bcard.min{max-height:none}@media (min-width:861px){#bcard.min{bottom:auto}}#bcard .more{display:none;margin-top:8px;font-size:12px;color:#FEA470;font-weight:600}#bcard.min .more{display:block}#bcard.min .hd{cursor:pointer;border-bottom:0}#bcard.min .hd::after{display:none}
@media (max-width:860px){body.bcon #copB,body.bcon #zNav,body.bcon #ctrl,body.bcon #cmp,body.bcon #bar{opacity:0!important;pointer-events:none!important}}
body.blkmode .zl{display:none!important}
@media (max-width:860px){.hdr a.home.lock,.hdr a.home{height:40px!important;min-height:0!important;padding-block:0!important}.hdr a.home img,.hdr a.home .logo{max-height:26px!important;width:auto!important}}
body.blkmode .am{visibility:hidden!important;pointer-events:none!important}
@media (max-width:860px){.hdr a.home,#vBtn,#sForm,.hdr .lang{height:40px!important;min-height:40px!important;box-sizing:border-box!important;align-self:center!important}.hdr{align-items:center!important}}

`; document.head.appendChild(css);

const I = {
  plot: '<rect x="4" y="4" width="16" height="16" rx="2"/>',
  blk: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', share: '<path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
  pdf: '<path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M14 3v5h5"/>', fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'
};
const sv = k => `<svg viewBox="0 0 24 24">${I[k]}</svg>`;

/* ---------- mode switch ---------- */
const sw = document.createElement("div"); sw.id = "modeSw"; sw.setAttribute("role", "group");
function swDraw() { sw.innerHTML = `<button type="button" data-m="plot" aria-pressed="${!BLK_MODE}">${sv("plot")}${tx("القطع", "Plots")}</button><button type="button" data-m="blk" aria-pressed="${BLK_MODE}">${sv("blk")}${tx("البلوكات", "Blocks")}</button>` }
function swPos() { const f = document.getElementById("sForm"); if (!f) return; const r = f.getBoundingClientRect(); if (!r.width) { sw.style.display = "none"; return } sw.style.display = ""; const h = sw.offsetHeight || 36;
  /* sits on the search row, beside the box (on phones: just under it) */
  if (innerWidth <= 860) { const hd = document.querySelector(".hdr"), hr = hd ? hd.getBoundingClientRect() : r; sw.style.top = (hr.bottom + 8) + "px"; if (AR()) { sw.style.right = (innerWidth - hr.right) + "px"; sw.style.left = "auto" } else { sw.style.left = hr.left + "px"; sw.style.right = "auto" } return }
  sw.style.top = (r.top + (r.height - h) / 2) + "px"; if (r.left < innerWidth / 2) { sw.style.left = (r.right + 10) + "px"; sw.style.right = "auto" } else { sw.style.right = (innerWidth - r.left + 10) + "px"; sw.style.left = "auto" } }
sw.addEventListener("click", e => { const b = dujEl(e).closest("[data-m]"); if (!b) return; setMode(b.dataset.m === "blk") });
function setMode(on) { BLK_MODE = window.BLK_MODE = !!on; swDraw(); if (!on) closeCard(); else if (typeof sel !== "undefined" && sel) deselect(); document.body.classList.toggle("blkmode", BLK_MODE); try { window.fMode && fMode(BLK_MODE) } catch (e) { console.warn(e) } lastV = ""; frame(); try { const q = new URLSearchParams(location.search); if (on) q.set("by", "block"); else { q.delete("by"); q.delete("block") } history.replaceState(null, "", "?" + q) } catch (e) { } }
window.blkSetMode = setMode;

/* ---------- map painting (called from mp.js draw) ---------- */
window.blkDraw = function (ctx, dpr, W, H, k, px) {
  /* the map keeps exactly the plot-mode look; blocks only add a fine outline, a label and the hover / selection state */
  const BO = (S && S.bo) || {}, selB = window.__bsel, hB = window.__bh, BMx = blocks();
  const path = b => { const P = new Path2D(); (BO[b] ? BO[b].o : []).forEach(r => { r.forEach((q, i) => i ? P.lineTo(q[0], q[1]) : P.moveTo(q[0], q[1])); P.closePath() }); return P };
  ctx.save(); ctx.setTransform(k, 0, 0, k, view.x * dpr, view.y * dpr); ctx.lineJoin = "round";
  if (selB != null && BO[selB]) { const Vp = new Path2D(); const vx0 = -view.x / view.s / IW, vy0 = -view.y / view.s / IW; Vp.rect(vx0 - .05, vy0 - .05, W / view.s / IW + .1, H / view.s / IW + .1); Vp.addPath(path(selB)); ctx.globalAlpha = .42; ctx.fillStyle = "#06121a"; ctx.fill(Vp, "evenodd"); ctx.globalAlpha = 1 }
  for (const b in BO) { const on = +b === selB, hot = +b === hB, P = path(b);
    if (on || hot) { /* no extra tint over the land-use colours: a clean double outline only */ ctx.globalAlpha = 1; ctx.lineWidth = px * (on ? 4.2 : 3.4); ctx.strokeStyle = "#0E1F2F"; ctx.stroke(P); ctx.lineWidth = px * (on ? 2.2 : 1.8); ctx.strokeStyle = on ? "#FEA470" : "#ffffff"; ctx.stroke(P);
      if (on && window.__bflash) { const t = (performance.now() - window.__bflash - 650) / 1250; if (t > 0 && t < 1) { const e = Math.sin(t * Math.PI); ctx.globalAlpha = .55 * e; ctx.lineWidth = px * (4 + 10 * e); ctx.strokeStyle = "#FEA470"; ctx.stroke(P); ctx.globalAlpha = .18 * e; ctx.fillStyle = "#FEA470"; ctx.fill(P); ctx.globalAlpha = 1 } } }
    else { ctx.globalAlpha = .7; ctx.lineWidth = px * 1.5; ctx.strokeStyle = "#ffffff"; ctx.stroke(P); ctx.globalAlpha = 1 } }
  ctx.restore();
  /* labels: centred on each block and turned along its long side */
  ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.textAlign = "center"; ctx.textBaseline = "middle"; const ff = getComputedStyle(document.body).fontFamily; const placed = [];
  const order = Object.keys(BO).sort((a, b) => (+b === selB) - (+a === selB) || (+b === hB) - (+a === hB));
  for (const b of order) { const o = BO[b], on = +b === selB, hot = +b === hB; const x = o.c[0] * IW * view.s + view.x, y = o.c[1] * IW * view.s + view.y; if (x < -60 || y < -40 || x > W + 60 || y > H + 40) continue;
    const Lp = o.L * IW * view.s, Wp = o.W * IW * view.s;
    /* every block always shows its number (no pop-in / pop-out while zooming): size follows the block smoothly */
    const fs = 13; ctx.font = `700 ${fs}px ${ff}`;   /* one size for every block, on every device */
    const lab = on || hot ? tx(`بلوك ${b}`, `Block ${b}`) : String(b), w = on || hot ? ctx.measureText(lab).width + 22 : 34, h = 24, KB = BO[2] || BO[3], a = (KB ? KB.a : o.a) * Math.PI / 180; /* every number reads the same way: along Khurais Road */
    ctx.save(); if (!on && !(U.length && (BMx[b] || []).some(u => u.on))) ctx.globalAlpha = .28;   /* a block the filters leave out steps back */ ctx.translate(x, y); ctx.rotate(a);
    /* the project glass capsule: translucent navy body, light rim and top sheen; hover / selection turns to frosted light glass */
    const rr = h / 2, lit = on || hot;
    ctx.shadowColor = "rgba(3,12,20,.45)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, rr);
    const gb = ctx.createLinearGradient(0, -h / 2, 0, h / 2); if (lit) { gb.addColorStop(0, "rgba(246,249,252,.96)"); gb.addColorStop(1, "rgba(214,224,232,.92)") } else { gb.addColorStop(0, "rgba(28,56,80,.72)"); gb.addColorStop(1, "rgba(11,31,47,.78)") }
    ctx.fillStyle = gb; ctx.fill(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.lineWidth = lit ? (on ? 1.6 : 1.1) : 1; ctx.strokeStyle = on ? "#FEA470" : lit ? "rgba(255,255,255,.9)" : "rgba(214,224,232,.38)"; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2 + 1.5, -h / 2 + 1.2, w - 3, h * .42, [rr - 1.5, rr - 1.5, 3, 3]); ctx.fillStyle = lit ? "rgba(255,255,255,.55)" : "rgba(235,239,246,.12)"; ctx.fill(); ctx.restore();
    ctx.fillStyle = lit ? "#0E1F2F" : "#F2F5F8"; ctx.fillText(lab, 0, 1); ctx.restore() }
  ctx.restore();
};

/* ---------- block card ---------- */
const card = document.createElement("div"); card.id = "bcard"; card.setAttribute("role", "dialog"); card.setAttribute("aria-label", "Block");
function closeCard() { card.classList.remove("on"); document.body.classList.remove("bcon"); window.__bsel = null; lastV = ""; frame(); try { const q = new URLSearchParams(location.search); q.delete("block"); history.replaceState(null, "", "?" + q) } catch (e) { } }
window.blkClose = closeCard;
async function fillCard(b) {
  const L = blocks()[b] || [], ar = AR(); if (!L.length) return;
  const uses = [...new Set(L.map(u => u.ty))], aa = L.map(u => u.area), av = L.filter(u => u.st === "a").length, pp = (window.DUJ_PRICES === false ? [] : L.filter(u => u.price > 0 && u.st !== "s").map(u => u.price)), pmn = pp.length ? Math.min(...pp) : 0, pmx = pp.length ? Math.max(...pp) : 0, f0p = v => Math.round(v).toLocaleString("en-US"), hd = L.filter(u => u.head).length, isl = L.filter(u => u.isl).length, cr = L.filter(u => u.corner && !u.head).length, th = L.filter(u => u.land && !u.head && !u.corner).length, el = L.filter(u => u.x && u.x.el && u.x.el.length).length;
  card.dir = ar ? "rtl" : "ltr"; card.setAttribute("aria-label", tx("بلوك", "Block") + " " + b);
  /* the block's figures. The price is per plot, from the cheapest to the dearest, and says so (owner, 23 Dec 2026: «what is this price?») */
  const kf = (v, l, w) => `<div${w ? ` class="${w}"` : ""}><b class="num">${v}</b><span>${l}</span></div>`, n1 = f0(Math.round(aa.reduce((x, y) => x + y, 0) * 100) / 100);
  const KF = [kf(L.length, tx("عدد القطع", "Plots")), kf(av, tx("متاحة", "Available")), kf(n1, tx("إجمالي مساحة البلوك م²", "Total block area m²")), ...(L.length > 1 ? [kf(`${f0(Math.min(...aa))}–${f0(Math.max(...aa))}`, tx("مساحة القطعة الواحدة م²", "Area of one plot m²"))] : []),
    kf(L.length > 1 ? `${L[0].n}–${L[L.length - 1].n}` : L[0].n, L.length > 1 ? tx("أرقام القطع", "Plot numbers") : tx("رقم القطعة", "Plot number")),
    ...(isl ? [kf(isl, tx("قطعة كاملة البلوك", "Whole-block plot"))] : []), ...(hd ? [kf(hd, tx(hd === 1 ? "رأس بلوك" : "رؤوس بلوك", hd === 1 ? "Block head" : "Block heads"))] : []), ...(cr ? [kf(cr, tx("قطع زاوية", "Corner plots"))] : []), ...(th ? [kf(th, tx("على شارعين متقابلين", "Streets front and back"))] : []), ...(el ? [kf(el, tx("عليها محطة كهرباء", "With electricity station"))] : [])];
  if (KF.length % 2) KF[KF.length - 1] = KF[KF.length - 1].replace("<div>", '<div class="w">');
  if (pp.length && L.length > 1) KF.push(kf(`<bdi dir="${ar ? "rtl" : "ltr"}">${pmn === pmx ? f0p(pmn) : tx(`من ${f0p(pmn)} إلى ${f0p(pmx)}`, `${f0p(pmn)} to ${f0p(pmx)}`)} <small>${tx("ر.س", "SAR")}</small></bdi>`, L.length > 1 ? tx("سعر القطعة الواحدة في البلوك (قيمة الأرض، دون الضريبة والسعي)", "Price of one plot in this block (land price, before tax and brokerage)") : tx("سعر القطعة (قيمة الأرض، دون الضريبة والسعي)", "Plot price (land price, before tax and brokerage)"), "pr"));
  /* the whole block's value comes first, before the range of one plot (owner, 24 Dec 2026) */
  { const v = DujPlot.blockValue(L), m = x => window.DUJ_PRICING ? window.DUJ_PRICING.money(x) : f0p(x), am = x => `<bdi dir="${ar ? "rtl" : "ltr"}">${m(x)} <small>${tx("ر.س", "SAR")}</small></bdi>`;
    var VAL = !v ? "" : `<div class="val"><b class="num">${am(v.land)}</b><span>${DujPlot.blockValueLabel(v)}</span>${v.total != null ? `<span class="alltx">${tx("الإجمالي شامل الضريبة والسعي:", "Total with tax and brokerage:")} <strong>${am(v.total)}</strong></span>` : ""}</div>` }
  card.innerHTML = `<div class="hd"><div class="eb"><i></i>${tx("البلوك · المرحلة الأولى", "Block · Phase 1")}</div><h3 class="num">${tx("بلوك", "Block")} ${b}</h3>
    <div class="uses">${uses.map(t => `<span><i style="background:${DUJ_LU[t]}"></i>${({V:["أراضي فلل سكنية","Villa plots"],M:["أراض سكنية تجارية","Residential-commercial plots"],C:["أراض تجارية","Commercial plots"],X:["أرض مجمع تجاري","Commercial complex plot"]})[t][AR()?0:1]}</span>`).join("")}</div>
    <div class="more">${tx("عرض تفاصيل البلوك", "Show block details")}</div><div class="tb"><button data-a="share" aria-label="${tx("مشاركة", "Share")}">${sv("share")}</button><button data-a="x" aria-label="${tx("إغلاق", "Close")}">${sv("x")}</button></div></div>
    <div class="bd">${VAL}<div class="plan"><div class="fzload" style="height:200px"></div></div>
    <div class="kf">${KF.join("")}</div>
    <div class="sh"><span>${pp.length ? tx("قطع البلوك وأسعارها (قيمة الأرض، ر.س)", "Plots and their prices (land price, SAR)") : tx("قطع البلوك", "Plots in this block")}</span><span class="num">${L.length}</span></div>
    <div class="pls">${L.map(u => `<button data-p="${u.n}"><b class="num">${u.n}</b><small><bdi dir="${ar ? "rtl" : "ltr"}">${f0(u.area)} ${tx("م²", "m²")}</bdi></small>${window.DUJ_PRICES !== false && u.price > 0 && u.st !== "s" ? `<span class="pp num">${window.DUJ_PRICING ? window.DUJ_PRICING.money(Math.round(u.price)) : f0p(u.price)}</span>` : ""}<em>${u.head ? '<i style="background:#FEA470"></i>' : u.corner ? '<i style="background:#9FD0FF"></i>' : ""}${u.x && u.x.el && u.x.el.length ? '<i style="background:#FFC94A"></i>' : ""}</em><span class="st" style="background:${ST[u.st]}"></span></button>`).join("")}</div>
    <div class="lg">${hd ? `<span><i style="background:#FEA470"></i>${tx("رأس بلوك", "Block head")}</span>` : ""}${cr ? `<span><i style="background:#9FD0FF"></i>${tx("زاوية", "Corner")}</span>` : ""}<span><i style="background:#FFC94A"></i>${tx("محطة كهرباء", "Electricity station")}</span><span><i style="background:${ST.a}"></i>${tx("متاحة", "Available")}</span></div></div>
    <div class="ft"><button class="p" data-a="pdf">${sv("pdf")}${tx("دليل البلوك PDF", "Block guide PDF")}</button><button class="s" data-a="fit">${sv("fit")}${tx("على المخطط", "On the map")}</button></div>`;
  try { await DujPlot.load(); const W = 344, H = 210, dpr = Math.min(3, devicePixelRatio || 1), cv = document.createElement("canvas"); cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext("2d"); c.scale(dpr, dpr);
    DujPlot.blockDraw(c, b, 0, 0, W, H, getComputedStyle(document.body).fontFamily, { dark: true, r: 0, pad: 16, maxFs: 20 }); const pl = card.querySelector(".plan"); pl.innerHTML = ""; pl.appendChild(cv) } catch (e) { console.warn(e) }
}
card.addEventListener("click", e => { const a = dujEl(e).closest("[data-a]"), p = dujEl(e).closest("[data-p]"); const b = window.__bsel;
  if (p) { const n = +p.dataset.p; closeCard(); setMode(false); setTimeout(() => select(n, { from: "block" }), 60); return }
  if (!a) return; const k = a.dataset.a;
  if (k === "x") return closeCard();
  if (k === "share" || k === "pdf") { window.track && track("block_share", { block: b }); return DujPlot.shareBlock(b) }
  if (k === "fit") { card.classList.add("min"); return setTimeout(() => { fitBlock(b); flashBlock() }, 60) } });
card.addEventListener("click", e => { if (card.classList.contains("min") && dujEl(e).closest(".hd") && !dujEl(e).closest("[data-a]")) { card.classList.remove("min"); setTimeout(() => fitBlock(window.__bsel), 60) } });

function fitBlock(b) { const L = (blocks()[b] || []).filter(u => u.p && u.bb); if (!L.length) return; let a = 1e9, c = 1e9, d = -1e9, e = -1e9; L.forEach(u => { a = Math.min(a, u.bb[0]); c = Math.min(c, u.bb[1]); d = Math.max(d, u.bb[2]); e = Math.max(e, u.bb[3]) });
  const { w, h } = vp(), mn = card.classList.contains("min"), cardW = card.classList.contains("on") && !mn && innerWidth > 860 ? 400 : 0, top0 = mn && innerWidth > 860 ? Math.max(84, card.getBoundingClientRect().bottom + 12) : 84, bottom = innerWidth <= 860 && card.classList.contains("on") ? card.getBoundingClientRect().height + 10 : 90, aw = w - cardW - 80, ah = h - top0 - bottom - 30;
  let s = Math.min(aw / ((d - a) * IW), ah / ((e - c) * IW)) * .9; s = Math.max(minS, Math.min(maxS * .9, s));
  const cx = (a + d) / 2 * IW, cy = (c + e) / 2 * IW, ar = AR(); const sx = cardW ? (ar ? aw / 2 + 40 : cardW + aw / 2 + 40) : w / 2, sy = top0 + ah / 2 + 15;
  go({ s, x: sx - cx * s, y: sy - cy * s }, 900) }

function flashBlock() { const t0 = performance.now(); window.__bflash = t0; const tick = () => { lastV = ""; frame(); if (performance.now() - t0 < 1900 && window.__bflash === t0) requestAnimationFrame(tick); else { window.__bflash = 0; lastV = ""; frame() } }; setTimeout(() => requestAnimationFrame(tick), 650) }
window.blkSelect = async function (b, o = {}) {
  b = +b; const L = blocks()[b]; if (!L || !L.length) { const m = tx(`البلوك ${b} ليس ضمن المطروح في المرحلة الأولى. اكتب رقم بلوك آخر أو تصفح المخطط.`, `Block ${b} is not among the plots released in Phase 1. Try another block number or browse the plan.`); (o.from === "link" && window.dujLinkNote ? window.dujLinkNote : toast)(m); return }
  { const n = document.getElementById("toast"); n && n.classList.contains("stay") && n.classList.remove("on", "stay") }   // an earlier «not released» message does not stay over a good answer
  if (!BLK_MODE) setMode(true);
  if (typeof sel !== "undefined" && sel) deselect();
  try { const f = document.getElementById("fp"); if (f && !f.classList.contains("hide") && typeof fp === "function") fp(false) } catch (e) { }   /* filters and the block card never share the screen */
  /* the view that holds most of the block's plots */
  if (!L.some(u => u.p)) { const cnt = {}; L.forEach(u => { if (u.v) cnt[u.v] = (cnt[u.v] || 0) + 1 }); const v = Object.keys(cnt).sort((a, c) => cnt[c] - cnt[a])[0]; if (v && v !== VW) { await setView(v); await new Promise(r => setTimeout(r, 250)) } }
  window.__bsel = b; window.track && track("block_view", { block: b, from: o.from || "map" });
  await fillCard(b); card.classList.remove("min"); card.classList.add("on"); document.body.classList.add("bcon"); fitBlock(b); lastV = ""; frame();
  try { const q = new URLSearchParams(location.search); q.set("block", b); q.set("by", "block"); q.delete("plot"); q.set("view", VW); history.replaceState(null, "", "?" + q) } catch (e) { }
};

/* ---------- search: plots and blocks ---------- */
function parseQ(v) { const s = (v || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).trim(); const n = parseInt(s.replace(/\D/g, ""), 10); const isB = /^(ب|b|بلوك|block|blk)/i.test(s.replace(/\s+/g, "")); return { n, isB } }
function addBlockSug() { const sIn = document.getElementById("sIn"), sug = document.getElementById("sug"); if (!sIn || !sug) return; const { n, isB } = parseQ(sIn.value); if (!n) return; const B = blocks();
  const keys = Object.keys(B).map(Number).filter(b => String(b).startsWith(String(n))).sort((a, c) => a - c).slice(0, isB ? 6 : 2); if (!keys.length) return;
  const html = keys.map(b => `<button type="button" class="blk" data-blk="${b}"><i style="background:#FEA470"></i><b class="num">${tx("بلوك", "Block")} ${b}</b><span>${B[b].length} ${tx("قطعة", "plots")} · ${[...new Set(B[b].map(u => V[u.ty][lang]))].join(" · ")}</span><small></small></button>`).join("");
  if (isB) { sug.innerHTML = `<div class="sh">${tx("البلوكات", "Blocks")}</div>` + html; sug.classList.add("on") } else if (sug.classList.contains("on")) { const h = sug.querySelector(".sh"); if (h) h.insertAdjacentHTML("afterend", html) } }
document.addEventListener("input", e => { if (e.target && e.target.id === "sIn") setTimeout(addBlockSug, 0) }, true);
document.addEventListener("focusin", e => { if (e.target && e.target.id === "sIn") setTimeout(addBlockSug, 0) }, true);
document.addEventListener("pointerdown", e => { const b = e.target.closest && dujEl(e).closest("#sug [data-blk]"); if (!b) return; e.preventDefault(); e.stopPropagation(); const sIn = document.getElementById("sIn"); sIn.value = ""; document.getElementById("sug").classList.remove("on"); sIn.blur(); blkSelect(+b.dataset.blk, { from: "search" }) }, true);
document.addEventListener("submit", e => { if (!e.target || e.target.id !== "sForm") return; const sIn = document.getElementById("sIn"); const { n, isB } = parseQ(sIn.value); if (!n) return; if (isB || (BLK_MODE && !(/^\d+$/.test(sIn.value.trim()) && byN[n] && !blocks()[n]))) { if (isB || BLK_MODE) { e.preventDefault(); e.stopImmediatePropagation(); sIn.value = ""; sIn.blur(); blkSelect(n, { from: "search" }) } } }, true);

/* ---------- boot ---------- */
function boot() { if (typeof U === "undefined" || !U.length || !document.getElementById("sForm")) return setTimeout(boot, 300);
  document.body.appendChild(sw); document.body.appendChild(card); { const f = document.getElementById("fp"); if (f) new MutationObserver(() => { if (!f.classList.contains("hide") && card.classList.contains("on")) closeCard() }).observe(f, { attributes: true, attributeFilter: ["class"] }) } swDraw(); swPos(); addEventListener("resize", swPos); setInterval(swPos, 1500);
  /* language switch: everything this file drew is drawn again in the new language (switch, open suggestions, open block card) */
  new MutationObserver(() => { swDraw(); swPos(); const sg = document.getElementById("sug"); if (sg && sg.classList.contains("on")) { sg.classList.remove("on"); sg.innerHTML = "" } }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  const sIn = document.getElementById("sIn"); if (sIn) { sIn.setAttribute("inputmode", "text"); const ph = () => sIn.placeholder = tx("رقم القطعة أو البلوك (ب12)", "Plot or block no. (b12)"); ph(); new MutationObserver(ph).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] }) }
  const q = new URLSearchParams(location.search); const lk = window.DUJ_LINK ? DUJ_LINK.parse(location.search) : { plot: +q.get("plot") || 0, block: +q.get("block") || 0 }; const bq = lk.plot ? 0 : lk.block;
  if (!lk.plot && (q.get("by") === "block" || bq)) setMode(true); if (bq) setTimeout(() => blkSelect(bq, { from: "link" }), 1200) }
boot();
})();
