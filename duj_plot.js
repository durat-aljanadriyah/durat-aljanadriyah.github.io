/* Durat Al Janadriyah · plot module (YOVI)
   1) a stylised site plan of the plot from the approved plan 4068 geometry: the plot, its neighbours,
      the streets drawn as roads with their widths and names, walkways, parks, side dimensions, north arrow;
   2) plot insights computed from the inventory (never invented);
   3) a branded share sheet (PNG) carrying the plan, dimensions, streets, proximity and licence line. */
(function () {
"use strict";
const VER = (document.currentScript && (document.currentScript.src.match(/v=([\w.]+)/) || [])[1]) || "1";
const C = { bg: "#0B1F2F", road: "#16293a", roadEdge: "#2a4256", block: "#20384b", blockEdge: "#36536a", walk: "#26403a", park: "#2c4d3c", parkEdge: "#3f6b52", ink: "#EBEFF6", ink2: "#A8B2B6", ink3: "#6f8592", teal: "#467B83" };
const LU = { V: "#38c2b8", M: "#f0a64a", C: "#4f8cf5", X: "#b06cf2" };          /* land-use hues, shared with the map shells */
const LUD = { V: "#2f5f66", M: "#6d5d3a", C: "#3d5478", X: "#5a4678" };
window.DUJ_LU = LU;
let G = null, GP = null;
function load() {
  if (G) return Promise.resolve(G);
  return GP || (GP = fetch("mp/geo.json?v=" + VER).then(r => r.json()).then(j => {
    for (const k in j.plots) { const p = j.plots[k].p; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of p) { if (q[0] < a) a = q[0]; if (q[1] < b) b = q[1]; if (q[0] > c) c = q[0]; if (q[1] > d) d = q[1] } j.plots[k].bb = [a, b, c, d] }
    const bbz = z => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of z) { if (q[0] < a) a = q[0]; if (q[1] < b) b = q[1]; if (q[0] > c) c = q[0]; if (q[1] > d) d = q[1] } return [a, b, c, d] };
    j.pedB = j.ped.map(bbz); j.parkB = j.park.map(bbz); G = j; return j }));
}
const AR = () => (typeof lang !== "undefined" ? lang : document.documentElement.lang) === "ar";
const tx = (ar, en) => AR() ? ar : en;
/* a measure is a run of its own: number then unit, in the reading direction of the page (it read «م² 1,200») */
const UI = () => (document.documentElement.lang === "en" ? "\u2066" : "\u2067");
const fmt = (x, d = 0) => new Intl.NumberFormat("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }).format(x);
const FACEN = { N: ["North", "شمال"], NE: ["North-east", "شمال شرق"], E: ["East", "شرق"], SE: ["South-east", "جنوب شرق"], S: ["South", "جنوب"], SW: ["South-west", "جنوب غرب"], W: ["West", "غرب"], NW: ["North-west", "شمال غرب"] };
const USE = { V: ["Villa plot", "أرض فيلا سكنية"], M: ["Mixed-use plot", "أرض سكني تجاري"], C: ["Commercial plot", "أرض تجارية"], X: ["Commercial complex", "أرض مجمع تجاري"] };
const RN = { khurais: ["Khurais Road", "طريق خريص"], litani: ["Al-Litani Road", "طريق الليطاني"] };

/* ---------- geometry → primitives ---------- */
function prims(n, u, W, H) {
  const P = G.plots[String(n)]; if (!P) return null;
  const pts = P.p, E = P.e, N = pts.length;
  /* main frontage: widest street, then longest */
  let mi = -1, mw = -1, ml = -1;
  for (let i = 0; i < N; i++) { const e = E[i]; if (e[0] !== "s") continue; const a = pts[i], b = pts[(i + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]); const w = e[1] || 0; if (w > mw || (w === mw && L > ml)) { mw = w; ml = L; mi = i } }
  let rot = 0;
  if (mi >= 0) { const a = pts[mi], b = pts[(mi + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]); const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; rot = -Math.PI / 2 - Math.atan2(ny, nx) }
  const cs = Math.cos(rot), sn = Math.sin(rot);
  const R = q => [q[0] * cs - q[1] * sn, q[0] * sn + q[1] * cs];
  const rp = pts.map(R);
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of rp) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]) }
  const sz = Math.max(c - a, d - b), pad = Math.max(5, sz * .19, Math.min(mw > 0 ? mw : 12, 18) * .62 + 1.5);
  const cx = (a + c) / 2, cy = (b + d) / 2; let hw = (c - a) / 2 + pad, hh = (d - b) / 2 + pad;
  if (hw / hh < W / H) hw = hh * W / H; else hh = hw * H / W;
  const k = W / (2 * hw);
  const S = q => { const r = R(q); return [(r[0] - cx) * k + W / 2, (cy - r[1]) * k + H / 2] };   /* world (y up) → screen */
  const BG = "#1b3042", out = [];
  out.push({ t: "rect", fill: BG });
  const rad = Math.hypot(hw, hh) + 2, ccx = cx * cs + cy * sn, ccy = -cx * sn + cy * cs;
  const inWin = bb => !(bb[2] < ccx - rad || bb[0] > ccx + rad || bb[3] < ccy - rad || bb[1] > ccy + rad);
  G.park.forEach((z, i) => { if (inWin(G.parkB[i])) out.push({ t: "poly", p: z.map(S), fill: "#264536", stroke: "#2f5643", sw: .7 }) });
  G.ped.forEach((z, i) => { if (inWin(G.pedB[i])) out.push({ t: "poly", p: z.map(S), fill: "#22403a", stroke: "#2e5249", sw: .6 }) });
  const sp = pts.map(S);
  let gx = 0, gy = 0; sp.forEach(q => { gx += q[0]; gy += q[1] }); gx /= sp.length; gy /= sp.length;
  const nbl = [];
  for (const key in G.plots) { if (key === String(n)) continue; const Q = G.plots[key]; if (!inWin(Q.bb)) continue; const qp = Q.p.map(S); out.push({ t: "poly", p: qp, fill: "#223b4f", stroke: "#33526a", sw: .7 });
    if (/^\d+$/.test(key)) { let x = 0, y = 0, A2 = 0; qp.forEach((q, i) => { x += q[0]; y += q[1]; const r = qp[(i + 1) % qp.length]; A2 += q[0] * r[1] - r[0] * q[1] }); x /= qp.length; y /= qp.length; if (Math.abs(A2) / 2 > 1500 && x > 16 && x < W - 16 && y > 14 && y < H - 14) nbl.push({ t: "text", x, y, s: 9, fill: "#6f8a9b", txt: key, a: 0, w: 500 }) } }
  nbl.forEach(q => out.push(q));
  /* streets: a soft road band beside each street side, name written in the band (always outside the plot);
     side lengths written inside the plot along each side, numbers only */
  const lab = [], dims = [], bands = [];
  const inPoly = (x, y) => { let c = false; for (let a = 0, b = sp.length - 1; a < sp.length; b = a++) { const p = sp[a], q = sp[b]; if (((p[1] > y) != (q[1] > y)) && (x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0])) c = !c } return c };
  for (let i = 0; i < N; i++) {
    const e = E[i], A = sp[i], B = sp[(i + 1) % N], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 6) continue;
    const wa = pts[i], wb = pts[(i + 1) % N], WL = Math.hypot(wb[0] - wa[0], wb[1] - wa[1]);
    let ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, nx = uy, ny = -ux;
    const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
    if (inPoly(mx + nx * 3, my + ny * 3)) { nx = -nx; ny = -ny }   /* n points away from the plot */
    let ang = Math.atan2(uy, ux) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    if (L >= 22) dims.push({ t: "text", x: mx + nx * 9, y: my + ny * 9, s: 9.5, fill: "#cfd9e0", txt: fmt(WL, WL < 100 ? 2 : 1), a: ang, w: 600, halo: e[0] === "s" ? "#13243a" : "#223b4f" });
    if (e[0] === "s" && L >= 14) {
      const bw = Math.max(14, (e[1] || 12) * k);
      bands.push({ t: "poly", p: [A, B, [B[0] + nx * bw, B[1] + ny * bw], [A[0] + nx * bw, A[1] + ny * bw]], fill: "#13243a", stroke: "none", sw: 0 });
      const key = Math.round(nx * 3) + "," + Math.round(ny * 3); if (lab.some(z => z.key === key)) continue;
      const nm = e[2] && RN[e[2]] ? RN[e[2]][AR() ? 1 : 0] + "  ·  " : "", wtxt = e[1] ? tx(`شارع ${e[1]} م`, `${e[1]} m street`) : tx("شارع", "Street");
      const txt = nm + wtxt, tw = txt.length * 5.9, ar_ = ang * Math.PI / 180, hx = Math.abs(Math.cos(ar_)) * tw / 2 + Math.abs(Math.sin(ar_)) * 8 + 4, hy = Math.abs(Math.sin(ar_)) * tw / 2 + Math.abs(Math.cos(ar_)) * 8 + 4;
      let off = Math.max(27, Math.min(bw / 2, 40)); while (off > 22 && (my + ny * off > H - hy || my + ny * off < hy || mx + nx * off > W - hx || mx + nx * off < hx)) off -= 2; let lx = mx + nx * off, ly = my + ny * off;
      /* keep inside the sheet by sliding along the street, never into the plot */
      const sx = Math.max(hx, Math.min(W - hx, lx)) - lx, sy = Math.max(hy, Math.min(H - hy, ly)) - ly; const tdot = sx * ux + sy * uy; lx += ux * tdot; ly += uy * tdot;
      if (lx < hx - 2 || lx > W - hx + 2 || ly < hy - 2 || ly > H - hy + 2 || inPoly(lx, ly)) continue;
      lab.push({ key, t: "text", x: lx, y: ly, s: 10.5, fill: "#dfe6ea", txt, a: ang, w: 600, halo: "#13243a" });
    } else if ((e[0] === "w" || e[0] === "g") && L >= 14) {
      const key = "w" + Math.round(nx * 3) + "," + Math.round(ny * 3); if (lab.some(z => z.key === key)) continue;
      const half = Math.max(8, (e[1] || 6) * k / 2), lx = mx + nx * (half + 12), ly = my + ny * (half + 12);
      if (lx < 50 || lx > W - 50 || ly < 12 || ly > H - 12 || inPoly(lx, ly)) continue;
      lab.push({ key, t: "text", x: lx, y: ly, s: 9.5, fill: "#9fd0bd", txt: e[0] === "w" ? tx(`ممر مشاة ${e[1] || 6} م`, `${e[1] || 6} m walkway`) : tx("حديقة", "Park"), a: ang, w: 600, halo: BG });
    }
  }
  bands.forEach(q => out.splice(1, 0, q));
  /* the plot */
  out.push({ t: "poly", p: sp, fill: LU[u.ty] || "#EBEFF6", stroke: "#ffffff", sw: 1.8, shadow: 1 });
  /* electricity distribution stations (plan 4068 station schedule): drawn to scale, amber with a bolt */
  (G.el || []).forEach(z => { let a_ = 1e9, b_ = 1e9, c_ = -1e9, d_ = -1e9; z.forEach(q => { a_ = Math.min(a_, q[0]); b_ = Math.min(b_, q[1]); c_ = Math.max(c_, q[0]); d_ = Math.max(d_, q[1]) }); if (!inWin([a_, b_, c_, d_])) return;
    const zp = z.map(S); let x_ = 0, y_ = 0; zp.forEach(q => { x_ += q[0]; y_ += q[1] }); x_ /= zp.length; y_ /= zp.length; if (x_ < 4 || y_ < 4 || x_ > W - 4 || y_ > H - 4) return;
    out.push({ t: "poly", p: zp, fill: "#FFC94A", stroke: "#0B1F2F", sw: 1.1 }); out.push({ t: "bolt", x: x_, y: y_, s: Math.max(5, Math.min(9, Math.min(...[0, 1].map(i => Math.hypot(zp[i + 1][0] - zp[i][0], zp[i + 1][1] - zp[i][1]))) * .8)) }) });
  dims.forEach(q => out.push(q));
  lab.forEach(q => out.push(q));
  /* number + area, sized to the plot */
  let mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9; sp.forEach(q => { mnx = Math.min(mnx, q[0]); mxx = Math.max(mxx, q[0]); mny = Math.min(mny, q[1]); mxy = Math.max(mxy, q[1]) });
  const fit = Math.min(mxx - mnx, mxy - mny), ns = Math.max(11, Math.min(19, fit / 3.2));
  out.push({ t: "text", x: gx, y: gy - ns * .45, s: ns, fill: "#0B1F2F", txt: String(n), a: 0, w: 700 });
  out.push({ t: "text", x: gx, y: gy + ns * .6, s: Math.max(9, ns * .6), fill: "#0B1F2F", op: .8, txt: `${UI()}${fmt(u.area, Number.isInteger(u.area) || u.area >= 1000 ? 0 : 2)} ${tx("م²", "m²")}\u2069`, a: 0, w: 600 });
  const na = -(rot + (G.north || 0) * Math.PI / 180);
  out.push({ t: "north", x: W - 20, y: 22, a: na * 180 / Math.PI });
  return out;
}

