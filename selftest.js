/* Durat Al Janadriyah · release checks for the sales website (YOVI, 23 Dec 2026).
   Not linked from any page. A tester loads it by hand on the site's own address:
     var s=document.createElement("script");s.src="/selftest.js";document.head.appendChild(s)
   then calls __siteTest() until it says finished, and reads __siteTestSummary() / __siteTestChunk(i).
   It opens each page in a same-origin frame with ?selftest=1 (analytics, lead sending and assistant logging are off in
   that mode: see c.js, crm.js, cop.js), at each width and language, runs the shared detector library on what is drawn,
   and compares every price with the CRM feed. It never sends the registration form and never presses "accept all".
   How to run and what "pass" means: RELEASE-CHECKS.md. Design and limits: selftest/README.md. */
(function () {
  "use strict";
  var W = window; if (W.parent !== W || W.__siteTest) return;                 // never inside a frame, never twice
  var KEY = "duj_selftest_v1", FEED = "https://durat-crm.pages.dev/api/public/inventory";
  var PAGES = ["/", "/location", "/masterplan", "/privacy", "/404"];
  var PLOTS = [773, 22, 28, 53, 623, 3, 1, 2071], BLOCKS = [5, 1, 45, 12, 30, 60, 84, 100, 120, 140];
  var ASK = { ar: ["كم سعر القطعة 773", "القطعة 144", "ما هو ضمان الحجز", "قطع تجارية على شارع خريص", "بلوك 5", "كيف أحجز", "وين الموقع"], en: ["price of plot 773", "plot 144", "what is the reservation guarantee", "commercial plots on Khurais Road", "block 5", "how do I reserve", "where is it"] };
  var WANT = "1.3.0";                                  // the detector version this runner was written for
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms) }) };
  var D = function () { return W.DuratDetect }, DATA = function () { return W.__SELFTEST_DATA || { stack: {}, allow: [] } };
  function script(src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = function () { rej(new Error("could not load " + src)) }; document.head.appendChild(s) }) }
  var ready = Promise.all([W.DuratDetect ? 0 : script("/selftest-detect.js?v=" + WANT), W.__SELFTEST_DATA ? 0 : script("/selftest-data.js?v=" + WANT)]).then(function () { if (D().VERSION !== WANT) throw new Error("an old copy of the checks was loaded (" + D().VERSION + ", want " + WANT + "): clear the cache") });
  var digits = function (t) { return String(t || "").replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x660 }).replace(/[\u066C\u060C]/g, ",").replace(/\u066B/g, ".") };
  var money = function (n) { return [Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }), Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 }), Math.round(n).toLocaleString("en-US")] };
  var r2 = function (x) { return Math.round((x + 1e-9) * 100) / 100 }, near = function (a, b) { return Math.abs(Number(a) - Number(b)) < 0.011 };

  /* ---------- the plan: which page, state, language and width ---------- */
  function plan(o) {
    var langs = o.langs || ["ar", "en"], widths = o.widths || [1440, 1024, 768, 390], steps = [];
    langs.forEach(function (lang) { widths.forEach(function (width) { (o.pages || PAGES).forEach(function (page) {
      var states = ["page"];
      if (page === "/masterplan") {
        // every state in Arabic at desktop and phone and in English at desktop; the other sizes get the page, one plot card and one block card (o.full: all)
        var deep = o.full || (lang === "ar" && (width === 1440 || width === 390)) || (lang === "en" && width === 1440);
        states = deep ? ["page", "switches"].concat(PLOTS.map(function (n) { return "plot:" + n }), ["plot:phase2", "plot:noprice"], BLOCKS.map(function (b) { return "block:" + b }), ["filters", "search:ب 5", "search:773", "assistant", "share", "form", "missing"]) : ["page", "plot:773", "block:5"];
      }
      states.forEach(function (st) { if (!o.states || o.states.some(function (x) { return st.indexOf(x) === 0 })) steps.push({ key: [lang, width, page, st].join("|"), lang: lang, width: width, page: page, state: st }) });
    }) }) });
    return steps;
  }

  /* ---------- one frame per page, language and width ---------- */
  var frame = null, frameKey = "", blocked = { send: 0, submit: 0 }, tried = [];
  function note(m, u, via) { if (tried.length < 200) tried.push(String(m).toUpperCase() + " " + String(u && u.url || u || "").replace(/^https?:\/\/[^/]+/, function (h) { return h.indexOf(location.host) >= 0 ? "" : h }).split("?")[0].slice(0, 90) + " (" + via + ", stopped)") }
  function guard(w) {                                    // nothing leaves a test frame, whatever a page or a mistake in this file tries
    var f = w.fetch; w.fetch = function (u, init) { var m = String((init && init.method) || (u && u.method) || "GET").toUpperCase(); if (m !== "GET" && m !== "HEAD") { blocked.send++; note(m, u, "fetch"); return Promise.reject(new Error("release checks: sending is off")) } return f.apply(this, arguments) };
    try { w.navigator.sendBeacon = function (u) { blocked.send++; note("POST", u, "beacon"); return true } } catch (e) { }
    var xo = w.XMLHttpRequest.prototype.open; w.XMLHttpRequest.prototype.open = function (m, u) { if (!/^(GET|HEAD)$/i.test(m)) { blocked.send++; note(m, u, "xhr"); throw new Error("release checks: sending is off") } return xo.apply(this, arguments) };
    w.document.addEventListener("click", function (e) { var t = e.target && e.target.closest && e.target.closest('#rWa,[type=submit],#dujcb [data-c]:not([data-c="det"])'), b = e.target && e.target.closest && e.target.closest("button,input"); if (t || (b && b.form && b.type === "submit")) { blocked.submit++; note("PRESS", (t || b).id || (t || b).textContent, "button"); e.preventDefault(); e.stopImmediatePropagation() } }, true);
    w.document.addEventListener("submit", function (e) { blocked.submit++; note("SUBMIT", e.target && e.target.action, "form"); e.preventDefault(); e.stopImmediatePropagation() }, true);
    w.print = function () { }; w.open = function () { return null }; try { Object.defineProperty(w.navigator, "share", { value: undefined, configurable: true }) } catch (e) { }
  }
  function boot(step, query) {
    var key = [step.lang, step.width, step.page, query || ""].join("|");
    if (frame && frameKey === key && frame.contentWindow && frame.contentWindow.__ddLog) return Promise.resolve(frame.contentWindow);
    if (frame) frame.remove();
    var h = step.width <= 480 ? 844 : 900, f = frame = document.createElement("iframe"); frameKey = key;
    f.title = "selftest"; f.setAttribute("data-selftest", "1");
    f.style.cssText = "position:fixed;left:0;top:0;z-index:2147483000;width:" + step.width + "px;height:" + h + "px;border:0;background:#fff;transform-origin:0 0;transform:scale(" + Math.min(1, innerWidth / step.width, innerHeight / h).toFixed(3) + ");box-shadow:0 0 0 2px #467B83";
    f.src = step.page + "?selftest=1&lang=" + step.lang + (query || ""); document.body.appendChild(f);
    var t0 = Date.now(), hooked = false;
    return (function wait() {
      return sleep(200).then(function () {
        var w = f.contentWindow, d = null; try { d = w.document } catch (e) { }
        if (d && d.documentElement && !hooked && w.location.href !== "about:blank") { hooked = true; try { D().hook(w); guard(w) } catch (e) { } }
        var up = d && d.readyState === "complete" && d.body && d.body.children.length > 0;
        if (up && step.page === "/masterplan") up = !!w.DujCopilot && typeof w.select === "function";
        // the loading overlay covers the page until it is ready: testing under it reports every control as covered
        var veil = d && (vis(d.getElementById("boot")) || vis(d.getElementById("dujboot")));
        if (up && veil) up = false;
        if (!up && Date.now() - t0 < 45000) return wait();
        w.__veilStuck = !!veil;
        return settle(w).then(function () { return quiet(w) }).then(function () { return w });
      });
    })();
  }
  function vis(el) { if (!el) return false; var r = el.getBoundingClientRect(), s = el.ownerDocument.defaultView.getComputedStyle(el); return r.width > 1 && r.height > 1 && s.display !== "none" && s.visibility !== "hidden" && parseFloat(s.opacity || "1") > 0.05 }
  function settle(w, ms) { return sleep(ms || 900).then(function () { try { return Promise.race([w.document.fonts.ready, sleep(1500)]) } catch (e) { } }).then(function () { return new Promise(function (r) { w.requestAnimationFrame(function () { w.requestAnimationFrame(r) }) }) }) }
  /** Wait until no new file has been asked for during 600 ms (at most 6 s): pictures and data are in. */
  function quiet(w, max) { var t0 = Date.now(), last = -1, since = Date.now(); return (function loop() { var n = 0; try { n = w.performance.getEntriesByType("resource").length } catch (e) { } if (n !== last) { last = n; since = Date.now() } if (Date.now() - since >= 600 || Date.now() - t0 > (max || 6000)) return Promise.resolve(); return sleep(150).then(loop) })() }
  /** "High" only for what blocks or misleads. */
  var HIGH_OK = /^(SQUEEZED|HIT|OUTSIDE|CONSOLE|NET|RAW|MONEY|DEAD|RUNNER|IMG|PRICE|CARD|FORM|ASSISTANT)$/;
  function calm(fs) { return fs.map(function (f) { if (f.severity === "high" && !HIGH_OK.test(f.rule)) { var g = {}; for (var k in f) g[k] = f[k]; g.severity = "medium"; return g } return f }) }
  /** Is a card expected for this plot? Not when its phase is closed or it is frozen: the site says so instead. */
  /** The layout table of the page under test (a class can be laid out differently on another page). */
  function pageStack(page) { var d = DATA(), f = page === "/" ? "index.html" : String(page).replace(/^\//, "") + ".html"; return (d.stackByPage && d.stackByPage[f]) || d.stack }
  function cardExpected(n) { var r = row(n), ph = r && feed && feed.phases && feed.phases[r[3]]; if (!r) return false; if (!feed && r[3] !== "P1") return false;   // no price feed on a preview address: Phase 2 answers with a message, not a card
    if (ph && ph.state && ph.state !== "open") return false; return true }
  function type(w, el, v) { if (!el) return; el.focus(); Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value").set.call(el, v); el.dispatchEvent(new w.Event("input", { bubbles: true })) }
  function tidy(w) {                                     // back to the bare plan between states
    var d = w.document; try { w.blkClose && w.blkClose(); w.blkSetMode && w.BLK_MODE && w.blkSetMode(false) } catch (e) { }
    ["#mX", "#rCl", "#cClose", "#fClose", "#fDone"].forEach(function (s) { var b = d.querySelector(s); if (b && vis(b)) try { b.click() } catch (e) { } });
    try { w.DujCopilot && w.DujCopilot.close && w.DujCopilot.close() } catch (e) { }
    d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); var si = d.getElementById("sIn"); if (si && si.value) type(w, si, "");
    return sleep(250);
  }

  /* ---------- the states of the masterplan ---------- */
  var feed = null, units = null;
  function data() { return Promise.all([feed ? feed : fetch(FEED, { cache: "no-store" }).then(function (r) { return r.json() }).catch(function () { return null }), units ? units : fetch("/mp/units.json").then(function (r) { return r.json() }).catch(function () { return null })]).then(function (a) { feed = a[0]; units = a[1]; return a }) }
  function row(n) { return units && units.u ? units.u.filter(function (r) { return r[0] === n })[0] : null }
  function priceOf(n) { var p = feed && feed.plots && feed.plots[n], r = row(n), ph = r && feed && feed.phases && feed.phases[r[3]]; return { p: p, shown: !!(p && p[2] > 0 && (!ph || ph.show_prices !== false)) } }
  function extra(sev, detail, rule) { return { rule: rule || "PRICE", severity: sev, selector: "#card", text: "", rect: [0, 0, 0, 0], detail: detail } }
  function open(w, step) {
    var d = w.document, st = step.state, m = /^(\w+):(.*)$/.exec(st) || [0, st, ""], kind = m[1], arg = m[2], out = [];
    if (kind === "page") return Promise.resolve(out);
    if (kind === "switches") return Promise.resolve(out);             // the detector presses the colour and zone switches itself (see run)
    if (kind === "plot") {
      var n = +arg;
      if (arg === "phase2") n = ((units && units.u || []).filter(function (r) { return r[3] === "P2" })[0] || [0])[0];
      if (arg === "noprice") n = ((units && units.u || []).filter(function (r) { return r[3] === "P1" && !(feed && feed.plots && feed.plots[r[0]] && feed.plots[r[0]][2] > 0) })[0] || [0])[0];
      if (!n) return Promise.resolve(null);
      w.select(n); return settle(w, 1100).then(function late(k) { var c0 = d.getElementById("card"); k = k || 0; if (k < 8 && cardExpected(n) && !(c0 && vis(c0))) return sleep(500).then(function () { return late(k + 1) }) }).then(function () {
        var card = d.getElementById("card"), text = digits(card && card.textContent), q = priceOf(n), on = card && vis(card);
        if (/^\d+$/.test(arg) && !on && cardExpected(n)) out.push(extra("high", "plot " + n + " was asked for and no card opened", "CARD"));
        if (on && q.shown) { var want = money(q.p[2]).concat(q.p[4] ? money(q.p[4]) : []); if (!want.some(function (s) { return text.indexOf(s) >= 0 })) out.push(extra("high", "plot " + n + ": the card shows neither the feed's total " + want[0] + " nor its land price")) }
        if (on && !q.shown && q.p && q.p[2] > 0 && text.indexOf(money(q.p[2])[0]) >= 0) out.push(extra("high", "plot " + n + ": prices are hidden for its phase but the card shows the total"));
        if (on && /NaN|undefined|null ر\.س/.test(text)) out.push(extra("high", "plot " + n + ": a broken figure on the card"));
        return out;
      });
    }
    if (kind === "block") { var has = (units && units.u || []).some(function (r) { return r[3] === "P1" && r[15] && r[15].b === +arg }); if (!has) return Promise.resolve(null); return Promise.resolve(w.blkSelect(+arg)).then(function () { return settle(w, 1100) }).then(function () { return out }) }
    if (kind === "filters") { var fo = d.getElementById("fOpen"); if (fo) fo.click(); return settle(w, 700).then(function () { return out }) }
    if (kind === "search") { type(w, d.getElementById("sIn"), arg); return settle(w, 900).then(function () { if (!vis(d.getElementById("sug")) && !/^\d+$/.test(arg)) out.push(extra("medium", "typing «" + arg + "» in the search shows no suggestion or hint", "SEARCH")); return out }) }
    if (kind === "assistant") {
      (ASK[step.lang] || []).forEach(function (qn) { var a = null; try { a = w.DujCopilot.answer(qn) } catch (e) { a = { t: ["error: " + e.message] } }
        var txt = [].concat((a && a.t) || []).join(" ");
        if (!txt.trim()) out.push(extra("high", "no answer to «" + qn + "»", "ASSISTANT"));
        else if (/undefined|NaN|\[object|error:/.test(txt)) out.push(extra("high", "broken answer to «" + qn + "»: " + txt.slice(0, 80), "ASSISTANT"));
        else if (step.lang === "en" && /[\u0600-\u06FF]{3,}/.test(txt)) out.push(extra("medium", "Arabic in the English answer to «" + qn + "»: " + txt.slice(0, 60), "ASSISTANT"));
        else if (step.lang === "ar" && !/[\u0600-\u06FF]/.test(txt)) out.push(extra("medium", "no Arabic in the answer to «" + qn + "»", "ASSISTANT")) });
      try { w.DujCopilot.open() } catch (e) { } return settle(w, 900).then(function () { return out });
    }
    if (kind === "share") { w.select(773); return settle(w, 900).then(function () { var b = d.getElementById("cShare"); if (b) b.click(); return settle(w, 700) }).then(function () { return out }) }
    if (kind === "form") {
      w.select(773); return settle(w, 900).then(function () { var b = d.getElementById("cReg"); if (b && !b.disabled) b.click(); return settle(w, 800) }).then(function () {
        var c1 = d.getElementById("rC1"), c2 = d.getElementById("rC2"), send = d.getElementById("rWa");
        if (!send || !vis(send)) out.push(extra("high", "the registration form did not open from the plot card", "FORM"));
        if (c1 && c1.checked) out.push(extra("high", "the privacy consent box is ticked before the visitor ticks it", "FORM"));
        if (c2 && c2.checked) out.push(extra("high", "the marketing consent box is ticked before the visitor ticks it", "FORM"));
        return out;                                                  // looked at, never sent: the guard above refuses a press on the send button
      });
    }
    return Promise.resolve(out);
  }
  function runStep(step, o) {
    var t0 = Date.now(), base = { key: step.key, score: 100, high: 0, medium: 0, polish: 0, allowed: 0, ms: 0, findings: [] };
    return boot(step, step.state === "missing" ? "&plot=99999" : "").then(function (w) {
      var d = w.document;
      if (w.__veilStuck) return Object.assign(base, { score: 0, high: 1, ms: Date.now() - t0, findings: [extra("high", "the loading overlay never went away in the test frame after 45 s: the page under it was not tested", "RUNNER")] });
      if (!w.DUJ_SELFTEST) return Object.assign(base, { score: 0, high: 1, findings: [extra("high", "this copy of the site has no release-check switch (upload the new c.js, crm.js and cop.js first); nothing was opened", "RUNNER")], stop: true });
      w.__ddLog.console.length = 0; w.__ddLog.net.length = step.state === "page" ? w.__ddLog.net.length : 0;
      var pre = step.page === "/masterplan" && step.state !== "page" && step.state !== "missing" ? tidy(w) : Promise.resolve();
      return pre.then(function () { return open(w, step) }).then(function (more) {
        if (more === null) return Object.assign(base, { errors: { skipped: "nothing of this kind in the data" } });
        if (step.state === "missing" && vis(d.getElementById("card")) && /99999/.test(digits(d.getElementById("card").textContent))) more.push(extra("high", "a link to a plot that does not exist opened a card", "CARD"));
        var desk = step.width >= 1280, act = step.state === "switches";
        return D().runAll(d, { win: w, vw: step.width, vh: step.width <= 480 ? 844 : 900, stack: pageStack(step.page), allow: DATA().allow, ctx: { page: step.page + " " + step.state }, font: /almarai/i, focus: desk && step.lang === "ar" && o.focus !== false && (step.state === "page" || step.state === "form"), active: act, deadSel: "#cmSeg button,#zNav button,.useg button", only: act ? ["DEAD", "HIT", "CONSOLE", "NET"] : undefined }).then(function (r) {
          var fs = calm(r.findings.filter(function (f) { return !f.allowed }).concat(more)), c = { high: 0, medium: 0, polish: 0 }; fs.forEach(function (f) { c[f.severity]++ });
          return Object.assign(base, { score: D().score(fs), high: c.high, medium: c.medium, polish: c.polish, allowed: r.counts.allowed, ms: Date.now() - t0, findings: fs.slice(0, 60), errors: Object.keys(r.errors).length ? r.errors : undefined });
        });
      });
    }).catch(function (e) { return Object.assign(base, { score: 0, high: 1, ms: Date.now() - t0, findings: [extra("high", "the check itself failed here: " + String(e && e.message || e).slice(0, 140), "RUNNER")] }) });
  }

  /* ---------- figures: every priced plot in the feed, to the halala ---------- */
  function figures() {
    var out = [], ok = function (name, pass, detail) { out.push({ flow: name, pass: !!pass, detail: String(detail).slice(0, 240) }) };
    return data().then(function () {
      if (!feed || !feed.plots) { ok("the CRM price feed answers", false, "no answer from " + FEED); return out }
      var P = feed.pricing || {}, rt = P.rett_pct != null ? P.rett_pct : 5, br = P.brokerage_pct != null ? P.brokerage_pct : 2.5, vt = P.brokerage_vat_pct != null ? P.brokerage_vat_pct : 15, n = 0, sum = [], lines = [], area = [], gua = [], old = 0;
      Object.keys(feed.plots).forEach(function (k) { var p = feed.plots[k]; if (!p || !(p[2] > 0)) return; if (p.length < 9 || !(p[4] > 0)) { old++; return } n++;
        var land = p[4], u = row(+k);
        if (!near(land + p[5] + p[6] + p[7], p[2])) sum.push(k);
        if (!near(r2(land * rt / 100), p[5]) || !near(r2(land * br / 100), p[6]) || !near(r2(p[6] * vt / 100), p[7])) lines.push(k);
        if (!near(r2(land * 0.05), p[8])) gua.push(k);
        if (u && u[4] > 0 && p[3] > 0 && Math.abs(r2(p[3] * u[4]) - land) > 1) area.push(k) });
      var show = function (a) { return a.length ? a.length + " plots, e.g. " + a.slice(0, 8).join(", ") : "all exact" };
      ok("feed: priced plots carry the full breakdown", n > 0 && old === 0, n + " with a breakdown, " + old + " with a total only");
      ok("feed: land price + tax + brokerage + VAT = total", !sum.length, show(sum));
      ok("feed: tax " + rt + "%, brokerage " + br + "%, VAT " + vt + "% of the brokerage", !lines.length, show(lines));
      ok("feed: the guarantee is 5% of the land price", !gua.length, show(gua));
      ok("feed: rate × the website's area = land price (within one riyal)", !area.length, show(area));
      return out;
    }).catch(function (e) { ok("figures", false, "the check itself failed: " + (e && e.message || e)); return out });
  }

  /* ---------- the run, the report ---------- */
  function load() { try { return JSON.parse(sessionStorage.getItem(KEY) || "null") } catch (e) { return null } }
  function view(s) { var c = { high: 0, medium: 0, polish: 0 }; s.results.forEach(function (r) { c.high += r.high; c.medium += r.medium; c.polish += r.polish });
    return { running: s.running, done: s.results.length, total: s.steps.length, units: s.results.length + " of " + s.steps.length + " steps done", high: c.high, medium: c.medium, polish: c.polish, flows: s.flows.length ? s.flows.filter(function (f) { return f.pass }).length + "/" + s.flows.length + " pass" : "not run yet", blocked: s.blocked, finished: !!s.finished, note: s.note } }
  function save(s) { try { sessionStorage.setItem(KEY, JSON.stringify(s)) } catch (e) { s.note = "progress could not be saved: do not reload" } W.__siteTestState = view(s) }
  var busy = false;
  function siteTest(o) {
    o = o || {}; if (busy) return Promise.resolve(Object.assign({}, W.__siteTestState, { note: "already running in this page" })); busy = true;
    return ready.then(function () {
      var prev = load(), s = o.reset || !prev || prev.finished ? null : prev;        // an unfinished run carries on; { reset: true } starts over
      if (!s) { var steps = plan(o); if (o.slice && o.of) { var per = Math.ceil(steps.length / o.of); steps = steps.slice((o.slice - 1) * per, o.slice * per) }
        s = { opts: o, steps: steps, results: [], flows: [], flowsDone: o.flows === false, started: Date.now(), finished: null, running: true, note: "", blocked: { send: 0, submit: 0 } } }
      s.running = true; s.note = ""; save(s);
      var deadline = Date.now() + (o.budgetMs || 34000);
      var first = s.flowsDone ? data() : figures().then(function (f) { s.flows = f; s.flowsDone = true; save(s) });
      return first.then(function loop() {
        var done = {}; s.results.forEach(function (r) { done[r.key] = 1 }); var next = s.steps.filter(function (x) { return !done[x.key] })[0];
        if (!next || Date.now() >= deadline) return;
        return runStep(next, s.opts).then(function (r) { s.results.push(r); s.blocked = { send: Math.max(s.blocked.send, blocked.send), submit: Math.max(s.blocked.submit, blocked.submit) }; if (tried.length) { s.tried = (s.tried || []).concat(tried).slice(0, 200); tried.length = 0 } if (r.stop) s.steps = s.steps.filter(function (x) { return x.key === next.key || done[x.key] }); save(s); return loop() });
      }).then(function () {
        if (s.results.length >= s.steps.length) { s.finished = Date.now(); s.running = false; s.note = "finished: read it with __siteTestSummary() or __siteTestReport()"; if (frame) { frame.remove(); frame = null }
          s.flows = s.flows.filter(function (f) { return f.flow.indexOf("nothing was sent") !== 0 }).concat([{ flow: "nothing was sent: no form, no lead, no log, no \"accept all\"", pass: !s.blocked.send && !s.blocked.submit, detail: s.blocked.send + " sends and " + s.blocked.submit + " presses were stopped by the guard" }]) }
        else { s.running = false; s.note = "time budget used: call __siteTest() again to continue" }
        save(s); return W.__siteTestState;
      });
    }).catch(function (e) { return { note: "could not start: " + (e && e.message || e) } }).then(function (v) { busy = false; return v });
  }
  function report() {
    var s = load(); if (!s) return "{}";
    var text = JSON.stringify({ version: D() && D().VERSION, summary: view(s), pass: !!s.finished && !s.results.some(function (r) { return r.high }) && s.flows.every(function (f) { return f.pass }), flows: s.flows,
      worst: s.results.slice().sort(function (a, b) { return a.score - b.score }).slice(0, 15).map(function (r) { return r.score + " " + r.key }),
      screens: s.results.map(function (r) { return { k: r.key, score: r.score, h: r.high, m: r.medium, p: r.polish, ms: r.ms, e: r.errors, f: r.findings.map(function (f) { return [f.rule, f.severity[0], f.selector, f.text, f.rect.join(","), f.detail] }) } }) });
    W.__siteTestText = text; return "report ready: " + text.length + " characters in " + Math.ceil(text.length / 900) + " chunks; read with __siteTestChunk(0..n-1)";
  }
  function summary() {
    var s = load(); if (!s) return "no run yet"; var rows = [], by = {};
    s.results.forEach(function (r) { var k = r.key.split("|"), where = k[2] + " " + k[3]; by[where] = by[where] || { h: 0, m: 0 }; by[where].h += r.high; by[where].m += r.medium;
      r.findings.forEach(function (f) { if (f.severity === "polish") return; var g = {}; for (var x in f) g[x] = f[x]; g.lang = k[0]; g.width = +k[1]; g.where = where; rows.push(g) }) });
    var merged = D().merge(rows, 25);
    var lines = merged.map(function (g) { return g.severity[0].toUpperCase() + " ×" + g.count + " " + g.rule + " " + g.selector + " — " + g.detail + " [w " + g.widths.join("/") + " · " + g.langs.join("/") + " · " + g.where.slice(0, 4).join(", ") + (g.where.length > 4 ? " +" + (g.where.length - 4) : "") + "]" });
    var top = Object.keys(by).filter(function (k) { return by[k].h + by[k].m > 0 }).sort(function (a, b) { return by[b].h - by[a].h || by[b].m - by[a].m }).slice(0, 12).map(function (k) { return k + ": " + by[k].h + " high, " + by[k].m + " medium" });
    var gate = !s.finished ? "GATE: NOT FINISHED" : !s.results.length || s.results.some(function (r) { return r.high }) || s.flows.some(function (f) { return !f.pass }) ? "GATE: FAIL" : "GATE: PASS";
    var text = gate + " · checks " + D().VERSION + "\n" + JSON.stringify(view(s)) + "\n" + s.flows.filter(function (f) { return !f.pass }).map(function (f) { return "FLOW FAIL " + f.flow + " — " + f.detail }).join("\n") + "\nTOP SCREENS\n" + top.join("\n") + "\nFAULTS (" + merged.length + " distinct)\n" + lines.join("\n");
    W.__siteTestText = text; return "summary ready: " + text.length + " characters in " + Math.ceil(text.length / 900) + " chunks";
  }
  /** Everything a test frame tried to send or press that could leave the page (each was stopped), for proving nothing was submitted. */
  function netReport() {
    var s = load(), a = ((s && s.tried) || []).concat(tried), posts = [];
    try { performance.getEntriesByType("resource").forEach(function (e) { if (/\/api\/public\/(lead|asklog|askrate|event|journey)/.test(e.name)) posts.push(e.name.replace(/^https?:\/\/[^/]+/, "").split("?")[0]) }) } catch (e) { }
    var text = "stopped by the guard: " + a.length + (a.length ? "\n" + a.join("\n") : " — none") + "\nrequests from this tab to the CRM's lead, log or event addresses: " + posts.length + (posts.length ? "\n" + posts.slice(0, 40).join("\n") : " — none");
    W.__siteTestText = text; return text.length > 850 ? "net ready: " + text.length + " characters in " + Math.ceil(text.length / 900) + " chunks" : text;
  }
  siteTest.guard = guard;                                   // for the unit test of the no-send guard
  W.__siteTest = siteTest; W.__siteTestReport = report; W.__siteTestSummary = summary; W.__siteTestNet = netReport;
  siteTest.calm = calm; siteTest.quiet = quiet; siteTest.pageStack = pageStack;
  W.__siteTestChunk = function (i) { if (!W.__siteTestText) report(); return String(W.__siteTestText).slice(i * 900, (i + 1) * 900) };
  W.__siteTestPlan = function (o) { return plan(o || {}).map(function (x) { return x.key }) };
  W.__siteTestReset = function () { sessionStorage.removeItem(KEY); if (frame) { frame.remove(); frame = null } W.__siteTestState = null; blocked = { send: 0, submit: 0 }; return "cleared" };
  var p0 = load(); W.__siteTestState = p0 ? view(p0) : null;
})();
