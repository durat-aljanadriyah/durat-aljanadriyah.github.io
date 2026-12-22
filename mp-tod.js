(function(){const I={day:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/></svg>',night:'<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'},b=document.getElementById("todB");
/* shows what a tap switches to */
function ui(){const n=window.isNight&&window.isNight(),ar=document.documentElement.lang==="ar";b.innerHTML=n?I.day:I.night;b.title=n?(ar?"عرض النهار":"Day view"):(ar?"عرض الليل":"Night view");b.setAttribute("aria-label",b.title);b.setAttribute("aria-pressed",n?"true":"false")}
b.onclick=async()=>{window.hap&&hap("tick");await window.setTOD(!window.isNight());ui()};window.todUI=ui;ui();setTimeout(ui,1500)})();