/* ---------- renderers ---------- */
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
function toSVG(ps, W, H, font) {
  const f1 = v => (+v).toFixed(1);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" style="display:block;font-family:${font || "inherit"}" direction="${AR() ? "rtl" : "ltr"}"><defs><filter id="pgs" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="1.5" stdDeviation="2.5" flood-color="#000" flood-opacity=".45"/></filter></defs>`;
  for (const p of ps) {
    if (p.t === "rect") s += `<rect width="${W}" height="${H}" fill="${p.fill}"/>`;
    else if (p.t === "poly") s += `<polygon points="${p.p.map(q => f1(q[0]) + "," + f1(q[1])).join(" ")}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.sw}" stroke-linejoin="round"${p.shadow ? ' filter="url(#pgs)"' : ""}/>`;
    else if (p.t === "line") s += `<line x1="${f1(p.p[0][0])}" y1="${f1(p.p[0][1])}" x2="${f1(p.p[1][0])}" y2="${f1(p.p[1][1])}" stroke="${p.stroke}" stroke-width="${p.sw}"${p.dash ? ` stroke-dasharray="${p.dash}"` : ""} stroke-linecap="round"/>`;
    else if (p.t === "text") s += `<text x="${f1(p.x)}" y="${f1(p.y)}" font-size="${p.s}" font-weight="${p.w || 500}" fill="${p.fill}"${p.op ? ` fill-opacity="${p.op}"` : ""} text-anchor="middle" dominant-baseline="central"${p.halo ? ` stroke="${p.halo}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"` : ""}${p.ls ? ` letter-spacing="${p.ls}"` : ""} transform="rotate(${f1(p.a)} ${f1(p.x)} ${f1(p.y)})">${esc(p.txt)}</text>`;
    else if (p.t === "north") s += `<g transform="translate(${p.x} ${p.y})"><circle r="12" fill="#1b3042" stroke="#4f6a7d" stroke-width=".8"/><g transform="rotate(${f1(p.a)})"><path d="M0 -8.5 L3.6 4 L0 2 L-3.6 4 Z" fill="#EBEFF6"/></g><text y="0" font-size="7.5" font-weight="700" fill="#0B1F2F" text-anchor="middle" dominant-baseline="central" transform="rotate(${f1(p.a)}) translate(0 -2.5) rotate(${f1(-p.a)})">N</text></g>`;
    else if (p.t === "bolt") s += `<path transform="translate(${f1(p.x)} ${f1(p.y)}) scale(${(p.s / 10).toFixed(2)})" d="M1.5 -9 L-5 1.2 L-.6 1.2 L-1.5 9 L5 -1.2 L.6 -1.2 Z" fill="#0B1F2F"/>`;
    else if (p.t === "scale") s += `<g stroke="#9fb0ba" stroke-width=".9"><line x1="${p.x}" y1="${p.y}" x2="${f1(p.x + p.len)}" y2="${p.y}"/><line x1="${p.x}" y1="${p.y - 3}" x2="${p.x}" y2="${p.y + 3}"/><line x1="${f1(p.x + p.len)}" y1="${p.y - 3}" x2="${f1(p.x + p.len)}" y2="${p.y + 3}"/></g><text x="${f1(p.x + p.len + 6)}" y="${p.y}" font-size="9" fill="#9fb0ba" dominant-baseline="central" direction="ltr" text-anchor="start" unicode-bidi="plaintext">${esc(p.txt)}</text>`;
  }
  return s + "</svg>";
}
function toCanvas(ctx, ps, X, Y, sc, font, W, H) {
  ctx.save(); ctx.translate(X, Y); ctx.scale(sc, sc); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = AR() ? "rtl" : "ltr";
  const poly = p => { ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath() };
  for (const p of ps) {
    if (p.t === "rect") { ctx.fillStyle = p.fill; ctx.fillRect(0, 0, W, H) }
    else if (p.t === "poly") { poly(p.p); ctx.fillStyle = p.fill; if (p.shadow) { ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 5; ctx.shadowOffsetY = 1.5; ctx.fill(); ctx.restore() } else ctx.fill(); if (p.sw > 0 && p.stroke && p.stroke !== "none") { ctx.lineWidth = p.sw; ctx.strokeStyle = p.stroke; ctx.lineJoin = "round"; ctx.stroke() } }
    else if (p.t === "line") { ctx.beginPath(); ctx.moveTo(p.p[0][0], p.p[0][1]); ctx.lineTo(p.p[1][0], p.p[1][1]); ctx.setLineDash(p.dash ? p.dash.split(" ").map(Number) : []); ctx.lineWidth = p.sw; ctx.strokeStyle = p.stroke; ctx.lineCap = "round"; ctx.stroke(); ctx.setLineDash([]) }
    else if (p.t === "text") { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a * Math.PI / 180); ctx.font = `${p.w || 500} ${p.s}px ${font}`; if (p.halo) { ctx.lineWidth = 4; ctx.lineJoin = "round"; ctx.strokeStyle = p.halo; ctx.strokeText(p.txt, 0, 0) } ctx.globalAlpha = p.op || 1; ctx.fillStyle = p.fill; ctx.fillText(p.txt, 0, 0); ctx.restore() }
    else if (p.t === "north") { ctx.save(); ctx.translate(p.x, p.y); ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fillStyle = "#13243a"; ctx.fill(); ctx.strokeStyle = "#4f6a7d"; ctx.lineWidth = .8; ctx.stroke(); ctx.save(); ctx.rotate(p.a * Math.PI / 180); ctx.beginPath(); ctx.moveTo(0, -13.5); ctx.lineTo(3.4, -7.5); ctx.lineTo(-3.4, -7.5); ctx.closePath(); ctx.fillStyle = "#f6a770"; ctx.fill(); ctx.restore(); ctx.font = `700 9px ${font}`; ctx.fillStyle = "#EBEFF6"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("N", 0, .5); ctx.restore() }
    else if (p.t === "bolt") { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.s / 10, p.s / 10); ctx.beginPath(); ctx.moveTo(1.5, -9); ctx.lineTo(-5, 1.2); ctx.lineTo(-.6, 1.2); ctx.lineTo(-1.5, 9); ctx.lineTo(5, -1.2); ctx.lineTo(.6, -1.2); ctx.closePath(); ctx.fillStyle = "#0B1F2F"; ctx.fill(); ctx.restore() }
    else if (p.t === "scale") { ctx.strokeStyle = "#9fb0ba"; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.len, p.y); ctx.moveTo(p.x, p.y - 3); ctx.lineTo(p.x, p.y + 3); ctx.moveTo(p.x + p.len, p.y - 3); ctx.lineTo(p.x + p.len, p.y + 3); ctx.stroke(); ctx.save(); ctx.direction = "ltr"; ctx.textAlign = "left"; ctx.font = `500 9px ${font}`; ctx.fillStyle = "#9fb0ba"; ctx.fillText(p.txt, p.x + p.len + 6, p.y); ctx.restore() }
  }
  ctx.restore();
}

