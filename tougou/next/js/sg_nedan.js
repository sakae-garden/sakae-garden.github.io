// 値段の読み替え（共有。dec12.html・pack.html・日報 summary.html の決まりはここが正。2026-12-27 指示 20261227-1805 で切り出し、1915 で dec12 の中の写しを廃止。summary.html は別リポなので同じ決まりの写し。直すときは nippo の summary.html も揃える）
// 決まりは日報シートのタブ「値段の読み替え」・Cloud Run nippo.py（nedan_product・zaiko_by_product）と同じ：
//   店の指定の行が先 → 全店の行。表に無い定番4値段（臨# なし）はその値段。表に無い「臨#」の販売数は 198（無ければ258）で割り切れれば 198円の商品に 値段÷198×点数 袋。
//   それ以外は数に入れず注意を出す。表は getYaokoZaiko の nedan.map（無い間は前に読めた表 → 既定の表）、今の値段は nedan.ima
window.SG_NEDAN = window.SG_NEDAN || (function () {
  var LS = 'sg.dec12.nedan';   // dec12 と同じ置き場所（前に読めた表を共有する）
  var DEF = { '': { 99: '99', 198: '198', 258: '198', 238: '198', 178: '198', 188: '198', 189: '198', 158: '198', 398: '398', 498: '398', 598: '598', 698: '598',
                    298: '298', 350: '大袋', 360: '大袋', 380: '大袋', 980: '980', 798: '798', 2000: '贈答用' } };
  var ST4 = { 99: 1, 198: 1, 398: 1, 598: 1 }, BASES = [198, 258];
  var S = { map: DEF, ima: [], src: '既定の表' }, subs = [];
  try { var c = JSON.parse(localStorage.getItem(LS) || 'null'); if (c && c.map && c.map['']) { S.map = c.map; S.ima = c.ima || []; S.src = '前に読めた表'; } } catch (e) {}
  function prod(store, price) {
    var st = String(store || ''), ks = [st, st.replace('ヤオコー', '').replace('店', ''), ''];
    for (var i = 0; i < ks.length; i++) { var d = S.map[ks[i]]; if (d && d[price] != null && d[price] !== '') return String(d[price]); }
    return null;
  }
  // 値段 → { k: 商品（null＝未登録）, mul: 1点が何袋か }。rin＝臨# のラベル、sales＝販売数（まとめ計上の割り算は販売数だけ）
  function read(store, price, rin, sales) {
    var k = prod(store, price);
    if (k == null && !rin && ST4[price]) k = String(price);
    if (k != null) return { k: k, mul: 1 };
    if (rin && sales) { var b = BASES.filter(function (x) { return price > 0 && price % x === 0; })[0]; if (b) return { k: '198', mul: price / b, per: b }; }
    return { k: null, mul: 0 };
  }
  // 今の値段（全店の行で、開始日が d 以前の一番新しいもの）
  function ima(k, d) {
    var best = null;
    (S.ima || []).forEach(function (x) { if (String(x.product) === k && !x.store && (!x.from || x.from <= d) && (!best || String(x.from || '') >= String(best.from || ''))) best = x; });
    return best ? +best.price : null;
  }
  // 見出し：「198円（今は258円）」。大袋は「大袋（今は380円）」
  function label(k, d) {
    var base = /^\d+$/.test(k) ? k + '円' : k, p = ima(k, d);
    return p && String(p) !== k ? base + '（今は' + p + '円）' : base;
  }
  function update(z) {
    var n = z && z.nedan; if (!n) return;
    var ch = false;
    if (n.map && n.map[''] && !n.error) { ch = JSON.stringify(n.map) !== JSON.stringify(S.map); S.map = n.map; S.src = '読み替え表'; }
    if (n.ima && n.ima.length) { ch = ch || JSON.stringify(n.ima) !== JSON.stringify(S.ima); S.ima = n.ima; }
    try { localStorage.setItem(LS, JSON.stringify({ map: S.map, ima: S.ima })); } catch (e) {}
    if (ch) subs.forEach(function (f) { try { f(); } catch (e) {} });
  }
  return { read: read, label: label, ima: ima, update: update, on: function (f) { subs.push(f); }, src: function () { return S.src; } };
})();
