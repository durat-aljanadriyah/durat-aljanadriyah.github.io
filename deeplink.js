/* Durat Al Janadriyah · one deep-link scheme for the masterplan (YOVI, 23 Dec 2026).
   masterplan.html?plot=773      opens plot 773: its zone, zoomed on it, card open
   masterplan.html?block=45      opens block 45 the same way
   &lang=ar|en and &view=02|03 are optional. Older links keep working: ?u=773 and ?p=773 (sent from the CRM before today), ?b=45.
   Everything that builds or reads a plot or block link uses this file, so the CRM, the share sheet and the page agree. */
(function (g) {
  "use strict";
  var digits = function (v) { return String(v == null ? "" : v).replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x660 }).replace(/[\u06F0-\u06F9]/g, function (d) { return d.charCodeAt(0) - 0x6F0 }).trim() };
  var num = function (v) { var s = digits(v); return /^\d{1,5}$/.test(s) ? +s : 0 };
  /** Reads a query string. Returns { plot, block, lang, view } (0 / "" when absent). A plot wins over a block. */
  function parse(search) {
    var q; try { q = new URLSearchParams(search || "") } catch (e) { return { plot: 0, block: 0, lang: "", view: "" } }
    var plot = num(q.get("plot")) || num(q.get("u")) || num(q.get("p")), block = plot ? 0 : (num(q.get("block")) || num(q.get("b")));
    var lang = q.get("lang"), view = q.get("view");
    return { plot: plot, block: block, lang: lang === "ar" || lang === "en" ? lang : "", view: /^0[1-5]$/.test(view || "") ? view : "" };
  }
  /** Builds the link. kind: "plot" | "block". */
  function build(base, kind, n, lang) { return String(base || "").replace(/[?#].*$/, "") + "?" + (kind === "block" ? "block" : "plot") + "=" + num(n) + (lang === "ar" || lang === "en" ? "&lang=" + lang : "") }
  /** Which close-up view holds a plot (or most of a block's plots). views: { "02": {u:{…}}, "03": … } or { "02": [plot numbers], … }. */
  function viewOf(ns, views) {
    var list = [].concat(ns || []).map(Number), best = "", top = 0;
    Object.keys(views || {}).forEach(function (k) { var v = views[k], has = Array.isArray(v) ? function (n) { return v.indexOf(n) >= 0 } : function (n) { return !!((v && v.u) || v || {})[n] };
      var c = list.filter(has).length; if (c > top) { top = c; best = k } });
    return best;
  }
  /** Moves an old link to the one scheme in the address bar (so a copied address is the new form). */
  function tidy(loc, hist) { try { var q = new URLSearchParams(loc.search), d = parse(loc.search), ch = 0;
      ["u", "p", "b"].forEach(function (k) { if (q.has(k)) { q.delete(k); ch = 1 } });
      if (!ch) return; if (d.plot) q.set("plot", d.plot); else if (d.block) q.set("block", d.block);
      hist.replaceState(null, "", loc.pathname + "?" + q) } catch (e) { } }
  var api = { parse: parse, build: build, viewOf: viewOf, tidy: tidy, num: num };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else g.DUJ_LINK = api;
})(typeof window !== "undefined" ? window : globalThis);