/* ---------- insights (from the inventory only) ---------- */
const IC = {
  size: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16M9 4v16"/>',
  front: '<path d="M3 20h18M6 20V9l6-5 6 5v11"/>', corner: '<path d="M4 20V4h16"/><path d="M8 20V8h12"/>',
  walk: '<circle cx="13" cy="4" r="2"/><path d="M11 21l2-7 3 3v5M9 9l3-2 3 4 3 1M9 9l-2 5"/>', park: '<path d="M12 22v-7M12 15a5 5 0 0 0 5-5 5 5 0 0 0-10 0 5 5 0 0 0 5 5z"/>',
  mosque: '<path d="M5 21V11a7 7 0 0 1 14 0v10M3 21h18M12 4V2"/>', road: '<path d="M5 21 9.5 3M19 21 14.5 3M12 4v2.5M12 10v3M12 16.5v3"/>',
  power: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>', block: '<rect x="3" y="7" width="6" height="10"/><rect x="9" y="7" width="6" height="10"/><rect x="15" y="7" width="6" height="10"/>'
};
let STATS = null;
function stats() {
  if (STATS) return STATS; STATS = {};
  const by = {}; U.forEach(x => { const k = x.ty + x.z; (by[k] = by[k] || []).push(x) });
  for (const k in by) { const L = by[k]; STATS[k] = { areas: L.map(x => x.area).sort((a, b) => a - b), fronts: L.map(x => x.x && x.x.d && x.x.d[0]).filter(Boolean).sort((a, b) => a - b) } }
  STATS.blocks = {}; U.forEach(x => { const b = x.x && x.x.b; if (b == null) return; (STATS.blocks[b] = STATS.blocks[b] || []).push(x.n) }); for (const b in STATS.blocks) STATS.blocks[b].sort((a, b) => a - b);
  return STATS;
}
const pct = (arr, v) => { let i = 0; while (i < arr.length && arr[i] < v) i++; return Math.round(i / arr.length * 100) };
const med = arr => arr.length ? arr[Math.floor(arr.length / 2)] : 0;
function insights(u) {
  /* only statements that come straight from the approved plan data: no interpretation, no promises */
  const st = stats(), x = u.x || {}, s = st[u.ty + u.z] || { areas: [], fronts: [] }, out = [], ph = u.z === "P1" ? tx("المرحلة الأولى", "Phase 1") : tx("المرحلة الثانية", "Phase 2");
  const usePl = { V: tx("قطع الفلل", "villa plots"), M: tx("قطع السكني التجاري", "residential-commercial plots"), C: tx("القطع التجارية", "commercial plots"), X: tx("قطع المجمع", "complex plots") }[u.ty];
  const N0 = v => fmt(v, v % 1 ? 1 : 0), DA = { N: ["north", "الشمال"], NE: ["north-east", "الشمال الشرقي"], E: ["east", "الشرق"], SE: ["south-east", "الجنوب الشرقي"], S: ["south", "الجنوب"], SW: ["south-west", "الجنوب الغربي"], W: ["west", "الغرب"], NW: ["north-west", "الشمال الغربي"] }, dir = d => DA[d] ? DA[d][AR() ? 1 : 0] : d;
  (x.el || []).forEach(e => { const w = e.w && e.w.length ? tx(`، مشتركة مع القطعة ${e.w[0]}`, `, shared with plot ${e.w[0]}`) : "", st_ = e.s ? tx(` على شارع ${e.s} م`, ` on the ${e.s} m street`) : "";
    out.push(["power", tx(`محطة توزيع كهرباء (2.5 × 5 م) على حد القطعة${st_}${w} · حصتها نحو ${fmt(e.a, 2)} م² · رقم المحطة ${e.id}`, `Electricity distribution station (2.5 × 5 m) on the plot edge${st_}${w} · about ${fmt(e.a, 2)} m² of the plot · station no. ${e.id}`)]) });
  if (s.areas.length > 5) { const p = pct(s.areas, u.area); if (p >= 60) out.push(["size", tx(`أكبر من ${p}% من ${usePl} في ${ph}`, `Larger than ${p}% of ${usePl} in ${ph}`)]); else if (p <= 25) out.push(["size", tx(`من المساحات الاقتصادية بين ${usePl} في ${ph}`, `One of the more compact ${usePl} in ${ph}`)]) }
  const fr = x.d && x.d[0], mf = med(s.fronts); if (fr && mf && fr >= mf * 1.15) out.push(["front", tx(`واجهة ${N0(fr)} م، والوسيط في فئتها ${N0(mf)} م`, `${N0(fr)} m frontage; the median for its type is ${N0(mf)} m`)]);
  const ss = (x.s || []).filter(q => q[0] === "s"), wk = (x.s || []).filter(q => q[0] === "w");
  /* the class label (block head, corner, through) is shown once, in the streets block of the card; here only what adds to it */
  if (x.k === "X" || x.head) { }
  else if (x.c2) out.push(["corner", tx("قطعة زاوية على شارعين", "Corner plot on two streets")]);
  else if (x.th) out.push(["corner", tx("تطل على شارعين متقابلين (أمامي وخلفي)", "Faces two opposite streets (front and back)")]);
  else if (u.corner) out.push(["corner", tx("قطعة زاوية", "Corner plot")]);
  if (wk.length) out.push(["walk", tx(`ممر مشاة ${wk[0][1] || 6} م من جهة ${dir(wk[0][2])}`, `${wk[0][1] || 6} m walkway on the ${dir(wk[0][2])} side`)]);
  const big = ss.find(q => q[4]) || ss.find(q => (q[1] || 0) >= 30);
  if (big) { const nm = big[4] && RN[big[4]] ? RN[big[4]][AR() ? 1 : 0] : tx(`شارع ${big[1]} م`, `a ${big[1]} m road`); out.push(["road", tx(`واجهة على ${nm} (عرض ${big[1]} م)`, `Frontage on ${nm} (${big[1]} m wide)`)]) }
  const nr = u.nr || {}, r5 = m => fmt(Math.round(m / 5) * 5);
  if (nr.mosque != null && nr.mosque <= 250) out.push(["mosque", tx(`أقرب مسجد على بعد ${r5(nr.mosque)} م بخط مستقيم`, `Nearest mosque ${r5(nr.mosque)} m in a straight line`)]);
  if (nr.park != null && nr.park <= 200) out.push(["park", tx(`أقرب حديقة عامة على بعد ${r5(nr.park)} م بخط مستقيم`, `Nearest public park ${r5(nr.park)} m in a straight line`)]);
  const bl = x.b != null && st.blocks[x.b]; if (bl && bl.length > 1) out.push(["block", tx(`بلوك ${x.b}: ${bl.length} ${bl.length >= 3 && bl.length <= 10 ? "قطع" : "قطعة"} (من ${bl[0]} إلى ${bl[bl.length - 1]})`, `Block ${x.b}: ${bl.length} plots (${bl[0]} to ${bl[bl.length - 1]})`)]);
  return out;
}
const insHTML = L => L.map(([k, t]) => `<div class="ins"><svg viewBox="0 0 24 24">${IC[k]}</svg><span>${t}</span></div>`).join("");

/* ---------- card hook ---------- */
function fill(u) {
  const pl = document.getElementById("cPlan"), ins = document.getElementById("cIns"); if (!pl) return;
  pl.innerHTML = `<div class="ld fzload"></div>`; pl.dataset.n = u.n;
  load().then(() => { if (pl.dataset.n != u.n) return; const W = 340, H = 256, ps = prims(u.n, u, W, H); if (!ps) { pl.innerHTML = ""; return }
    const dpr = Math.min(3, window.devicePixelRatio || 1), cv = document.createElement("canvas"); cv.width = W * dpr; cv.height = H * dpr; cv.style.cssText = "display:block;width:100%;height:auto";
    const font = getComputedStyle(document.body).fontFamily; toCanvas(cv.getContext("2d"), ps, 0, 0, dpr, font, W, H);
    pl.innerHTML = ""; pl.appendChild(cv); requestAnimationFrame(() => { const w = pl.closest(".wrap") || pl.parentNode; w.style.display = "none"; void w.offsetHeight; w.style.display = ""; }); const cap = document.createElement("span"); cap.className = "cap"; cap.textContent = tx("مخطط توضيحي من المخطط المعتمد 4068 · الأبعاد بالمتر", "Illustrative, from approved plan 4068 · dimensions in metres") + (u.x && u.x.el ? tx(" · المستطيل الأصفر: محطة كهرباء", " · yellow box: electricity station") : ""); pl.appendChild(cap) });
  if (ins) { const L = insights(u); ins.innerHTML = L.length ? `<b class="sh">${tx("حقائق من المخطط المعتمد", "Facts from the approved plan")}</b>` + insHTML(L) : ""; ins.hidden = !L.length }
}

