/* Durat Al Janadriyah · link between the public masterplan and the sales CRM
   - live plot status (sold / reserved / frozen) from the CRM
   - every "register interest" lands in the CRM queue (and notifies the sales director)
   - plot / block interest signals feed the CRM demand reports */
(function () {
  "use strict";
  var CRM = "https://durat-crm.pages.dev";
  /* visitor id: nothing is stored before the visitor accepts measurement (c.js consent). Until then the id lives in memory for this page only
     and is sent only with the interest form, which carries its own consent. After «قبول» it is kept in localStorage; withdrawing consent removes it. */
  function rid() { return Math.random().toString(36).slice(2) + Date.now().toString(36) }
  var pageId = rid();
  function CA() { try { var c = window.dujConsent && window.dujConsent(); return !!(c && c.a) } catch (e) { return false } }
  function sid() { if (!CA()) return pageId; try { var s = localStorage.getItem("duj_sid"); if (!s) { s = pageId; localStorage.setItem("duj_sid", s) } return s } catch (e) { return pageId } }
  var q = new URLSearchParams(location.search), utm = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "gclid", "fbclid"].forEach(function (k) { if (q.get(k)) utm[k] = q.get(k) });
  /* campaign parameters (utm, ad-click ids): nothing is stored before the visitor accepts measurement. Until then they live in memory for this
     page only and travel only with the interest form (its own consent). After «قبول» they are carried between pages for this visit; «رفض» or
     withdrawing consent removes them. */
  function utmKeep() { try { if (CA()) { if (Object.keys(utm).length) sessionStorage.setItem("duj_utm", JSON.stringify(utm)); else utm = JSON.parse(sessionStorage.getItem("duj_utm") || "{}") } else sessionStorage.removeItem("duj_utm") } catch (e) { } }
  utmKeep(); document.addEventListener("duj-consent", utmKeep);
  /* shown inside the CRM (staff, not a visitor): confirmed by the CRM's postMessage handshake (c.js) or an exact CRM referrer origin */
  var CRM_ORIGINS = ["https://durat-crm.pages.dev", "https://demo.durat-crm.pages.dev"];
  function isEmb() { if (window.DUJ_EMBED) return true; if (window.parent === window) return false; try { return CRM_ORIGINS.indexOf(new URL(document.referrer).origin) >= 0 } catch (e) { return false } }
  var EMB = isEmb(); document.addEventListener("duj-embed", function () { EMB = true });
  /* release checks: a same-origin test frame (?selftest=1) never posts anything to the CRM, a registration least of all */
  var SELFTEST = (function(){try{return /[?&]selftest=1(&|$)/.test(location.search)&&window.parent!==window&&window.parent.location.origin===location.origin}catch(e){return false}})();
  function post(path, body) { if (SELFTEST) return; if (EMB && path !== "lead") return; try { return fetch(CRM + "/api/public/" + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true }).catch(function () { }) } catch (e) { } }
  /* Cloudflare Turnstile (invisible): only switched on when the CRM publishes a site key */
  var ts = { id: null, token: "" };
  if (!EMB) try { fetch(CRM + "/api/public/turnstile").then(function (r) { return r.json() }).then(function (c) {
    if (!c || !c.site_key) return;
    window.__dujTs = function () { try { var el = document.createElement("div"); el.style.cssText = "position:fixed;bottom:0;left:0;z-index:-1;opacity:0"; document.body.appendChild(el);
      ts.id = turnstile.render(el, { sitekey: c.site_key, appearance: "interaction-only", "refresh-expired": "auto", callback: function (t) { ts.token = t } }) } catch (e) { } };
    var sc = document.createElement("script"); sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=__dujTs&render=explicit"; sc.async = true; document.head.appendChild(sc);
  }).catch(function () { }) } catch (e) { }
  function tsTake() { var t = ts.token; ts.token = ""; try { if (ts.id != null) turnstile.reset(ts.id) } catch (e) { } return t }
  /* the interest form waits for the CRM to confirm the lead. If the CRM can't be reached, the lead is kept on this device and re-sent
     (while the page is open, every 30 s, and on the next visit). Kept at most 7 days, at most 5 requests; each request carries one
     idempotency key so a re-send is never counted twice. */
  /* a preview copy of the site (a branch address such as preview-x.durat-aljanadriyah.pages.dev, or a local file server) is not
     the live site: the CRM only receives registrations from the live site, so nothing is kept or re-sent from a preview copy */
  var PREVIEW = /^[^.]+\.durat-aljanadriyah\.pages\.dev$/i.test(location.hostname) || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  window.dujPreview = PREVIEW;
  var LQ = "duj-lead-q", LQ_TTL = 7 * 864e5, LQ_MAX = 5, LQ_TRIES = 200;
  if (PREVIEW) { try { localStorage.removeItem(LQ) } catch (e) { } }
  function qGet() { try { var now = Date.now(), a = JSON.parse(localStorage.getItem(LQ) || "[]"); if (!Array.isArray(a)) a = [];
    var ch = 0; a.forEach(function (x) { if (x && x.phone && (!x.idem || !x.q_at)) { x.idem = x.idem || rid() + rid(); x.q_at = x.q_at || now; x.q_n = x.q_n || 0; ch = 1 } });   // requests queued by the older script are kept, not dropped
    var k = a.filter(function (x) { return x && x.idem && x.q_at && now - x.q_at < LQ_TTL && (x.q_n || 0) < LQ_TRIES });
    if (ch || k.length !== a.length) qSet(k); return k } catch (e) { return [] } }
  function qSet(a) { try { if (a.length) localStorage.setItem(LQ, JSON.stringify(a.slice(-LQ_MAX))); else localStorage.removeItem(LQ) } catch (e) { } }
  function wire(b) { var o = {}; for (var k in b) if (k !== "q_at" && k !== "q_n") o[k] = b[k]; return o }
  function sendNow(body) {
    return fetch(CRM + "/api/public/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(wire(body)) })
      .then(function (r) { if (r.ok) return "ok"; if (r.status >= 500 || r.status === 429) return "retry";
        /* refused (e.g. the privacy agreement is missing): keep the server's own words so the visitor is told what is needed */
        return r.json().then(function (j) { lastMsg = j && typeof j.error === "string" ? j.error.slice(0, 200) : "" }, function () { lastMsg = "" }).then(function () { return "bad" }) })
      .catch(function () { return "retry" });
  }
  var sending = {}, lastMsg = "";
  window.dujSendLead = function (d) {
    if (SELFTEST) return Promise.resolve({ ok: false, queued: false, preview: true, selftest: true, message: "" });
    var key = (d.name + "|" + d.phone + "|" + (d.plot || "") + "|" + (d.channel || "")).toLowerCase();
    if (sending[key]) return sending[key];                       // a double tap never creates two requests
    var body = { idem: rid() + rid(), name: d.name, phone: d.phone, plot: d.plot || null, source: "website", channel: d.channel || "masterplan", message: d.message || "", lang: document.documentElement.lang, utm: utm, sid: sid(), page: location.pathname,
      consent: { service: true, marketing: !!d.marketing, version: "2026-12-22", at: new Date().toISOString() }, cf_turnstile: tsTake() };
    var p = sendNow(body).then(function (st) {
      if (st === "retry" && !PREVIEW) { var q = qGet(); body.cf_turnstile = ""; body.q_at = Date.now(); body.q_n = 0; q.push(body); qSet(q) }
      setTimeout(function () { delete sending[key] }, st === "ok" ? 60000 : 0);
      return { ok: st === "ok", queued: st === "retry" && !PREVIEW, preview: PREVIEW && st !== "ok", message: st === "bad" ? lastMsg : "" } });
    sending[key] = p; return p;
  };
  var flushing = false;
  function flushQ() { if (flushing || PREVIEW) return; var q = qGet(); if (!q.length) return; flushing = true; var b = q[0];
    sendNow(b).then(function (st) { flushing = false; var r = qGet(), i = -1; r.forEach(function (x, j) { if (x.idem === b.idem) i = j }); if (i < 0) return;
      if (st === "retry") { r[i].q_n = (r[i].q_n || 0) + 1; qSet(r); return }
      r.splice(i, 1); qSet(r); if (st === "ok") { try { window.track && window.track("lead_resent", { channel: b.channel }) } catch (e) { } } if (r.length) setTimeout(flushQ, 1500) }) }
  setTimeout(flushQ, 3000); setInterval(flushQ, 30000); addEventListener("online", function () { setTimeout(flushQ, 800) });
  var seen = {};
  function ev(kind, plot, block) { var k = kind + ":" + (plot || "") + ":" + (block || ""); if (!CA() || seen[k]) return; seen[k] = 1; post("event", { kind: kind, plot: plot || null, block: block || null, sid: sid() }) }

  /* journey: every meaningful action, batched (pages, location points, zones, filters, search, plots, assistant questions…) */
  var page = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") || "index", jq = [], jt = null;
  /* nothing is logged or sent before consent; if consent is withdrawn, whatever is waiting is dropped */
  function jflush() { jt = null; if (!jq.length) return; if (!CA()) { jq.length = 0; return } var items = jq.splice(0, 40); post("journey", { sid: sid(), page: page, items: items }) }
  function jpush(name, data) { if (!CA()) return; jq.push({ name: name, data: data || {}, page: page }); if (jq.length >= 20) jflush(); else if (!jt) jt = setTimeout(jflush, 4000) }
  addEventListener("pagehide", jflush); document.addEventListener("visibilitychange", function () { if (document.hidden) jflush() });
  var dev = (function () { var w = Math.min(screen.width, innerWidth || screen.width); return w < 700 ? "m" : (w < 1100 && matchMedia("(pointer:coarse)").matches) ? "t" : "d" })();
  function pv() { jpush("page_view", Object.assign({ page: page, dev: dev, lang: document.documentElement.lang || "", ref: (document.referrer && new URL(document.referrer).host !== location.host) ? new URL(document.referrer).host : "" }, utm)) }
  var pvDone = false; function pvOnce() { if (pvDone || !CA()) return; pvDone = true; try { pv() } catch (e) { } }
  pvOnce(); document.addEventListener("duj-consent", function () { if (CA()) pvOnce(); else { jq.length = 0; seen = {} } });

  /* listen to the site's own analytics calls */
  var orig = window.track;
  window.track = function (name, p) {
    try { if (orig) orig.apply(this, arguments) } catch (e) { }
    try { if (EMB && name === "villa_view" && p && p.plot) parent.postMessage({ type: "duj-plot", n: +p.plot }, CRM) } catch (e) { }
    try { jpush(String(name), p) } catch (e) { }
    try {
      p = p || {};
      if (name === "villa_view") ev("plot_view", p.plot);
      else if (name === "block_view") ev("block_view", null, p.block);
      else if (name === "block_share") ev("pdf", null, p.block);
      else if (name === "share" && p.plot) ev("share", +p.plot);
      else if (name === "villa_save") ev("save", p.plot);
      else if (name === "compare_open") ev("compare");
    } catch (e) { }
  };

  /* live statuses and prices: the CRM decides. Prices appear only when the phase has "show prices" on in the CRM. */
  window.__crmApply = function (d) { return apply(d) };   // used by the kept site tests
  function apply(d) {
    if (typeof U === "undefined" || !U || !U.length || !d || !d.plots) return false;
    var show = !!(d.phases && d.phases.P1 && d.phases.P1.show_prices), changed = 0, priced = 0;
    U.forEach(function (u) {
      var x = d.plots[u.n]; if (!x) return;
      var st = x[0] === "s" ? "s" : x[0] === "a" ? (x[1] ? "r" : "a") : "r";      // frozen plots show as not available
      if (u.st !== st) { u.st = st; changed++ }
      /* The price mechanism (23 Dec 2026). The CRM sends, per plot: [2] total, [3] price per m², [4] land price (rate × area),
         [5] transaction tax 5%, [6] brokerage 2.5%, [7] VAT on the brokerage 15%, [8] guarantee (5% of the land price).
         The site shows these figures exactly as sent and never works out a price of its own. u.price is the LAND price;
         u.q holds the lines. An older CRM that sends only a total and a rate: that total is shown, with no breakdown. */
      var v2 = typeof x[4] === "number" && x[4] > 0;
      var pr = show && x[2] > 0 ? (v2 ? x[4] : x[2]) : 0;
      var rt = pr ? (typeof x[3] === "number" && x[3] > 0 ? x[3] : (u.area ? pr / u.area : 0)) : 0;
      var q = pr && v2 ? { land: x[4], rett: x[5], brk: x[6], vat: x[7], total: x[2], g: x[8] } : null;
      if ((u.price || 0) !== pr || (u.x && (u.x.rate || 0) !== rt) || ((u.q && u.q.total) || 0) !== ((q && q.total) || 0)) { u.price = pr; u.q = q; if (u.x) { u.x.rate = rt; u.x.ppm = rt ? Math.round(rt * 100) / 100 : 0 } changed++ }
      if (q && window.DUJ_PRICING && !u._pchk) { u._pchk = 1; try { var L = window.DUJ_PRICING.linesFor(q.land); if (L.total !== q.total || L.guarantee !== q.g) console.warn("price lines for plot " + u.n + " differ from the mechanism; shown as sent") } catch (e) { } }
      if (pr) priced++;
    });
    var on = show && priced > 0;
    if (on !== (window.DUJ_PRICES !== false)) {
      window.DUJ_PRICES = on; document.body.classList.toggle("noprice", !on);
      try { if (typeof POL !== "undefined") POL.price = on } catch (e) { }
      changed++;
    }
    if (changed) {
      try { var ps = U.filter(function (u) { return u.price }).map(function (u) { return u.price });
        if (window.fLimits) window.fLimits(); else if (ps.length && typeof LIM !== "undefined" && typeof F !== "undefined") { var wasAll = !LIM.pr || (F.pr[0] === LIM.pr[0] && F.pr[1] === LIM.pr[1]); LIM.pr = [Math.floor(Math.min.apply(null, ps) / 1e4) * 1e4, Math.ceil(Math.max.apply(null, ps) / 1e4) * 1e4]; if (wasAll) F.pr = LIM.pr.slice() } } catch (e) { }
      try { if (typeof layerDirty !== "undefined") layerDirty = 1; applyF() } catch (e) { try { frame() } catch (_) { } }
      try { if (typeof sel !== "undefined" && sel && byN[sel]) cardFill(byN[sel]) } catch (e) { }
    }
    return true;
  }
  if (/masterplan/.test(location.pathname)) {
    var data = null, tries = 0;
    /* if the CRM can't be reached, say so: statuses on the plan may be out of date (never show everything as confidently available) */
    function stTxt() { return document.documentElement.lang === "en" ? "Plot statuses are not up to date right now. Please confirm with the sales team on 920066268." : "حالة القطع غير محدثة الآن. نرجو التأكد من فريق المبيعات على 920066268." }
    function stale(on) { window.DUJ_STATUS_STALE = !!on; document.body && document.body.classList.toggle("ststale", !!on); var b = document.getElementById("stBan");
      if (on && !b) { b = document.createElement("div"); b.id = "stBan"; b.setAttribute("role", "status"); b.style.cssText = "position:fixed;z-index:41;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);left:50%;transform:translateX(-50%);max-width:min(92vw,520px);text-align:center;pointer-events:none;background:rgba(232,135,90,.95);color:#0a1c2a;font:600 12.5px/1.4 var(--f,Almarai,sans-serif);padding:7px 14px;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.3)";
        document.body.appendChild(b); if (!stale.obs) { stale.obs = new MutationObserver(function () { var x = document.getElementById("stBan"); if (x) x.textContent = stTxt() }); stale.obs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] }) } }
      if (on && b) b.textContent = stTxt();
      if (!on && b) b.remove() }
    fetch(CRM + "/api/public/inventory").then(function (r) { if (!r.ok) throw 0; return r.json() }).then(function (d) { data = d; stale(false); (function wait() { if (!apply(data) && tries++ < 60) setTimeout(wait, 500) })() }).catch(function () { setTimeout(function () { stale(true) }, 1500) });
    // keep statuses fresh while the page is open: every 60 s, only when the tab is visible
    setInterval(function () { if (document.hidden) return; fetch(CRM + "/api/public/inventory", { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json() }).then(function (d) { apply(d); stale(false) }).catch(function () { stale(true) }) }, 60000);
  }
})();
