/* Durat Al Janadriyah · link between the public masterplan and the sales CRM
   - live plot status (sold / reserved / frozen) from the CRM
   - every "register interest" lands in the CRM queue (and notifies the sales director)
   - plot / block interest signals feed the CRM demand reports */
(function () {
  "use strict";
  var CRM = "https://durat-crm.pages.dev";
  var sid = (function () { try { var s = localStorage.getItem("duj_sid"); if (!s) { s = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem("duj_sid", s) } return s } catch (e) { return "" } })();
  var q = new URLSearchParams(location.search), utm = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "gclid", "fbclid"].forEach(function (k) { if (q.get(k)) utm[k] = q.get(k) });
  try { if (Object.keys(utm).length) sessionStorage.setItem("duj_utm", JSON.stringify(utm)); else utm = JSON.parse(sessionStorage.getItem("duj_utm") || "{}") } catch (e) { }
  /* shown inside the CRM (staff, not a visitor): confirmed by the CRM's postMessage handshake (c.js) or an exact CRM referrer origin */
  var CRM_ORIGINS = ["https://durat-crm.pages.dev", "https://demo.durat-crm.pages.dev"];
  function isEmb() { if (window.DUJ_EMBED) return true; if (window.parent === window) return false; try { return CRM_ORIGINS.indexOf(new URL(document.referrer).origin) >= 0 } catch (e) { return false } }
  var EMB = isEmb(); document.addEventListener("duj-embed", function () { EMB = true });
  function post(path, body) { if (EMB && path !== "lead") return; try { return fetch(CRM + "/api/public/" + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true }).catch(function () { }) } catch (e) { } }
  /* Cloudflare Turnstile (invisible): only switched on when the CRM publishes a site key */
  var ts = { id: null, token: "" };
  if (!EMB) try { fetch(CRM + "/api/public/turnstile").then(function (r) { return r.json() }).then(function (c) {
    if (!c || !c.site_key) return;
    window.__dujTs = function () { try { var el = document.createElement("div"); el.style.cssText = "position:fixed;bottom:0;left:0;z-index:-1;opacity:0"; document.body.appendChild(el);
      ts.id = turnstile.render(el, { sitekey: c.site_key, appearance: "interaction-only", "refresh-expired": "auto", callback: function (t) { ts.token = t } }) } catch (e) { } };
    var sc = document.createElement("script"); sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=__dujTs&render=explicit"; sc.async = true; document.head.appendChild(sc);
  }).catch(function () { }) } catch (e) { }
  function tsTake() { var t = ts.token; ts.token = ""; try { if (ts.id != null) turnstile.reset(ts.id) } catch (e) { } return t }
  /* the interest form waits for the CRM to confirm the lead; if it can't, the lead is kept here and re-sent (on the next visit and every 30 s) */
  var LQ = "duj-lead-q";
  function qGet() { try { return JSON.parse(localStorage.getItem(LQ) || "[]") } catch (e) { return [] } }
  function qSet(a) { try { localStorage.setItem(LQ, JSON.stringify(a.slice(-10))) } catch (e) { } }
  function sendNow(body) {
    return fetch(CRM + "/api/public/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { if (r.ok) return "ok"; return (r.status >= 500 || r.status === 429) ? "retry" : "bad" })
      .catch(function () { return "retry" });
  }
  window.dujSendLead = function (d) {
    var body = { name: d.name, phone: d.phone, plot: d.plot || null, source: "website", channel: d.channel || "masterplan", message: d.message || "", lang: document.documentElement.lang, utm: utm, sid: sid, page: location.pathname,
      consent: { service: true, marketing: !!d.marketing, version: "2026-12-22", at: new Date().toISOString() }, cf_turnstile: tsTake() };
    return sendNow(body).then(function (st) { if (st === "retry") { var q = qGet(); body.cf_turnstile = ""; q.push(body); qSet(q) } return { ok: st === "ok", queued: st === "retry" } });
  };
  function flushQ() { var q = qGet(); if (!q.length) return; var b = q[0]; sendNow(b).then(function (st) { if (st !== "retry") { var r = qGet(); r.shift(); qSet(r); if (r.length) setTimeout(flushQ, 1500) } }) }
  setTimeout(flushQ, 3000); setInterval(flushQ, 30000);
  var seen = {};
  function ev(kind, plot, block) { var k = kind + ":" + (plot || "") + ":" + (block || ""); if (seen[k]) return; seen[k] = 1; post("event", { kind: kind, plot: plot || null, block: block || null, sid: sid }) }

  /* journey: every meaningful action, batched (pages, location points, zones, filters, search, plots, assistant questions…) */
  var page = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") || "index", jq = [], jt = null;
  function jflush() { if (!jq.length) return; var items = jq.splice(0, 40); post("journey", { sid: sid, page: page, items: items }); jt = null }
  function jpush(name, data) { jq.push({ name: name, data: data || {}, page: page }); if (jq.length >= 20) jflush(); else if (!jt) jt = setTimeout(jflush, 4000) }
  addEventListener("pagehide", jflush); document.addEventListener("visibilitychange", function () { if (document.hidden) jflush() });
  var dev = (function () { var w = Math.min(screen.width, innerWidth || screen.width); return w < 700 ? "m" : (w < 1100 && matchMedia("(pointer:coarse)").matches) ? "t" : "d" })();
  jpush("page_view", Object.assign({ page: page, dev: dev, lang: document.documentElement.lang || "", ref: (document.referrer && new URL(document.referrer).host !== location.host) ? new URL(document.referrer).host : "" }, utm));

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
  function apply(d) {
    if (typeof U === "undefined" || !U || !U.length || !d || !d.plots) return false;
    var show = !!(d.phases && d.phases.P1 && d.phases.P1.show_prices), changed = 0, priced = 0;
    U.forEach(function (u) {
      var x = d.plots[u.n]; if (!x) return;
      var st = x[0] === "s" ? "s" : x[0] === "a" ? (x[1] ? "r" : "a") : "r";      // frozen plots show as not available
      if (u.st !== st) { u.st = st; changed++ }
      var pr = show && x[2] > 0 ? x[2] : 0;
      if ((u.price || 0) !== pr) { u.price = pr; if (u.x) u.x.ppm = pr && u.area ? Math.round(pr / u.area) : 0; changed++ }
      if (pr) priced++;
    });
    var on = show && priced > 0;
    if (on !== (window.ANARA_PRICES !== false)) {
      window.ANARA_PRICES = on; document.body.classList.toggle("noprice", !on);
      try { if (typeof POL !== "undefined") POL.price = on } catch (e) { }
      changed++;
    }
    if (changed) {
      try { var ps = U.filter(function (u) { return u.price }).map(function (u) { return u.price });
        if (ps.length && typeof LIM !== "undefined" && typeof F !== "undefined") { var wasAll = !LIM.pr || (F.pr[0] === LIM.pr[0] && F.pr[1] === LIM.pr[1]); LIM.pr = [Math.floor(Math.min.apply(null, ps) / 1e4) * 1e4, Math.ceil(Math.max.apply(null, ps) / 1e4) * 1e4]; if (wasAll) F.pr = LIM.pr.slice() } } catch (e) { }
      try { if (typeof layerDirty !== "undefined") layerDirty = 1; applyF() } catch (e) { try { frame() } catch (_) { } }
      try { if (typeof sel !== "undefined" && sel && byN[sel]) cardFill(byN[sel]) } catch (e) { }
    }
    return true;
  }
  if (/masterplan/.test(location.pathname)) {
    var data = null, tries = 0;
    /* if the CRM can't be reached, say so: statuses on the plan may be out of date (never show everything as confidently available) */
    function stale(on) { window.DUJ_STATUS_STALE = !!on; document.body && document.body.classList.toggle("ststale", !!on); var b = document.getElementById("stBan");
      if (on && !b) { b = document.createElement("div"); b.id = "stBan"; b.setAttribute("role", "status"); b.style.cssText = "position:fixed;z-index:60;top:calc(env(safe-area-inset-top,0px) + 64px);left:50%;transform:translateX(-50%);background:rgba(232,135,90,.95);color:#0a1c2a;font:600 12.5px/1.4 var(--f,Almarai,sans-serif);padding:7px 14px;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.3)";
        b.textContent = document.documentElement.lang === "en" ? "Plot statuses are not up to date right now. Please confirm with the sales team on 920066268." : "حالة القطع غير محدثة الآن. نرجو التأكد من فريق المبيعات على 920066268."; document.body.appendChild(b) }
      if (!on && b) b.remove() }
    fetch(CRM + "/api/public/inventory").then(function (r) { if (!r.ok) throw 0; return r.json() }).then(function (d) { data = d; stale(false); (function wait() { if (!apply(data) && tries++ < 60) setTimeout(wait, 500) })() }).catch(function () { setTimeout(function () { stale(true) }, 1500) });
    // keep statuses fresh while the page is open: every 60 s, only when the tab is visible
    setInterval(function () { if (document.hidden) return; fetch(CRM + "/api/public/inventory", { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json() }).then(function (d) { apply(d); stale(false) }).catch(function () { stale(true) }) }, 60000);
  }
})();