/* ---------- branded share sheet ---------- */
const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src });
async function sheet(u, link) {
  await load(); try { await document.fonts.ready } catch (e) { }
  const ar = AR(), font = getComputedStyle(document.body).fontFamily, x = u.x || {};
  const Wc = 1240, Hc = 1754, M = 64, cv = document.createElement("canvas"); cv.width = Wc; cv.height = Hc; const c = cv.getContext("2d");
  c.fillStyle = "#0B1F2F"; c.fillRect(0, 0, Wc, Hc); c.direction = ar ? "rtl" : "ltr";
  const S0 = ar ? Wc - M : M, E0 = ar ? M : Wc - M, al = ar ? "right" : "left", alO = ar ? "left" : "right";
  const T = (t, xx, y, s, w = 500, col = "#EBEFF6", a = al) => { c.font = `${w} ${s}px ${font}`; c.fillStyle = col; c.textAlign = a; c.textBaseline = "alphabetic"; c.fillText(t, xx, y); return c.measureText(t).width };
  const RR = (X, Y, W, H, r, fill, stroke) => { c.beginPath(); c.roundRect(X, Y, W, H, r); if (fill) { c.fillStyle = fill; c.fill() } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke() } };
  const HERO = { V: "use_villas", M: "use_apart", C: "use_comm", X: "gal_mall" }[u.ty] || "use_villas";
  const [lk, wh, hero, mz, fz] = await Promise.all([img("img/DuratAljanadriyah_Lockup_PowderBlue.svg"), img("img/waheej_h.png"), img(`img/${HERO}.webp`), img("img/malaz_white.png"), img("img/fence_h.png")]);
  const band = (y, h, a) => { if (!fz) return; const w = fz.width / fz.height * h; c.save(); c.globalAlpha = a; for (let xx = 0; xx < Wc; xx += w) c.drawImage(fz, xx, y, w, h); c.restore() };
  /* brand bar */
  c.fillStyle = "#081826"; c.fillRect(0, 0, Wc, 132);
  if (lk) { const h = 80, w = lk.width / lk.height * h; c.drawImage(lk, ar ? Wc - M - w : M, 26, w, h) }
  { let xx = ar ? M : Wc - M; const put = (im, h, y) => { if (!im) return 0; const w = im.width / im.height * h; if (ar) { c.drawImage(im, xx, y, w, h); xx += w } else { xx -= w; c.drawImage(im, xx, y, w, h) } return w };
    put(mz, 62, 35); const gap = () => { c.fillStyle = "rgba(255,255,255,.28)"; if (ar) { xx += 26; c.fillRect(xx, 36, 2, 60); xx += 28 } else { xx -= 28; c.fillRect(xx, 36, 2, 60); xx -= 26 } }; gap(); put(wh, 64, 34) }
  /* hero */
  const HY = 132, HH = 440;
  if (hero) { c.save(); c.beginPath(); c.rect(0, HY, Wc, HH); c.clip(); const s = Math.max(Wc / hero.width, HH / hero.height), w = hero.width * s, h = hero.height * s; c.drawImage(hero, (Wc - w) / 2, HY + (HH - h) / 2, w, h); c.restore() }
  let g = c.createLinearGradient(0, HY, 0, HY + HH); g.addColorStop(0, "rgba(11,31,47,0)"); g.addColorStop(.45, "rgba(11,31,47,.15)"); g.addColorStop(1, "#0B1F2F"); c.fillStyle = g; c.fillRect(0, HY, Wc, HH);
  T(tx(`قطعة ${u.n}`, `Plot ${u.n}`), S0, HY + HH - 96, 112, 700);
  T(USE[u.ty][ar ? 1 : 0], S0, HY + HH - 38, 40, 500, "#dbe4ea");
  { const pills = [tx("متاحة", "Available"), `${tx("بلوك", "Block")} ${x.b}`, u.z === "P1" ? tx("المرحلة الأولى", "Phase 1") : tx("المرحلة الثانية", "Phase 2")]; let px = E0, py = HY + HH - 104;
    pills.forEach((p, i) => { c.font = `600 26px ${font}`; const w = c.measureText(p).width + (i ? 44 : 70); const X = ar ? px : px - w; RR(X, py - 40, w, 58, 29, i ? "rgba(11,31,47,.7)" : "rgba(111,207,151,.18)", "rgba(255,255,255,.22)"); if (!i) { c.beginPath(); c.arc(ar ? X + w - 30 : X + 30, py - 11, 8, 0, 7); c.fillStyle = "#6fcf97"; c.fill() } T(p, X + w / 2 + (i ? 0 : (ar ? -12 : 12)), py - 2, 26, 600, "#EBEFF6", "center"); px = ar ? px + w + 12 : px - w - 12 });
    T(window.DUJ_PRICES !== false && u.price > 0 && u.st !== "s" ? (u.q ? `${tx("قيمة الأرض", "Land price")} ${fmt(u.price)} · ${tx("الإجمالي", "Total")} ${window.DUJ_PRICING ? window.DUJ_PRICING.money(u.q.total) : fmt(u.q.total)} ${tx("ر.س", "SAR")}` : `${fmt(u.price)} ${tx("ر.س", "SAR")}`) : tx("السعر عند الطلب", "Price on request"), E0, HY + HH - 38, u.q && window.DUJ_PRICES !== false && u.price > 0 && u.st !== "s" ? 22 : 30, 600, "#cfe6f3", alO) }
  /* plan */
  const EL = x.el && x.el.length ? x.el[0] : null;
  const py = HY + HH + 26, ph = EL ? 470 : 520, pw = Wc - 2 * M, Hp = Math.round(476 * ph / pw), ps = prims(u.n, u, 476, Hp);
  c.save(); c.beginPath(); c.roundRect(M, py, pw, ph, 30); c.clip(); toCanvas(c, ps, M, py, pw / 476, font, 476, Hp); c.restore(); RR(M, py, pw, ph, 30, null, "rgba(255,255,255,.12)");
  /* key facts */
  const d = x.d || [], KF = [[fmt(Math.round(u.area)) + " " + tx("م²", "m²"), tx("المساحة", "Area")], [d[0] && d[1] ? `${fmt(d[0], d[0] % 1 ? 1 : 0)} × ${fmt(d[1], d[1] % 1 ? 1 : 0)} ${tx("م", "m")}` : tx("لدى المبيعات", "Ask sales"), tx("الأبعاد", "Dimensions")], [u.face ? FACEN[u.face][ar ? 1 : 0] : tx("لدى المبيعات", "Ask sales"), tx("الواجهة", "Facing")], [u.front ? `${u.front} ${tx("م", "m")}` : tx("لدى المبيعات", "Ask sales"), tx("الشارع الرئيسي", "Main street")]];
  const gap = 18, tw = (pw - 3 * gap) / 4, ty = py + ph + 26;
  KF.forEach((k, i) => { const X = ar ? Wc - M - (i + 1) * tw - i * gap : M + i * (tw + gap); RR(X, ty, tw, 132, 24, "rgba(255,255,255,.05)", "rgba(255,255,255,.09)"); let s = 38; c.font = `600 ${s}px ${font}`; while (c.measureText(k[0]).width > tw - 30 && s > 22) { s -= 2; c.font = `600 ${s}px ${font}` } T(k[0], X + tw / 2, ty + 64, s, 600, "#EBEFF6", "center"); T(k[1], X + tw / 2, ty + 104, 22, 500, "#8fb3c7", "center") });
  /* streets (chips) + closest amenities (tiles) */
  let sy0 = ty + 132 + 34;
  if (EL) { const ny_ = ty + 132 + 18; RR(M, ny_, pw, 58, 29, "rgba(255,201,74,.12)", "rgba(255,201,74,.45)");
    const bx = ar ? Wc - M - 44 : M + 44, by = ny_ + 29; c.save(); c.translate(bx, by); c.scale(1.5, 1.5); c.beginPath(); c.moveTo(1.5, -9); c.lineTo(-5, 1.2); c.lineTo(-.6, 1.2); c.lineTo(-1.5, 9); c.lineTo(5, -1.2); c.lineTo(.6, -1.2); c.closePath(); c.fillStyle = "#FFC94A"; c.fill(); c.restore();
    const t1 = tx(`محطة توزيع كهرباء 2.5 × 5 م على حد القطعة${EL.s ? ` (شارع ${EL.s} م)` : ""}${EL.w && EL.w.length ? `، مشتركة مع القطعة ${EL.w[0]}` : ""} · نحو ${fmt(EL.a, 2)} م² · رقم ${EL.id}`, `Electricity station 2.5 × 5 m on the plot edge${EL.s ? ` (${EL.s} m street)` : ""}${EL.w && EL.w.length ? `, shared with plot ${EL.w[0]}` : ""} · about ${fmt(EL.a, 2)} m² · no. ${EL.id}`);
    let fs = 23; c.font = `600 ${fs}px ${font}`; while (c.measureText(t1).width > pw - 110 && fs > 15) { fs--; c.font = `600 ${fs}px ${font}` } T(t1, ar ? Wc - M - 78 : M + 78, ny_ + 37, fs, 600, "#FFE3A1"); sy0 += 76 } T(tx("الشوارع المحيطة", "Streets around it"), S0, sy0, 25, 700, "#9fd0e0");
  { let cx = S0; const cyy = sy0 + 22; (x.s || []).slice(0, 4).forEach(sq => { const nm = sq[4] && RN[sq[4]] ? RN[sq[4]][ar ? 1 : 0] : sq[0] === "w" ? tx("ممر مشاة", "Walkway") : tx("شارع", "Street"); const t1 = `${nm}${sq[1] ? " " + sq[1] + tx(" م", " m") : ""}  ·  ${FACEN[sq[2]] ? FACEN[sq[2]][ar ? 1 : 0] : ""}`; c.font = `600 23px ${font}`; const w = c.measureText(t1).width + 40; if (ar ? cx - w < M : cx + w > Wc - M) return; RR(ar ? cx - w : cx, cyy, w, 52, 26, "rgba(168,214,240,.10)", "rgba(168,214,240,.22)"); T(t1, ar ? cx - w / 2 : cx + w / 2, cyy + 34, 23, 600, "#EBEFF6", "center"); cx = ar ? cx - w - 12 : cx + w + 12 }) }
  const AMN = { mosque: tx("مسجد", "Mosque"), jami: tx("الجامع", "Jami mosque"), park: tx("حديقة", "Park"), school: tx("مرفق تعليمي", "Education"), health: tx("مرفق صحي", "Health"), mall: tx("المجمع التجاري", "Mall") };
  const NR = Object.entries(u.nr || {}).filter(e => e[1] < 9000).sort((a, b) => a[1] - b[1]).slice(0, 5);
  const ny0 = sy0 + 116; T(tx("الأقرب إليها", "Closest to it"), S0, ny0, 25, 700, "#9fd0e0");
  { const n = Math.max(1, NR.length), g2 = 14, w2 = (pw - g2 * (n - 1)) / n; NR.forEach(([k, m], i) => { const X = ar ? Wc - M - (i + 1) * w2 - i * g2 : M + i * (w2 + g2), Y = ny0 + 20; RR(X, Y, w2, 104, 20, "rgba(255,255,255,.05)", "rgba(255,255,255,.09)"); T(`${fmt(Math.max(5, Math.round(m / 5) * 5))} ${tx("م", "m")}`, X + w2 / 2, Y + 50, 32, 600, "#EBEFF6", "center"); T(AMN[k] || k, X + w2 / 2, Y + 84, 21, 500, "#8fb3c7", "center") }) }
  /* footer */
  const fy = Hc - 128; c.fillStyle = "#081826"; c.fillRect(0, fy, Wc, 128);
  { const t1 = tx("للاستفسار  920066268", "Enquiries  920066268"); c.font = `700 30px ${font}`; const w = c.measureText(t1).width + 56; RR(ar ? Wc - M - w : M, fy + 26, w, 60, 30, "#EBEFF6"); T(t1, ar ? Wc - M - w / 2 : M + w / 2, fy + 66, 30, 700, "#0B1F2F", "center") }
  { const lk_ = (link || `${location.origin}${location.pathname}?plot=${u.n}`).replace(/^https?:\/\//, ""); T(tx("افتح القطعة على المخطط التفاعلي", "Open this plot on the interactive masterplan"), E0, fy + 48, 21, 600, "#9fd0e0", alO);
    c.save(); c.direction = "ltr"; let fs = 19; c.font = `600 ${fs}px ${font}`; while (c.measureText(lk_).width > 600 && fs > 12) { fs--; c.font = `600 ${fs}px ${font}` } c.fillStyle = "#EBEFF6"; c.textAlign = ar ? "left" : "right"; c.fillText(lk_, E0, fy + 80); c.restore() }
  T(tx("ترخيص الإعلان 7201245176 · فال 1200024739 · المطور: وهيج العقارية · مدير الصندوق: الملز كابيتال", "Ad licence 7201245176 · FAL 1200024739 · Developer: Waheej · Fund manager: Malaz Capital"), Wc / 2, Hc - 16, 16, 500, "#6f8ea3", "center");
  return cv;
}

