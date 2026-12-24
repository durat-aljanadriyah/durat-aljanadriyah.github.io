/* Durat release checks · detector library (plain JS, no dependencies).
   One file, loaded by the CRM demo runner and by the website runner; copies are kept identical by selftest/sync.mjs.
   It looks at a rendered document the way a person would: is anything outside its card, cut off, covered, touching,
   too small, in the wrong language, or showing raw codes. Every finding is { rule, severity, selector, text, rect, detail }.
   Severity: high = a person is blocked or misled; medium = looks broken; polish = small.
   Layout rules need a real browser; text rules also run under jsdom (see tests). */
(function (root) {
  "use strict";
  var VERSION = "1.3.0";
  var CAP = 40;                       // findings kept per rule per screen
  var CONTROLS = 'button,a[href],input:not([type=hidden]),select,textarea,[role=button],[role=tab],[role=switch],[role=menuitem],[role=checkbox],[role=radio],[tabindex]:not([tabindex="-1"])';
  var CONTAINERS = '[role=dialog],[data-container],.card,.drawer,.modal,.pop,.popover,.pk-drop,td,th,.bar-top,.toolbar,.chips-row,#card,#bcard,#pcard,#cop,.glass';
  var BLOCKS = '.card,.tw,table,.chips-row,.bar-top,.toolbar,.p3d,.kpis,.hero,section,[data-block]';
  var POPS = '[role=menu],[role=listbox],.pop,.popover,.pk-drop,.menu,.dd,[data-popover]';
  var CHROME = 'button,label,th,h1,h2,h3,h4,legend,summary,[role=tab],nav a,.hint,.pill,.chip,.btn,dt';
  var DENY = /حذف|إلغاء الصفقة|اعتماد|رفض|إرسال|تأكيد|حفظ|سحب|تسجيل|إنشاء|delete|approve|reject|send|confirm|save|submit|withdraw|create|sign out|خروج/i;
  var BRANDS = /^(linkedin|instagram|snapchat|tiktok|claude|anthropic|resend|outlook|cloudflare|turnstile|neon|yovi|durat|aljanadriyah|al|janadriyah|waheej|whatsapp|pdf|excel|csv|google|microsoft|clarity|analytics|sar|iban|sms|otp|rett|vat|crm|api|url|id|ok|ai|en|ar|gps|qr|raci|kpi|utm|ga4|hatif|malaz|capital|rega|fal|mb|kb|png|jpg|jpeg|webp|xlsx|docx|ics|totp|www|http|https|com|dev|sa|pages|km|min|am|pm|m2|n|s|e|w|ne|nw|se|sw|p1|p2|khurais|riyadh|powered|by|english|studios|yovistudios|rega|fal|trx|rfd|cash|ref|whats|app|sheets|chrome|safari|iphone|android|ios)$/i;
  var AR = /[\u0600-\u06FF]/, LAT = /[A-Za-z]{3,}/g;
  // canvases the person pans and zooms: what runs past their edge is there by design, and their tiles are not pictures to describe
  var PAN = '#map,#tiles,#ltiles,#lsvg,#lb0,#lmw,#lmap,#stage,.p3d svg,.p3d-stage,.p3d-tiles,.leaflet-container,[data-pan]';
  // things that sit on top of the page on purpose while they are open
  var TOP = '[role=dialog],dialog[open],.modal,.drawer,.scrim,.backdrop,.overlay,#layer-root,[data-layer],.toast,.toasts,[role=alert],[role=status],[role=listbox],[role=menu],[role=tooltip],.pop,.popover,.pk-drop,.sugg,#sugg,#sg,#sug,.suggest,#boot,#print-host,#consent,.consent';
  var VH = '.vh,.sr-only,.visually-hidden,.screen-reader-text,[data-vh]';
  var TILE = /(^|\/)(tiles?|loc|mp)\/[^?#]*\d+\/\d+[_\/]\d+\.(webp|png|jpe?g)|\/\d+\/\d+_\d+\.(webp|png|jpe?g)/i;
  var LANGBTN = '[data-lang-toggle],#lang,#langBtn,.lang,.langsw,button[aria-label="English"],button[aria-label="العربية"]';

  /* ---------- small helpers ---------- */
  function W(doc) { return doc.defaultView || root }
  function cs(el) { try { return W(el.ownerDocument).getComputedStyle(el) } catch (e) { return {} } }
  function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n }
  function R(el, o) { var r = o && o.rect ? o.rect(el) : el.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right != null ? r.right : r.left + r.width, bottom: r.bottom != null ? r.bottom : r.top + r.height, width: r.width, height: r.height } }
  function visible(el, o) {
    if (!el || el.nodeType !== 1) return false;
    if (el.closest && el.closest('[hidden],[aria-hidden="true"],template,script,style,noscript,[data-selftest-skip]')) return false;
    var s = cs(el), op = s.opacity; if (s.display === "none" || s.visibility === "hidden" || s.visibility === "collapse" || (op !== undefined && op !== "" && num(op) < 0.02)) return false;
    var r = R(el, o); if (!(r.width > 0.5 && r.height > 0.5)) return false;
    if (hiddenOnPurpose(el, s, r) || faded(el)) return false;
    return true;
  }
  /** Text kept for screen readers only: clipped to a pixel on purpose (.vh, .sr-only, clip rect, clip-path inset). */
  function hiddenOnPurpose(el, s, r) {
    try { if (el.closest && el.closest(VH)) return true } catch (e) { }
    s = s || cs(el); var clipd = (s.clip && /rect\(\s*(0|1)(px)?[ ,]+(0|1)(px)?[ ,]+(0|1)(px)?[ ,]+(0|1)(px)?\s*\)/.test(s.clip)) || /inset\(\s*(50|100)%/.test(s.clipPath || "");
    if (clipd) return true;
    return !!r && r.width <= 1.5 && r.height <= 1.5 && /hidden|clip/.test((s.overflowX || "") + (s.overflowY || s.overflow || ""));
  }
  /** Faded out by an ancestor (opacity 0), or switched off for the pointer and the keyboard (inert). */
  var FC = typeof WeakMap !== "undefined" ? new WeakMap() : null;       // per-run memo: is this box faded out
  function fadedSelf(c) { if (c.hasAttribute && c.hasAttribute("inert")) return true; var st = cs(c), op = st.opacity; if (hiddenOnPurpose(c, st, null)) return true;   // a header row clipped away on phones hides its cells too (R-7)
    return op !== undefined && op !== "" && num(op) < 0.02 }
  function faded(el) {
    var c = el.parentElement, chain = [], res = false, n = 0;
    for (; c && c.nodeType === 1 && n < 60; c = c.parentElement, n++) { if (FC && FC.has(c)) { res = FC.get(c); break } chain.push(c); }
    for (var i = chain.length - 1; i >= 0; i--) { res = res || fadedSelf(chain[i]); if (FC) FC.set(chain[i], res) }
    return res;
  }
  function inPan(el, o) { try { return !!el.closest((o && o.pan) || PAN) } catch (e) { return false } }
  function topLayer(el, o) { try { return el.closest((o && o.top) || TOP) } catch (e) { return null } }
  function ownText(el) { var t = ""; for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) t += n.nodeValue; return t.replace(/\s+/g, " ").trim() }
  function clip(s, n) { s = String(s == null ? "" : s).replace(/\s+/g, " ").trim(); return s.length > (n || 40) ? s.slice(0, (n || 40) - 1) + "…" : s }
  function esc(s) { return String(s).replace(/([^\w\u0600-\u06FF-])/g, "\\$1") }
  /** Short CSS path, unique enough to find the element again. */
  function path(el) {
    if (!el || el.nodeType !== 1) return "";
    var parts = [], cur = el, depth = 0;
    while (cur && cur.nodeType === 1 && depth < 5) {
      if (cur.id && /^[A-Za-z][\w-]*$/.test(cur.id)) { parts.unshift("#" + cur.id); break }
      var p = cur.tagName.toLowerCase(), c = (cur.getAttribute("class") || "").trim().split(/\s+/).filter(function (x) { return x && /^[A-Za-z_][\w-]*$/.test(x) }).slice(0, 2);
      if (c.length) p += "." + c.join(".");
      var par = cur.parentElement;
      if (par) { var same = [].filter.call(par.children, function (k) { return k.tagName === cur.tagName }); if (same.length > 1) p += ":nth-of-type(" + (same.indexOf(cur) + 1) + ")" }
      parts.unshift(p); cur = par; depth++;
    }
    return parts.join(">");
  }
  function F(rule, severity, el, detail, o) {
    var r = el && el.nodeType === 1 ? R(el, o) : { left: 0, top: 0, width: 0, height: 0 };
    return { rule: rule, severity: severity, selector: path(el), text: clip(el && (el.getAttribute && (el.getAttribute("aria-label") || "") || "") || (el && el.textContent) || "", 40), rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], detail: clip(detail, 160) };
  }
  function all(scope, sel) { try { return [].slice.call(scope.querySelectorAll(sel)) } catch (e) { return [] } }
  function textEls(scope, o) {           // elements that carry text of their own
    var out = [], els = all(scope, "*"), i, el;
    for (i = 0; i < els.length && out.length < 4000; i++) { el = els[i]; if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION|SVG|PATH|TITLE)$/i.test(el.tagName)) continue; if (ownText(el) && visible(el, o)) out.push(el) }
    return out;
  }
  function scrollsX(el, stop) { for (var c = el; c && c !== stop && c.nodeType === 1; c = c.parentElement) { var ox = cs(c).overflowX; if (ox === "auto" || ox === "scroll") return true } return false }
  function container(el, o) {
    var c = el.parentElement && el.parentElement.closest ? el.parentElement.closest((o && o.containers) || CONTAINERS) : null;
    if (c) return c;
    for (c = el.parentElement; c && c.tagName !== "BODY"; c = c.parentElement) { var s = cs(c); if (num(s.borderTopLeftRadius) >= 8 && s.backgroundColor && !/rgba?\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor)) return c }
    return null;
  }

  /* ---------- colour ---------- */
  // color-mix() computes to color(srgb r g b / a) with parts from 0 to 1; reading only rgb() made such a tile look white (run 2, R-4)
  function rgba(s) { var k = /color\(srgb ([^)]+)\)/.exec(s || ""); if (k) { var q = k[1].split(/[\s/]+/).filter(Boolean).map(parseFloat); return { r: q[0] * 255, g: q[1] * 255, b: q[2] * 255, a: q.length > 3 ? q[3] : 1 } }
    var m = /rgba?\(([^)]+)\)/.exec(s || ""); if (!m) return null; var p = m[1].split(/[,\s/]+/).filter(Boolean).map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 } }
  function over(fg, bg) { var a = fg.a; return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 } }
  function lum(c) { function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) } return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b) }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
  /** Resolved background behind an element, or null when a picture or gradient is in the way (unknown, never a pass). */
  function bgOf(el) {
    var stack = [], c, s, col;
    for (c = el; c && c.nodeType === 1; c = c.parentElement) {
      s = cs(c); if (s.backgroundImage && s.backgroundImage !== "none") return null;
      col = rgba(s.backgroundColor); if (!col && s.backgroundColor && s.backgroundColor !== "transparent") return null;   // a colour this file cannot read is unknown, never a verdict
      if (col && col.a > 0) { stack.push(col); if (col.a >= 0.999) break }
    }
    var base = { r: 255, g: 255, b: 255, a: 1 };
    if (stack.length && stack[stack.length - 1].a >= 0.999) base = stack.pop();
    while (stack.length) base = over(stack.pop(), base);
    return base;
  }

  /** Colour stops of a plain gradient right behind the text, when every stop is solid; null for pictures and see-through layers. */
  function stopsOf(el) {
    for (var c = el; c && c.nodeType === 1; c = c.parentElement) {
      var s = cs(c), im = s.backgroundImage;
      if (im && im !== "none") { if (/url\(/.test(im) || !/^(linear|radial)-gradient/.test(im)) return null; var m = im.match(/rgba?\([^)]+\)|color\(srgb [^)]+\)/g) || [], out = m.map(rgba); return out.length > 1 && out.every(function (x) { return x && x.a >= 0.95 }) ? out : null }
      var col = rgba(s.backgroundColor); if (col && col.a > 0.5) return null;
    }
    return null;
  }

  /* ---------- rules that need layout ---------- */
  function rOutside(scope, o) {
    var out = [], vw = o.vw, els = all(scope, "*"), seen = 0, i, el, r, c, cr, s;
    for (i = 0; i < els.length && out.length < CAP && seen < 6000; i++) {
      el = els[i]; if (/^(HTML|BODY|SCRIPT|STYLE|PATH|G|DEFS|USE|CIRCLE|RECT|LINE|POLYGON|POLYLINE|TSPAN|TEXT)$/i.test(el.tagName)) continue;
      if (!(ownText(el) || el.matches(CONTROLS + ",img,svg,.pill,.badge,.chip")) || el.hasAttribute("data-out-ok") || inPan(el, o) || !visible(el, o)) continue;
      seen++; r = R(el, o); s = cs(el);
      if (r.right < 0 || r.left > vw) continue;                                   // parked off-canvas on purpose
      if ((s.position === "absolute" || s.position === "fixed") && r.width <= 34 && r.height <= 24) continue; // badges and dots
      if (vw && (r.right > vw + 2 || r.left < -2) && !scrollsX(el, null)) { var be = Math.max(r.right - vw, -r.left); out.push(F("OUTSIDE", be > 8 ? "high" : "medium", el, "beyond the screen edge by " + Math.round(be) + "px", o)); continue }
      c = container(el, o); if (!c || !visible(c, o)) continue; cr = R(c, o);
      var by = Math.max(cr.left - r.left, r.right - cr.right);
      if (by > 2 && !scrollsX(el, c.parentElement)) out.push(F("OUTSIDE", by > 8 ? "high" : "medium", el, "outside its container " + path(c) + " by " + Math.round(by) + "px", o));
    }
    return out;
  }
  function rClipped(scope, o) {
    var out = [], els = all(scope, "*"), i, el, s;
    for (i = 0; i < els.length && out.length < CAP; i++) {
      el = els[i]; if (el.hasAttribute("data-clip-ok") || /^(HTML|BODY|SVG|IMG|VIDEO|CANVAS|INPUT|TEXTAREA|SELECT)$/i.test(el.tagName) || inPan(el, o)) continue; s = cs(el);
      var hx = s.overflowX === "hidden" || s.overflowX === "clip", hy = s.overflowY === "hidden" || s.overflowY === "clip";
      if (!hx && !hy) continue; if (!visible(el, o)) continue;
      if (s.textOverflow === "ellipsis" || (s.webkitLineClamp && s.webkitLineClamp !== "none")) continue;   // shortened on purpose, with the dots that say so
      var dx = (o.scrollW ? o.scrollW(el) : el.scrollWidth) - (o.clientW ? o.clientW(el) : el.clientWidth), dy = el.scrollHeight - el.clientHeight;
      if (hx && dx > 2 && (el.textContent || "").trim()) out.push(F("CLIPPED", "medium", el, "content is " + dx + "px wider than its box and is cut off", o));
      else if (hy && dy > 2 && !hx && ownText(el)) out.push(F("CLIPPED", "medium", el, "text is " + dy + "px taller than its box and is cut off", o));
    }
    var pops = all(scope, (o.pops || POPS));
    for (i = 0; i < pops.length && out.length < CAP; i++) {
      el = pops[i]; if (!visible(el, o)) continue; var r = R(el, o);
      for (var a = el.parentElement; a && a.tagName !== "BODY"; a = a.parentElement) {
        s = cs(a); if (s.overflowX === "visible" && s.overflowY === "visible") continue; var ar = R(a, o);
        var cut = Math.max(ar.left - r.left, r.right - ar.right, ar.top - r.top, r.bottom - ar.bottom);
        if (cut > 2 && !(s.overflowY === "auto" || s.overflowY === "scroll")) { out.push(F("CLIPPED", "medium", el, "menu or list is cut by " + path(a) + " (" + Math.round(cut) + "px hidden)", o)); break }
        if (s.position === "fixed") break;
      }
    }
    return out;
  }
  /** Data marks inside a drawing (a dot per lead): crowded by nature. The drawing as a whole is checked, not each mark. */
  function dense(el) { try { return !!el.closest("svg.fsvg,[data-dense]") } catch (e) { return false } }
  /** The nearest box that stays put while the page scrolls (header, bottom bar, floating button). */
  function stuck(el) { for (var c = el; c && c.nodeType === 1 && c.tagName !== "BODY"; c = c.parentElement) { var p = cs(c).position; if (p === "fixed" || p === "sticky") return c } return null }
  /** The box to press: a link that wraps has one box per line, and its middle can fall between them (R-12). */
  function lineBox(el, r, o) { if (o.rect || cs(el).display !== "inline" || !el.getClientRects) return r; var a = el.getClientRects(), b = null, i; for (i = 0; i < a.length; i++) if (a[i].width > 1 && (!b || a[i].width * a[i].height > b.width * b.height)) b = a[i]; return b && a.length > 1 ? { left: b.left, top: b.top, right: b.right, bottom: b.bottom, width: b.width, height: b.height } : r }
  /** The part of a box that its scrolling parents let through, or null when it is scrolled out of sight. */
  function seen(el, r, o) { var q = { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; for (var c = el.parentElement; c && c.nodeType === 1 && c.tagName !== "BODY" && c.tagName !== "HTML"; c = c.parentElement) { var s = cs(c); if (/auto|scroll|hidden|clip/.test((s.overflowX || "") + (s.overflowY || ""))) { var k = R(c, o); q.left = Math.max(q.left, k.left); q.right = Math.min(q.right, k.right); q.top = Math.max(q.top, k.top); q.bottom = Math.min(q.bottom, k.bottom) } if (s.position === "fixed") break } if (q.right - q.left < 1 || q.bottom - q.top < 1) return null; q.width = q.right - q.left; q.height = q.bottom - q.top; return q }
  function controls(scope, o) {
    var modal = all(scope, '[role=dialog][aria-modal="true"],dialog[open]').filter(function (d) { return visible(d, o) }).pop();
    return all(modal || scope, CONTROLS).filter(function (el) { return !el.disabled && el.getAttribute("aria-disabled") !== "true" && !el.hasAttribute("data-hit-ok") && !dense(el) && visible(el, o) }).slice(0, 500);
  }
  function rHit(scope, o) {
    var out = [], doc = o.doc, pick = o.elementFromPoint || function (x, y) { return (scope.elementFromPoint ? scope : doc).elementFromPoint(x, y) }, list = controls(scope, o), i, el, r;
    for (i = 0; i < list.length && out.length < CAP; i++) {
      el = list[i]; var s = cs(el); if (s.pointerEvents === "none") continue;
      if (o.scroll !== false && el.scrollIntoView) { r = R(el, o); if (r.top < 0 || r.bottom > o.vh || r.left < 0 || r.right > o.vw) try { el.scrollIntoView({ block: "center", inline: "center" }) } catch (e) { } }
      r = lineBox(el, R(el, o), o); if (r.bottom < 0 || r.top > o.vh || r.right < 0 || r.left > o.vw) continue;
      var pts = [[.5, .5], [.25, .3], [.75, .3], [.25, .7], [.75, .7]], bad = 0, centre = null, who = null, k, tries = 0;
      var probe = function () {
        bad = 0; centre = null; who = null;
        for (k = 0; k < pts.length; k++) {
          var x = r.left + r.width * pts[k][0], y = r.top + r.height * pts[k][1]; if (x < 0 || y < 0 || x > o.vw || y > o.vh) continue;
          var top = pick(x, y); if (!top) continue;
          var ok = top === el || el.contains(top) || (top.tagName === "LABEL" && (top.contains(el) || top.htmlFor === el.id && el.id)) || (top.contains(el) && (num(s.opacity) < 0.05 || r.width < 3 || /^(checkbox|radio|file)$/.test(el.type || "")));
          if (!ok) { bad++; who = who || top; if (k === 0) centre = top }
        }
      };
      probe();
      // under a sticky bar or below the fold of its own scrolling box: bring it to the middle and look again before calling it covered
      while (bad && tries < 2 && o.scroll !== false && el.scrollIntoView) { tries++; try { el.scrollIntoView({ block: tries === 1 ? "center" : "nearest", inline: "center" }) } catch (e) { } r = lineBox(el, R(el, o), o); if (r.bottom < 0 || r.top > o.vh || r.right < 0 || r.left > o.vw) { bad = 0; break } probe() }
      // what is open on top of the page on purpose (dialog, menu, suggestions, toast) is not a fault for what lies under it
      if (bad && who) { var tl = topLayer(who, o); if (tl && !tl.contains(el)) { o._behind = (o._behind || 0) + 1; bad = 0 } }
      if (bad) {
        var sib = who && who !== el && who.matches && who.matches(CONTROLS) ? " (another control, likely its enlarged tap area)" : who && who.contains(el) ? " (an overlay drawn by a parent)" : "";
        out.push(F("HIT", centre ? "high" : "medium", el, (centre ? "a click on its centre lands on " : "partly covered by ") + path(who) + sib, o));
      }
      var inline = el.tagName === "A" && el.parentElement && /^(P|LI|TD|SPAN|DD|SMALL|B)$/.test(el.parentElement.tagName) && ownText(el.parentElement);
      if (!inline && (r.width < 24 || r.height < 24) && !/^(checkbox|radio)$/.test(el.type || "") && out.length < CAP) out.push(F("HIT", "polish", el, "target is " + Math.round(r.width) + "×" + Math.round(r.height) + "px, under 24×24", o));
    }
    for (i = 0; i < list.length && out.length < CAP && list.length <= 300; i++) for (var j = i + 1; j < list.length; j++) {
      var a = list[i], b = list[j]; if (a.contains(b) || b.contains(a)) continue; var ra = R(a, o), rb = R(b, o);
      var ix = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), iy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (!(ix > 2 && iy > 2)) continue;                                              // the cheap test first: there are tens of thousands of pairs
      ra = seen(a, ra, o); rb = seen(b, rb, o); if (!ra || !rb) continue; ix = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left); iy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);           // what a scrolling list has moved out of sight covers nothing
      // a fixed bar over scrolled content, or a panel over the page under it, is layering, not two controls fighting for one place (R-6)
      if (ix > 2 && iy > 2 && (stuck(a) !== stuck(b) || topLayer(a, o) !== topLayer(b, o))) continue;
      if (ix > 2 && iy > 2 && ix * iy > 0.25 * Math.min(ra.width * ra.height, rb.width * rb.height)) { out.push(F("HIT", "medium", a, "overlaps another control: " + path(b), o)); break }
    }
    return out;
  }
  function rGap(scope, o) {
    var out = [], mains = all(scope, o.main || "main,#main,.main,.page,[data-main]"), m, parents = [], i, seenP = [];
    if (scope.nodeType === 1) mains.unshift(scope);                      // asked about one box: look inside that box
    if (!mains.length && scope.body) mains = [scope.body];
    function addP(e) { if (seenP.indexOf(e) < 0 && parents.length < 400) { seenP.push(e); parents.push(e) } }
    for (m = 0; m < mains.length; m++) { addP(mains[m]); all(mains[m], "*").forEach(function (e) { if (e.children.length > 1 && !inPan(e, o) && !/^(TABLE|THEAD|TBODY|TR|UL|OL|SVG|SELECT|DL|P)$/i.test(e.tagName)) addP(e) }) }
    var isBlock = function (k) { if (!visible(k, o) || k.hasAttribute("data-gap-ok")) return false; var s = cs(k); if (s.position === "absolute" || s.position === "fixed" || s.position === "sticky") return false; return k.matches(o.blocks || BLOCKS) || (num(s.borderTopLeftRadius) >= 8 && !/rgba?\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor || "transparent")) };
    for (i = 0; i < parents.length && out.length < CAP; i++) {
      var kids = [].filter.call(parents[i].children, isBlock); if (kids.length < 2) continue;
      var ps = cs(parents[i]); if ((ps.display || "").indexOf("flex") >= 0 && !/column/.test(ps.flexDirection || "") && ps.flexWrap !== "wrap") continue;   // side by side on one line, not stacked
      kids.sort(function (a, b) { return R(a, o).top - R(b, o).top });
      for (var k = 1; k < kids.length && out.length < CAP; k++) {
        var p = R(kids[k - 1], o), q = R(kids[k], o); if (Math.min(p.right, q.right) - Math.max(p.left, q.left) < 20) continue;   // not one above the other
        // full-width bands of a landing page are meant to meet edge to edge
        if (o.vw && p.width >= o.vw - 2 && q.width >= o.vw - 2) continue;
        if (kids[k].tagName === "SECTION" && kids[k - 1].tagName === "SECTION" && o.vw && Math.min(p.width, q.width) >= o.vw * 0.96) continue;
        var gap = q.top - p.bottom; if (gap < -2 && q.top < p.bottom - 2 && q.bottom > p.top) out.push(F("GAP", "medium", kids[k], "overlaps the block above it (" + path(kids[k - 1]) + ") by " + Math.round(-gap) + "px", o));
        else if (gap >= -2 && gap < 4) out.push(F("GAP", "medium", kids[k], "touches the block above it (" + path(kids[k - 1]) + "): " + Math.round(gap) + "px gap", o));
      }
    }
    return out;
  }
  function rStack(scope, o) {
    var out = [], base = { "dl.kv": "grid", ".chips-row": "flex" }, table = {}, sel, kx;
    for (kx in base) table[kx] = base[kx]; for (kx in (o.stack || {})) table[kx] = o.stack[kx];
    for (sel in table) { if (out.length >= CAP) break; var els = all(scope, sel), want = table[sel];
      for (var i = 0; i < els.length && i < 30; i++) { if (!visible(els[i], o)) continue; var d = cs(els[i]).display; if (d && d !== want && /^(block|inline|inline-block)$/.test(d) && /grid|flex/.test(want)) { out.push(F("STACK", "medium", els[i], sel + " should lay out as " + want + " but is " + d + ": its stylesheet is missing on this screen", o)); break } } }
    return out;
  }
  /** Text pressed into a column so narrow that it runs one or two letters a line. */
  function rSqueezed(scope, o, tx) { var out = []; tx.forEach(function (el) { if (out.length >= CAP || inPan(el, o)) return; var t = ownText(el); if (t.length < 8) return; var r = R(el, o), s = cs(el), f = num(s.fontSize) || 14; if (/vertical/.test(s.writingMode || "") || s.display === "inline") return; if (r.width > 0 && r.width < f * 2.6 && r.height > f * 6) out.push(F("SQUEEZED", "high", el, "text is pressed into " + Math.round(r.width) + "px and runs " + Math.round(r.height) + "px down the page", o)) }); return out }
  function rSmallText(scope, o, tx) { var out = [], seen = {}; tx.forEach(function (el) { if (out.length >= CAP || el.hasAttribute("data-small-ok")) return; var f = num(cs(el).fontSize); if (f && f < 11.95) { var k = el.tagName + "." + el.className; if (seen[k]) return; seen[k] = 1; out.push(F("SMALLTEXT", "medium", el, "text is " + f.toFixed(1) + "px, under 12px", o)) } }); return out }
  function rContrast(scope, o, tx, stats) {
    var out = [], seen = {};
    tx.forEach(function (el) {
      if (out.length >= CAP) return; var s = cs(el), fg = rgba(s.color); if (!fg || fg.a < 0.05) return;                     // text made invisible on purpose (a colour strip stands for it)
      var bg = bgOf(el), st = bg ? null : stopsOf(el); if (st) bg = st.reduce(function (w, x) { return !w || ratio(over(fg, x), x) < ratio(over(fg, w), w) ? x : w }, null); if (!bg) { stats.unknown.CONTRAST = (stats.unknown.CONTRAST || 0) + 1; return }
      var c = ratio(over(fg, bg), bg), size = num(s.fontSize), big = size >= 24 || (size >= 18.66 && num(s.fontWeight) >= 700), need = big ? 3 : 4.5;
      if (c < need - 0.05) { var k = s.color + "|" + bg.r + bg.g + bg.b; if (seen[k]) return; seen[k] = 1; out.push(F("CONTRAST", c < 3 ? "medium" : "polish", el, "contrast " + c.toFixed(2) + ":1, needs " + need + ":1 (" + s.color + ")", o)) }
    });
    return out;
  }
  function rFont(scope, o, tx) { var out = [], seen = {}, want = o.font || /almarai/i; tx.forEach(function (el) { if (out.length >= 8 || el.closest("code,pre,kbd,[data-font-ok]")) return; var f = (cs(el).fontFamily || "").split(",")[0].replace(/["']/g, "").trim(); if (f && !want.test(f) && !seen[f]) { seen[f] = 1; out.push(F("FONT", "medium", el, "set in " + f + ", not the house typeface", o)) } }); return out }
  function rScrollX(scope, o) { var de = o.doc.documentElement; if (!de || scope !== o.doc) return []; var d = de.scrollWidth - de.clientWidth; return d > 2 ? [F("SCROLLX", "medium", de, "the page is " + d + "px wider than the screen and scrolls sideways", o)] : [] }
  function rImg(scope, o) {
    var out = []; all(scope, "img").forEach(function (im) {
      if (out.length >= CAP || im.closest('[aria-hidden="true"]')) return;
      var src = im.getAttribute("src") || "", tile = inPan(im, o) || TILE.test(src) || /(^|\s)(tile|tl)(\s|$)/.test(im.getAttribute("class") || "");
      var shown = visible(im.parentElement || im, o);
      if (shown && im.complete && im.naturalWidth === 0 && src && !/^data:image\/svg/.test(src)) { if (!tile) out.push(F("IMG", "high", im, "picture did not load: " + clip(src, 80), o)); return }
      if (tile) return;                                                             // map tiles: no alt text, no size check
      var is = cs(im), off = is.display === "none" || is.visibility === "hidden" || num(is.opacity || "1") < 0.02;   // switched off by its own style: not a fault (R-11)
      if (shown && !off && src && im.complete && im.getAttribute("loading") !== "lazy" && !visible(im, o) && !hiddenOnPurpose(im)) {
        var pr = R(im.parentElement || im, o); if (pr.bottom > 0 && pr.top < o.vh && pr.right > 0 && pr.left < o.vw) out.push(F("IMG", "medium", im, "picture has no size on screen", o));
      }
      if (!im.hasAttribute("alt") && im.getAttribute("role") !== "presentation" && visible(im, o)) out.push(F("IMG", "medium", im, "picture has no alt text", o));
    }); return out;
  }
  function rEmpty(scope, o) { var out = []; all(scope, o.lists || "tbody,ul,ol,[role=list],[role=table],.tw,.list,[data-list]").forEach(function (el) { if (out.length >= CAP || !visible(el, o) || el.hasAttribute("data-empty-ok")) return; if (!(el.textContent || "").trim() && !el.querySelector("img,svg,canvas,input,select,textarea")) out.push(F("EMPTY", "medium", el, "an empty list or table with no message saying why", o)) }); return out }

  /* ---------- rules on text (also run under jsdom) ---------- */
  function rRaw(scope, o, tx) {
    var out = [], codes = o.codes || null;
    tx.forEach(function (el) {
      if (out.length >= CAP || el.closest("code,pre,kbd,[data-raw-ok],textarea,input")) return; var t = ownText(el).replace(/\{[\w.]+\}/g, " "), m;            // {name} in a template is shown on purpose
      if ((m = /\[object Object\]|\bundefined\b|\bNaN\b|(^|[\s:(])null([\s).,]|$)|\{\s*"[\w-]+"\s*:/.exec(t))) { out.push(F("RAW", "high", el, "raw value on screen: " + clip(m[0], 30), o)); return }
      var toks = t.match(/\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b/g) || [];
      for (var i = 0; i < toks.length; i++) { if (o.rawOk && o.rawOk.test(toks[i])) continue; out.push(F("RAW", codes && codes[toks[i]] ? "high" : "medium", el, "code shown instead of words: " + toks[i], o)); return }
      if (/@|\/\/|www\./.test(t)) return;
      m = /(^|\s)([a-z]{2,}(?:\.[a-z_]{2,}){1,3})(\s|$)/.exec(t);
      if (m && !/\.(com|dev|sa|net|org|io|pdf|png|jpe?g|webp|xlsx?|csv|docx?|json|html?|js|css|ics|ms)$/.test(m[2])) out.push(F("RAW", "medium", el, "untranslated key: " + m[2], o));
    });
    return out;
  }
  /** Reference codes (TRX-…, RFD-…), e-mail and web addresses, and units are not words in the wrong language. */
  function plainWords(t) { return String(t || "").replace(/\{[\w.]+\}/g, " ").replace(/[\w.+-]+@[\w.-]+/g, " ").replace(/\b(?:https?:\/\/|www\.)\S+/g, " ").replace(/\b[\w-]+\.(?:com|dev|sa|net|org|io)\b\S*/g, " ").replace(/\b[A-Z]{2,8}[-_#]?\d[\w-]*\b/g, " ").replace(/\b[A-Z]{2,8}-[A-Z0-9][\w-]*\b/g, " ").replace(/\b(?:km|cm|mm|m2|sqm|px|kb|mb|gb|am|pm)\b/gi, " ") }
  function latinWords(t, o) { return (plainWords(t).match(LAT) || []).filter(function (w) { return !BRANDS.test(w) && !(o.words && o.words.test(w)) }) }
  function rMixLang(scope, o, tx) {
    var out = [], lang = (o.lang || (o.doc.documentElement.getAttribute("lang") || "ar")).slice(0, 2), seen = {};
    function push(el, sev, d) { var k = clip(ownText(el), 30); if (seen[k] || out.length >= CAP) return; seen[k] = 1; out.push(F("MIXLANG", sev, el, d, o)) }
    tx.forEach(function (el) {
      if (el.closest('[data-lang-ok],bdi,code,pre,kbd,.nm,[lang]:not(html),input,textarea,option,[data-user-text]') || el.closest(o.langBtn || LANGBTN)) return;
      if (/^\s*(english|العربية|عربي|EN|AR|ع)\s*$/i.test(ownText(el))) return;                 // the language switch names the other language
      var t = ownText(el); if (/@|https?:|www\./.test(t)) return; var chrome = el.matches(o.chrome || CHROME) || !!el.closest("button,label,th,[role=tab],nav");
      (o.names || []).forEach(function (n) { if (n) t = t.split(n).join(" ") });              // people keep their own names in both languages
      if (el.matches(".avatar")) return;
      if (lang === "ar") { var lw = latinWords(t, o); if (!lw.length) return; if (chrome || (AR.test(t) && lw.length >= 1 && lw.join("").length >= 5) || lw.length >= 4) push(el, chrome ? "medium" : "polish", "English in the Arabic screen: " + lw.slice(0, 3).join(" ")) }
      else if (AR.test(t) && chrome) push(el, "medium", "Arabic in the English screen: " + clip(t, 30));
    });
    all(scope, "[placeholder],[aria-label],[title]").forEach(function (el) {
      if (out.length >= CAP || !visible(el, o) || el.closest("[data-lang-ok]") || el.closest(o.langBtn || LANGBTN)) return;
      ["placeholder", "aria-label", "title"].forEach(function (a) { var v = el.getAttribute(a); if (!v) return; if (lang === "ar" ? (!AR.test(v) && latinWords(v, o).length >= 1 && latinWords(v, o).join("").length >= 5) : AR.test(v)) push(el, "polish", (lang === "ar" ? "English" : "Arabic") + " in " + a + ": " + clip(v, 30)) });
    });
    return out;
  }
  function rNumDir(scope, o, tx) {
    var out = []; tx.forEach(function (el) {
      if (out.length >= CAP) return; var t = ownText(el);
      if (/²م/.test(t)) { out.push(F("NUMDIR", "medium", el, "area unit is written backwards (²م)", o)); return }
      if (/\d\+(?![\d\s]*\d)/.test(t) && !/\d\s*\+\s*\d/.test(t)) { out.push(F("NUMDIR", "medium", el, "plus sign after the digits", o)); return }
      var dirEl = el.closest("[dir]"), rtl = cs(el).direction === "rtl" || (dirEl && dirEl.getAttribute("dir") === "rtl" && cs(el).direction !== "ltr");
      if (/\+\d{7,}/.test(t) && rtl && !/[\u2066\u202A\u200E]\+\d/.test(el.textContent) && !el.closest('bdi,[dir=ltr],.nm,.num')) {
        var ub = cs(el).unicodeBidi || ""; if (!/isolate|plaintext|embed/.test(ub)) out.push(F("NUMDIR", "medium", el, "phone number in right-to-left text without its own direction: the plus may show at the end", o));
      }
    }); return out;
  }
  /** How many lines the text of a box really takes (null when it cannot be measured, as in a unit test without layout). */
  function textLines(box, o, lh) {
    if (o && typeof o.lines === "function") return o.lines(box);
    try {
      var d = box.ownerDocument, rg = d.createRange(); rg.selectNodeContents(box); if (!rg.getClientRects) return null;
      var rs = rg.getClientRects(), tops = [], i, j, seen; if (!rs || !rs.length) return null;
      for (i = 0; i < rs.length; i++) { if (rs[i].width < 1 || rs[i].height < 1) continue; seen = false; for (j = 0; j < tops.length; j++) if (Math.abs(tops[j] - rs[i].top) < (lh || 16) * 0.6) seen = true; if (!seen) tops.push(rs[i].top) }
      return tops.length || null;
    } catch (e) { return null }
  }
  function rMoney(scope, o, tx) {
    var out = [], cur = /ر\.س|SAR|﷼/;
    tx.forEach(function (el) {
      if (out.length >= CAP) return; var t = ownText(el); if (!cur.test(t)) return;
      var box = el, full = (box.textContent || "").replace(/\s+/g, " ").trim(); if (!/\d/.test(full) && el.parentElement) { box = el.parentElement; full = (box.textContent || "").replace(/\s+/g, " ").trim() }
      if (full.length > 60 || box.closest("[data-abbr],.kpi,.abbr,.tile,[data-money-ok]") || /مليون|ألف|\d\s?[MK]\b|\/\s*م|\/\s*m|per m/i.test(full)) return;
      var m = /(\d[\d,]*)(?:\.(\d+))?\s*(?:ر\.س|SAR|﷼)|(?:ر\.س|SAR|﷼)\s*(\d[\d,]*)(?:\.(\d+))?/.exec(full); if (!m) return;
      var dec = m[1] != null ? m[2] : m[4], n = dec ? dec.length : 0;
      if (n === 1 || n > 2) out.push(F("MONEY", "high", box, "amount with " + n + " decimal place" + (n > 1 ? "s" : "") + ": " + clip(m[0], 30), o));
      else if (n === 0 && o.strictMoney) out.push(F("MONEY", "polish", box, "amount without halalas: " + clip(m[0], 30), o));
      var r = R(box, o), lh = num(cs(box).lineHeight) || num(cs(box).fontSize) * 1.5;
      // a box stretched by a taller neighbour (a flex row whose label wraps) is not a wrapped amount: count the real text lines when the browser can
      var lines = textLines(box, o, lh);
      if (lh && full.length < 28 && (lines != null ? lines > 1 : r.height > lh * 1.8)) out.push(F("MONEY", "medium", box, "amount and currency wrap onto two lines", o));
    });
    return out;
  }

  /* ---------- console and network (hook early, read later) ---------- */
  function hook(win) {
    if (!win || win.__ddLog) return win && win.__ddLog; var log = win.__ddLog = { console: [], net: [] };
    function add(a, v) { if (a.length < 60) a.push(clip(v, 200)) }
    try {
      win.addEventListener("error", function (e) { var t = e.target; if (t && t !== win && (t.src || t.href)) add(log.net, "failed to load " + (t.src || t.href)); else add(log.console, "error: " + (e.message || e)) }, true);
      win.addEventListener("unhandledrejection", function (e) { add(log.console, "unhandled promise: " + ((e.reason && e.reason.message) || e.reason)) });
      win.document.addEventListener("securitypolicyviolation", function (e) { add(log.console, "blocked by the security policy: " + e.violatedDirective + " " + e.blockedURI) });
      var ce = win.console.error; win.console.error = function () { try { add(log.console, "console.error: " + [].map.call(arguments, function (x) { return x && x.message || String(x) }).join(" ")) } catch (e) { } return ce.apply(this, arguments) };
      var f = win.fetch; if (f) win.fetch = function (u) { return f.apply(this, arguments).then(function (r) { try { var url = new win.URL(r.url || (u && u.url) || u, win.location.href); if (r.status >= 400 && url.origin === win.location.origin) add(log.net, r.status + " " + url.pathname) } catch (e) { } return r }) };
      if (win.PerformanceObserver) new win.PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { if (e.responseStatus >= 400 && e.name.indexOf(win.location.origin) === 0) add(log.net, e.responseStatus + " " + e.name.slice(win.location.origin.length)) }) }).observe({ type: "resource", buffered: true });
    } catch (e) { }
    return log;
  }
  function rLog(o) {
    var out = [], log = (o.win && o.win.__ddLog) || { console: [], net: [] }, de = o.doc.documentElement, seen = {};
    log.console.forEach(function (m) { if (!seen[m] && out.length < CAP) { seen[m] = 1; var f = F("CONSOLE", /security policy|error/.test(m) ? "high" : "medium", de, m, o); f.text = ""; out.push(f) } });
    log.net.forEach(function (m) { if (!seen[m] && out.length < CAP * 2) { seen[m] = 1; var f = F("NET", /^5\d\d|failed to load/.test(m) ? "high" : "medium", de, m, o); f.text = ""; out.push(f) } });
    return out;
  }

  /* ---------- rules that act (async) ---------- */
  function wait(win, ms) { return new Promise(function (r) { win.setTimeout(r, ms) }) }
  function rFocus(scope, o) {
    var win = o.win, list = controls(scope, o).filter(function (e) { return e.tabIndex >= 0 }).slice(0, o.focusMax || 40), out = [], i = 0;
    function snap(el) { var s = cs(el); return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.borderTopColor, s.backgroundColor].join("|") }
    return (function next() {
      if (i >= list.length || out.length >= CAP) return Promise.resolve(out); var el = list[i++], before = snap(el);
      try { el.focus({ preventScroll: false, focusVisible: true }) } catch (e) { }
      // a page that scrolls smoothly needs a moment to bring the control into view
      return wait(win, 30).then(function () { var q = R(el, o); if (q.bottom < 0 || q.top > o.vh) { try { el.scrollIntoView({ block: "center", behavior: "instant" }) } catch (e) { } return wait(win, 60) } }).then(function () {
        var r = R(el, o);
        if (o.doc.activeElement !== el && !(o.doc.activeElement && el.contains(o.doc.activeElement))) out.push(F("FOCUS", "medium", el, "cannot take keyboard focus", o));
        else if (r.bottom < 0 || r.top > o.vh || r.right < 0 || r.left > o.vw) out.push(F("FOCUS", "medium", el, "focused but off screen", o));
        else if (snap(el) === before && !el.closest("[data-focus-ok]")) out.push(F("FOCUS", "polish", el, "no visible change on focus (confirm with the Tab key)", o));
        try { el.blur() } catch (e) { } return next();
      });
    })();
  }
  function rDead(scope, o) {
    var win = o.win, doc = o.doc, sel = o.deadSel || '[role=tab],[aria-pressed],[role=switch],[aria-expanded],[aria-checked][role=radio],.seg button,[data-selftest-toggle]', out = [], i = 0;
    var list = all(scope, sel).filter(function (el) {
      if (!visible(el, o) || el.disabled || el.closest("form") || el.getAttribute("type") === "submit" || el.tagName === "A" || el.closest("[data-selftest-skip]")) return false;
      if (DENY.test((el.textContent || "") + " " + (el.getAttribute("aria-label") || "") + " " + (el.getAttribute("title") || ""))) return false;
      var on = ["aria-selected", "aria-checked", "aria-pressed"].some(function (a) { return el.getAttribute(a) === "true" });
      return !(on && el.parentElement && el.parentElement.querySelectorAll(sel).length > 1);      // the chosen one of a group does nothing when pressed again
    }).slice(0, o.deadMax || 25);
    function state(el) { return [el.getAttribute("aria-pressed"), el.getAttribute("aria-checked"), el.getAttribute("aria-selected"), el.getAttribute("aria-expanded"), el.className, win.location.href].join("|") }
    return (function next() {
      if (i >= list.length) return Promise.resolve(out); var el = list[i++], before = state(el), muts = 0, group = el.parentElement ? [].filter.call(el.parentElement.querySelectorAll(sel), function (x) { return ["aria-selected", "aria-checked", "aria-pressed"].some(function (a) { return x.getAttribute(a) === "true" }) })[0] : null;
      var mo = new win.MutationObserver(function (l) { muts += l.length }); mo.observe(doc.body, { subtree: true, childList: true, attributes: true, characterData: true });
      try { el.click() } catch (e) { }
      return wait(win, o.deadWait || 600).then(function () {
        mo.disconnect(); if (state(el) === before && muts === 0) out.push(F("DEAD", "high", el, "pressing it changes nothing on the screen", o));
        try { if (group && group !== el && doc.contains(group)) group.click(); else if (doc.contains(el) && (el.hasAttribute("aria-expanded") || el.hasAttribute("aria-pressed")) && state(el) !== before) el.click() } catch (e) { }
        return wait(win, 150).then(next);
      });
    })();
  }

  /* ---------- allow list and score ---------- */
  function allowed(f, list, ctx) {
    for (var i = 0; i < (list || []).length; i++) { var a = list[i]; if (a.rule && a.rule !== f.rule) continue; if (a.page && ctx && String(ctx.page || "").indexOf(a.page) < 0) continue;
      if (a.selector && f.selector.indexOf(a.selector) < 0) continue; if (a.text && (f.text + " " + f.detail).indexOf(a.text) < 0) continue; if (!a.reason || !a.date) continue; return a }
    return null;
  }
  function score(fs) { var s = 100; fs.forEach(function (f) { if (!f.allowed) s -= f.severity === "high" ? 15 : f.severity === "medium" ? 4 : 1 }); return Math.max(0, s) }
  function opts(doc, o) {
    o = o || {}; var n = {}; for (var k in o) n[k] = o[k]; n.doc = doc.ownerDocument || doc; n.win = n.win || W(n.doc);
    n.vw = n.vw || (n.win && n.win.innerWidth) || 0; n.vh = n.vh || (n.win && n.win.innerHeight) || 0; return n;
  }
  var SYNC = { OUTSIDE: rOutside, CLIPPED: rClipped, HIT: rHit, GAP: rGap, STACK: rStack, SQUEEZED: rSqueezed, SMALLTEXT: rSmallText, CONTRAST: rContrast, RAW: rRaw, MIXLANG: rMixLang, NUMDIR: rNumDir, MONEY: rMoney, IMG: rImg, EMPTY: rEmpty, SCROLLX: rScrollX, FONT: rFont };
  var RULES = Object.keys(SYNC).concat(["FOCUS", "DEAD", "CONSOLE", "NET"]);
  /** Run the rules that only look. scope is a document, a shadow root or an element. */
  function run(scope, o) {
    o = opts(scope.nodeType === 9 ? scope : (scope.ownerDocument || scope.host && scope.host.ownerDocument || scope), o);
    if (FC) FC = new WeakMap();
    var stats = { unknown: {}, errors: {} }, only = o.only, fs = [], tx = textEls(scope, o), name;
    for (name in SYNC) { if (only && only.indexOf(name) < 0) continue; try { fs = fs.concat(SYNC[name](scope, o, tx, stats)) } catch (e) { stats.errors[name] = String(e && e.message || e) } }
    if (!only || only.indexOf("CONSOLE") >= 0 || only.indexOf("NET") >= 0) fs = fs.concat(rLog(o).filter(function (f) { return !only || only.indexOf(f.rule) >= 0 }));
    return finish(fs, o, stats);
  }
  function finish(fs, o, stats) { fs.forEach(function (f) { var a = allowed(f, o.allow, o.ctx); if (a) f.allowed = a.reason }); var c = { high: 0, medium: 0, polish: 0, allowed: 0 }; fs.forEach(function (f) { if (f.allowed) c.allowed++; else c[f.severity]++ }); return { findings: fs, counts: c, score: score(fs), unknown: stats.unknown, errors: stats.errors } }
  /** Everything: the looking rules, then keyboard focus, then (only when o.active) pressing harmless toggles. */
  function runAll(scope, o) {
    var first = run(scope, o), oo = opts(scope.nodeType === 9 ? scope : (scope.ownerDocument || scope), o), only = oo.only;
    var p = (!only || only.indexOf("FOCUS") >= 0) && oo.focus !== false ? rFocus(scope, oo).catch(function () { return [] }) : Promise.resolve([]);
    return p.then(function (a) { return (oo.active && (!only || only.indexOf("DEAD") >= 0) ? rDead(scope, oo).catch(function () { return [] }) : Promise.resolve([])).then(function (b) { return finish(first.findings.concat(a, b), oo, { unknown: first.unknown, errors: first.errors }) }) });
  }
  /** One fault seen at several widths, languages or screens is one finding with the list of where: same rule + selector + what it says. */
  function merge(rows, perRule) {
    var by = {}, order = [], cap = perRule || 60, n = {};
    (rows || []).forEach(function (f) {
      var d = String(f.detail || "").replace(/-?\d+(\.\d+)?px/g, "Npx").replace(/\d+(\.\d+)?:1/g, "N:1"), k = f.rule + "|" + f.selector + "|" + d + "|" + (f.allowed ? 1 : 0);
      var g = by[k]; if (!g) { g = by[k] = { rule: f.rule, severity: f.severity, selector: f.selector, text: f.text, detail: f.detail, allowed: f.allowed, widths: [], langs: [], where: [], count: 0 }; order.push(g) }
      g.count++; if (f.severity === "high" || (f.severity === "medium" && g.severity === "polish")) g.severity = f.severity;
      [["widths", f.width], ["langs", f.lang], ["where", f.where]].forEach(function (x) { if (x[1] != null && g[x[0]].indexOf(x[1]) < 0 && g[x[0]].length < 12) g[x[0]].push(x[1]) });
    });
    var rank = { high: 0, medium: 1, polish: 2 }; order.sort(function (a, b) { return (rank[a.severity] - rank[b.severity]) || (b.count - a.count) });
    return order.filter(function (g) { n[g.rule] = (n[g.rule] || 0) + 1; return g.severity === "high" || n[g.rule] <= cap });
  }
  var api = { VERSION: VERSION, RULES: RULES, run: run, runAll: runAll, hook: hook, path: path, ratio: ratio, rgba: rgba, allowed: allowed, score: score, DENY: DENY, PAN: PAN, TOP: TOP, merge: merge, _: { ownText: ownText, visible: visible, bgOf: bgOf, over: over, hiddenOnPurpose: hiddenOnPurpose, faded: faded, plainWords: plainWords } };
  root.DuratDetect = api; if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
