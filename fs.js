/* Full screen that survives moving between pages (Osama, 23 Dec 2026).
   A browser always leaves full screen when it loads another page, and no page may turn it back on by itself. So while full
   screen is on, the next page of the site opens in a layer that covers the full-screen page: the visitor sees the page change
   and stays in full screen. Leaving full screen puts the page in view into the tab, with its own address.
   One file for every page; the three full-screen buttons use DUJ_FS so they also work from inside the layer. */
(function () {
  "use strict";
  var W = window, D = document, up = null;
  try { if (W.parent !== W && W.parent.location.origin === location.origin && W.parent.__dujShell) up = W.parent } catch (e) { }
  var T = up || W, TD = T.document;
  var on = function () { return !!(TD.fullscreenElement || TD.webkitFullscreenElement) };
  var root = TD.documentElement, ask = root.requestFullscreen || root.webkitRequestFullscreen;
  W.DUJ_FS = {
    shell: !!up, on: on,
    can: !!ask && !!(TD.fullscreenEnabled || TD.webkitFullscreenEnabled),
    toggle: function () { try { if (on()) (TD.exitFullscreen || TD.webkitExitFullscreen).call(TD); else if (ask) { var p = ask.call(root); if (p && p.catch) p.catch(function () { }) } } catch (e) { } },
    onchange: function (f) { TD.addEventListener("fullscreenchange", f); TD.addEventListener("webkitfullscreenchange", f) }
  };
  /** The site page a link leads to, or null: another site, a file, a phone number, a new tab, or a spot on the same page. */
  function page(a, here) {
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return null;
    var raw = a.getAttribute("href") || ""; if (!raw || raw.charAt(0) === "#") return null;
    var u; try { u = new URL(raw, here) } catch (e) { return null }
    if (u.origin !== location.origin || !/^\/(index|location|masterplan|privacy)?(\.html)?$/.test(u.pathname)) return null;
    return u;
  }
  W.DUJ_FS.page = page;
  if (W.parent !== W) return;                                                     // only the outermost page holds the layer
  W.__dujShell = true;
  var fr = null, name = function (p) { return p.replace(/\.html$/, "").replace(/^\/index$/, "/") }, title = D.title;
  function close() { if (!fr) return; var f = fr; fr = null; f.style.opacity = 0; D.documentElement.style.overflow = ""; D.title = title; setTimeout(function () { f.remove() }, 300) }
  function loaded() {
    try {
      var w = fr.contentWindow, d = w.document; D.title = d.title || title; w.focus();
      d.addEventListener("click", function (e) {                                 // back to the page underneath: take the layer away instead of loading it again
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
        var t = e.target, a = t && t.closest && t.closest("a[href]"), u = page(a, w.location.href);
        if (u && !u.search && name(u.pathname) === name(location.pathname)) { e.preventDefault(); if (u.hash) location.hash = u.hash; close() }
      }, true);
    } catch (e) { }
  }
  function open(u) {
    if (!fr) {
      fr = D.createElement("iframe"); fr.id = "fsLayer"; fr.title = D.documentElement.lang === "en" ? "Page" : "الصفحة"; fr.allow = "fullscreen; microphone; clipboard-write; web-share";
      fr.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483600;background:#0a1c2a;opacity:0;transition:opacity .3s";
      fr.addEventListener("load", loaded); fr.src = u; D.body.appendChild(fr); D.documentElement.style.overflow = "hidden";
      try { history.pushState({ dujLayer: 1 }, "") } catch (e) { }                  // the Back button closes the layer before it leaves the site
      requestAnimationFrame(function () { if (fr) fr.style.opacity = 1 });
    } else fr.src = u;
  }
  D.addEventListener("click", function (e) {
    if (!on() || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var t = e.target, a = t && t.closest && t.closest("a[href]"), u = page(a, location.href); if (!u) return;
    if (u.hash && name(u.pathname) === name(location.pathname)) return;              // a section of this same page
    e.preventDefault(); open(u.href);
  }, true);
  addEventListener("popstate", function () { if (fr) close() });
  W.DUJ_FS.onchange(function () { if (!on() && fr) { var to = null; try { to = fr.contentWindow.location.href } catch (e) { } if (to) location.replace(to); else close() } });
  W.DUJ_FS._ = { open: open, close: close, layer: function () { return fr } };        // for the kept tests
})();