/* ---------- share sheet: branded preview + image, PDF, WhatsApp, email, X, LinkedIn, link ---------- */
function pdfFromJpeg(b64, w, h, url) {
  const bin = atob(b64), n = bin.length, PW = 595.28, PH = PW * h / w; const enc = new TextEncoder(); const parts = []; const offs = []; let pos = 0;
  const push = x => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); pos += b.length };
  const img = new Uint8Array(n); for (let i = 0; i < n; i++) img[i] = bin.charCodeAt(i);
  const content = `q ${PW.toFixed(2)} 0 0 ${PH.toFixed(2)} 0 0 cm /Im0 Do Q`;
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  offs[1] = pos; push("1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n");
  offs[2] = pos; push("2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n");
  offs[3] = pos; push(`3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PW.toFixed(2)} ${PH.toFixed(2)}]/Resources<</XObject<</Im0 4 0 R>>>>/Contents 5 0 R${url ? "/Annots[6 0 R]" : ""}>>endobj\n`);
  offs[4] = pos; push(`4 0 obj<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${n}>>stream\n`); push(img); push("\nendstream endobj\n");
  offs[5] = pos; push(`5 0 obj<</Length ${content.length}>>stream\n${content}\nendstream endobj\n`);
  const N = url ? 6 : 5; if (url) { offs[6] = pos; push(`6 0 obj<</Type/Annot/Subtype/Link/Rect[0 0 ${PW.toFixed(2)} ${PH.toFixed(2)}]/Border[0 0 0]/A<</S/URI/URI(${url.replace(/[()\\]/g, "")})>>>>endobj\n`) }
  const xref = pos; let x = `xref\n0 ${N + 1}\n0000000000 65535 f \n`; for (let i = 1; i <= N; i++) x += String(offs[i]).padStart(10, "0") + " 00000 n \n";
  push(x + `trailer<</Size ${N + 1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
}
const SHI = { wa: '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M8.6 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.4l.7 1.6c.1.2.1.4 0 .6l-.5.7c-.1.2-.1.3 0 .5.5.9 1.2 1.6 2.1 2.1.2.1.3.1.5 0l.7-.6c.2-.1.4-.2.6 0l1.5.8c.3.1.3.3.3.5 0 .7-.6 1.5-1.4 1.6-.9.1-2.6-.3-4.4-2-1.8-1.6-2.5-3.4-2.4-4.3 0-.6.3-1.1.6-1.5z" fill="currentColor" stroke="none"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>', x: '<path d="M4 4l16 16M20 4 4 20"/>',
  li: '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><path d="M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  img: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5-5 4 4 3-3 4 4"/>',
  pdf: '<path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  more: '<path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>' };
function shCss() { if (document.getElementById("dshCss")) return; const st = document.createElement("style"); st.id = "dshCss"; st.textContent = `
#dsh{position:fixed;inset:0;z-index:950;display:flex;align-items:center;justify-content:center;background:#06111ac7;opacity:0;pointer-events:none;transition:opacity .25s}
#dsh.on{opacity:1;pointer-events:auto}
#dsh .bx{width:min(440px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;border-radius:26px;padding:18px 18px 16px;background:linear-gradient(170deg,#133853,#0c2536 70%);box-shadow:0 30px 80px -20px #000,inset 0 0 0 1px #bcc4ca3a;color:#eaedf0;transform:translateY(16px);transition:transform .4s cubic-bezier(.2,.9,.2,1)}
#dsh.on .bx{transform:none}
#dsh .hd{display:flex;align-items:center;gap:12px;margin-bottom:12px}
#dsh .hd .lk{display:flex;align-items:center;gap:12px;flex:1}#dsh .hd .lk img{height:30px;width:auto}#dsh .hd .lk img+img{height:24px}#dsh .hd .lk i{width:1px;height:24px;background:#ffffff38}
#dsh .hd button{width:34px;height:34px;border-radius:11px;border:0;background:#ffffff12;color:#eaedf0;display:grid;place-items:center;cursor:pointer}
#dsh .pv{position:relative;border-radius:16px;overflow:hidden;background:#0B1F2F;box-shadow:inset 0 0 0 1px #ffffff1f;aspect-ratio:1240/1754;max-height:46vh;margin:0 auto 12px;display:flex;align-items:center;justify-content:center}
#dsh .pv img{width:100%;height:100%;object-fit:contain;display:block}
#dsh .pv .ld{position:absolute;inset:0}
#dsh .hd{position:relative;padding-bottom:14px}#dsh .hd::after{content:"";position:absolute;left:0;right:0;bottom:0;height:14px;background:url(img/fence_h.png) center/auto 100% repeat-x;opacity:.45}
#dsh .tt{font-size:14px;font-weight:600;margin:0 2px 2px}#dsh .st{font-size:12px;color:#eaedf0cc;margin:0 2px 12px}
#dsh .gr{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
#dsh .gr button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 4px 9px;border:0;border-radius:14px;background:#ffffff0d;box-shadow:inset 0 0 0 1px #ffffff17;color:#eaedf0;font:inherit;font-size:12px;cursor:pointer}
#dsh .gr button:hover{background:#ffffff1a}
#dsh .gr svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
#dsh .gr .wa svg{color:#5fd38d}#dsh .gr .pdf svg{color:#f19c8f}#dsh .gr .img svg{color:#9fd0e0}
#dsh .lnk{display:flex;align-items:center;gap:8px;margin-top:12px;padding:6px 6px 6px 12px;border-radius:12px;background:#ffffff0a;box-shadow:inset 0 0 0 1px #ffffff17;font-size:12px;color:#eaedf0b3;direction:ltr}
#dsh .lnk span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#dsh .lnk button{height:30px;padding:0 12px;border:0;border-radius:9px;background:#EBEFF6;color:#0B1F2F;font:inherit;font-weight:600;font-size:12px;cursor:pointer}`; document.head.appendChild(st) }
let SH = null;
async function share(u) {
  const ar = AR(), url = `${location.origin}${location.pathname}?plot=${u.n}&lang=${ar ? "ar" : "en"}`;
  const t = tx(`قطعة ${u.n} · ${USE[u.ty][1]} · درة الجنادرية`, `Plot ${u.n} · ${USE[u.ty][0]} · Durat Al Janadriyah`);
  const sub = tx(`${fmt(u.area, Number.isInteger(u.area) || u.area >= 1000 ? 0 : 2)} م² · بلوك ${(u.x || {}).b || ""} · المرحلة الأولى`, `${fmt(u.area, Number.isInteger(u.area) || u.area >= 1000 ? 0 : 2)} m² · Block ${(u.x || {}).b || ""} · Phase 1`);
  return shareAny({ url, t, sub, name: `DUJ-plot-${u.n}`, track: { plot: u.n }, make: () => sheet(u, url), imgLabel: tx("صورة البطاقة", "Card image") });
}
async function shareAny(o) {
  shCss(); const ar = AR(), url = o.url, t = o.t, sub = o.sub;
  let d = document.getElementById("dsh"); if (!d) { d = document.createElement("div"); d.id = "dsh"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); document.body.appendChild(d); d.addEventListener("click", e => { if (e.target === d) shClose() }); document.addEventListener("keydown", e => { if (e.key === "Escape") shClose() }) }
  const B = (k, l) => `<button class="${k}" data-k="${k}"><svg viewBox="0 0 24 24">${SHI[k]}</svg>${l}</button>`;
  d.dir = ar ? "rtl" : "ltr";
  d.innerHTML = `<div class="bx"><div class="hd"><div class="lk"><img src="img/DuratAljanadriyah_Lockup_PowderBlue.svg" alt="Durat Al Janadriyah"><i></i><img src="img/waheej_h.png" alt="Waheej"><i></i><img src="img/malaz_white.png" alt="Malaz Capital"></div><button data-k="x0" aria-label="${tx("إغلاق", "Close")}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
   <div class="pv"><div class="ld fzload"></div></div><div class="tt">${t}</div><div class="st">${sub}</div>
   <div class="gr">${B("wa", tx("واتساب", "WhatsApp"))}${B("img", o.imgLabel || tx("صورة", "Image"))}${B("pdf", "PDF")}${B("more", tx("المزيد", "More"))}${B("mail", tx("البريد", "Email"))}${B("x", "X")}${B("li", "LinkedIn")}${B("copy", tx("نسخ الرابط", "Copy link"))}</div>
   <div class="lnk"><span>${url.replace(/^https?:\/\//, "")}</span><button data-k="copy">${tx("نسخ", "Copy")}</button></div></div>`;
  requestAnimationFrame(() => d.classList.add("on"));
  SH = { url, t, cv: null, png: null, pdf: null };
  const ready = (async () => { const cv = await o.make(); SH.cv = cv; const jpg = cv.toDataURL("image/jpeg", .94); const pv = d.querySelector(".pv"); pv.innerHTML = `<img src="${jpg}" alt="">`;
    SH.png = await new Promise(r => cv.toBlob(r, "image/png")); SH.pdf = pdfFromJpeg(jpg.split(",")[1], cv.width, cv.height, url) })().catch(e => console.warn(e));
  const msg = `${t}\n${sub}\n${url}`, file = (b, ext, type) => new File([b], `${o.name}.${ext}`, { type });
  const dl = (b, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 2500) };
  const nshare = async f => { if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: t, text: msg }); return 1 } catch (e) { if (e && e.name === "AbortError") return 1 } } return 0 };
  const note = x => { try { typeof toast === "function" && toast(x) } catch (e) { } };
  d.onclick = async e => { const b = e.target.closest("[data-k]"); if (!b) { return } const k = b.dataset.k; window.track && track("share_" + k, o.track || {});
    if (k === "x0") return shClose();
    if (k === "wa") return window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    if (k === "mail") return location.href = `mailto:?subject=${encodeURIComponent(t)}&body=${encodeURIComponent(msg)}`;
    if (k === "x") return window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(t)}&url=${encodeURIComponent(url)}`, "_blank", "noopener");
    if (k === "li") return window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, "_blank", "noopener");
    if (k === "copy") { try { await navigator.clipboard.writeText(url); note(tx("تم نسخ الرابط", "Link copied")) } catch (er) { } return }
    await ready;
    if (k === "img") { if (SH.png) dl(SH.png, `${o.name}.png`); note(tx("تم حفظ الصورة", "Image saved")); return }
    if (k === "pdf") { if (!SH.pdf) return; dl(SH.pdf, `${o.name}.pdf`); note(tx("تم تنزيل ملف PDF", "PDF downloaded")); return }   /* PDF always downloads; sharing lives under "More" */
    if (k === "more") { if (SH.png && await nshare(file(SH.png, "png", "image/png"))) return; if (navigator.share) { try { await navigator.share({ title: t, text: msg, url }) } catch (er) { } return } try { await navigator.clipboard.writeText(url); note(tx("تم نسخ الرابط", "Link copied")) } catch (er) { } } };
}
function shClose() { const d = document.getElementById("dsh"); if (d) d.classList.remove("on") }

/* ---------- block level: plan renderer + one-page block brochure ---------- */
const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})` };
function blockPlots(b) { return (typeof U !== "undefined" ? U : []).filter(u => u.x && u.x.b == b && G.plots[String(u.n)]).sort((a, c) => a.n - c.n) }
/** Total area of a block: the sum of its plots, from plan 4068. */
/** Value of a block (owner, 24 Dec 2026): the sum of the prices the CRM sends, land and all-in. It covers the plots on offer; `all` says
 *  whether that is every plot of the block, so a part is never called the whole. Null when prices are hidden or none is priced. */
