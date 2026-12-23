/* The price mechanism (Osama, 23 Dec 2026), the same arithmetic as the CRM's shared/pricing.ts (a kept test compares the two).
   land price = price per m² × area; on top: real-estate transaction tax 5%, brokerage 2.5%, VAT 15% of the brokerage;
   guarantee = 5% of the land price. Money is counted in halalas, each line rounded half up, total = sum of the lines.
   The website SHOWS the figures the CRM sends and never replaces them; this file only checks them (and serves the kept tests). */
(function (root) {
  var RETT = 5, BRK = 2.5, VAT = 15, GUA = 5, EPS = 1e-9;
  function toH(x) { var v = (Number(x) || 0) * 100; return v >= 0 ? Math.floor(v + 0.5 + EPS) : -Math.floor(-v + 0.5 + EPS) }
  function fromH(h) { return Math.round(h) / 100 }
  function r2(x) { return fromH(toH(x)) }
  function pctH(h, p) { return Math.floor(h * p / 100 + 0.5 + EPS) }
  function linesFor(landPrice) {
    var land = toH(landPrice), rett = pctH(land, RETT), brk = pctH(land, BRK), vat = pctH(brk, VAT);
    return { landPrice: fromH(land), rett: fromH(rett), brokerage: fromH(brk), brokerageVat: fromH(vat), onTop: fromH(rett + brk + vat), total: fromH(land + rett + brk + vat), guarantee: fromH(pctH(land, GUA)) };
  }
  function quote(i) {
    var listRate = r2(Number(i.rate) || 0), area = Number(i.area) || 0, rate = listRate;
    if (i.discountPct != null && Number(i.discountPct)) rate = r2(listRate * (1 - Number(i.discountPct) / 100));
    else if (i.discountAmountPerM2 != null && Number(i.discountAmountPerM2)) rate = r2(listRate - Number(i.discountAmountPerM2));
    else if (i.discountAmountTotal != null && Number(i.discountAmountTotal)) rate = area > 0 ? r2(listRate - Number(i.discountAmountTotal) / area) : listRate;
    if (!(rate >= 0)) rate = 0;
    var l = linesFor(rate * area);
    l.v = 2; l.listRate = listRate; l.rate = rate; l.area = area; l.discountPct = listRate > 0 ? Math.round((1 - rate / listRate) * 1e6) / 1e4 : 0; l.listLandPrice = r2(listRate * area);
    return l;
  }
  /* money as text: halalas only when there are any */
  function money(v) { v = Number(v) || 0; return Number.isInteger(v) ? v.toLocaleString("en-US") : v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }
  var api = { RETT_PCT: RETT, BROKERAGE_PCT: BRK, BROKERAGE_VAT_PCT: VAT, GUARANTEE_PCT: GUA, toH: toH, r2: r2, linesFor: linesFor, quote: quote, money: money };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.DUJ_PRICING = api;
})(typeof window !== "undefined" ? window : null);