const blockValue = pl => { if (window.DUJ_PRICES === false) return null; const L = pl.filter(u => u.st === "a" && u.price > 0); if (!L.length) return null;
  const h = v => Math.round(v * 100), land = L.reduce((t, u) => t + h(u.price), 0) / 100, total = L.every(u => u.q && u.q.total > 0) ? L.reduce((t, u) => t + h(u.q.total), 0) / 100 : null;
  return { land, total, n: L.length, of: pl.length, all: L.length === pl.length } };
const blockValueLabel = v => v.all ? tx("إجمالي سعر البلوك (قيمة الأرض)", "Total block price (land price)") : tx(`إجمالي سعر المتاح: ${v.n} من ${v.of} قطعة (قيمة الأرض)`, `Total price of what is available: ${v.n} of ${v.of} plots (land price)`);
const blockArea = pl => Math.round(pl.reduce((t, u) => t + (+u.area || 0), 0) * 100) / 100;
function blockDraw(c, b, X, Y, W, H, font, o = {}) {
  const pl = blockPlots(b); if (!pl.length) return null;
  const pts = []; pl.forEach(u => G.plots[String(u.n)].p.forEach(p => pts.push(p)));
  const pad = o.pad || 26; let best = null;
  for (let a = 0; a < 180; a += 2) { const r = a * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) { const x = p[0] * cs - p[1] * sn, y = p[0] * sn + p[1] * cs; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
    const k = Math.min((W - 2 * pad) / Math.max(1, x1 - x0), (H - 2 * pad) / Math.max(1, y1 - y0)), sc = k * (1 - .05 * Math.min(a, 180 - a) / 90);
    if (!best || sc > best.sc) best = { sc, k, r, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 } }
  const { k, r, cx, cy } = best, cs = Math.cos(r), sn = Math.sin(r);
  const S = p => { const x = p[0] * cs - p[1] * sn, y = p[0] * sn + p[1] * cs; return [X + W / 2 + (x - cx) * k, Y + H / 2 - (y - cy) * k] };
  const poly = P => { c.beginPath(); P.forEach((q, i) => { const s = S(q); i ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]) }); c.closePath() };
  const dark = !!o.dark, rad = o.r || 18;
  c.save(); c.beginPath(); c.roundRect(X, Y, W, H, rad); c.clip();
  c.fillStyle = dark ? "#1b3042" : "#dfe5eb"; c.fillRect(X, Y, W, H);
  const inv = (sx, sy) => { const x = (sx - X - W / 2) / k + cx, y = -(sy - Y - H / 2) / k + cy; return [x * cs + y * sn, -x * sn + y * cs] };
  const wc = [inv(X, Y), inv(X + W, Y), inv(X + W, Y + H), inv(X, Y + H)]; let wx0 = 1e9, wy0 = 1e9, wx1 = -1e9, wy1 = -1e9; wc.forEach(p => { wx0 = Math.min(wx0, p[0]); wx1 = Math.max(wx1, p[0]); wy0 = Math.min(wy0, p[1]); wy1 = Math.max(wy1, p[1]) });
  const inW = bb => !(bb[2] < wx0 || bb[0] > wx1 || bb[3] < wy0 || bb[1] > wy1);
  (G.park || []).forEach((z, i) => { if (inW(G.parkB[i])) { poly(z); c.fillStyle = dark ? "#264536" : "#cfe3d2"; c.fill() } });
  (G.ped || []).forEach((z, i) => { if (inW(G.pedB[i])) { poly(z); c.fillStyle = dark ? "#22403a" : "#d9e9da"; c.fill() } });
  const mine = new Set(pl.map(u => String(u.n)));
  for (const key in G.plots) { if (mine.has(key)) continue; const Q = G.plots[key]; if (!inW(Q.bb)) continue; poly(Q.p); c.fillStyle = dark ? "#223b4f" : "#f7f9fb"; c.fill(); c.lineWidth = 1; c.strokeStyle = dark ? "#33526a" : "#cdd6de"; c.stroke() }
  /* block: soft shadow, tinted plots, white seams, navy outline */
  c.save(); c.shadowColor = "rgba(0,0,0,.28)"; c.shadowBlur = 14; c.shadowOffsetY = 4; pl.forEach(u => { poly(G.plots[String(u.n)].p); c.fillStyle = "#ffffff"; c.fill() }); c.restore();
  pl.forEach(u => { poly(G.plots[String(u.n)].p); c.fillStyle = "#ffffff"; c.fill(); c.fillStyle = hexA(LU[u.ty] || "#38c2b8", o.sel && o.sel !== u.n ? .22 : .42); c.fill(); c.lineWidth = 2; c.strokeStyle = "#ffffff"; c.lineJoin = "round"; c.stroke() });
  (G.el || []).forEach(z => { const s0 = S(z[0]); if (s0[0] < X - 20 || s0[0] > X + W + 20 || s0[1] < Y - 20 || s0[1] > Y + H + 20) return; poly(z); c.fillStyle = "#FFC94A"; c.fill(); c.lineWidth = 1.2; c.strokeStyle = "#0B1F2F"; c.stroke() });
  /* labels: one type size for the whole block, each number on its plot's true centre; areas for all plots or none */
  c.textAlign = "center"; c.textBaseline = "middle";
  const LB = pl.map(u => { const P = G.plots[String(u.n)].p.map(S); let A = 0, x = 0, y = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], f = p[0] * q[1] - q[0] * p[1]; A += f; x += (p[0] + q[0]) * f; y += (p[1] + q[1]) * f } if (Math.abs(A) > 1e-6) { x /= 3 * A; y /= 3 * A } else { x = P[0][0]; y = P[0][1] }
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; P.forEach(q => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]) }); const w = x1 - x0, h = y1 - y0, a2 = Math.abs(A) / 2;
    return { u, x, y, w: Math.min(w, a2 / Math.max(h, 1) * 1.1), h: Math.min(h, a2 / Math.max(w, 1) * 1.1) } });
  const nd = Math.max(...pl.map(u => String(u.n).length));
  const fs = Math.min(o.maxFs || 34, ...LB.map(L => Math.min(L.w / (nd * .62 + .5), L.h / 1.5)));
  const showA = !!o.area && LB.every(L => L.h > fs * 2.7 && L.w > fs * 3.4);
  if (fs >= (o.minFs || 9)) LB.forEach(L => { c.font = `700 ${fs}px ${font}`; c.fillStyle = "#0B1F2F"; c.fillText(String(L.u.n), L.x, L.y - (showA ? fs * .34 : 0));
    if (showA) { c.font = `600 ${fs * .46}px ${font}`; c.globalAlpha = .8; c.fillText(`${UI()}${fmt(L.u.area, Number.isInteger(L.u.area) || L.u.area >= 1000 ? 0 : 2)} ${tx("م²", "m²")}\u2069`, L.x, L.y + fs * .56); c.globalAlpha = 1 } });
  c.restore();
  /* north arrow */
  const na = -(r + (G.north || 0) * Math.PI / 180); if (o.north !== false) { const nx = X + W - 30, ny = Y + 30; c.save(); c.translate(nx, ny); c.beginPath(); c.arc(0, 0, 15, 0, 7); c.fillStyle = dark ? "#13243a" : "rgba(255,255,255,.9)"; c.fill(); c.rotate(na); c.beginPath(); c.moveTo(0, -11); c.lineTo(5, 5); c.lineTo(0, 2); c.lineTo(-5, 5); c.closePath(); c.fillStyle = "#FEA470"; c.fill(); c.restore() }
  return { k };
}
const USEP = { V: ["Villa plots", "أراضي فلل سكنية"], M: ["Residential-commercial plots", "أراض سكنية تجارية"], C: ["Commercial plots", "أراض تجارية"], X: ["Commercial complex plot", "أرض مجمع تجاري"] };
async function blockSheet(b, link) {
  await load(); try { await document.fonts.ready } catch (e) { }
  const ar = AR(), font = getComputedStyle(document.body).fontFamily, pl = blockPlots(b);
  const Wc = 1240, Hc = 1754, M = 64, cv = document.createElement("canvas"); cv.width = Wc * 2; cv.height = Hc * 2; const c = cv.getContext("2d"); c.scale(2, 2); c.imageSmoothingQuality = "high";   /* 300 dpi: crisp logos and type in the PDF */
  c.fillStyle = "#EBEFF6"; c.fillRect(0, 0, Wc, Hc); c.direction = ar ? "rtl" : "ltr";
  const S0 = ar ? Wc - M : M, E0 = ar ? M : Wc - M, al = ar ? "right" : "left", alO = ar ? "left" : "right";
  const T = (t, xx, y, s, w = 500, col = "#0B1F2F", a = al) => { c.font = `${w} ${s}px ${font}`; c.fillStyle = col; c.textAlign = a; c.textBaseline = "alphabetic"; c.fillText(t, xx, y); return c.measureText(t).width };
  const RR = (X, Y, W, H, r, fill, stroke) => { c.beginPath(); c.roundRect(X, Y, W, H, r); if (fill) { c.fillStyle = fill; c.fill() } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke() } };
  const [lk, wh, mz, fz] = await Promise.all([img("img/DuratAljanadriyah_Lockup_PowderBlue.svg"), img("img/waheej_h.png"), img("img/malaz_white.png"), img("img/fence_h.png")]);
  const f0 = v => fmt(v, Number.isInteger(v) || v >= 1000 ? 0 : 2);
  /* header band: logos, then a calm title block */
  const HB = 300; c.fillStyle = "#0E1F2F"; c.fillRect(0, 0, Wc, HB);
  if (fz) { const h = 18, w = fz.width / fz.height * h; for (let xx = 0; xx < Wc; xx += w) c.drawImage(fz, xx, HB, w, h) }
  if (lk) { const h = 62, w = lk.width / lk.height * h; c.drawImage(lk, ar ? Wc - M - w : M, 32, w, h) }
  { let xx = ar ? M : Wc - M; const put = (im, h, y) => { if (!im) return; const w = im.width / im.height * h; if (ar) { c.drawImage(im, xx, y, w, h); xx += w } else { xx -= w; c.drawImage(im, xx, y, w, h) } };
    put(mz, 46, 40); if (ar) xx += 40; else xx -= 40; put(wh, 48, 38) }
  c.fillStyle = "rgba(235,239,246,.14)"; c.fillRect(M, 122, Wc - 2 * M, 1.5);
  T(tx("دليل البلوك · المرحلة الأولى", "Block guide · Phase 1"), S0, 172, 22, 600, "#FEA470");
  const tw = T(tx(`بلوك ${b}`, `Block ${b}`), S0, 248, 72, 700, "#EBEFF6");
  /* uses on the same line as the title, plural wording */
  { let xx = ar ? S0 - tw - 34 : S0 + tw + 34; [...new Set(pl.map(u => u.ty))].forEach(ty => { const lab = USEP[ty][ar ? 1 : 0]; c.font = `600 22px ${font}`; const w = c.measureText(lab).width + 46; const X0 = ar ? xx - w : xx;
    RR(X0, 212, w, 40, 20, "rgba(255,255,255,.07)", "rgba(255,255,255,.16)"); c.beginPath(); c.arc(ar ? X0 + w - 20 : X0 + 20, 232, 7, 0, 7); c.fillStyle = LU[ty]; c.fill(); T(lab, ar ? X0 + w - 36 : X0 + 36, 240, 22, 600, "#EBEFF6"); xx = ar ? xx - w - 10 : xx + w + 10 }) }
  /* key figures */
  const av = pl.filter(u => u.st === "a").length, aa = pl.map(u => u.area), hd = pl.filter(u => u.head || (u.x && u.x.head)).length, cr = pl.filter(u => u.corner && !(u.x && u.x.head)).length, el = pl.filter(u => u.x && u.x.el && u.x.el.length).length;
  const KF = [[String(pl.length), tx("عدد القطع", "Plots")], [String(av), tx("متاحة", "Available")], [f0(blockArea(pl)), tx("إجمالي المساحة م²", "Total area m²")], ...(pl.length > 1 ? [[`${f0(Math.min(...aa))}–${f0(Math.max(...aa))}`, tx("مساحة القطعة م²", "Plot area m²")]] : []), ...(hd ? [[String(hd), tx(hd === 1 ? "رأس بلوك" : "رؤوس بلوك", hd === 1 ? "Block head" : "Block heads")]] : []), ...(cr ? [[String(cr), tx("قطع زاوية", "Corner plots")]] : [])];
  if (el) KF.push([String(el), tx("عليها محطة كهرباء", "With a station")]);
  /* the block's total price leads the page; the figures come under it */
  const val = blockValue(pl), VH = val ? 122 : 0, ky = HB + 52 + VH; { const n = KF.length, w = (Wc - 2 * M) / n; c.save(); c.shadowColor = "rgba(14,31,47,.10)"; c.shadowBlur = 24; c.shadowOffsetY = 6; RR(M, ky, Wc - 2 * M, 100, 16, "#ffffff"); c.restore();
    KF.forEach((k, i) => { const X0 = ar ? Wc - M - (i + 1) * w : M + i * w; if (i) { c.fillStyle = "rgba(14,31,47,.09)"; c.fillRect(ar ? X0 + w : X0, ky + 22, 1.5, 56) }
      let s = 32; c.font = `700 ${s}px ${font}`; while (c.measureText(k[0]).width > w - 30 && s > 20) { s -= 2; c.font = `700 ${s}px ${font}` } c.save(); c.direction = "ltr"; T(k[0], X0 + w / 2, ky + 52, s, 700, "#0B1F2F", "center"); c.restore(); T(k[1], X0 + w / 2, ky + 80, 17, 500, "#6a7e8f", "center") });
    c.fillStyle = "#FEA470"; c.fillRect(ar ? Wc - M - 70 : M + 16, ky, 54, 3) }
  if (val) { const y0 = HB + 44, mon = v => window.DUJ_PRICING ? window.DUJ_PRICING.money(v) : fmt(v), cur = tx("ر.س", "SAR"), half = (Wc - 2 * M) / 2, one = val.total == null;
    RR(M, y0, Wc - 2 * M, 112, 16, "#0E1F2F"); const cell = (X0, v, l, z) => { T(`${UI()}${mon(v)} ${cur}\u2069`, X0, y0 + 56, z, 700, "#ffffff", "center"); T(l, X0, y0 + 90, 17, 500, "#b9c9d6", "center") };
    cell(one ? Wc / 2 : ar ? Wc - M - half / 2 : M + half / 2, val.land, blockValueLabel(val), 40); if (!one) { c.fillStyle = "rgba(235,239,246,.18)"; c.fillRect(Wc / 2, y0 + 24, 1.5, 64); cell(ar ? M + half / 2 : Wc - M - half / 2, val.total, tx("الإجمالي شامل الضريبة والسعي", "Total with tax and brokerage"), 30) } }
  /* table geometry first, so the plan takes the space that is left */
  const rows = pl.length, cols = rows > 16 ? 2 : 1, per = Math.ceil(rows / cols), rh = cols === 1 ? Math.min(46, Math.max(34, 460 / per)) : Math.min(36, 760 / per);
  const tableH = 44 + per * rh, FOOT = 120, LEG = 56, top = ky + 96 + 30, bottomTable = Hc - FOOT - LEG - 10;
  const py = top, ph = Math.max(300, Math.min(820, bottomTable - tableH - 70 - py));
  c.save(); c.shadowColor = "rgba(14,31,47,.18)"; c.shadowBlur = 26; c.shadowOffsetY = 8; RR(M, py, Wc - 2 * M, ph, 18, "#dfe5eb"); c.restore();
  blockDraw(c, b, M, py, Wc - 2 * M, ph, font, { area: true, maxFs: 46, minFs: 13 });
  /* plot table with a header row and fixed columns */
  const t0 = py + ph + 50; T(tx("قطع البلوك", "Plots in this block"), S0, t0, 26, 700, "#0B1F2F");
  const rhFit = Math.min(rh, (bottomTable - (t0 + 18 + 44) - 8) / per);   /* the table always ends above the legend */
  const cw = (Wc - 2 * M - (cols - 1) * 24) / cols, fs = Math.max(12, Math.min(21, rhFit * .5));
  const PR = !!val, MON = v => window.DUJ_PRICING ? window.DUJ_PRICING.money(Math.round(v)) : f0(v), Q = PR ? { a: .13, d: .30, f: .52, p: .67, n: .90 } : { a: .17, d: .40, f: .64, p: 0, n: .86 };
  const COLS = [[.02, tx("القطعة", "Plot")], [Q.a, tx("المساحة", "Area")], [Q.d, tx("الأبعاد م", "Dimensions m")], [Q.f, tx("الواجهة", "Facing")], ...(PR ? [[Q.p, tx("قيمة الأرض ر.س", "Land price SAR")]] : []), [Q.n, PR && cols > 1 ? "" : tx("ملاحظات", "Notes")]];
  for (let col = 0; col < cols; col++) { const X0 = ar ? Wc - M - (col + 1) * cw - col * 24 : M + col * (cw + 24), pos = f => ar ? X0 + cw - f * cw : X0 + f * cw, A2 = ar ? "right" : "left";
    const hy = t0 + 18, cnt = pl.slice(col * per, (col + 1) * per).length; RR(X0, hy, cw, 40 + cnt * rhFit + 8, 14, "#ffffff");
    COLS.forEach(([f, l]) => T(l, pos(f + .01), hy + 27, 15, 600, "#7d8f9e", A2)); c.fillStyle = "#FEA470"; c.fillRect(X0 + 14, hy + 40, cw - 28, 2);
    pl.slice(col * per, (col + 1) * per).forEach((u, i) => { const y = hy + 44 + i * rhFit; if (i) { c.fillStyle = "rgba(14,31,47,.07)"; c.fillRect(X0 + 14, y, cw - 28, 1.2) }
      const d = (u.x && u.x.d) || [], by = y + rhFit * .64;
      c.save(); c.direction = "ltr"; T(String(u.n), pos(.03), by, fs * 1.05, 700, "#0B1F2F", A2);
      T(d[0] && d[1] ? `${fmt(+d[0].toFixed(1), +d[0].toFixed(1) % 1 ? 1 : 0)} × ${fmt(+d[1].toFixed(1), +d[1].toFixed(1) % 1 ? 1 : 0)}` : "—", pos(Q.d + .01), by, fs * .95, 500, "#2b3f50", A2); c.restore();
      T(`${UI()}${f0(u.area)} ${tx("م²", "m²")}\u2069`, pos(Q.a + .01), by, fs, 600, "#0B1F2F", A2);
      T(u.face ? FACEN[u.face][ar ? 1 : 0] : "—", pos(Q.f + .01), by, fs * .92, 500, "#2b3f50", A2);
      if (PR) T(u.st === "s" ? tx("مباعة", "Sold") : u.price > 0 ? MON(u.price) : "—", pos(Q.p + .01), by, fs, 700, "#0B1F2F", A2);
      let fx = pos(Q.n + .01) + (ar ? -8 : 8); const dot = col2 => { c.beginPath(); c.arc(fx, y + rhFit * .5, Math.min(7.5, rhFit * .19), 0, 7); c.fillStyle = col2; c.fill(); fx += ar ? -20 : 20 };
      if (u.x && u.x.head) dot("#FEA470"); else if (u.corner) dot("#5B8DBE"); if (u.x && u.x.el && u.x.el.length) dot("#FFC94A") }) }
  /* legend */
  { const ly = Hc - FOOT - 26; c.beginPath(); c.arc(ar ? Wc - M - 9 : M + 9, ly - 6, 8, 0, 7); c.fillStyle = "#FEA470"; c.fill(); const w1 = T(cr ? tx("رأس بلوك (الأزرق: زاوية)", "Block head (blue: corner)") : tx("رأس بلوك", "Block head"), ar ? Wc - M - 24 : M + 24, ly, 18, 500, "#2b3f50");
    const x2 = ar ? Wc - M - 24 - w1 - 36 : M + 24 + w1 + 36; c.beginPath(); c.arc(x2, ly - 6, 8, 0, 7); c.fillStyle = "#FFC94A"; c.fill(); T(tx("محطة كهرباء على الحد", "Electricity station on edge"), ar ? x2 - 15 : x2 + 15, ly, 18, 500, "#2b3f50");
    T(tx("مخطط توضيحي من المخطط المعتمد 4068 · الأبعاد بالمتر", "Illustrative, from approved plan 4068 · metres"), E0, ly, 16, 500, "#7d8f9e", alO) }
  const fy = Hc - FOOT; c.fillStyle = "#0E1F2F"; c.fillRect(0, fy, Wc, FOOT);
  { const t1 = tx("للاستفسار  920066268", "Enquiries  920066268"); c.font = `700 26px ${font}`; const w = c.measureText(t1).width + 50; RR(ar ? Wc - M - w : M, fy + 24, w, 54, 27, "#EBEFF6"); T(t1, ar ? Wc - M - w / 2 : M + w / 2, fy + 60, 26, 700, "#0B1F2F", "center") }
  { const lk_ = (link || "").replace(/^https?:\/\//, ""); T(tx("افتح البلوك على المخطط التفاعلي", "Open this block on the interactive masterplan"), E0, fy + 44, 18, 600, "#9fd0e0", alO); c.save(); c.direction = "ltr"; c.font = `600 17px ${font}`; c.fillStyle = "#EBEFF6"; c.textAlign = ar ? "left" : "right"; c.fillText(lk_, E0, fy + 72); c.restore() }
  T(tx("ترخيص الإعلان 7201245176 · فال 1200024739 · المطور والمسوق الحصري: وهيج العقارية · مدير الصندوق: الملز كابيتال", "Ad licence 7201245176 · FAL 1200024739 · Developer & exclusive marketer: Waheej · Fund manager: Malaz Capital"), Wc / 2, Hc - 16, 14, 500, "#8aa6b8", "center");
  return cv;
}
function shareBlock(b) {
  const ar = AR(), url = `${location.origin}${location.pathname}?block=${b}&lang=${ar ? "ar" : "en"}`, pl = blockPlots(b);
  const vv = blockValue(pl), VT = vv ? `${vv.all ? tx("إجمالي سعر البلوك", "total block price") : tx(`إجمالي المتاح (${vv.n} من ${vv.of})`, `available total (${vv.n} of ${vv.of})`)} ${tx("(قيمة الأرض)", "(land)")} ${window.DUJ_PRICING ? window.DUJ_PRICING.money(vv.land) : fmt(vv.land)} ${tx("ر.س", "SAR")}` : "";
  const t = tx(`بلوك ${b} · درة الجنادرية`, `Block ${b} · Durat Al Janadriyah`), A = fmt(blockArea(pl), 0), sub = tx(`${pl.length} قطعة ${VT ? `· ${VT} ` : ""}· إجمالي المساحة ${A} م² · المرحلة الأولى`, `${pl.length} plots ${VT ? `· ${VT} ` : ""}· total area ${A} m² · Phase 1`);
  return shareAny({ url, t, sub, name: `DUJ-block-${b}`, track: { block: b }, make: () => blockSheet(b, url), imgLabel: tx("صورة البلوك", "Block image") });
}

window.DujPlot = { load, fill, share, sheet, insights, prims, toSVG, shareAny, blockDraw, blockSheet, shareBlock, blockPlots, blockArea, blockValue, blockValueLabel };
})();
