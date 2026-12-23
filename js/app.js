/* TGeo ภูมิศาสตร์เทคนิค — หน้าเว็บนักเรียน/ครู (GitHub Pages) */
(function () {
'use strict';
var CFG = null, TOKEN = null, ME = null, PROG = {}, UNITS = {}, VIEW = {}, ADM = null;
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var main = function () { return $('#main'); };
function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function render(h) { main().innerHTML = h; window.scrollTo(0, 0); hydrate(); }
function toast(t, ms) { var d = $('#toast'); d.textContent = t; d.classList.remove('hide'); clearTimeout(d._t); d._t = setTimeout(function () { d.classList.add('hide'); }, ms || 2600); }
function loading(on) { $('#load').classList.toggle('hide', !on); }
function store(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
/* ---------- เอฟเฟกต์เสียง (Web Audio ไม่ต้องโหลดไฟล์) ---------- */
/* ---------- 📖 คลังศัพท์ไทย–อังกฤษ: ค้นหา • แฟลชการ์ด • เกมจับคู่ศัพท์ ---------- */
var GL = { data: null, scope: 'me', unit: '', tab: 'list', q: '', front: 'en' };
var GL_BOOKS = [['phy', 'tgeo-physical', 'กายภาพ'], ['hum', 'tgeo-human', 'มนุษย์'], ['tec', 'tgeo-technique', 'เทคนิค']];
function glMine() { return { tgeo: 'phy', tgeoh: 'hum', tgeot: 'tec' }['tgeot']; }
function glLoad() {
  if (GL.data) return Promise.resolve(GL.data);
  var me = glMine(), ver = (window.TGEO_CONFIG || {}).version || '1';
  return Promise.all(GL_BOOKS.map(function (b) {
    var url = b[0] === me ? 'content/glossary.json?v=' + ver : '../' + b[1] + '/content/glossary.json?v=' + ver;
    return fetch(url).then(function (r) { return r.ok ? r.json() : []; }, function () { return []; }).then(function (L) { return L.map(function (x) { return { th: x[0], en: x[1], u: x[2], b: b[0], bn: b[2] }; }); });
  })).then(function (all) { GL.data = [].concat.apply([], all); return GL.data; });
}
function glPool(useQ) {
  var me = glMine(), q = useQ ? GL.q.trim().toLowerCase() : '';
  return GL.data.filter(function (x) { return (GL.scope === 'all' || x.b === me) && (!GL.unit || (x.b + ':' + x.u) === GL.unit) && (!q || x.th.indexOf(q) >= 0 || x.en.toLowerCase().indexOf(q) >= 0); });
}
function glSay(t) { try { if (!window.speechSynthesis) return toast('อุปกรณ์นี้อ่านออกเสียงไม่ได้'); speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = 0.9; speechSynthesis.speak(u); } catch (e) {} }
function glMCQ(x) {
  var others = shuffle(GL.data.filter(function (y) { return y.b === x.b && y.th !== x.th; })).slice(0, 3).map(function (y) { return y.th; });
  var c = shuffle([x.th].concat(others));
  return { q: 'ศัพท์ “' + x.en + '” ตรงกับข้อใด', c: c, a: c.indexOf(x.th), e: x.en + ' = ' + x.th + ' (เล่ม' + x.bn + ' หน่วย ' + x.u + ')', src: 'gl:' + x.b + ':' + x.en, u: x.u };
}
function glossaryView() {
  loading(true);
  glLoad().then(function () { loading(false); glDraw(); }, function () { loading(false); toast('โหลดคลังศัพท์ไม่สำเร็จ'); });
}
function glDraw() {
  var me = glMine(), units = {}, tabs = [['list', '📋 ค้นหา'], ['flash', '🃏 แฟลชการ์ด'], ['match', '⚡ จับคู่ศัพท์']];
  GL.data.forEach(function (x) { if (GL.scope === 'all' || x.b === me) units[x.b + ':' + x.u] = (GL.scope === 'all' ? 'เล่ม' + x.bn + ' ' : '') + 'หน่วย ' + x.u; });
  var nAll = GL.data.length, nMe = GL.data.filter(function (x) { return x.b === me; }).length;
  render('<button class="btn-ghost btn-sm" id="bBack">← หน้าหลัก</button>' +
    '<div class="card" style="margin-top:10px"><h2 style="margin-top:0">📖 คลังศัพท์ภูมิศาสตร์ ไทย–อังกฤษ</h2><p class="small muted" style="margin-top:-6px">คัดจากศัพท์ในบทเรียน ข้อสอบ TGeo ใช้ศัพท์อังกฤษบ่อย • กด 🔊 ฟังเสียงอ่าน • คำที่ยังจำไม่ได้ส่งเข้า 🔁 คลังข้อที่ผิดอัตโนมัติ</p>' +
    '<div class="gltabs">' + tabs.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (GL.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>' +
    '<div class="row" style="gap:8px;margin-top:8px"><select id="glS" style="width:auto"><option value="me"' + (GL.scope === 'me' ? ' selected' : '') + '>เล่มนี้ (' + nMe + ' คำ)</option>' + (nAll > nMe ? '<option value="all"' + (GL.scope === 'all' ? ' selected' : '') + '>ทั้ง 3 เล่ม (' + nAll + ' คำ)</option>' : '') + '</select>' +
    '<select id="glU" style="width:auto;flex:1"><option value="">ทุกหน่วย</option>' + Object.keys(units).map(function (k) { return '<option value="' + esc(k) + '"' + (GL.unit === k ? ' selected' : '') + '>' + esc(units[k]) + '</option>'; }).join('') + '</select></div></div><div id="glBody"></div>');
  $('#bBack').onclick = goHome;
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { GL.tab = b.dataset.tab; glDraw(); }; });
  $('#glS').onchange = function () { GL.scope = this.value; GL.unit = ''; glDraw(); };
  $('#glU').onchange = function () { GL.unit = this.value; glDraw(); };
  ({ list: glList, flash: glFlash, match: glMatch })[GL.tab]();
}
function glList() {
  var box = $('#glBody');
  box.innerHTML = '<div class="card"><input id="glQ" placeholder="🔍 พิมพ์คำไทยหรืออังกฤษ เช่น ภูเขาไฟ, delta" value="' + esc(GL.q) + '"><div id="glRes" style="margin-top:8px"></div></div>';
  var draw = function () {
    var L = glPool(true), lim = 80;
    $('#glRes').innerHTML = '<div class="small muted">พบ ' + L.length + ' คำ' + (L.length > lim ? ' (แสดง ' + lim + ' คำแรก พิมพ์ค้นหาให้แคบลง)' : '') + '</div>' +
      L.slice(0, lim).map(function (x, i) { return '<div class="glrow"><div class="grow"><b>' + esc(x.th) + '</b><div class="glen">' + esc(x.en) + '</div></div><span class="pill">' + (GL.scope === 'all' ? esc(x.bn) + ' ' : '') + esc(x.u) + '</span><button class="btn-ghost btn-sm" data-say="' + i + '" aria-label="ฟังเสียง">🔊</button></div>'; }).join('');
    $$('[data-say]').forEach(function (b) { b.onclick = function () { glSay(L[+b.dataset.say].en); }; });
  };
  $('#glQ').oninput = function () { GL.q = this.value; draw(); };
  draw();
}
function glFlash() {
  var deck = shuffle(glPool().slice()).slice(0, 30), i = 0, flipped = false, known = 0, miss = [];
  var box = $('#glBody');
  var draw = function () {
    if (!deck.length) { box.innerHTML = '<div class="card muted">ไม่มีคำในตัวกรองนี้</div>'; return; }
    if (i >= deck.length) {
      box.innerHTML = '<div class="card center"><div style="font-size:48px">' + (miss.length ? '💪' : '🏆') + '</div><h2>ครบ ' + deck.length + ' ใบ</h2><p class="mitr" style="font-size:20px">จำได้ ' + known + ' • ยังไม่จำ ' + miss.length + '</p>' +
        (miss.length ? '<p class="small muted">คำที่ยังไม่จำส่งเข้า 🔁 คลังข้อที่ผิดแล้ว ระบบจะถามซ้ำตามรอบ 1-3-7 วัน</p><div class="lgloss" style="justify-content:center">' + miss.map(function (x) { return '<span><b>' + esc(x.en) + '</b> = ' + esc(x.th) + '</span>'; }).join('') + '</div>' : '') +
        '<div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="glAgain">สับไพ่ใหม่</button></div></div>';
      if (!miss.length) cheer('win');
      $('#glAgain').onclick = glFlash; return;
    }
    var x = deck[i], f = GL.front === 'en';
    box.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between"><span class="small muted">ใบที่ ' + (i + 1) + '/' + deck.length + '</span><button class="btn-ghost btn-sm" id="glFront">ด้านหน้า: ' + (f ? '🇬🇧 อังกฤษ' : '🇹🇭 ไทย') + ' ⇄</button></div>' +
      '<button class="flash' + (flipped ? ' flip' : '') + '" id="glCard"><span class="fside">' + esc(f ? x.en : x.th) + '</span>' + (flipped ? '<span class="bside">' + esc(f ? x.th : x.en) + '</span><span class="small muted">เล่ม' + esc(x.bn) + ' หน่วย ' + esc(x.u) + '</span>' : '<span class="small muted">แตะเพื่อพลิกการ์ด</span>') + '</button>' +
      '<div class="row" style="justify-content:center;gap:8px"><button class="btn-ghost btn-sm" id="glSay">🔊 ฟังเสียง</button>' + (flipped ? '<button class="btn-ghost" id="glNo">❌ ยังไม่จำ</button><button class="btn" id="glYes">✅ จำได้</button>' : '') + '</div></div>';
    $('#glCard').onclick = function () { if (!flipped) qTick('flash'); flipped = !flipped; sfx('tap'); draw(); };
    $('#glSay').onclick = function () { glSay(x.en); };
    $('#glFront').onclick = function () { GL.front = f ? 'th' : 'en'; flipped = false; draw(); };
    if ($('#glYes')) $('#glYes').onclick = function () { known++; sfx('ok'); i++; flipped = false; draw(); };
    if ($('#glNo')) $('#glNo').onclick = function () { miss.push(x); bankMark(glMCQ(x), false); sfx('bad'); i++; flipped = false; draw(); };
  };
  draw();
}
function glMatch() {
  var pool = shuffle(glPool().slice()), rounds = 3, per = 6, r = 0, err = 0, t0 = 0, tick = null, sel = null, left = [], box = $('#glBody');
  var bestKey = 'tgeot_glbest_' + GL.scope + '_' + (GL.unit || 'all');
  if (pool.length < per) { box.innerHTML = '<div class="card muted">มีคำน้อยกว่า ' + per + ' คำในตัวกรองนี้ เลือกหน่วยอื่นหรือ "ทุกหน่วย"</div>'; return; }
  rounds = Math.min(rounds, Math.floor(pool.length / per));
  var start = function () {
    var best = +load(bestKey) || 0;
    box.innerHTML = '<div class="card center"><div style="font-size:46px">⚡</div><h2>จับคู่ศัพท์ไทย–อังกฤษ</h2><p>' + rounds + ' รอบ รอบละ ' + per + ' คู่ จับเวลา • จับคู่ผิดคำนั้นจะเข้าคลังข้อที่ผิด</p>' + (best ? '<p class="mitr">🏅 สถิติ ' + best.toFixed(1) + ' วินาที</p>' : '') + '<button class="btn" id="glGo">เริ่ม ▶</button></div>';
    $('#glGo').onclick = function () { r = 0; err = 0; t0 = Date.now(); tick = setInterval(function () { var e = $('#glT'); if (e) e.textContent = ((Date.now() - t0) / 1000).toFixed(1); else clearInterval(tick); }, 100); round(); };
  };
  var round = function () {
    var set = pool.slice(r * per, r * per + per); left = set.slice(); sel = null;
    var ens = shuffle(set.map(function (x, i) { return i; })), ths = shuffle(set.map(function (x, i) { return i; }));
    var draw = function () {
      box.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between"><b class="mitr">รอบ ' + (r + 1) + '/' + rounds + '</b><span class="mitr" style="font-size:22px">⏱️ <span id="glT">' + ((Date.now() - t0) / 1000).toFixed(1) + '</span></span><span class="small">ผิด ' + err + '</span></div>' +
        '<div class="glgrid"><div>' + ens.map(function (i) { var x = set[i]; return left.indexOf(x) < 0 ? '<div class="glm done"></div>' : '<button class="glm en' + (sel === i ? ' sel' : '') + '" data-e="' + i + '">' + esc(x.en) + '</button>'; }).join('') + '</div>' +
        '<div>' + ths.map(function (i) { var x = set[i]; return left.indexOf(x) < 0 ? '<div class="glm done"></div>' : '<button class="glm th" data-t="' + i + '">' + esc(x.th) + '</button>'; }).join('') + '</div></div><p class="small muted center">แตะคำอังกฤษ แล้วแตะคำไทยที่ตรงกัน</p></div>';
      $$('[data-e]').forEach(function (b) { b.onclick = function () { sel = +b.dataset.e; sfx('tap'); draw(); }; });
      $$('[data-t]').forEach(function (b) { b.onclick = function () {
        if (sel === null) return toast('แตะคำอังกฤษทางซ้ายก่อน');
        var t = +b.dataset.t;
        if (t === sel) { left.splice(left.indexOf(set[t]), 1); sel = null; sfx('ok'); if (!left.length) { r++; if (r >= rounds) return finish(); return round(); } draw(); }
        else { err++; sfx('bad'); bankMark(glMCQ(set[sel]), false); b.classList.add('no'); setTimeout(draw, 350); }
      }; });
    };
    draw();
  };
  var finish = function () {
    clearInterval(tick); var sec = (Date.now() - t0) / 1000 + err * 2, best = +load(bestKey) || 0, rec = !best || sec < best;
    if (rec) store(bestKey, String(sec));
    box.innerHTML = '<div class="card center"><div style="font-size:52px">' + (rec ? '🏅' : '🏁') + '</div><h2>' + (rec ? 'สถิติใหม่!' : 'จบเกม') + '</h2><p class="mitr" style="font-size:22px">' + sec.toFixed(1) + ' วินาที</p><p class="small muted">(เวลาจริง + ผิด ' + err + ' ครั้ง × 2 วินาที)' + (best && !rec ? ' • สถิติ ' + best.toFixed(1) + ' วินาที' : '') + '</p><button class="btn" id="glAgain">เล่นอีกครั้ง</button></div>';
    cheer('win'); qTick('match'); $('#glAgain').onclick = glMatch;
  };
  start();
}

/* ---------- 🗺️ แผนที่ปริศนา ---------- */
var MQ = { cat: '', n: 10 };
var MQ_REG = { w: { vb: [-180, -84, 360, 168], full: 300, zero: 2500, grid: 30, nm: 'แผนที่โลก' }, s: { vb: [88, -28, 46, 40], full: 60, zero: 800, grid: 5, nm: 'เอเชียตะวันออกเฉียงใต้' }, t: { vb: [97, -20.7, 9.2, 15.4], full: 20, zero: 250, grid: 2, nm: 'ประเทศไทย' } };
var MQ_CAT = [['phy', '🌋 ภูมิศาสตร์กายภาพโลก'], ['hum', '🏙️ ภูมิศาสตร์มนุษย์โลก'], ['sea', '🌏 อาเซียน'], ['th', '🇹🇭 ประเทศไทย'], ['mix', '🎲 ผสมทุกหมวด']];
function mqLoad() {
  if (MQ.map) return Promise.resolve();
  var v = (window.TGEO_CONFIG || {}).version || '1';
  return Promise.all([fetch('content/mapdata.json?v=' + v).then(function (r) { return r.json(); }), fetch('content/mapquiz.json?v=' + v).then(function (r) { return r.json(); })]).then(function (a) { MQ.map = a[0]; MQ.qs = a[1]; });
}
function mqKm(a, b, c, d) { var R = 6371, r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2), h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return 2 * R * Math.asin(Math.min(1, Math.sqrt(h))); }
function mapQuizView() {
  loading(true);
  mqLoad().then(function () { loading(false); mqMenu(); }, function () { loading(false); toast('โหลดแผนที่ไม่สำเร็จ'); });
}
function mqMenu() {
  if (!MQ.cat) MQ.cat = { phy: 'phy', hum: 'hum', tec: 'th' }[glMine()] || 'mix';
  render('<button class="btn-ghost btn-sm" id="bBack">← หน้าหลัก</button><div class="card" style="margin-top:10px"><h2 style="margin-top:0">🗺️ แผนที่ปริศนา</h2><p class="muted" style="margin-top:-6px">ระบบบอกชื่อสถานที่ ให้แตะตำแหน่งบนแผนที่ ยิ่งใกล้ตำแหน่งจริงยิ่งได้คะแนนมาก (ข้อละ 100) ทักษะอ่านแผนที่ที่ข้อสอบ TGeo ชอบถาม</p>' +
    '<div class="mqcats">' + MQ_CAT.map(function (c) { var n = MQ.qs.filter(function (q) { return c[0] === 'mix' || q.c === c[0]; }).length, best = load('tgeot_mq_' + c[0]); return '<button data-c="' + c[0] + '" class="' + (MQ.cat === c[0] ? 'on' : '') + '"><b>' + c[1] + '</b><small>' + n + ' สถานที่' + (best ? ' • 🏅 ' + best : '') + '</small></button>'; }).join('') + '</div>' +
    '<button class="btn" id="mqGo" style="margin-top:12px;width:100%">เริ่ม 10 ข้อ ▶</button><p class="small muted" style="margin-top:10px">แผนที่: Natural Earth (สาธารณสมบัติ) • ใช้ได้ทั้งตอนออฟไลน์เมื่อเคยเปิดแล้ว</p></div>');
  $('#bBack').onclick = goHome;
  $$('[data-c]').forEach(function (b) { b.onclick = function () { MQ.cat = b.dataset.c; mqMenu(); }; });
  $('#mqGo').onclick = mqStart;
}
function mqStart() {
  var pool = MQ.qs.filter(function (q) { return MQ.cat === 'mix' || q.c === MQ.cat; });
  MQ.round = shuffle(pool.slice()).slice(0, MQ.n); MQ.i = 0; MQ.total = 0; MQ.res = []; MQ.zoom = 1;
  mqQ();
}
function mqSVG(reg, extra) {
  var R = MQ_REG[reg], v = R.vb, d = reg === 'w' ? MQ.map.world : MQ.map.sea, g = '';
  for (var x = Math.ceil(v[0] / R.grid) * R.grid; x <= v[0] + v[2]; x += R.grid) g += 'M' + x + ' ' + v[1] + 'V' + (v[1] + v[3]);
  for (var y = Math.ceil(v[1] / R.grid) * R.grid; y <= v[1] + v[3]; y += R.grid) g += 'M' + v[0] + ' ' + y + 'H' + (v[0] + v[2]);
  return '<svg id="mqMap" viewBox="' + v.join(' ') + '" preserveAspectRatio="xMidYMid meet" style="width:' + (MQ.zoom * 100) + '%"><rect x="' + v[0] + '" y="' + v[1] + '" width="' + v[2] + '" height="' + v[3] + '" fill="#cfe5f5"/>' +
    '<path d="' + g + '" stroke="#9cc3df" stroke-width="1" vector-effect="non-scaling-stroke" fill="none"/>' + (Math.abs(v[1]) < 1e9 && v[1] < 0 && v[1] + v[3] > 0 ? '<path d="M' + v[0] + ' 0H' + (v[0] + v[2]) + '" stroke="#5b9bd0" stroke-dasharray="4 3" stroke-width="1" vector-effect="non-scaling-stroke"/>' : '') +
    '<path d="' + d + '" fill="#efe6d2" stroke="#8b7d66" stroke-width="0.8" vector-effect="non-scaling-stroke" fill-rule="evenodd"/>' + (extra || '') + '</svg>';
}
function mqPin(x, y, color, reg, star) { var v = MQ_REG[reg].vb, r = v[2] / 70; return star ? '<g><circle cx="' + x + '" cy="' + y + '" r="' + r * 1.25 + '" fill="#16a34a" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/><circle cx="' + x + '" cy="' + y + '" r="' + r * 0.45 + '" fill="#fff"/></g>' : '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/>'; }
function mqQ() {
  var q = MQ.round[MQ.i], R = MQ_REG[q.r];
  render('<div class="card" style="padding:12px 14px"><div class="row" style="justify-content:space-between"><b class="mitr">ข้อ ' + (MQ.i + 1) + '/' + MQ.round.length + ' • ' + R.nm + '</b><span class="pill">⭐ ' + MQ.total + '</span></div>' +
    '<div class="mqask">📍 แตะตำแหน่ง: <b>' + esc(q.n) + '</b></div>' +
    '<div class="mqwrap" id="mqWrap">' + mqSVG(q.r) + '</div>' +
    '<div class="row" style="justify-content:space-between;margin-top:6px"><div class="row" style="gap:6px"><button class="btn-ghost btn-sm" id="mqZo">－</button><button class="btn-ghost btn-sm" id="mqZi">＋ ซูม</button></div><button class="btn-ghost btn-sm" id="mqQuit">ออก</button></div><div id="mqRes"></div></div>');
  var wrap = $('#mqWrap'), answered = false;
  var setZoom = function (z) { var w = wrap.scrollWidth, cx = (wrap.scrollLeft + wrap.clientWidth / 2) / w, cy = (wrap.scrollTop + wrap.clientHeight / 2) / wrap.scrollHeight; MQ.zoom = z; $('#mqMap').style.width = (z * 100) + '%'; wrap.scrollLeft = cx * wrap.scrollWidth - wrap.clientWidth / 2; wrap.scrollTop = cy * wrap.scrollHeight - wrap.clientHeight / 2; };
  $('#mqZi').onclick = function () { setZoom(Math.min(4, MQ.zoom + 1)); };
  $('#mqZo').onclick = function () { setZoom(Math.max(1, MQ.zoom - 1)); };
  $('#mqQuit').onclick = mqMenu;
  $('#mqMap').addEventListener('click', function (ev) {
    if (answered) return; answered = true;
    var svg = $('#mqMap'), pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; var p = pt.matrixTransform(svg.getScreenCTM().inverse());
    var lon = p.x, lat = -p.y, km = mqKm(lat, lon, q.lat, q.lon), sc = Math.round(Math.max(0, Math.min(100, 100 * (1 - (km - R.full) / (R.zero - R.full)))));
    MQ.total += sc; MQ.res.push({ q: q, km: km, sc: sc });
    var line = '<line x1="' + p.x + '" y1="' + p.y + '" x2="' + q.lon + '" y2="' + (-q.lat) + '" stroke="#334155" stroke-width="2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>';
    svg.insertAdjacentHTML('beforeend', line + mqPin(p.x, p.y, '#dc2626', q.r) + mqPin(q.lon, -q.lat, '', q.r, true));
    sfx(sc >= 70 ? 'ok' : 'bad'); if (sc >= 90) cheer();
    $('#mqRes').innerHTML = '<div class="fb ' + (sc >= 70 ? 'ok' : 'bad') + '" style="margin-top:8px"><b>' + (sc >= 90 ? '🎯 แม่นมาก!' : sc >= 70 ? '👍 ใกล้แล้ว' : sc > 0 ? '🤏 ยังห่างอยู่' : '😅 ไกลไป') + ' +' + sc + ' คะแนน</b> • ห่างจากตำแหน่งจริง ' + (km < 10 ? km.toFixed(1) : Math.round(km).toLocaleString()) + ' กม.<br>' + esc(q.e) + (q.ref && q.ref !== '—' ? '<div class="small muted">📚 ' + esc(q.ref) + '</div>' : '') + '</div>' +
      '<div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn" id="mqNext">' + (MQ.i + 1 < MQ.round.length ? 'ข้อต่อไป ▶' : 'ดูผลรวม 🏁') + '</button></div>';
    $('#mqNext').onclick = function () { MQ.i++; if (MQ.i < MQ.round.length) mqQ(); else mqEnd(); };
    $('#mqNext').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
}
function mqEnd() { qTick('map');
  var max = MQ.round.length * 100, key = 'tgeot_mq_' + MQ.cat, best = +load(key) || 0, rec = MQ.total > best;
  if (rec) store(key, String(MQ.total));
  render('<div class="card center"><div style="font-size:54px">' + (rec ? '🏅' : '🗺️') + '</div><h2>' + (rec ? 'สถิติใหม่!' : 'จบรอบ') + '</h2><p class="mitr" style="font-size:26px">' + MQ.total + ' / ' + max + '</p>' + (best && !rec ? '<p class="small muted">สถิติเดิม ' + best + '</p>' : '') +
    '<div style="text-align:left;margin-top:10px">' + MQ.res.map(function (x) { return '<div class="glrow"><span class="grow">' + esc(x.q.n) + '</span><span class="small muted">' + (x.km < 10 ? x.km.toFixed(1) : Math.round(x.km).toLocaleString()) + ' กม.</span><b style="min-width:42px;text-align:right;color:' + (x.sc >= 70 ? 'var(--ok)' : 'var(--bad)') + '">' + x.sc + '</b></div>'; }).join('') + '</div>' +
    '<div class="row" style="justify-content:center;margin-top:12px;gap:8px"><button class="btn-ghost" id="mqMenu">เลือกหมวด</button><button class="btn" id="mqAgain">เล่นอีกครั้ง</button></div></div>');
  if (MQ.total >= max * 0.7) cheer('win');
  $('#mqMenu').onclick = mqMenu; $('#mqAgain').onclick = mqStart;
}

var SFX = { ctx: null, last: 0, on: (function () { try { return localStorage.getItem('tgeo_sfx') !== '0'; } catch (e) { return true; } })() };
function sfx(kind) {
  if (!SFX.on) return; var now = Date.now(); if (now - SFX.last < 120) return; SFX.last = now;
  try {
    var C = SFX.ctx = SFX.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (C.state === 'suspended') C.resume();
    var t0 = C.currentTime + 0.01, g = C.createGain(); g.connect(C.destination);
    var tone = function (f, st, d, type, vol, f2) { var o = C.createOscillator(), gg = C.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0 + st); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + st + d);
      gg.gain.setValueAtTime(0.0001, t0 + st); gg.gain.exponentialRampToValueAtTime(vol || 0.22, t0 + st + 0.015); gg.gain.exponentialRampToValueAtTime(0.0001, t0 + st + d); o.connect(gg); gg.connect(g); o.start(t0 + st); o.stop(t0 + st + d + 0.02); };
    if (kind === 'ok') { tone(784, 0, 0.12, 'sine', 0.22); tone(1175, 0.09, 0.2, 'sine', 0.2); }
    else if (kind === 'bad') { tone(311, 0, 0.16, 'triangle', 0.22, 247); tone(233, 0.14, 0.26, 'triangle', 0.2, 175); }
    else if (kind === 'win') { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.1, 0.22, 'sine', 0.2); }); tone(1319, 0.42, 0.45, 'sine', 0.16); }
    else if (kind === 'tap') tone(660, 0, 0.05, 'sine', 0.08);
  } catch (e) {}
}
function sfxToggle() { SFX.on = !SFX.on; try { localStorage.setItem('tgeo_sfx', SFX.on ? '1' : '0'); } catch (e) {} if (SFX.on) sfx('ok'); $$('.sfxbtn').forEach(function (b) { b.textContent = SFX.on ? '🔊 เสียง: เปิด' : '🔇 เสียง: ปิด'; }); }
function cheer(kind) { sfx(kind || 'ok'); var d = document.createElement('div'); d.className = 'cheer'; d.textContent = ['🎉', '⭐', '👍', '🌋', '💎'][Math.floor(Math.random() * 5)]; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 900); }
function fileOf(code) { return 'content/' + String(code).replace('.', '-') + '.json'; }

/* ---------------- API ---------------- */
/* ---------- ออฟไลน์: จำข้อมูลล่าสุด + คิวส่งข้อมูลเมื่อกลับมาออนไลน์ ---------- */
var OQ_ACT = { step: 1, quiz: 1, game: 1, mockSave: 1, bankSave: 1 };
function oqKey() { return 'tgeot_q_' + (ME ? ME.id : 'x'); }
function oqGet() { try { return JSON.parse(load(oqKey()) || '[]'); } catch (e) { return []; } }
function oqPut(q) { store(oqKey(), q.length ? JSON.stringify(q) : null); netBadge(); }
function offlineResult(action, p) {
  if (action === 'quiz') {
    var pct = Math.round(p.score * 100 / Math.max(1, p.full)), u = up(p.unit); u.steps = u.steps || {};
    var rec = u.steps[p.step] || { best: 0, n: 0 }; rec.n = (rec.n || 0) + 1; rec.best = Math.max(rec.best || 0, pct); u.steps[p.step] = rec; PROG.units = PROG.units || {}; PROG.units[p.unit] = u;
    return { percent: pct, score: p.score, full: p.full, passed: pct >= CFG.passPercent, best: rec.best, attempts: rec.n, progress: PROG, offline: true };
  }
  return { progress: PROG, offline: true };
}
function oqFlush() {
  if (window.TGEO_DEMO || !navigator.onLine || oqFlush.busy) return;
  var q = oqGet(); if (!q.length) return; oqFlush.busy = true;
  var it = q[0]; if (TOKEN) it.p.token = TOKEN;
  window.TGEO_API(it.a, it.p).then(function () { q.shift(); oqPut(q); oqFlush.busy = false; if (q.length) oqFlush(); else toast('☁️ ส่งข้อมูลที่บันทึกตอนออฟไลน์ครบแล้ว'); },
    function () { oqFlush.busy = false; });
}
function netBadge() {
  var n = oqGet().length, d = $('#net');
  if (!d) { d = document.createElement('div'); d.id = 'net'; document.body.appendChild(d); }
  var off = !navigator.onLine;
  d.className = off || n ? 'show' : '';
  d.textContent = off ? '📴 ออฟไลน์ — เรียนต่อได้ ระบบจะส่งข้อมูลเมื่อกลับมาออนไลน์' + (n ? ' (รอส่ง ' + n + ')' : '') : n ? '⏳ กำลังส่งข้อมูลที่ค้าง ' + n + ' รายการ' : '';
}
function saveSnap() { if (ME && TOKEN) store('tgeot_snap', JSON.stringify({ token: TOKEN, student: ME, progress: PROG })); }

function call(action, payload, quiet) {
  payload = payload || {};
  if (TOKEN && !payload.token) payload.token = TOKEN;
  if (!quiet) loading(true);
  return window.TGEO_API(action, payload).then(function (r) {
    loading(false);
    if (r.ok) { if (action === 'config') store('tgeot_cfg', JSON.stringify(r.data)); if (!OQ_ACT[action]) setTimeout(oqFlush, 300); return r.data; }
    if (r.error === 'SESSION_EXPIRED') { sessionExpired(); throw r.error; }
    if (!(quiet && /ไม่รู้จักคำสั่ง/.test(r.error))) toast('⚠️ ' + r.error, 4500); throw r.error;
  }, function (e) {
    loading(false);
    if (!window.TGEO_DEMO) {
      if (OQ_ACT[action] && ME) { var q = oqGet(); q.push({ a: action, p: payload, t: Date.now() }); oqPut(q); if (!quiet) toast('📴 บันทึกไว้ในเครื่องแล้ว จะส่งเมื่อกลับมาออนไลน์', 3500); return offlineResult(action, payload); }
      if (action === 'config' && load('tgeot_cfg')) return JSON.parse(load('tgeot_cfg'));
      if (action === 'resume' && load('tgeot_snap')) return JSON.parse(load('tgeot_snap'));
    }
    if (!quiet) toast('⚠️ เชื่อมต่อไม่สำเร็จ ' + (navigator.onLine ? 'ลองใหม่อีกครั้ง' : '(ออฟไลน์) ส่วนนี้ต้องใช้อินเทอร์เน็ต'), 4500); throw e;
  });
}
function sessionExpired() { TOKEN = null; ME = null; store('tgeot_token', null); toast('หมดเวลาใช้งาน กรุณาเข้าสู่ระบบอีกครั้ง', 4000); showLogin(); }

/* ---------- 🖼️ รูปแทนที่ (ครูเปลี่ยนรูปที่ชัดกว่าได้ทุกหน้า) ---------- */
var IMGMAP = (function () { try { return JSON.parse(localStorage.getItem('tgeot_imgmap') || '{}'); } catch (e) { return {}; } })(), IMGEDIT = false;
function imgKey(el) { var a = el.getAttribute('data-orig') || el.getAttribute('src') || ''; a = a.split('?')[0].replace(/^\.?\//, ''); return /^img\/.+\.(webp|png|jpe?g|gif|svg)$/i.test(a) ? a : ''; }
function imgFix(root) {
  $$('img', root || document).forEach(function (el) {
    if (el.closest('#imgDlg')) return; var k = imgKey(el); if (!k) return;
    if (!el.hasAttribute('data-orig')) el.setAttribute('data-orig', el.getAttribute('src'));
    var want = IMGMAP[k] || el.getAttribute('data-orig');
    if (el.getAttribute('src') !== want) { el.onerror = function () { if (el.getAttribute('src') !== el.getAttribute('data-orig')) el.setAttribute('src', el.getAttribute('data-orig')); }; if (IMGMAP[k]) el.referrerPolicy = 'no-referrer'; el.setAttribute('src', want); }
    el.classList.toggle('imgnew', !!IMGMAP[k]);
  });
}
function imgMapLoad() {
  call('imgMap', {}, true).then(function (m) { if (!m || typeof m !== 'object') return; IMGMAP = m; try { localStorage.setItem('tgeot_imgmap', JSON.stringify(m)); } catch (e) {} imgFix(); }, function () {});
}
(function () {
  var mo = new MutationObserver(function (ms) { var go = false; ms.forEach(function (m) { if (m.addedNodes.length) go = true; }); if (go) { imgFix(); imgEditBtn(); } });
  var start = function () { mo.observe(document.body, { childList: true, subtree: true }); imgFix(); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
/* ปุ่มลอย "แก้รูป" แสดงเฉพาะเมื่อครูเข้าสู่ระบบครูแล้ว */
function imgEditBtn() {
  var b = document.getElementById('imgEdBtn');
  if (!ADM) { if (b) b.remove(); if (IMGEDIT) { IMGEDIT = false; document.body.classList.remove('imgedit'); } return; }
  if (b) return;
  b = document.createElement('button'); b.id = 'imgEdBtn'; b.className = 'no-print'; b.type = 'button';
  b.innerHTML = '🖼️ แก้รูป'; b.title = 'โหมดเปลี่ยนรูป: แตะรูปใดก็ได้เพื่อเปลี่ยนเป็นรูปที่ชัดกว่า';
  b.onclick = function () { IMGEDIT = !IMGEDIT; document.body.classList.toggle('imgedit', IMGEDIT); b.innerHTML = IMGEDIT ? '✅ เสร็จสิ้นการแก้รูป' : '🖼️ แก้รูป'; if (IMGEDIT) toast('แตะรูปที่ต้องการเปลี่ยน (รูปที่มีกรอบประ)', 3500); };
  document.body.appendChild(b);
}
document.addEventListener('click', function (e) {
  if (!IMGEDIT || !ADM) return;
  if (e.target.closest && e.target.closest('#imgDlg,#imgEdBtn')) return;
  var el = e.target.closest && e.target.closest('img');
  if (!el && document.elementsFromPoint) el = document.elementsFromPoint(e.clientX, e.clientY).filter(function (x) { return x.tagName === 'IMG' && x.hasAttribute('data-orig'); })[0];
  if (!el) return;
  var k = imgKey(el); if (!k) return;
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); imgDialog(el, k);
}, true);
function imgDialog(el, k) {
  var old = document.getElementById('imgDlg'); if (old) old.remove();
  var inLabel = !!el.closest('[data-w=label],.lfig,.lzone'), ow = el.naturalWidth, oh = el.naturalHeight, NEW = null;
  var d = document.createElement('div'); d.id = 'imgDlg'; d.className = 'no-print';
  d.innerHTML = '<div class="imgbox"><div class="row" style="justify-content:space-between"><b class="mitr">🖼️ เปลี่ยนรูป</b><button class="btn-ghost btn-sm" data-x>✕</button></div>' +
    '<div class="small muted" style="word-break:break-all">' + esc(k) + (IMGMAP[k] ? ' • <b style="color:var(--ok)">เปลี่ยนแล้ว</b>' : ' • รูปเดิม') + '</div>' +
    '<div class="imgcmp"><figure><img src="' + esc(el.getAttribute('src')) + '"><figcaption>ตอนนี้ ' + (ow ? ow + '×' + oh : '') + '</figcaption></figure><figure id="imgNewF" class="hide"><img id="imgNew"><figcaption id="imgNewC"></figcaption></figure></div>' +
    (inLabel ? '<p class="small" style="color:var(--bad)">⚠️ รูปนี้มีป้ายคำตอบวางทับ ควรใช้รูปที่ครอปสัดส่วนเท่าเดิม ป้ายจะได้ตรงตำแหน่ง</p>' : '') +
    '<p class="small" id="imgWarn" style="color:var(--bad)"></p>' +
    '<label class="btn-ghost btn-sm imgpick">📤 เลือกรูปใหม่<input type="file" accept="image/*" id="imgFile" hidden></label> ' +
    '<input id="imgNote" placeholder="หมายเหตุ (ไม่บังคับ) เช่น สแกนจากตำราหน้า 45" style="margin-top:8px">' +
    '<div class="row" style="gap:8px;margin-top:10px;justify-content:flex-end">' + (IMGMAP[k] ? '<button class="btn-ghost btn-sm" id="imgReset">↩️ คืนรูปเดิม</button>' : '') + '<button class="btn btn-sm" id="imgSave" disabled>💾 บันทึกรูปใหม่</button></div>' +
    '<details class="small" style="margin-top:8px"><summary>📋 รูปที่เปลี่ยนแล้วทั้งหมด</summary><div id="imgList" class="muted">กำลังโหลด…</div></details></div>';
  document.body.appendChild(d);
  var close = function () { d.remove(); };
  d.addEventListener('click', function (e) { if (e.target === d || e.target.hasAttribute('data-x')) close(); });
  $('#imgFile', d).onchange = function () {
    var f = this.files[0]; if (!f) return;
    if (!/^image\//.test(f.type)) return toast('เลือกไฟล์รูปภาพเท่านั้น');
    var rd = new FileReader(); rd.onload = function () {
      var im = new Image(); im.onload = function () {
        var max = 2400, w = im.naturalWidth, h = im.naturalHeight, sc = Math.min(1, max / Math.max(w, h)), W = Math.round(w * sc), H = Math.round(h * sc);
        var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var x = cv.getContext('2d');
        var png = /png|gif|svg/.test(f.type), mime = png ? 'image/png' : 'image/jpeg';
        if (!png) { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); }
        x.drawImage(im, 0, 0, W, H);
        var data = cv.toDataURL(mime, 0.92);
        if (data.length > 9e6) { data = cv.toDataURL('image/jpeg', 0.8); mime = 'image/jpeg'; }
        NEW = { data: data, mime: mime, size: W + '×' + H };
        $('#imgNew', d).src = data; $('#imgNewF', d).classList.remove('hide');
        $('#imgNewC', d).textContent = 'ใหม่ ' + W + '×' + H + ' • ' + Math.round(data.length * 0.75 / 1024) + ' KB';
        var warn = [];
        if (ow && oh && Math.abs((W / H) - (ow / oh)) / (ow / oh) > 0.04) warn.push('สัดส่วนรูปใหม่ต่างจากรูปเดิม' + (inLabel ? ' — ป้ายคำตอบอาจไม่ตรงตำแหน่ง' : ''));
        if (ow && W < ow * 0.9) warn.push('รูปใหม่เล็กกว่ารูปเดิม อาจไม่ได้ชัดขึ้น');
        $('#imgWarn', d).textContent = warn.length ? '⚠️ ' + warn.join(' • ') : '';
        $('#imgSave', d).disabled = false;
      }; im.src = rd.result;
    }; rd.readAsDataURL(f);
  };
  $('#imgSave', d).onclick = function () {
    if (!NEW) return; var b = this; b.disabled = true; b.textContent = 'กำลังอัปโหลด…';
    call('adminImgSet', { token: ADM.token, path: k, data: NEW.data, mime: NEW.mime, size: NEW.size, note: $('#imgNote', d).value }).then(function (r) {
      IMGMAP[k] = r.url; try { localStorage.setItem('tgeot_imgmap', JSON.stringify(IMGMAP)); } catch (e) {} imgFix(); toast('✅ ' + r.message, 4000); close();
    }, function (e) { b.disabled = false; b.textContent = '💾 บันทึกรูปใหม่'; if (/ไม่รู้จัก|unknown/i.test(String(e))) toast('ต้องอัปเดตไฟล์ TGeoPlus ใน Apps Script ก่อน', 5000); });
  };
  if ($('#imgReset', d)) $('#imgReset', d).onclick = function () {
    var b = this; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'แตะอีกครั้งเพื่อยืนยัน'; return; }
    call('adminImgReset', { token: ADM.token, path: k }).then(function (r) { delete IMGMAP[k]; try { localStorage.setItem('tgeot_imgmap', JSON.stringify(IMGMAP)); } catch (e) {} imgFix(); toast('↩️ ' + r.message); close(); });
  };
  $('details', d).addEventListener('toggle', function () {
    if (!this.open || this.dataset.ok) return; this.dataset.ok = 1;
    call('adminImgList', { token: ADM.token }, true).then(function (L) {
      $('#imgList', d).innerHTML = L.length ? L.map(function (x) { return '<div class="imgli"><img src="' + esc(x.url) + '" referrerpolicy="no-referrer"><div><b>' + esc(x.path) + '</b><br>' + esc(x.size) + ' • ' + esc(x.at) + (x.note ? '<br>' + esc(x.note) : '') + '</div></div>'; }).join('') : 'ยังไม่มีรูปที่เปลี่ยน';
    }, function () { $('#imgList', d).textContent = 'โหลดรายการไม่ได้'; });
  });
}

/* ---------- 🔈 กดฟังเสียงคำศัพท์ภาษาอังกฤษ (ทุกคำ ทุกหน้า) ---------- */
var SAY = { on: (function () { try { return localStorage.getItem('tgeot_say') !== '0'; } catch (e) { return true; } })(), last: '', lastAt: 0, voice: null };
var SAY_SKIP = 'script,style,textarea,input,select,option,svg,code,pre,.say,.enw,.no-say,.cert,#imgDlg,#imgEdBtn,.lzone,.lchip,.lpanel,.ltime,.glsay,.lvbar,.lvpin,.lvclock,.lvqr,[contenteditable],.hero h1,header,#demo,.pill';
var SAY_STOP = /^(TGeo|PIN|QR|OK|PDF|PNG|ID|vs|etc|e\.g|i\.e|km|cm|mm|kg|m|s|et al|et|al|CC|BY|SA|CC BY|CC BY-SA|OurWorldinData|Wikimedia Commons|Wikimedia)$/i;
var SAY_RE = /[A-Za-z][A-Za-z'’]*(?:(?:-| (?=[A-Za-z]))[A-Za-z][A-Za-z'’]*){0,5}/g;
function sayOk(w) {
  if (SAY_STOP.test(w)) return false;
  var letters = w.replace(/[^A-Za-z]/g, '');
  if (/^[A-Z]{2,6}s?$/.test(w)) return true; // อักษรย่อ เช่น GIS GPS UN
  return letters.length >= 3 && /[a-z]/.test(w);
}
function sayVoice() {
  if (SAY.voice || !window.speechSynthesis) return SAY.voice;
  var V = speechSynthesis.getVoices() || [];
  SAY.voice = V.filter(function (v) { return /^en-US/i.test(v.lang) && /Google|Samantha|Microsoft (Aria|Jenny|Zira)/i.test(v.name); })[0] || V.filter(function (v) { return /^en-US/i.test(v.lang); })[0] || V.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
  return SAY.voice;
}
if (window.speechSynthesis) { try { speechSynthesis.onvoiceschanged = function () { SAY.voice = null; sayVoice(); }; } catch (e) {} }
function sayEn(t, el) {
  if (!window.speechSynthesis) return toast('อุปกรณ์นี้อ่านออกเสียงไม่ได้');
  var now = Date.now(), slow = SAY.last === t && now - SAY.lastAt < 4000; SAY.last = t; SAY.lastAt = now;
  speechSynthesis.cancel();
  var u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = slow ? 0.55 : 0.9; var v = sayVoice(); if (v) u.voice = v;
  if (el) { el.classList.add('on'); u.onend = u.onerror = function () { el.classList.remove('on'); }; setTimeout(function () { el.classList.remove('on'); }, 6000); }
  speechSynthesis.speak(u);
  if (slow) toast('🐢 อ่านช้าลง', 1200);
}
function sayWrap(root) {
  if (!SAY.on || !root || !window.speechSynthesis) return;
  var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
    if (!n.nodeValue || !/[A-Za-z]{2}/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
    var p = n.parentElement; if (!p || p.closest(SAY_SKIP)) return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT; } }), list = [], n;
  while ((n = tw.nextNode())) list.push(n);
  list.forEach(function (node) {
    var s = node.nodeValue, out = [], last = 0, m, any = false; SAY_RE.lastIndex = 0;
    while ((m = SAY_RE.exec(s))) {
      var w = m[0].replace(/[-'’]+$/, '').replace(/\s+(CC|BY|SA)(\s.*)?$/, ''); if (!w || !sayOk(w)) continue;
      var pre = s.charAt(m.index - 1), post = s.charAt(m.index + w.length);
      if (/[\w@.\/:]/.test(pre) || /[@\/:]/.test(post) || /^(www|http)/i.test(w)) continue; // ข้ามลิงก์ อีเมล ชื่อไฟล์
      out.push(document.createTextNode(s.slice(last, m.index)));
      var sp = document.createElement('span'); sp.className = 'enw'; sp.textContent = w; out.push(sp);
      var b = document.createElement('span'); b.className = 'say'; b.setAttribute('role', 'button'); b.setAttribute('tabindex', '0'); b.setAttribute('aria-label', 'ฟังเสียง ' + w); b.title = 'ฟังเสียง: ' + w + ' (แตะซ้ำ = อ่านช้า)'; b.dataset.say = w; b.textContent = '🔈'; out.push(b);
      last = m.index + w.length; any = true;
    }
    if (!any) return;
    out.push(document.createTextNode(s.slice(last)));
    var f = document.createDocumentFragment(); out.forEach(function (x) { if (x.nodeType !== 3 || x.nodeValue) f.appendChild(x); });
    node.parentNode.replaceChild(f, node);
  });
}
window.sayToggle = function () { sayToggle(); }; window.sfxToggle = window.sfxToggle || function () { sfxToggle(); };
function sayUnwrap() { $$('.say').forEach(function (b) { b.remove(); }); $$('.enw').forEach(function (w) { w.replaceWith(document.createTextNode(w.textContent)); }); document.body.normalize(); }
function sayToggle() { SAY.on = !SAY.on; try { localStorage.setItem('tgeot_say', SAY.on ? '1' : '0'); } catch (e) {} if (SAY.on) sayWrap(document.body); else sayUnwrap(); $$('.saybtn').forEach(function (b) { b.textContent = SAY.on ? '🔈 ฟังศัพท์: เปิด' : '🔇 ฟังศัพท์: ปิด'; }); toast(SAY.on ? 'แตะ 🔈 หลังคำภาษาอังกฤษเพื่อฟังเสียง' : 'ซ่อนปุ่มฟังศัพท์แล้ว'); }
['click', 'keydown'].forEach(function (ev) {
  document.addEventListener(ev, function (e) {
    var b = e.target.closest && e.target.closest('.say'); if (!b) return;
    if (ev === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); sayEn(b.dataset.say, b);
  }, true);
});
['mousedown', 'pointerdown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target.closest && e.target.closest('.say')) e.stopPropagation(); }, true); });
(function () {
  var q = [], t = null;
  var run = function () { t = null; var L = q; q = []; L.forEach(function (el) { if (el.isConnected) sayWrap(el); }); };
  var mo = new MutationObserver(function (ms) { if (!SAY.on) return; ms.forEach(function (m) { m.addedNodes.forEach(function (x) { if (x.nodeType === 1 && !x.classList.contains('say') && !x.classList.contains('enw')) q.push(x); else if (x.nodeType === 3 && x.parentElement && !x.parentElement.closest('.enw')) q.push(x.parentElement); }); }); if (q.length && !t) t = setTimeout(run, 60); });
  var start = function () { mo.observe(document.body, { childList: true, subtree: true }); sayWrap(document.body); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

/* ---------------- boot ---------------- */
function boot() {
  if (window.TGEO_DEMO) $('#demo').classList.remove('hide');
  var h = location.hash;
  call('config', {}, true).then(function (c) {
    CFG = c; $('#schoolFoot').textContent = c.schoolName; imgMapLoad(); fetch('content/mmtimg.json?v=' + ((window.TGEO_CONFIG || {}).version || '')).then(function (r) { return r.json(); }).then(function (m) { for (var k in m) EXIMG[k] = m[k]; }).catch(function () {});
    if (/^#verify=/.test(h)) return verifyView(decodeURIComponent(h.slice(8)));
    var um = /^#u=(\d-\d)/.exec(h); if (um) { history.replaceState(null, '', location.pathname + location.search); store('tgeot_upend', um[1]); }
    if (h === '#admin') { history.replaceState(null, '', location.pathname + location.search); return adminOpen(); }
    var lm = /^#live=(\d{4})/.exec(h); if (lm) { history.replaceState(null, '', location.pathname + location.search); store('tgeot_lvpend', lm[1]); }
    var t = load('tgeot_token');
    if (!t) return lm ? liveJoinView(lm[1]) : (load(SSO_K) ? ssoAuto() : showLogin());
    TOKEN = t;
    call('resume', {}, true).then(afterAuth).catch(function () {});
  }).catch(function () { render('<div class="card"><h2>เชื่อมต่อระบบไม่ได้</h2><p class="muted">ตรวจสอบลิงก์ API ใน js/config.js หรือการ Deploy ของ Apps Script</p></div>'); });
}
function afterAuth(r) {
  TOKEN = r.token; ME = r.student; PROG = r.progress || {}; store('tgeot_token', TOKEN); saveSnap(); netBadge(); setTimeout(oqFlush, 800);
  $('#who').innerHTML = esc(ME.prefix + ME.first) + '<br><small>' + esc(ME.type === 'ภายนอก' ? ME.school : ME.room) + '</small> <button class="btn-ghost btn-sm" id="bOut">ออก</button>';
  $('#bOut').onclick = logout;
  goHome();
}
function logout() { call('logout', {}, true).finally(function () { TOKEN = null; ME = null; store('tgeot_token', null); store('tgeot_snap', null); $('#who').innerHTML = ''; showLogin(); }); }

/* ---------------- login ---------------- */
var STRATA = '<svg class="strata" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 C80 20 160 55 240 35 S360 25 400 38 V120 H0Z" fill="#1d63c9"/><path d="M0 62 C90 48 170 78 260 60 S360 52 400 64 V120 H0Z" fill="#ea8a3a"/><path d="M0 84 C100 74 190 96 280 84 S370 78 400 86 V120 H0Z" fill="#f2c27b"/><path d="M0 102 C120 96 220 110 300 102 S380 98 400 104 V120 H0Z" fill="#7c2d12"/></svg>';
var PROVINCES = 'กรุงเทพมหานคร,กระบี่,กาญจนบุรี,กาฬสินธุ์,กำแพงเพชร,ขอนแก่น,จันทบุรี,ฉะเชิงเทรา,ชลบุรี,ชัยนาท,ชัยภูมิ,ชุมพร,เชียงราย,เชียงใหม่,ตรัง,ตราด,ตาก,นครนายก,นครปฐม,นครพนม,นครราชสีมา,นครศรีธรรมราช,นครสวรรค์,นนทบุรี,นราธิวาส,น่าน,บึงกาฬ,บุรีรัมย์,ปทุมธานี,ประจวบคีรีขันธ์,ปราจีนบุรี,ปัตตานี,พระนครศรีอยุธยา,พะเยา,พังงา,พัทลุง,พิจิตร,พิษณุโลก,เพชรบุรี,เพชรบูรณ์,แพร่,ภูเก็ต,มหาสารคาม,มุกดาหาร,แม่ฮ่องสอน,ยโสธร,ยะลา,ร้อยเอ็ด,ระนอง,ระยอง,ราชบุรี,ลพบุรี,ลำปาง,ลำพูน,เลย,ศรีสะเกษ,สกลนคร,สงขลา,สตูล,สมุทรปราการ,สมุทรสงคราม,สมุทรสาคร,สระแก้ว,สระบุรี,สิงห์บุรี,สุโขทัย,สุพรรณบุรี,สุราษฎร์ธานี,สุรินทร์,หนองคาย,หนองบัวลำภู,อ่างทอง,อำนาจเจริญ,อุดรธานี,อุตรดิตถ์,อุทัยธานี,อุบลราชธานี'.split(',');
function showLogin(tab) {
  var gopt = CFG.grades.map(function (g) { return '<option>' + esc(g) + '</option>'; }).join('');
  var ropt = ''; for (var i = 1; i <= CFG.maxRoom; i++) ropt += '<option value="' + i + '">ห้อง ' + i + '</option>';
  var popt = '<option value="">— เลือกจังหวัด —</option>' + PROVINCES.map(function (p) { return '<option>' + p + '</option>'; }).join('');
  var pre = '<div style="width:120px"><label>คำนำหน้า</label><select id="rPre"><option>นาย</option><option>นางสาว</option><option>เด็กชาย</option><option>เด็กหญิง</option></select></div><div class="grow"><label>ชื่อ</label><input id="rFn" autocomplete="given-name"></div><div class="grow"><label>นามสกุล</label><input id="rLn" autocomplete="family-name"></div>';
  render('<div class="hero" style="padding-bottom:120px">' + STRATA + '<div class="mitr" style="opacity:.85">บทเรียนออนไลน์ • โครงการ สอวน. ภูมิศาสตร์</div><h1>ภูมิศาสตร์เทคนิค</h1><p>เรียนตามตำรา สอวน. ทีละหน่วย ด้วยภาพจริงจากตำรา กิจกรรมแตะ–ลาก–เลื่อน เกม และข้อสอบจริง TGeo พร้อมเฉลยละเอียด' + (CFG.openExternal ? ' • นักเรียนโรงเรียนอื่นร่วมเรียนได้' : '') + '</p></div>' +
    '<div class="card" style="margin-top:-60px;position:relative"><div class="row" style="margin-bottom:6px"><button class="btn-ghost ' + (tab === 'reg' ? '' : 'on') + '" id="tL">เข้าสู่ระบบ</button><button class="btn-ghost ' + (tab === 'reg' ? 'on' : '') + '" id="tR">ลงทะเบียนใหม่</button></div>' +
    '<div id="fL" class="' + (tab === 'reg' ? 'hide' : '') + '"><label>เลขประจำตัว หรืออีเมล (นักเรียนโรงเรียนอื่น)</label><input id="lId" autocomplete="username" autocapitalize="off"><label>รหัสผ่าน</label><input id="lPw" type="password" autocomplete="current-password"><div id="lErr" class="small" style="color:var(--bad);margin-top:6px"></div><button class="btn" style="width:100%;margin-top:12px" id="bLogin">เข้าสู่ระบบ</button><p class="small muted">ลืมรหัสผ่าน แจ้งครูผู้ดูแลระบบเพื่อรีเซ็ต</p></div>' +
    '<div id="fR" class="' + (tab === 'reg' ? '' : 'hide') + '">' + (CFG.openRegister ?
      '<div class="small muted">ฉันเป็น</div><div class="wtabs"><button class="btn-ghost btn-sm on" data-rt="school">🏫 นักเรียน' + esc(CFG.schoolName) + '</button>' + (CFG.openExternal ? '<button class="btn-ghost btn-sm" data-rt="external">🌏 นักเรียนโรงเรียนอื่น</button>' : '') + '</div>' +
      '<div class="row">' + pre + '</div>' +
      '<div id="rS"><label>เลขประจำตัวนักเรียน</label><input id="rId" inputmode="numeric"><div class="row"><div class="grow"><label>ระดับชั้น</label><select id="rG">' + gopt + '</select></div><div class="grow"><label>ห้อง</label><select id="rRoom">' + ropt + '</select></div><div style="width:90px"><label>เลขที่</label><input id="rNo" type="number" min="1" max="70"></div></div></div>' +
      '<div id="rE" class="hide"><label>อีเมล (ใช้เข้าสู่ระบบ)</label><input id="rEm" type="email" autocomplete="email" autocapitalize="off"><label>ชื่อโรงเรียน</label><input id="rSc" placeholder="เช่น โรงเรียนบุรีรัมย์พิทยาคม"><div class="row"><div class="grow"><label>จังหวัด</label><select id="rPv">' + popt + '</select></div><div class="grow"><label>ระดับชั้น</label><select id="rGE">' + gopt + '<option>อื่น ๆ</option></select></div></div></div>' +
      '<label>ตั้งรหัสผ่าน (อย่างน้อย 4 ตัว)</label><input id="rPw" type="password" autocomplete="new-password"><div id="rErr" class="small" style="color:var(--bad);margin-top:6px"></div><button class="btn-earth" style="width:100%;margin-top:12px" id="bReg">ลงทะเบียน</button>'
      : '<p class="muted">ขณะนี้ปิดการลงทะเบียน กรุณาติดต่อครู</p>') + '</div></div>');
  var RT = 'school';
  var hero = $('.hero'); if (hero && !$('#bLvG')) { hero.insertAdjacentHTML('beforeend', '<div><button class="btn lvguestbtn" id="bLvG">🎮 เข้าติวสด (ไม่ต้องล็อกอิน)</button></div>'); $('#bLvG').onclick = function () { liveJoinView(); }; }
  $('#tL').onclick = function () { showLogin(); }; $('#tR').onclick = function () { showLogin('reg'); };
  $$('[data-rt]').forEach(function (b) { b.onclick = function () { RT = b.dataset.rt; $$('[data-rt]').forEach(function (x) { x.classList.toggle('on', x === b); }); $('#rS').classList.toggle('hide', RT !== 'school'); $('#rE').classList.toggle('hide', RT === 'school'); }; });
  $('#bLogin').onclick = function () { call('login', { studentId: $('#lId').value.trim(), password: $('#lPw').value }).then(afterAuth).catch(function (e) { $('#lErr').textContent = e; }); };
  $('#lPw').onkeydown = function (e) { if (e.key === 'Enter') $('#bLogin').click(); };
  if ($('#bReg')) $('#bReg').onclick = function () {
    var p = { prefix: $('#rPre').value, firstName: $('#rFn').value, lastName: $('#rLn').value, password: $('#rPw').value, type: RT };
    if (RT === 'school') { p.studentId = $('#rId').value; p.grade = $('#rG').value; p.roomNo = $('#rRoom').value; p.number = $('#rNo').value; }
    else { p.email = $('#rEm').value; p.school = $('#rSc').value; p.province = $('#rPv').value; p.grade = $('#rGE').value; }
    call('register', p).then(afterAuth).catch(function (e) { $('#rErr').textContent = e; });
  };
}

/* ---------------- 🔑 บัญชีเดียว 3 เล่ม (Google) ---------------- */
var SSO_K = 'tgeo_sso', SSO_GRADES = ['ม.1', 'ม.2', 'ม.3', 'ม.4', 'ม.5', 'ม.6', 'อื่น ๆ'];
function hubApi(a, p) {
  var C = window.TGEO_CONFIG || {}, go;
  loading(true);
  if (window.TGEO_DEMO || !C.ssoHub || C.ssoHub === C.api) go = window.TGEO_API(a, p || {});
  else go = fetch(C.ssoHub, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: a, payload: p || {} }) }).then(function (r) { return r.json(); });
  return go.then(function (r) { loading(false); if (r.ok) return r.data; throw r.error; }, function (e) { loading(false); throw 'เชื่อมต่อศูนย์บัญชีไม่ได้ ลองใหม่อีกครั้ง'; });
}
function ssoAuto() {
  call('ssoLogin', { ticket: load(SSO_K) }, true).then(afterAuth).catch(function () { store(SSO_K, null); showLogin(); });
}
function ssoMount() {
  var card = $('#fL'); if (!card || $('#ssoBox')) return;
  card.parentNode.insertAdjacentHTML('afterbegin', '<div id="ssoBox" class="ssobox no-say"><div class="mitr">🔑 เข้าสู่ระบบด้วยบัญชี Google</div><div class="small muted">ลงทะเบียนครั้งเดียว เข้าได้ทั้ง 3 เล่ม (กายภาพ • มนุษย์ • เทคนิค)</div><div id="gBtn" style="margin-top:10px;min-height:44px"></div><div id="ssoErr" class="small" style="color:var(--bad)"></div><div class="ssoor"><span>หรือใช้เลขประจำตัว/รหัสผ่านเดิม</span></div></div>');
  var hideReg = function () { if ($('#tR')) $('#tR').classList.add('hide'); if ($('#fR')) $('#fR').classList.add('hide'); if ($('#fL')) $('#fL').classList.remove('hide'); if ($('#tL')) $('#tL').classList.add('hide'); };
  if (window.TGEO_DEMO) {
    hideReg();
    $('#gBtn').innerHTML = '<div class="row" style="gap:6px"><input id="gDemo" placeholder="อีเมลทดลอง เช่น a@gmail.com" style="flex:1"><button class="btn btn-sm" id="gDemoB">จำลอง Google</button></div>';
    $('#gDemoB').onclick = function () { ssoCred('DEMO:' + $('#gDemo').value.trim()); };
    return;
  }
  var cid = load('tgeo_gcid');
  var draw = function (c) {
    if (!c) { $('#ssoBox').classList.add('hide'); return; }
    $('#ssoBox').classList.remove('hide'); hideReg();
    var gi = function () {
      if (!window.google || !google.accounts) return setTimeout(gi, 150);
      google.accounts.id.initialize({ client_id: c, callback: function (r) { ssoCred(r.credential); }, ux_mode: 'popup', cancel_on_tap_outside: true });
      var w = Math.min(320, ($('#gBtn').clientWidth || 300));
      google.accounts.id.renderButton($('#gBtn'), { theme: 'filled_blue', size: 'large', text: 'signin_with', shape: 'pill', locale: 'th', width: w });
    };
    if (!document.getElementById('gsiJs')) { var s = document.createElement('script'); s.id = 'gsiJs'; s.src = 'https://accounts.google.com/gsi/client'; s.async = true; document.head.appendChild(s); }
    gi();
  };
  if (cid) draw(cid);
  hubApi('ssoConfig', {}).then(function (c) { var n = c.clientId || ''; store('tgeo_gcid', n || null); if (n !== cid) { if ($('#gBtn')) $('#gBtn').innerHTML = ''; draw(n); } }).catch(function () { if (!cid) draw(''); });
}
function ssoCred(cred) {
  hubApi('ssoGoogle', { credential: cred }).then(function (r) {
    if (r.status === 'ok') { store(SSO_K, r.ticket); return call('ssoLogin', { ticket: r.ticket }).then(afterAuth); }
    if (r.status === 'new') return ssoReg(cred, r);
    ssoWait(r);
  }).catch(function (e) { if ($('#ssoErr')) $('#ssoErr').textContent = e; else toast('⚠️ ' + e); });
}
function ssoReg(cred, g) {
  var opt = function (a, sel) { return a.map(function (x) { return '<option' + (x === sel ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join(''); };
  var ro = ''; for (var i = 1; i <= 20; i++) ro += '<option value="' + i + '">ห้อง ' + i + '</option>';
  render('<div class="card no-say" style="max-width:560px;margin:0 auto"><h2 style="margin-top:0">📝 ลงทะเบียนครั้งเดียว ใช้ได้ทั้ง 3 เล่ม</h2><div class="small muted">บัญชี Google: <b>' + esc(g.email) + '</b></div>' +
    '<div class="row"><div style="width:120px"><label>คำนำหน้า</label><select id="sPre">' + opt(['นาย', 'นางสาว', 'เด็กชาย', 'เด็กหญิง', 'นาง']) + '</select></div><div class="grow"><label>ชื่อ</label><input id="sFn" value="' + esc(g.given || '') + '"></div><div class="grow"><label>นามสกุล</label><input id="sLn" value="' + esc(g.family || '') + '"></div></div>' +
    '<label>โรงเรียน</label><div class="row" style="gap:6px"><input id="sSc" class="grow" placeholder="ชื่อโรงเรียน"><button class="btn-ghost btn-sm" id="sNR">🏫 โรงเรียนนางรอง</button></div>' +
    '<div class="row"><div class="grow"><label>ชั้น</label><select id="sGr">' + opt(SSO_GRADES, 'ม.5') + '</select></div><div class="grow" id="sRoomW"><label>ห้อง</label><select id="sRoom"><option value="">— เลือก —</option>' + ro + '</select></div><div class="grow"><label>จังหวัด</label><select id="sPv"><option value="">— เลือก —</option>' + opt(PROVINCES) + '</select></div></div>' +
    '<div class="small muted" style="margin-top:8px">ส่งแล้วรอครูอนุมัติ นักเรียนโรงเรียนอื่นครูอาจติดต่อขอข้อมูลเพิ่มเติม</div><div id="sErr" class="small" style="color:var(--bad);margin-top:6px"></div>' +
    '<div class="row" style="margin-top:12px"><button class="btn-ghost" id="sBack">ยกเลิก</button><span class="grow"></span><button class="btn" id="sGo">ส่งใบสมัคร</button></div></div>');
  var sync = function () { var nr = /นางรอง/.test($('#sSc').value); $('#sRoomW').classList.toggle('hide', !nr); };
  $('#sSc').oninput = sync; sync();
  $('#sNR').onclick = function () { $('#sSc').value = 'โรงเรียนนางรอง'; $('#sPv').value = 'บุรีรัมย์'; sync(); };
  $('#sBack').onclick = function () { showLogin(); };
  $('#sGo').onclick = function () {
    hubApi('ssoRegister', { credential: cred, prefix: $('#sPre').value, first: $('#sFn').value, last: $('#sLn').value, school: $('#sSc').value, grade: $('#sGr').value, roomNo: $('#sRoom').value, province: $('#sPv').value })
      .then(ssoWait).catch(function (e) { $('#sErr').textContent = /หมดเวลา/.test(e) ? e + ' (กดยกเลิกแล้วเข้าสู่ระบบด้วย Google ใหม่)' : e; });
  };
}
function ssoWait(r) {
  var i = r.info || {}, nr = /นางรอง/.test(i.school || ''), st = r.status, bad = st === 'ไม่อนุมัติ' || st === 'ระงับ';
  render('<div class="card center no-say" style="max-width:520px;margin:0 auto"><div style="font-size:54px">' + (bad ? '🚫' : '⏳') + '</div><h2>' + (bad ? (st === 'ระงับ' ? 'บัญชีถูกระงับชั่วคราว' : 'ใบสมัครยังไม่ได้รับอนุมัติ') : 'ส่งใบสมัครแล้ว รอครูอนุมัติ') + '</h2>' +
    '<div class="muted small">' + esc(r.email || i.email || '') + (i.id ? ' • เลขในระบบ ' + esc(i.id) : '') + '</div>' +
    (i.first ? '<p>' + esc(i.prefix + i.first + ' ' + i.last) + '<br><span class="small muted">' + esc(i.grade + (i.room && nr ? ' ห้อง ' + i.room.split('/')[1] : '') + ' • ' + i.school + ' • จ.' + i.province) + '</span></p>' : '') +
    (i.note ? '<div class="ssonote">💬 ครู: ' + esc(i.note) + '</div>' : '') +
    (!nr || bad ? '<div class="ssonote">ติดต่อเพิ่มเติม: <b>ครูสรเพชร อาจเดช</b><br>กลุ่มสาระฯ สังคมศึกษา ศาสนาและวัฒนธรรม โรงเรียนนางรอง</div>' : '<p class="small muted">ครูอนุมัติแล้วกด "เข้าสู่ระบบด้วย Google" อีกครั้ง ก็เข้าได้ทั้ง 3 เล่ม</p>') +
    '<button class="btn" id="wBack" style="margin-top:12px">กลับหน้าเข้าสู่ระบบ</button></div>');
  $('#wBack').onclick = function () { showLogin(); };
}
var _showLogin0 = showLogin; showLogin = function (tab) { _showLogin0(tab); ssoMount(); };
var _logout0 = logout; logout = function () { store(SSO_K, null); try { google.accounts.id.disableAutoSelect(); } catch (e) {} _logout0(); };
var _se0 = sessionExpired; sessionExpired = function () { _se0(); if (load(SSO_K)) ssoAuto(); };
/* ---------------- /บัญชีเดียว ---------------- */

/* ---------------- ✏️ กระดาษทด (ทุกข้อ • ปากกา/นิ้ว/เมาส์) ---------------- */
var SCR = { data: {}, key: '', st: null };
function scrHash(s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return 'q' + (h >>> 0).toString(36); }
function scrText(q) { var c = q.cloneNode(true); $$('.say,.scrbtn,.pill', c).forEach(function (x) { x.remove(); }); return c.textContent.replace(/🔈/g, '').replace(/\s+/g, ' ').trim(); }
function scrScan(root) {
  $$('.w > .q', root || document).forEach(function (q) {
    if (q.closest('.no-scr,#scr')) return;
    var at = q.nextElementSibling && q.nextElementSibling.tagName === 'IMG' ? q.nextElementSibling : q;
    if (at.nextElementSibling && at.nextElementSibling.classList.contains('scrbtn')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'scrbtn no-say'; b.dataset.k = scrHash(scrText(q).replace(/^\d+\.\s*/, ''));
    b.textContent = '✏️'; b.title = 'กระดาษทด'; b.setAttribute('aria-label', 'กระดาษทด'); b.classList.toggle('has', !!(SCR.data[b.dataset.k] && SCR.data[b.dataset.k].s.length));
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); scrOpen(b.dataset.k, scrText(q)); };
    at.insertAdjacentElement('afterend', b);
  });
}
(function () { try { new MutationObserver(function () { clearTimeout(SCR.t); SCR.t = setTimeout(function () { scrScan(document.getElementById('main') || document.body); var ex = $$('.exqt'); if (SCR.el && ex.length === 1) { var k = scrHash(scrText(ex[0])); if (k !== SCR.key) SCR.go(k, scrText(ex[0])); } if (SCR.el && !$$('.scrbtn').length && !ex.length) SCR.close(); }, 150); }).observe(document.getElementById('main') || document.body, { childList: true, subtree: true }); } catch (e) {} })();
function scrOpen(key, qtext) {
  if (SCR.el) return SCR.go(key, qtext);
  SCR.key = key; var D = SCR.data[key] = SCR.data[key] || { s: [], redo: [], bg: 'grid' };
  var T = SCR.st = SCR.st || { tool: 'pen', color: '#1f2937', size: 3, palm: true, penSeen: false, dock: '', bw: 0, bh: 0 };
  if (!T.dock) { try { T.dock = localStorage.getItem('tgeo_scrdock') || ''; } catch (e) {} } if (!T.dock) T.dock = window.innerWidth >= 820 ? 'r' : 'b';
  var cols = ['#1f2937', '#1e5aa8', '#c0262d', '#2f7d4f', '#b45309', '#7c3aed'];
  var el = document.createElement('div'); el.id = 'scr'; el.className = 'no-say';
  el.innerHTML = '<div class="scrgrip" title="ลากเพื่อปรับขนาด"></div><div class="scrtop"><b class="grow">✏️ กระดาษทด</b><button data-a="undo" title="ย้อน">↶</button><button data-a="redo" title="ทำซ้ำ">↷</button><button data-a="clear" title="ล้างทั้งหน้า">🗑️</button><button data-a="bg" title="พื้นหลัง">▦</button><button data-a="dock" title="ย้ายตำแหน่ง ซ้าย/ขวา/ล่าง/เต็มจอ">⇄</button><button data-a="close" class="scrclose">✕</button></div>' +
    '<div class="scrq">' + esc(String(qtext || '').slice(0, 160)) + '</div><canvas></canvas>' +
    '<div class="scrbar"><button data-t="pen" title="ปากกา">🖊️</button><button data-t="hl" title="ปากกาเน้นข้อความ">🖍️</button><button data-t="er" title="ยางลบ">🧽</button><span class="scrsep"></span>' +
    cols.map(function (c) { return '<button class="scrc" data-c="' + c + '" style="--c:' + c + '"></button>'; }).join('') + '<span class="scrsep"></span>' +
    [2, 3, 6, 12].map(function (s) { return '<button class="scrs" data-s="' + s + '"><i style="width:' + (s + 2) + 'px;height:' + (s + 2) + 'px"></i></button>'; }).join('') +
    '<span class="scrsep"></span><button data-a="palm" title="กันฝ่ามือ: ใช้ปากกาแล้ว ไม่รับการแตะของนิ้ว">✋</button></div>';
  document.body.appendChild(el); SCR.el = el;
  var dockApply = function () {
    var B = document.body; ['l', 'r', 'b', 'f'].forEach(function (d) { el.classList.toggle('dock-' + d, T.dock === d); B.classList.toggle('scr-dock-' + d, T.dock === d); });
    var vw = window.innerWidth, vh = window.innerHeight;
    var w = Math.max(300, Math.min(vw * 0.6, T.bw || Math.round(vw * 0.42))), h = Math.max(200, Math.min(vh * 0.75, T.bh || Math.round(vh * 0.46)));
    if (vw < 640 && (T.dock === 'l' || T.dock === 'r')) w = Math.round(vw * 0.5);
    document.documentElement.style.setProperty('--scrw', w + 'px'); document.documentElement.style.setProperty('--scrh', h + 'px'); setTimeout(size, 30);
  };
  var cv = $('canvas', el), ctx = cv.getContext('2d'), dpr = 1, W = 0, H = 0, cur = null, active = {};
  var paint = function (s, from) {
    var p = s.p; if (!p.length) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = s.t === 'er' ? 'destination-out' : 'source-over';
    ctx.globalAlpha = s.t === 'hl' ? 0.32 : 1; ctx.strokeStyle = s.c;
    if (s.t === 'hl') { ctx.lineWidth = s.w * 4; ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (var j = 1; j < p.length; j++) ctx.lineTo(p[j][0], p[j][1]); if (p.length === 1) ctx.lineTo(p[0][0] + .1, p[0][1]); ctx.stroke(); ctx.restore(); return; }
    var wOf = function (q) { return s.t === 'er' ? s.w * 5 : s.w * (s.pr ? 0.35 + q[2] * 1.3 : 1); };
    if (p.length === 1) { ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(p[0][0], p[0][1], wOf(p[0]) / 2, 0, 7); ctx.fill(); ctx.restore(); return; }
    for (var i = Math.max(1, from || 1); i < p.length; i++) {
      var a = p[i - 1], b = p[i], m0 = i > 1 ? [(p[i - 2][0] + a[0]) / 2, (p[i - 2][1] + a[1]) / 2] : a, m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      ctx.lineWidth = (wOf(a) + wOf(b)) / 2; ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.quadraticCurveTo(a[0], a[1], m1[0], m1[1]); ctx.stroke();
      if (i === p.length - 1) { ctx.beginPath(); ctx.moveTo(m1[0], m1[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    }
    ctx.restore();
  };
  var redraw = function () { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); D.s.forEach(function (s) { paint(s); }); };
  var size = function () { var r = cv.getBoundingClientRect(); dpr = window.devicePixelRatio || 1; W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); redraw(); };
  var ui = function () {
    $$('[data-t]', el).forEach(function (b) { b.classList.toggle('on', b.dataset.t === T.tool); });
    $$('[data-c]', el).forEach(function (b) { b.classList.toggle('on', b.dataset.c === T.color); });
    $$('[data-s]', el).forEach(function (b) { b.classList.toggle('on', +b.dataset.s === T.size); });
    $('[data-a="palm"]', el).classList.toggle('on', T.palm);
    cv.className = 'bg-' + D.bg; $('[data-a="undo"]', el).disabled = !D.s.length; $('[data-a="redo"]', el).disabled = !D.redo.length;
  };
  var pt = function (e) { var r = cv.getBoundingClientRect(), pr = e.pressure; return [e.clientX - r.left, e.clientY - r.top, pr > 0 ? pr : 0.5]; };
  cv.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'pen') T.penSeen = true;
    if (e.pointerType === 'touch' && T.palm && T.penSeen) return;          // กันฝ่ามือเมื่อใช้ปากกา
    if (cur) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    var eraser = (e.buttons & 32) || e.button === 5 || (e.pointerType === 'pen' && (e.buttons & 2));   // ปลายยางลบ / ปุ่มข้างปากกา
    var t = eraser ? 'er' : T.tool;
    cur = { t: t, c: T.color, w: T.size, pr: e.pointerType === 'pen' && t === 'pen', p: [pt(e)], id: e.pointerId };
    D.redo = []; D.s.push(cur); paint(cur);
  });
  cv.addEventListener('pointermove', function (e) {
    if (!cur || e.pointerId !== cur.id) return; e.preventDefault();
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e], n0 = cur.p.length; if (!evs.length) evs = [e];
    evs.forEach(function (x) { var q = pt(x), l = cur.p[cur.p.length - 1]; if (Math.abs(q[0] - l[0]) + Math.abs(q[1] - l[1]) > 0.6) cur.p.push(q); });
    if (cur.t === 'hl') redraw(); else paint(cur, Math.max(1, n0 - 1));
  });
  var end = function (e) { if (!cur || e.pointerId !== cur.id) return; cur = null; ui(); scrMark(); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('lostpointercapture', end);
  ['touchstart', 'touchmove', 'gesturestart', 'contextmenu'].forEach(function (k) { cv.addEventListener(k, function (e) { e.preventDefault(); }, { passive: false }); });
  el.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.t) T.tool = b.dataset.t;
    if (b.dataset.c) { T.color = b.dataset.c; if (T.tool === 'er') T.tool = 'pen'; }
    if (b.dataset.s) T.size = +b.dataset.s;
    var a = b.dataset.a;
    if (a === 'undo' && D.s.length) { D.redo.push(D.s.pop()); redraw(); }
    if (a === 'redo' && D.redo.length) { D.s.push(D.redo.pop()); redraw(); }
    if (a === 'clear' && D.s.length) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'ล้าง?'; setTimeout(function () { b.dataset.sure = ''; b.textContent = '🗑️'; }, 2500); return; } D.redo = D.s.slice(); D.s = []; redraw(); b.dataset.sure = ''; b.textContent = '🗑️'; }
    if (a === 'bg') { D.bg = { grid: 'line', line: 'plain', plain: 'clear', clear: 'grid' }[D.bg]; if (D.bg === 'clear' && T.dock !== 'f') D.bg = 'grid'; toast({ grid: '▦ กระดาษตาราง', line: '☰ กระดาษมีเส้น', plain: '⬜ กระดาษเปล่า', clear: '👁️ โปร่งใส มองเห็นโจทย์' }[D.bg], 1500); }
    if (a === 'palm') { T.palm = !T.palm; toast(T.palm ? '✋ กันฝ่ามือ: เปิด (เมื่อใช้ปากกา นิ้วจะไม่วาด)' : '✋ กันฝ่ามือ: ปิด', 2000); }
    if (a === 'dock') { var order = ['r', 'l', 'b', 'f'], nx = order[(order.indexOf(T.dock) + 1) % 4]; T.dock = nx; try { localStorage.setItem('tgeo_scrdock', nx); } catch (x) {} dockApply(); toast({ r: '◨ ชิดขวา', l: '◧ ชิดซ้าย', b: '⬓ ด้านล่าง', f: '⛶ เต็มจอ (บังโจทย์ชั่วคราว)' }[nx], 1500); }
    if (a === 'close') { SCR.close(); return; }
    ui();
  });
  var grip = $('.scrgrip', el), gs = null;
  grip.addEventListener('pointerdown', function (e) { e.preventDefault(); gs = { x: e.clientX, y: e.clientY, w: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--scrw')), h: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--scrh')) }; try { grip.setPointerCapture(e.pointerId); } catch (x) {} });
  grip.addEventListener('pointermove', function (e) { if (!gs) return; if (T.dock === 'r') T.bw = gs.w - (e.clientX - gs.x); else if (T.dock === 'l') T.bw = gs.w + (e.clientX - gs.x); else if (T.dock === 'b') T.bh = gs.h - (e.clientY - gs.y); dockApply(); });
  grip.addEventListener('pointerup', function () { gs = null; });
  var onRs = function () { dockApply(); };
  window.addEventListener('resize', onRs);
  SCR.go = function (k, qt) { if (cur) return; SCR.key = k; D = SCR.data[k] = SCR.data[k] || { s: [], redo: [], bg: D.bg }; $('.scrq', el).textContent = String(qt || '').slice(0, 160); redraw(); ui(); scrMark(); };
  SCR.close = function () { window.removeEventListener('resize', onRs); el.remove(); SCR.el = null; ['l', 'r', 'b', 'f'].forEach(function (d) { document.body.classList.remove('scr-dock-' + d); }); scrMark(); };
  ui(); dockApply(); scrMark();
}
function scrMark() { $$('.scrbtn').forEach(function (b) { var d = SCR.data[b.dataset.k]; b.classList.toggle('has', !!(d && d.s.length)); b.classList.toggle('on', !!SCR.el && b.dataset.k === SCR.key); }); var x = $('#exScr'), q = $('.exqt'); if (x && q) { var d2 = SCR.data[scrHash(scrText(q))]; x.classList.toggle('on', !!SCR.el); x.classList.toggle('has', !!(d2 && d2.s.length)); } }
/* ---------------- /กระดาษทด ---------------- */

/* ---------------- content ---------------- */
function getUnit(code) {
  if (UNITS[code]) return Promise.resolve(UNITS[code]);
  loading(true);
  return fetch(fileOf(code) + '?v=' + (window.TGEO_VERSION || '1')).then(function (r) { if (!r.ok) throw new Error('ไม่พบไฟล์เนื้อหา'); return r.json(); })
    .then(function (u) { loading(false); UNITS[code] = u; return u; }, function (e) { loading(false); toast('⚠️ โหลดเนื้อหาไม่ได้: ' + e.message); throw e; });
}
function stepsOf(u) { var s = ['pre']; u.lessons.forEach(function (l, i) { s.push('L' + (i + 1) + 'C', 'L' + (i + 1) + 'G', 'L' + (i + 1) + 'E'); }); s.push('post'); return s; }
function up(code) { PROG.units = PROG.units || {}; return PROG.units[code] || { steps: {} }; }
function passed(code, st) {
  var p = up(code), s = p.steps || {};
  if (st === 'pre') return !!p.pre;
  if (st === 'post') return !!(p.post && p.post.best >= CFG.passPercent);
  var r = s[st]; if (!r) return false;
  if (st.slice(-1) === 'C') return !!r.done;
  if (st.slice(-1) === 'G') return r.best >= CFG.gamePass;
  return r.best >= CFG.passPercent;
}
function unitView(u) {
  var gate = true;
  return stepsOf(u).map(function (st) { var d = passed(u.code, st); var state = d ? 'done' : (gate || !CFG.lockOrder ? 'open' : 'lock'); if (!d) gate = false; return { id: st, state: state }; });
}
function unitDone(code) { return passed(code, 'post'); }
function openUnits() { return CFG.outline.filter(function (o) { return o.status === 'เปิด'; }); }
function unitLocked(code) {
  if (!CFG.lockOrder) return false;
  var list = openUnits(), i = list.map(function (o) { return o.code; }).indexOf(code);
  for (var k = 0; k < i; k++) if (!unitDone(list[k].code)) return true;
  return false;
}

/* ---------------- gamification ---------------- */
var BADGES = [['first', '🌱', 'ก้าวแรก', 'ทำแบบทดสอบก่อนเรียนครั้งแรก'], ['reader', '📚', 'หนอนตำรา', 'อ่านเนื้อหาครบ 5 บทเรียน'], ['gamer', '🎮', 'เซียนเกม', 'ได้ 100% ในเกม 3 ด่าน'],
  ['rock', '💎', 'นักธรณีน้อย', 'ทายหินจากภาพจริงได้ 100%'], ['exam', '🎯', 'ล่าข้อสอบจริง', 'ทำบทข้อสอบจริงครบ 1 หน่วย'], ['streak3', '🔥', 'ขยันต่อเนื่อง', 'เข้าเรียน 3 วันติดกัน'],
  ['perfect', '💯', 'เพอร์เฟกต์', 'สอบหลังเรียนได้เต็ม'], ['jump', '🚀', 'ก้าวกระโดด', 'หลังเรียนสูงกว่าก่อนเรียน 40% ขึ้นไป'], ['unit', '🏅', 'ผ่านหน่วยแรก', 'ได้เกียรติบัตรหน่วยแรก'],
  ['chapter', '🌍', 'จบหนึ่งบท', 'ผ่านทุกหน่วยในบทใดบทหนึ่ง']];
function streak(days) { days = (days || []).slice().sort(); var best = 0, cur = 0, prev = null; days.forEach(function (d) { var t = new Date(d + 'T00:00:00').getTime(); cur = prev !== null && t - prev === 86400000 ? cur + 1 : 1; best = Math.max(best, cur); prev = t; }); return best; }
function game() {
  var pts = 0, reads = 0, perfectG = 0, rock = false, exam = false, perfect = false, jump = false, units = 0, units_ = PROG.units || {};
  Object.keys(units_).forEach(function (k) {
    var p = units_[k], s = p.steps || {};
    if (p.pre) pts += 5;
    Object.keys(s).forEach(function (st) { var r = s[st], t = st.slice(-1);
      if (t === 'C' && r.done) { pts += 10; reads++; }
      if (t === 'G') { pts += Math.round((r.best || 0) / 10); if (r.best >= 100) perfectG++; if (r.rock && r.best >= 100) rock = true; }
      if (t === 'E') pts += Math.round((r.best || 0) / 5); });
    if (p.examDone) exam = true;
    if (p.post) { pts += Math.round((p.post.best || 0) / 2); if (p.post.best >= CFG.passPercent) { units++; pts += 20; } if (p.post.best >= 100) perfect = true; if (p.pre && p.post.best - p.pre.p >= 40) jump = true; }
  });
  var chapter = false, byCh = {};
  CFG.outline.forEach(function (o) { (byCh[o.chapter] = byCh[o.chapter] || []).push(o); });
  Object.keys(byCh).forEach(function (c) { if (byCh[c].every(function (o) { return o.status === 'เปิด' && unitDone(o.code); })) chapter = true; });
  var got = { first: Object.keys(units_).some(function (k) { return units_[k].pre; }), reader: reads >= 5, gamer: perfectG >= 3, rock: rock, exam: exam, streak3: streak(PROG.days) >= 3, perfect: perfect, jump: jump, unit: units >= 1, chapter: chapter };
  var level = Math.floor(pts / 100) + 1;
  return { points: pts, level: level, next: level * 100, badges: BADGES.filter(function (b) { return got[b[0]]; }).map(function (b) { return b[0]; }), got: got, streak: streak(PROG.days) };
}

/* ---------------- home ---------------- */
function goHome() {
  liveStop();
  if (!ME) return showLogin();
  saveSnap(); bankSync();
  var g = game(), list = openUnits(), done = list.filter(function (o) { return unitDone(o.code); }).length;
  var allSteps = 0, doneSteps = 0;
  Object.keys(UNITS).forEach(function (c) { unitView(UNITS[c]).forEach(function (s) { allSteps++; if (s.state === 'done') doneSteps++; }); });
  var pct = list.length ? Math.round(done * 100 / list.length) : 0;
  var next = list.filter(function (o) { return !unitDone(o.code) && !unitLocked(o.code); })[0];
  var byCh = {}; CFG.outline.forEach(function (o) { (byCh[o.chapter] = byCh[o.chapter] || { title: o.chapterTitle, units: [] }).units.push(o); });
  var chapters = Object.keys(byCh).sort().map(function (c) {
    var us = byCh[c].units, live = us.filter(function (o) { return o.status === 'เปิด' && !unitLocked(o.code); }).length, fin = us.filter(function (o) { return o.status === 'เปิด' && unitDone(o.code); }).length;
    var meta = fin === us.length ? '✅ ผ่านครบ ' + us.length + ' หน่วย' : live ? 'ผ่าน ' + fin + '/' + us.length + ' หน่วย' : '🔒 ' + us.length + ' หน่วย • ปลดล็อกเมื่อผ่านบทก่อนหน้า';
    return '<details class="chapbox"' + (live && fin < us.length ? ' open' : '') + '><summary class="chap"><span class="n">' + c + '</span><span class="grow"><h2 style="margin:0">' + esc(byCh[c].title) + '</h2><small class="muted">' + meta + '</small></span><span class="chev" aria-hidden="true">▾</span></summary><div class="units">' + us.map(function (o) {
      var open = o.status === 'เปิด', lock = open && unitLocked(o.code), d = open && unitDone(o.code), p = up(o.code);
      var st = !open ? '<span class="pill soon">กำลังจัดทำ</span>' : lock ? '<span class="pill soon">🔒 ผ่านหน่วยก่อนหน้าก่อน</span>' : d ? '<span class="pill done">ผ่านแล้ว ' + p.post.best + '% 🏅</span>' : p.pre ? '<span class="pill">กำลังเรียน</span>' : '<span class="pill">เริ่มเรียนได้</span>';
      return '<button class="unit ' + (open && !lock ? 'open' : 'soon') + (d ? ' fin' : '') + '" ' + (open && !lock ? 'data-unit="' + esc(o.code) + '"' : 'disabled') + '><div class="code">หน่วย ' + esc(o.code) + ' • ตำรา น. ' + esc(o.pages) + '</div><div class="t">' + esc(o.title) + '</div>' + st + '</button>';
    }).join('') + '</div></details>';
  }).join('');
  render('<div class="card"><div class="row" style="gap:18px"><div class="ring" style="--p:' + pct + '"><b>' + pct + '%</b></div><div class="grow"><h2>สวัสดี ' + esc(ME.first) + ' 👋</h2><div class="muted">ผ่านแล้ว ' + done + ' / ' + list.length + ' หน่วยที่เปิด</div>' +
    (next ? '<button class="btn" style="margin-top:8px" data-unit="' + esc(next.code) + '">▶ เรียนต่อ หน่วย ' + esc(next.code) + '</button>' : '') + '</div></div></div>' +
    dailyCard() + assignCard() + questCard() + '<div class="feats">' +
      '<button class="feat f1" id="bMk"><span class="fi">📝</span><b>สอบเสมือนจริง</b><small>ข้อสอบ TGeo จริง จับเวลา</small></button>' +
      '<button class="feat f2" id="bLv"><span class="fi">🎮</span><b>ติวสด</b><small>ใส่ PIN แข่งกับเพื่อนในห้อง</small></button>' +
      '<button class="feat f3" id="bBk"><span class="fi">🔁</span><b>คลังข้อที่ผิด</b><small>' + (function () { var b = bankStats(); return b.due ? '<span class="due">' + b.due + ' ข้อถึงรอบทบทวน</span>' : b.total ? b.total + ' ข้อในคลัง' : 'ทบทวนข้อที่เคยพลาด'; })() + '</small></button>' +
      '<button class="feat f4" id="bGl"><span class="fi">📖</span><b>คลังศัพท์ ไทย–อังกฤษ</b><small>ค้นหา • แฟลชการ์ด • จับคู่ศัพท์</small></button>' +
      '<button class="feat f5" id="bMq"><span class="fi">🗺️</span><b>แผนที่ปริศนา</b><small>แตะตำแหน่งบนแผนที่ ยิ่งใกล้ยิ่งได้คะแนน</small></button></div>' +
    '<div class="card"><div class="lv"><div class="ring" style="--p:' + (g.points % 100) + ';width:64px;height:64px"><b style="width:50px;height:50px;font-size:15px">Lv.' + g.level + '</b></div><div class="grow"><div class="row" style="gap:6px 10px"><b class="mitr" style="font-size:20px">⭐ ' + g.points + ' แต้ม</b><span class="pill">🔥 ' + g.streak + ' วันต่อเนื่อง</span></div><div class="bar" style="margin-top:6px"><i style="width:' + (g.points % 100) + '%"></i></div><small class="muted">อีก ' + (g.next - g.points) + ' แต้มถึงเลเวล ' + (g.level + 1) + '</small></div></div>' +
      '<details class="bdg"><summary><span class="grow">🏅 ป้ายรางวัล <b>' + g.badges.length + '/' + BADGES.length + '</b> <span class="got1">' + BADGES.filter(function (b) { return g.got[b[0]]; }).map(function (b) { return b[1]; }).join('') + '</span></span><span class="chev" aria-hidden="true">▾</span></summary>' +
      '<div class="badges">' + BADGES.map(function (b) { return '<div class="badge ' + (g.got[b[0]] ? 'got' : '') + '"><span>' + b[1] + '</span><b>' + esc(b[2]) + '</b><small>' + esc(b[3]) + '</small></div>'; }).join('') + '</div></details>' +
      '<div class="quick"><button class="btn-ghost" id="bLb">🏆 กระดานคะแนน</button><button class="btn-ghost" id="bTk">📎 ใบงานของฉัน</button><button class="btn-ghost" id="bCt">🏅 เกียรติบัตร</button><button class="btn-ghost" id="bPw">🔑 เปลี่ยนรหัสผ่าน</button><button class="btn-ghost sfxbtn" onclick="sfxToggle()">' + (SFX.on ? '🔊 เสียง: เปิด' : '🔇 เสียง: ปิด') + '</button>' + '<button class="btn-ghost btn-sm saybtn" onclick="sayToggle()">' + (SAY.on ? '🔈 ฟังศัพท์: เปิด' : '🔇 ฟังศัพท์: ปิด') + '</button>' + pwaButtons() + '</div></div>' +
    '<h2 style="margin-top:8px">📘 ' + esc(CFG.courseName) + '</h2>' + chapters);
  $$('[data-unit]').forEach(function (b) { b.onclick = function () { openUnit(b.dataset.unit); }; });
  dailyBind(); $('#bMk').onclick = mockMenu; $('#bLv').onclick = liveJoinView; $('#bBk').onclick = bankView; $('#bGl').onclick = glossaryView; $('#bMq').onclick = mapQuizView; $('#bLb').onclick = leaderboard; $('#bTk').onclick = myTasks; $('#bCt').onclick = myCerts; $('#bPw').onclick = changePw; pwaBind(); assignLoad(); liveAutoJoin(); if (load('tgeot_upend')) { var upU = load('tgeot_upend'); store('tgeot_upend', null); openUnit(upU); }
}

/* ---------------- unit map ---------------- */
var ICON = { pre: '📝', C: '📖', G: '🎮', E: '✍️', post: '🏁' };
function openUnit(code) {
  getUnit(code).then(function (u) {
    var v = unitView(u), p = up(code), byId = {}; v.forEach(function (s) { byId[s.id] = s; });
    var row = function (st, title, sub) {
      var s = byId[st], kind = st === 'pre' || st === 'post' ? st : st.slice(-1), rec = st === 'post' ? p.post : (p.steps || {})[st];
      var info = st === 'pre' && p.pre ? 'ได้ ' + p.pre.s + '/' + p.pre.f : rec && rec.best !== undefined ? 'ดีที่สุด ' + rec.best + '% • ' + rec.n + ' ครั้ง' : '';
      return '<div class="st ' + s.state + '"><div class="ic">' + (s.state === 'done' ? '✅' : s.state === 'lock' ? '🔒' : ICON[kind]) + '</div><div class="grow"><b>' + esc(title) + '</b><small>' + esc(sub) + (info ? ' • ' + info : '') + '</small></div>' +
        (s.state === 'lock' ? '' : '<button class="btn btn-sm" data-st="' + st + '">' + (s.state === 'done' ? (st === 'pre' ? 'ดูผล' : 'ทบทวน') : 'เริ่ม') + '</button>') + '</div>';
    };
    var h = row('pre', 'แบบทดสอบก่อนเรียน', 'สุ่ม ' + Math.min(CFG.testCount, u.test.length) + ' ข้อจากคลัง ' + u.test.length + ' ข้อ • ทำได้ครั้งเดียว');
    u.lessons.forEach(function (l, i) {
      var n = i + 1;
      var ids = ['L' + n + 'C', 'L' + n + 'G', 'L' + n + 'E'], locked = ids.every(function (k) { return byId[k].state === 'lock'; }), all = ids.every(function (k) { return byId[k].state === 'done'; });
      h += '<details class="lsn"' + (locked ? '' : ' open') + '><summary class="lessonhead"><span class="grow">' + (all ? '✅ ' : locked ? '🔒 ' : '') + 'บทเรียน ' + u.code + '.' + n + ' ' + esc(l.title) + '</span><span class="chev" aria-hidden="true">▾</span></summary><div class="steps">' + row(ids[0], 'เนื้อหา', l.pages.length + ' หน้า') + row(ids[1], 'เกม: ' + l.game.title, 'ผ่าน ' + CFG.gamePass + '%') + row(ids[2], 'แบบฝึกหัด', l.exercise.length + ' ข้อ • ผ่าน ' + CFG.passPercent + '%') + '</div></details>';
    });
    h += '<div class="lessonhead">ปิดหน่วย</div>' + row('post', 'แบบทดสอบหลังเรียน', 'สุ่ม ' + Math.min(CFG.testCount, u.test.length) + ' ข้อ • ผ่าน ' + CFG.passPercent + '% รับเกียรติบัตร สอบซ้ำได้');
    var task = u.task ? '<div class="st"><div class="ic">📎</div><div class="grow"><b>ใบงาน: ' + esc(u.task.title) + '</b><small>ส่งได้ตลอด ไม่บังคับต่อการปลดล็อก</small></div><button class="btn-ghost btn-sm" id="bTask">เปิด</button></div>' : '';
    var cert = p.cert ? '<div class="st done"><div class="ic">🏅</div><div class="grow"><b>เกียรติบัตรหน่วย ' + esc(code) + '</b><small>' + esc(p.cert) + '</small></div><button class="btn-earth btn-sm" id="bCert">ดู/พิมพ์</button></div>' : '';
    render('<button class="btn-ghost btn-sm" id="bBack">← หน้าหลัก</button><div class="hero" style="margin-top:10px;background:linear-gradient(160deg,var(--brand),var(--brand-dk))"><div class="mitr" style="opacity:.85">หน่วย ' + esc(u.code) + ' • ตำราภูมิศาสตร์เทคนิค สอวน. หน้า ' + esc(u.pages) + '</div><h1 style="font-size:28px">' + esc(u.icon || '') + ' ' + esc(u.title) + '</h1><p style="margin:0">🎯 ' + esc(u.goal) + '</p></div>' +
      '<div class="card" style="margin-top:14px"><div class="steps">' + h + task + cert + '</div></div>');
    $('#bBack').onclick = goHome;
    $$('[data-st]').forEach(function (b) { b.onclick = function () { goStep(u, b.dataset.st); }; });
    if ($('#bTask')) $('#bTask').onclick = function () { taskView(u); };
    if ($('#bCert')) $('#bCert').onclick = function () { certView(p.cert); };
  });
}
function goStep(u, st) {
  if (st === 'pre' && up(u.code).pre) { toast('ทำแบบทดสอบก่อนเรียนแล้ว ได้ ' + up(u.code).pre.s + '/' + up(u.code).pre.f); return; }
  if (st === 'pre' || st === 'post' || st.slice(-1) === 'E') return quizView(u, st);
  var li = parseInt(st.slice(1), 10) - 1;
  if (st.slice(-1) === 'C') return lessonView(u, li);
  return gameView(u, li);
}

/* ---------------- lesson ---------------- */
var LES = null;
function lessonView(u, li) {
  var L = u.lessons[li];
  LES = { u: u, li: li, L: L, p: 0, ans: {}, done: passed(u.code, 'L' + (li + 1) + 'C') };
  drawPage();
}
function pageReady() { var pg = LES.L.pages[LES.p]; return LES.done || (pg.w || []).every(function (w, i) { return w.t !== 'check' || LES.ans[LES.p + '_' + i] !== undefined; }); }
function drawPage() {
  var L = LES.L, p = LES.p, pg = L.pages[p], n = L.pages.length;
  render('<button class="btn-ghost btn-sm" id="bBack">' + (LES.teacher ? '← มุมมองครู' : '← แผนที่หน่วย') + '</button><div class="card" style="margin-top:10px"><div class="muted small mitr">' + (LES.teacher ? '👁 มุมมองครู • ' : '') + '📖 ' + esc(LES.u.code) + '.' + (LES.li + 1) + ' ' + esc(L.title) + ' • หน้า ' + (p + 1) + '/' + n + '</div>' +
    '<div class="pgbar">' + L.pages.map(function (_, i) { return '<i class="' + (i < p ? 'on' : i === p ? 'cur' : '') + '"></i>'; }).join('') + '</div>' +
    '<h2>' + esc(pg.t) + '</h2><div class="content">' + (pg.html || '') + '</div>' + (pg.w || []).map(function (w, i) { return '<div id="w' + i + '">' + W(w, p, i) + '</div>'; }).join('') +
    '<div class="navbar"><button class="btn-ghost" id="bPrev" ' + (p ? '' : 'disabled') + '>◀ ก่อนหน้า</button><span class="small muted" id="nmsg"></span><button class="btn" id="bNext">' + (p === n - 1 ? (LES.teacher ? 'จบบทเรียน ← กลับ' : 'จบเนื้อหา → เล่นเกม') : 'ถัดไป ▶') + '</button></div></div>');
  $('#bBack').onclick = function () { LES.teacher ? teacherUnit(LES.u) : openUnit(LES.u.code); };
  $('#bPrev').onclick = function () { LES.p--; drawPage(); };
  $('#bNext').onclick = nextPage;
  refreshNav();
}
function refreshNav() { var ok = pageReady(); $('#bNext').disabled = !ok; $('#nmsg').textContent = ok ? '' : '🤔 ตอบคำถามในหน้านี้ก่อน'; }
function nextPage() {
  if (LES.p < LES.L.pages.length - 1) { LES.p++; return drawPage(); }
  if (LES.teacher) return teacherUnit(LES.u);
  var st = 'L' + (LES.li + 1) + 'C', u = LES.u, li = LES.li;
  var go = function () { gameView(u, li); };
  if (LES.done) return go();
  var p = up(u.code); p.steps = p.steps || {}; p.steps[st] = { done: 1 }; PROG.units = PROG.units || {}; PROG.units[u.code] = p;
  var ex = !!LES.L.exam; if (ex) p.examDone = true;
  qTick('lesson'); call('step', { unit: u.code, step: st, title: LES.L.title, exam: ex, game: game() }).then(function (r) { PROG = r.progress; go(); });
}

/* ---------------- widgets ---------------- */
function figHTML(u, id, opt) {
  var f = (u.figures || {})[id]; if (!f) return '';
  return '<figure><div class="fig" ' + (opt && opt.inner ? '' : '') + '><img src="' + esc(f.src) + '" alt="' + esc(f.caption) + '" loading="lazy">' + (opt && opt.inner || '') + '<button class="zoombtn" data-zoom="' + esc(f.src) + '">🔍 ขยาย</button></div>' +
    '<figcaption><b>' + esc(f.caption) + '</b>' + (f.credit ? ' • ที่มา: ' + esc(f.credit) : '') + '</figcaption></figure>';
}
var EXIMG = {};
function exImg(src) { src = String(src || '').replace('📝 ข้อสอบจริง ', ''); var f = EXIMG[src]; return f ? '<figure><div class="fig"><img src="' + f + '" alt="ภาพประกอบข้อสอบ" loading="lazy"><button class="zoombtn" data-zoom="' + f + '">🔍 ขยาย</button></div><figcaption>ภาพประกอบจากข้อสอบต้นฉบับ ' + esc(src) + '</figcaption></figure>' : ''; }
function W(w, p, i) {
  var u = LES ? LES.u : null, L = 'กขคง', k = p + '_' + i;
  switch (w.t) {
    case 'fig': return figHTML(u, w.id);
    case 'check':
      if (w.abcd) L = 'ABCD';
      var ch = LES.ans[k];
      return '<div class="w ' + (w.tag ? 'exam' : '') + '"><span class="wtag">' + esc(w.tag || '🤔 เช็กความเข้าใจ') + '</span>' + (w.fig ? figHTML(u, w.fig) : '') + exImg(w.tag) + '<div class="q">' + esc(w.q) + '</div>' +
        w.c.map(function (c, ci) { var cls = ch === undefined ? '' : ci === w.a ? 'right' : ci === ch ? 'wrong' : 'dim';
          return '<button class="opt ' + cls + '" ' + (ch !== undefined ? 'disabled' : '') + ' data-ans="' + p + ',' + i + ',' + ci + '"><b>' + L[ci] + '</b><span>' + esc(c) + '</span></button>'; }).join('') +
        (ch === undefined && LES && !LES.teacher ? hintHTML('c' + LES.L.title + k, w.e, u ? u.code : '', w.c.length, w.a) : '') + (ch !== undefined ? '<div class="fb ' + (ch === w.a ? 'ok' : 'bad') + '">' + (ch === w.a ? '✔ ถูกต้อง! ' : '✘ ยังไม่ถูก คำตอบคือ ' + L[w.a] + ' “' + esc(w.c[w.a]) + '” — ') + rich(w.e) + '</div>' : '') + '</div>';
    case 'hotspot':
      var f = u.figures[w.fig];
      return '<div class="w" data-w="hotspot" data-k="' + k + '"><span class="wtag">👆 ' + esc(w.title || 'แตะจุดบนภาพ') + '</span>' +
        figHTML(u, w.fig, { inner: w.pts.map(function (pt, j) { return '<button class="hs" style="left:' + pt[0] + '%;top:' + pt[1] + '%" data-j="' + j + '" aria-label="' + esc(pt[2]) + '">' + (j + 1) + '</button>'; }).join('') }) +
        '<div class="hsinfo"><span class="muted">แตะจุดตัวเลขบนภาพ (ดูแล้ว <b class="cnt">0</b>/' + w.pts.length + ')</span></div></div>';
    case 'label':
      return '<div class="w" data-w="label" data-k="' + k + '"><span class="wtag">🏷️ ' + esc(w.title || 'ติดป้ายชื่อให้ถูกตำแหน่ง') + '</span>' +
        '<div class="lmodes"><button data-m="th" class="on">🇹🇭 ป้ายไทย</button>' + (lblHasEN(w) ? '<button data-m="en">🇬🇧 English</button><button data-m="mix">🔀 ไทย+อังกฤษ</button>' : '') + '<button data-m="type">✍️ พิมพ์ตอบ</button><label class="ltimer"><input type="checkbox" data-timer> ⏱️ จับเวลา</label></div>' +
        '<div class="small muted lhelp"></div>' +
        figHTML(u, w.fig, { inner: w.zones.map(function (z, j) { return '<button class="zone" data-j="' + j + '" style="left:' + z[0] + '%;top:' + z[1] + '%;width:' + z[2] + '%;height:' + z[3] + '%">?</button>'; }).join('') }) +
        '<div class="lpanel"></div><div class="row"><button class="btn btn-sm" data-act="check">ตรวจคำตอบ</button><button class="btn-ghost btn-sm" data-act="reset">เริ่มใหม่</button><button class="btn-ghost btn-sm" data-act="show">ดูเฉลย</button><span class="ltime mitr"></span></div><div class="fb hide"></div></div>';
    case 'compare':
      var a = u.figures[w.a], b = u.figures[w.b];
      return '<div class="w" data-w="compare"><span class="wtag">↔️ ' + esc(w.title || 'เลื่อนเทียบภาพ') + '</span><div class="fig cmp"><img src="' + esc(b.src) + '" alt="' + esc(b.caption) + '"><div class="top" style="width:50%"><img src="' + esc(a.src) + '" alt="' + esc(a.caption) + '"></div></div>' +
        '<div class="cmplab"><span>◀ ' + esc(w.la) + '</span><span>' + esc(w.lb) + ' ▶</span></div><input type="range" min="0" max="100" value="50" aria-label="เลื่อนเทียบภาพ"><figcaption>ที่มา: ' + esc(a.credit || '') + '</figcaption>' + (w.note ? '<div class="note">' + w.note + '</div>' : '') + '</div>';
    case 'frames':
      return '<div class="w frames" data-w="frames"><span class="wtag">🕰️ ' + esc(w.title || 'เลื่อนดูตามเวลา') + '</span>' + figHTML(u, w.items[0][0]) +
        '<input type="range" min="0" max="' + (w.items.length - 1) + '" value="0" step="1" aria-label="เลื่อนเวลา"><div class="row" style="justify-content:space-between">' + w.items.map(function (it, j) { return '<button class="btn-ghost btn-sm" data-j="' + j + '">' + esc(it[1]) + '</button>'; }).join('') + '</div><div class="tld"></div></div>';
    case 'order':
      return '<div class="w" data-w="order" data-k="' + k + '"><span class="wtag">🔢 ' + esc(w.title || 'เรียงลำดับให้ถูกต้อง') + '</span><div class="ord"></div><div class="row" style="margin-top:8px"><button class="btn btn-sm" data-act="check">ตรวจลำดับ</button><button class="btn-ghost btn-sm" data-act="show">ดูเฉลย</button></div><div class="fb hide"></div></div>';
    case 'flip': return '<div class="w"><span class="wtag">🃏 ' + esc(w.title || 'การ์ดพลิก') + '</span><div class="flips">' + w.items.map(function (it) { return '<div class="flip" tabindex="0"><div class="in"><div class="a">' + esc(it[0]) + '<small>แตะเพื่อพลิก ↻</small></div><div class="b">' + esc(it[1]) + '</div></div></div>'; }).join('') + '</div></div>';
    case 'tabs': return '<div class="w" data-w="tabs"><span class="wtag">📑 แตะแท็บ</span><div class="wtabs">' + w.items.map(function (it, j) { return '<button class="btn-ghost btn-sm ' + (j ? '' : 'on') + '" data-j="' + j + '">' + esc(it[0]) + '</button>'; }).join('') + '</div>' + w.items.map(function (it, j) { return '<div class="content tp ' + (j ? 'hide' : '') + '">' + it[1] + '</div>'; }).join('') + '</div>';
    case 'timeline': return '<div class="w" data-w="timeline"><span class="wtag">🕰️ ' + esc(w.title || 'ไทม์ไลน์') + '</span><div class="tl">' + w.items.map(function (it, j) { return '<button data-j="' + j + '"><b>' + esc(it[0]) + '</b><small>' + esc(it[1]) + '</small></button>'; }).join('') + '</div><div class="tld">👆 แตะแต่ละช่วงเวลา</div></div>';
    case 'tap': return '<div class="w"><span class="wtag">👆 ' + esc(w.title || 'แตะเพื่อดูรายละเอียด') + '</span><div class="taps">' + w.items.map(function (it) { return '<div class="tap" tabindex="0"><b>' + esc(it[0]) + ' ' + esc(it[1]) + '</b><div class="d">' + esc(it[2]) + '</div></div>'; }).join('') + '</div></div>';
    case 'gallery': return '<div class="w"><span class="wtag">🪨 ' + esc(w.title || 'ภาพจริง') + '</span><div class="taps">' + w.items.map(function (it) { var f = u.figures[it[0]]; return '<div class="tap" tabindex="0" style="padding:8px"><img src="' + esc(f.src) + '" alt="' + esc(it[1]) + '" loading="lazy" style="width:100%;border-radius:10px"><b>' + esc(it[1]) + '</b><div class="d">' + esc(it[2]) + '</div></div>'; }).join('') + '</div><figcaption>' + esc(w.credit || '') + ' • แตะภาพเพื่อดูลักษณะเด่น</figcaption></div>';
    case 'sim': return '<div class="w" data-w="sim" data-sim="' + w.id + '"></div>';
    default: return '';
  }
}
function hydrate() {
  $$('[data-zoom]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); zoom(b.dataset.zoom); }; });
  $$('[data-ans]').forEach(function (b) { b.onclick = function () { var a = b.dataset.ans.split(',').map(Number); answer(a[0], a[1], a[2]); }; });
  $$('.flip,.tap').forEach(function (el) { el.onclick = function () { el.classList.toggle('on'); }; el.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.classList.toggle('on'); } }; });
  $$('[data-w]').forEach(function (el) {
    var t = el.dataset.w, wi = el.parentNode && el.parentNode.id ? Number(el.parentNode.id.slice(1)) : -1, w = LES && LES.L.pages[LES.p] && LES.L.pages[LES.p].w ? LES.L.pages[LES.p].w[wi] : null;
    if (t === 'tabs') $$('.wtabs button', el).forEach(function (b) { b.onclick = function () { $$('.wtabs button', el).forEach(function (x) { x.classList.toggle('on', x === b); }); $$('.tp', el).forEach(function (x, j) { x.classList.toggle('hide', j !== Number(b.dataset.j)); }); }; });
    if (!w) return;
    if (t === 'timeline') $$('.tl button', el).forEach(function (b) { b.onclick = function () { $$('.tl button', el).forEach(function (x) { x.classList.toggle('on', x === b); }); var it = w.items[b.dataset.j]; $('.tld', el).innerHTML = '<b class="mitr">' + esc(it[0]) + ' • ' + esc(it[1]) + '</b><br>' + esc(it[2]); }; });
    if (t === 'hotspot') { var seen = {}; $$('.hs', el).forEach(function (b) { b.onclick = function () { var j = Number(b.dataset.j), pt = w.pts[j]; seen[j] = 1; $$('.hs', el).forEach(function (x) { x.classList.remove('cur'); }); b.classList.add('seen', 'cur');
      $('.hsinfo', el).innerHTML = '<b class="mitr">' + (j + 1) + '. ' + esc(pt[2]) + '</b><br>' + esc(pt[3]) + '<div class="small muted" style="margin-top:4px">ดูแล้ว ' + Object.keys(seen).length + '/' + w.pts.length + '</div>'; }; }); }
    if (t === 'label') labelWidget(el, w);
    if (t === 'compare') { var r = $('input', el), top = $('.top', el), im = $('.top img', el), base = $('.cmp > img', el);
      var size = function () { im.style.width = base.clientWidth + 'px'; im.style.height = base.clientHeight + 'px'; im.style.objectFit = 'contain'; }; base.onload = size; size(); window.addEventListener('resize', size);
      r.oninput = function () { top.style.width = r.value + '%'; }; }
    if (t === 'frames') { var img = $('img', el), cap = $('figcaption', el), zb = $('[data-zoom]', el), rr = $('input', el);
      var show = function (j) { var it = w.items[j], f = LES.u.figures[it[0]]; img.style.opacity = .2; setTimeout(function () { img.src = f.src; img.style.opacity = 1; }, 120); zb.dataset.zoom = f.src; cap.innerHTML = '<b>' + esc(f.caption) + '</b> • ที่มา: ' + esc(f.credit || ''); rr.value = j;
        $$('.row button', el).forEach(function (b) { b.classList.toggle('on', Number(b.dataset.j) === j); }); $('.tld', el).innerHTML = '<b class="mitr">' + esc(it[1]) + '</b><br>' + esc(it[2]); };
      rr.oninput = function () { show(Number(rr.value)); }; $$('.row button', el).forEach(function (b) { b.onclick = function () { show(Number(b.dataset.j)); }; }); show(0); }
    if (t === 'order') orderWidget(el, w);
    if (t === 'sim' && SIMS[el.dataset.sim]) SIMS[el.dataset.sim](el);
  });
}
function answer(p, i, ci) {
  var k = p + '_' + i; if (LES.ans[k] !== undefined) return; LES.ans[k] = ci;
  var w = LES.L.pages[p].w[i]; $('#w' + i).innerHTML = W(w, p, i); hydrate();
  var hk = 'c' + LES.L.title + k, hinted = HINTED[hk]; if (ci === w.a) { cheer(); if (!hinted) qTick('hint0'); } else sfx('bad'); refreshNav();
  if (hinted && ci === w.a) { var fbx = $('#w' + i + ' .fb'); if (fbx) fbx.insertAdjacentHTML('beforeend', '<div class="small muted">💡 ใช้คำใบ้ข้อนี้ จึงยังไม่นับว่าพิชิต (ข้อนี้จะอยู่ในคลังให้ทวนอีก)</div>'); }
  if (!LES.teacher) bankMark({ q: w.q, c: w.c, a: w.a, e: w.e, src: (w.tag || '').indexOf('ข้อสอบจริง') >= 0 ? w.tag.replace('📝 ข้อสอบจริง ', '') : '', u: LES.u.code }, ci === w.a && !hinted);
}
/* ---------- ติดป้ายบนภาพ: ไทย / English / ไทย+อังกฤษ / พิมพ์ตอบ + จับเวลา ---------- */
var LBL_EN = {
  'บรรยากาศภาค': ['Atmosphere'], 'ชีวภาค': ['Biosphere'], 'หิมะภาค': ['Cryosphere'], 'อุทกภาค': ['Hydrosphere'], 'ธรณีภาค': ['Lithosphere'], 'สภาพแวดล้อมทางกายภาพ': ['Physical environment'],
  'แก่นโลกชั้นใน': ['Inner core'], 'แก่นโลกชั้นนอก': ['Outer core'], 'เนื้อโลก': ['Mantle'], 'เปลือกโลก': ['Crust'], 'ฐานธรณีภาค': ['Asthenosphere'],
  'หินตะกอน': ['Sedimentary rock', 'sedimentary'], 'ตะกอน': ['Sediment', 'sediments'], 'หินแปร': ['Metamorphic rock', 'metamorphic'], 'หินอัคนี': ['Igneous rock', 'igneous'], 'หินหนืด': ['Magma'],
  'ผารอยเลื่อน': ['Fault scarp', 'scarp'], 'จุดเหนือศูนย์': ['Epicenter', 'epicentre'], 'ศูนย์เกิด': ['Focus', 'hypocenter', 'hypocentre'], 'รอยเลื่อน': ['Fault', 'fault line'], 'หน้าคลื่น': ['Wave front', 'wavefront', 'seismic wave'], 'แนวโมโฮ': ['Moho', 'mohorovicic discontinuity'],
  'ไหล่ทวีป': ['Continental shelf'], 'ลาดทวีป': ['Continental slope'], 'ลาดตีนทวีป': ['Continental rise'], 'ที่ราบก้นสมุทร': ['Abyssal plain'], 'สันกลางสมุทร': ['Mid-ocean ridge', 'oceanic ridge'], 'ร่องลึก': ['Trench', 'ocean trench'], 'ชะวากทะเล': ['Estuary'],
  'ฮอร์น': ['Horn'], 'อารีต': ['Arête', 'arete'], 'เซิร์ก': ['Cirque', 'corrie'], 'มอเรนกลาง': ['Medial moraine'], 'ธารน้ำแข็งหุบเขา': ['Valley glacier', 'alpine glacier'], 'มอเรนข้าง': ['Lateral moraine'], 'เอสเกอร์': ['Esker'],
  'ชั้นอินทรีย์ O': ['O horizon', 'o', 'organic'], 'ดินบน A': ['A horizon', 'a', 'topsoil'], 'ชั้นชะล้าง E': ['E horizon', 'e', 'eluviation'], 'ชั้นสะสม B': ['B horizon', 'b', 'subsoil', 'illuviation'], 'วัตถุต้นกำเนิด C': ['C horizon', 'c', 'parent material'], 'หินฐาน R': ['R horizon', 'r', 'bedrock'], 'ชั้นน้ำบาดาล': ['Aquifer']
};
function lblHasEN(w) { return w.zones.every(function (z) { return LBL_EN[z[4]]; }); }
function lblNorm(t) { return String(t || '').toLowerCase().replace(/[\s\-–_.()'’]/g, '').replace(/â/g, 'a').replace(/ê/g, 'e'); }
function labelWidget(el, w) {
  var mode = 'th', placed = {}, sel = null, t0 = 0, tick = null, done = false;
  var zones = $$('.zone', el), fb = $('.fb', el), panel = $('.lpanel', el), help = $('.lhelp', el), timeEl = $('.ltime', el), timerOn = $('[data-timer]', el);
  var items = w.zones.map(function (z, j) { return { id: String(j), th: z[4] }; }).concat((w.extra || []).map(function (t, i) { return { id: 'x' + i, th: t }; }));
  var en = function (th) { return (LBL_EN[th] || [th])[0]; };
  var text = function (it, m) { return m === 'en' ? en(it.th) : it.th; };
  var chipMode = function (it, i) { return mode === 'mix' ? (i % 2 ? 'en' : 'th') : mode; };
  var bestKey = 'tgeot_lbl_' + w.fig + '_' + (mode === 'mix' ? 'mix' : mode);
  var fit = function (z) { z.style.fontSize = ''; z.style.whiteSpace = 'nowrap'; var fs = parseFloat(getComputedStyle(z).fontSize); while ((z.scrollWidth > z.clientWidth + 1) && fs > 8) { fs -= 1; z.style.fontSize = fs + 'px'; } if (z.scrollWidth > z.clientWidth + 1) { z.style.whiteSpace = 'normal'; } };
  var startTimer = function () { if (!timerOn.checked || t0 || done) return; t0 = Date.now(); tick = setInterval(function () { timeEl.textContent = '⏱️ ' + ((Date.now() - t0) / 1000).toFixed(1) + ' วิ'; }, 100); };
  var stopTimer = function () { clearInterval(tick); tick = null; };
  var label = {}; // id -> displayed text for current mode
  var drawPanel = function () {
    bestKey = 'tgeot_lbl_' + w.fig + '_' + mode;
    if (mode === 'type') {
      help.textContent = 'ช่องบนภาพมีหมายเลข พิมพ์ชื่อลงในช่องตามหมายเลข ตอบเป็นภาษาไทยหรืออังกฤษก็ได้';
      panel.innerHTML = '<div class="ltype">' + w.zones.map(function (z, j) { return '<label><b>' + (j + 1) + '</b><input data-in="' + j + '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ชื่อช่องที่ ' + (j + 1) + '"></label>'; }).join('') + '</div>';
      $$('[data-in]', panel).forEach(function (i) { i.oninput = function () { startTimer(); i.classList.remove('ok', 'no'); zones[+i.dataset.in].classList.remove('ok', 'no'); }; });
    } else {
      help.textContent = mode === 'en' ? 'Tap a label, then tap its box on the picture (drag & drop on computer).' : 'แตะป้ายด้านล่าง แล้วแตะช่องบนภาพที่ต้องการวาง (คอมพิวเตอร์ลากวางได้)';
      label = {}; var list = shuffle(items.slice());
      panel.innerHTML = '<div class="chips">' + list.map(function (it, i) { var m = chipMode(it, i); label[it.id] = text(it, m); return '<button class="chip' + (m === 'en' ? ' en' : '') + '" draggable="true" data-t="' + it.id + '">' + esc(label[it.id]) + '</button>'; }).join('') + '</div>';
      $$('.chip', panel).forEach(function (c) { c.onclick = function () { startTimer(); sfx('tap'); sel = sel === c ? null : c; paint(); }; c.ondragstart = function (e) { startTimer(); e.dataTransfer.setData('text/plain', c.dataset.t); }; });
    }
    paint();
  };
  var paint = function () {
    zones.forEach(function (z, j) { z.classList.remove('ok', 'no');
      if (mode === 'type') { z.textContent = j + 1; z.classList.add('num'); z.classList.remove('filled'); z.style.fontSize = ''; return; }
      z.classList.remove('num'); z.textContent = placed[j] !== undefined ? label[placed[j]] : '?'; z.classList.toggle('filled', placed[j] !== undefined); if (placed[j] !== undefined) fit(z); else { z.style.fontSize = ''; z.style.whiteSpace = 'nowrap'; } });
    var used = {}; Object.keys(placed).forEach(function (j) { used[placed[j]] = 1; });
    $$('.chip', panel).forEach(function (c) { c.classList.toggle('used', !!used[c.dataset.t]); c.classList.toggle('sel', c === sel); });
  };
  var put = function (j, id) { Object.keys(placed).forEach(function (x) { if (placed[x] === id) delete placed[x]; }); placed[j] = id; sel = null; sfx('tap'); paint(); };
  zones.forEach(function (z, j) {
    z.onclick = function () { if (mode === 'type') { var i = $('[data-in="' + j + '"]', panel); if (i) i.focus(); return; } if (sel) put(j, sel.dataset.t); else if (placed[j] !== undefined) { delete placed[j]; paint(); } };
    z.ondragover = function (e) { e.preventDefault(); }; z.ondrop = function (e) { e.preventDefault(); if (mode !== 'type') put(j, e.dataTransfer.getData('text/plain')); };
  });
  var reset = function () { placed = {}; sel = null; done = false; stopTimer(); t0 = 0; timeEl.textContent = ''; fb.classList.add('hide'); drawPanel(); };
  $$('.lmodes [data-m]', el).forEach(function (b) { b.onclick = function () { mode = b.dataset.m; $$('.lmodes [data-m]', el).forEach(function (x) { x.classList.toggle('on', x === b); }); reset(); }; });
  timerOn.onchange = function () { reset(); if (timerOn.checked) { var best = load(bestKey); timeEl.textContent = best ? '🏅 สถิติ ' + (+best).toFixed(1) + ' วิ' : 'เริ่มจับเวลาเมื่อแตะป้ายแรก'; } };
  var gloss = function () { return '<div class="lgloss">' + w.zones.map(function (z) { return '<span><b>' + esc(z[4]) + '</b> = ' + esc(en(z[4])) + '</span>'; }).join('') + '</div>'; };
  $('[data-act=check]', el).onclick = function () {
    var ok = 0;
    if (mode === 'type') {
      $$('[data-in]', panel).forEach(function (i) { var j = +i.dataset.in, th = w.zones[j][4], v = lblNorm(i.value), acc = [th].concat(LBL_EN[th] || []).map(lblNorm);
        var good = v && acc.some(function (a) { return a === v || (a.length > 4 && v.length > 3 && (a.indexOf(v) === 0 || v.indexOf(a) === 0) && Math.abs(a.length - v.length) <= 4); });
        if (good) ok++; i.classList.toggle('ok', !!good); i.classList.toggle('no', !good); zones[j].classList.add(good ? 'ok' : 'no'); });
    } else zones.forEach(function (z, j) { var good = placed[j] === String(j); if (good) ok++; z.classList.add(good ? 'ok' : 'no'); });
    var all = ok === zones.length;
    fb.classList.remove('hide', 'ok', 'bad'); fb.classList.add(all ? 'ok' : 'bad');
    var tmsg = '';
    if (all && t0) { stopTimer(); var sec = (Date.now() - t0) / 1000, best = +load(bestKey) || 0; tmsg = ' ⏱️ ' + sec.toFixed(1) + ' วิ' + (!best || sec < best ? ' 🏅 สถิติใหม่!' : ' (สถิติ ' + best.toFixed(1) + ' วิ)'); if (!best || sec < best) store(bestKey, String(sec)); timeEl.textContent = '⏱️ ' + sec.toFixed(1) + ' วิ'; }
    fb.innerHTML = (all ? '🎉 ถูกทั้งหมด!' + tmsg + ' ' : 'ถูก ' + ok + '/' + zones.length + ' ช่อง ลองแก้ช่องสีแดง ') + esc(w.e || '') + (all && lblHasEN(w) ? gloss() : '');
    if (all) { done = true; cheer('win'); } else sfx('bad');
  };
  $('[data-act=reset]', el).onclick = reset;
  $('[data-act=show]', el).onclick = function () {
    stopTimer();
    if (mode === 'type') $$('[data-in]', panel).forEach(function (i) { var th = w.zones[+i.dataset.in][4]; i.value = th + (LBL_EN[th] ? ' / ' + en(th) : ''); i.classList.add('ok'); });
    else { if (!Object.keys(label).length) drawPanel(); w.zones.forEach(function (z, j) { placed[j] = String(j); }); paint(); }
    zones.forEach(function (z) { z.classList.add('ok'); }); fb.className = 'fb ok'; fb.innerHTML = '📌 เฉลย: ' + esc(w.e || '') + (lblHasEN(w) ? gloss() : '');
  };
  drawPanel();
}
function orderWidget(el, w) {
  var cur = shuffle(w.items.map(function (_, j) { return j; }));
  if (cur.join() === w.items.map(function (_, j) { return j; }).join()) cur.reverse();
  var box = $('.ord', el), fb = $('.fb', el);
  var draw = function (mark) { box.innerHTML = cur.map(function (j, pos) { return '<div class="it ' + (mark ? (j === pos ? 'ok' : 'no') : '') + '"><b class="mitr">' + (pos + 1) + '</b><span>' + esc(w.items[j]) + '</span><button data-m="' + pos + ',-1" aria-label="เลื่อนขึ้น" ' + (pos ? '' : 'disabled') + '>▲</button><button data-m="' + pos + ',1" aria-label="เลื่อนลง" ' + (pos < cur.length - 1 ? '' : 'disabled') + '>▼</button></div>'; }).join('');
    $$('[data-m]', box).forEach(function (b) { b.onclick = function () { var m = b.dataset.m.split(',').map(Number), a = m[0], c = a + m[1]; var t = cur[a]; cur[a] = cur[c]; cur[c] = t; draw(); fb.classList.add('hide'); }; }); };
  $('[data-act=check]', el).onclick = function () { var ok = cur.every(function (j, pos) { return j === pos; }); draw(true); fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.innerHTML = ok ? '🎉 เรียงถูกต้อง! ' + esc(w.e || '') : 'ยังไม่ถูก ช่องสีแดงอยู่ผิดตำแหน่ง ลองอีกครั้ง'; if (ok) cheer(); else sfx('bad'); };
  $('[data-act=show]', el).onclick = function () { cur = w.items.map(function (_, j) { return j; }); draw(true); fb.className = 'fb ok'; fb.innerHTML = '📌 ' + esc(w.e || ''); };
  draw();
}
function zoom(src) {
  var lb = document.createElement('div'); lb.id = 'lb'; var s = 1;
  lb.innerHTML = '<div class="sc"><img src="' + esc(src) + '" alt=""></div><div class="bar2"><button data-z="-1">－</button><button data-z="0">พอดีจอ</button><button data-z="1">＋</button><button data-z="x">✕ ปิด</button></div>';
  document.body.appendChild(lb);
  var img = $('img', lb), fit = function () { img.style.width = (window.innerWidth * s) + 'px'; };
  img.onload = fit; fit();
  $$('[data-z]', lb).forEach(function (b) { b.onclick = function () { var z = b.dataset.z; if (z === 'x') return lb.remove(); s = z === '0' ? 1 : Math.max(1, Math.min(4, s + Number(z) * 0.5)); fit(); }; });
  var esc_ = function (e) { if (e.key === 'Escape') { lb.remove(); document.removeEventListener('keydown', esc_); } }; document.addEventListener('keydown', esc_);
}

/* ---------------- sims ---------------- */
function stat(l, v, c) { return '<div class="sst"><small>' + l + '</small><b style="color:' + (c || 'var(--brand)') + '">' + v + '</b></div>'; }
/* ภาพประกอบโจทย์: [[img:path]] ในข้อความคำถาม → แสดงภาพในทุกหน้าที่มีโจทย์ */
function qFix(root) {
  $$('.q', root || document).forEach(function (el) {
    if (el.innerHTML.indexOf('[[img:') < 0) return;
    el.innerHTML = el.innerHTML.replace(/\s*\[\[img:([^\]\s]+)\]\]/g, function (m, src) { return '<span class="qfig"><img src="' + src + '" alt="ภาพหรือตารางประกอบโจทย์"><button class="zoombtn" data-zoom="' + src + '">🔍 ขยาย</button></span>'; });
    $$('[data-zoom]', el).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); zoom(b.dataset.zoom); }; });
  });
}
function qStrip(t) { return String(t || '').replace(/\s*\[\[img:[^\]]+\]\]/g, ''); }
try { new MutationObserver(function () { qFix(); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
function rich(t) { return esc(t || '').replace(/&lt;(\/?)(b|i|sub|sup)&gt;/g, '<$1$2>').replace(/\n/g, '<br>'); }
(function () {
  var act = 0; document.addEventListener('click', function () { act = Date.now(); }, true); document.addEventListener('change', function () { act = Date.now(); }, true);
  try { new MutationObserver(function (ms) {
    if (Date.now() - act > 700 || Date.now() - SFX.last < 400) return;
    var ok = 0, bad = 0;
    ms.forEach(function (m) { var list = m.type === 'attributes' ? [m.target] : Array.prototype.slice.call(m.addedNodes);
      list.forEach(function (n) { if (!n.querySelectorAll) return; var all = [n].concat(Array.prototype.slice.call(n.querySelectorAll('.fb')));
        all.forEach(function (x) { if (!x.classList || !x.classList.contains('fb') || x.classList.contains('hide') || !x.closest('.sim,[data-w]')) return; if (x.classList.contains('bad')) bad++; else if (x.classList.contains('ok')) ok++; }); }); });
    if (ok + bad && ok + bad <= 3) sfx(bad ? 'bad' : 'ok');
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (e) {}
})();
var SIMS = {
  meancenter: function (el) {
    el.innerHTML = '<span class="wtag">🧪 จำลอง</span><h3>ค่าศูนย์กลางเฉลี่ย (mean center) และดัชนีระยะใกล้เคียง (R<sub>n</sub>)</h3><div class="o"></div>';
    var H = [['A', 1, 5, 10], ['B', 3, 9, 8], ['C', 5, 4, 12], ['D', 8, 2, 19], ['E', 7, 5, 7], ['F', 2, 6, 15], ['G', 4, 6, 11]], st = { far: 0 };
    var f = function () {
      var P = H.map(function (h) { return h.slice(); }); if (st.far) P.push(['Z (ห่างไกล)', 9, 10, 30]);
      var n = P.length, sx = 0, sy = 0, sw = 0, wx = 0, wy = 0;
      P.forEach(function (p) { sx += p[1]; sy += p[2]; sw += p[3]; wx += p[1] * p[3]; wy += p[2] * p[3]; });
      var mx = sx / n, my = sy / n, Wx = wx / sw, Wy = wy / sw;
      var s2 = 0; P.forEach(function (p) { s2 += (p[1] * p[1] + p[2] * p[2]); });
      var sdd = Math.sqrt(P.reduce(function (a, p) { return a + p[1] * p[1]; }, 0) / n - mx * mx + P.reduce(function (a, p) { return a + p[2] * p[2]; }, 0) / n - my * my);
      var dmin = P.map(function (p) { var m = 1e9; P.forEach(function (q) { if (q !== p) { var d = Math.hypot(p[1] - q[1], p[2] - q[2]); if (d < m) m = d; } }); return m; });
      var dO = dmin.reduce(function (a, b) { return a + b; }, 0) / n, A = 10 * 10, dE = 0.5 / Math.sqrt(n / A), R = dO / dE;
      var X = function (v) { return 25 + v * 25; }, Y = function (v) { return 265 - v * 25; };
      var grid = ''; for (var i = 0; i <= 10; i++) grid += '<line x1="' + X(i) + '" y1="' + Y(0) + '" x2="' + X(i) + '" y2="' + Y(10) + '" stroke="#e2e8f0"/><line x1="' + X(0) + '" y1="' + Y(i) + '" x2="' + X(10) + '" y2="' + Y(i) + '" stroke="#e2e8f0"/>';
      $('.o', el).innerHTML = '<svg viewBox="0 0 290 285" style="width:100%;max-width:360px;display:block;margin:auto;background:#f8fafc;border-radius:10px">' + grid +
        P.map(function (p) { return '<circle cx="' + X(p[1]) + '" cy="' + Y(p[2]) + '" r="' + (3 + p[3] / 4) + '" fill="rgba(220,38,38,.35)" stroke="#dc2626"/><text x="' + (X(p[1]) + 6) + '" y="' + (Y(p[2]) - 6) + '" font-size="10">' + p[0].charAt(0) + '</text>'; }).join('') +
        '<text x="' + (X(mx) - 6) + '" y="' + (Y(my) + 5) + '" font-size="15" fill="#16a34a">▲</text><text x="' + (X(Wx) - 6) + '" y="' + (Y(Wy) + 5) + '" font-size="15" fill="#d97706">★</text></svg>' +
        '<div class="small">วงกลมใหญ่ = ผู้ป่วยมาก (น้ำหนัก w) • ▲ ไม่ถ่วงน้ำหนัก • ★ ถ่วงน้ำหนักด้วยจำนวนผู้ป่วย</div>' +
        '<label class="small"><input type="checkbox" ' + (st.far ? 'checked' : '') + '> เพิ่มโรงพยาบาล Z ที่อยู่ห่างไกล (9,10) ผู้ป่วย 30 คน</label>' +
        '<div class="w">▲ x̄ = Σx/n = ' + sx + '/' + n + ' = <b>' + mx.toFixed(2) + '</b>, ȳ = ' + sy + '/' + n + ' = <b>' + my.toFixed(2) + '</b><br>★ x̄<sub>w</sub> = Σxw/Σw = ' + wx + '/' + sw + ' = <b>' + Wx.toFixed(2) + '</b>, ȳ<sub>w</sub> = ' + wy + '/' + sw + ' = <b>' + Wy.toFixed(2) + '</b>' +
        '<br>ส่วนเบี่ยงเบนระยะทางมาตรฐาน SD = <b>' + sdd.toFixed(2) + '</b> หน่วย' +
        '<br>R<sub>n</sub> = d̄<sub>o</sub> ÷ (½√(A/n)) = ' + dO.toFixed(2) + ' ÷ ' + dE.toFixed(2) + ' = <b>' + R.toFixed(2) + '</b> (พื้นที่ 10×10) → ' + (R < 0.7 ? 'เกาะกลุ่ม' : R < 1.3 ? 'ใกล้เคียงแบบสุ่ม' : 'ค่อนข้างกระจายสม่ำเสมอ') +
        '<div class="small">Rn: 0 = เกาะกลุ่มสมบูรณ์ • 1 = สุ่ม • 2.149 = กระจายสม่ำเสมอ (หกเหลี่ยม) • จุดห่างไกลดึง mean center ออกไป → ถ้าไม่ต้องการอิทธิพลค่าสุดโต่งใช้ median center (2568 ข้อ 136)</div></div>';
      $('input', el).onchange = function () { st.far = this.checked ? 1 : 0; f(); };
    };
    f();
  },
  lqcalc: function (el) {
    el.innerHTML = '<span class="wtag">🧪 จำลอง</span><h3>คำนวณผลหารที่ตั้ง (LQ)</h3><div class="o"></div>';
    var st = { xi: 415528, x: 2118725, yi: 741957, y: 8035626 };
    var f = function () {
      var lq = (st.xi / st.x) / (st.yi / st.y);
      var inp = function (k, l) { return '<div class="small">' + l + '<input type="number" data-k="' + k + '" value="' + st[k] + '" style="width:100%"></div>'; };
      $('.o', el).innerHTML = '<div class="chips"><button class="btn btn-sm btn-ghost" data-p="1">อสังหาฯ กรุงเทพฯ (ตาราง 7.8)</button> <button class="btn btn-sm btn-ghost" data-p="2">เกษตร กรุงเทพฯ</button> <button class="btn btn-sm btn-ghost" data-p="3">ประมงจังหวัด A (LQ 2.5)</button></div>' +
        inp('xi', 'X<sub>i</sub> สาขา i ของท้องถิ่น') + inp('x', 'X ทุกสาขาของท้องถิ่น') + inp('yi', 'Y<sub>i</sub> สาขา i ของภูมิภาค/ประเทศ') + inp('y', 'Y ทุกสาขาของภูมิภาค/ประเทศ') +
        '<div class="w">LQ = (X<sub>i</sub>/X) ÷ (Y<sub>i</sub>/Y) = ' + (st.xi / st.x * 100).toFixed(2) + '% ÷ ' + (st.yi / st.y * 100).toFixed(2) + '% = <b style="font-size:1.3em">' + lq.toFixed(2) + '</b><div>' +
        (Math.abs(lq - 1) < 0.05 ? '≈ 1 → ชำนาญเท่าภูมิภาค/ประเทศ พอบริโภคในท้องถิ่น ไม่เหลือส่งออก' : lq > 1 ? '> 1 → ชำนาญมากกว่า พอบริโภคและ<b>เหลือส่งออก</b> (สาขาพื้นฐาน)' : '< 1 → ชำนาญน้อยกว่า <b>ไม่พอบริโภค ต้องนำเข้า</b>') + '</div></div>';
      $$('[data-k]', el).forEach(function (i) { i.onchange = function () { st[i.dataset.k] = +i.value || 1; f(); }; });
      $$('[data-p]', el).forEach(function (b) { b.onclick = function () { var p = { 1: [415528, 2118725, 741957, 8035626], 2: [1828, 2118725, 1168409, 8035626], 3: [50, 100, 20, 100] }[b.dataset.p]; st = { xi: p[0], x: p[1], yi: p[2], y: p[3] }; f(); }; });
    };
    f();
  },
  lorenz: function (el) {
    el.innerHTML = '<span class="wtag">🧪 จำลอง</span><h3>สร้างเส้นโค้งลอเรนซ์ (Lorenz curve)</h3><div class="o"></div>';
    var D = {
      th: { n: 'รายได้ประชากรรายภาค (ตาราง 7.4)', r: [['ตะวันออกเฉียงเหนือ', 22522, 904119], ['เหนือ', 12037, 759400], ['ใต้', 9024, 846611], ['ตะวันตก', 3623, 350372], ['กลาง', 3008, 611413], ['กรุงเทพฯและปริมณฑล', 11377, 3576798], ['ตะวันออก', 4450, 1444598]] },
      eq: { n: 'สมมติ: กระจายสม่ำเสมอ', r: [['A', 100, 1000], ['B', 200, 2000], ['C', 300, 3000], ['D', 400, 4000]] },
      cc: { n: 'สมมติ: กระจุกตัวมาก', r: [['A', 400, 200], ['B', 300, 300], ['C', 200, 500], ['D', 100, 9000]] }
    }, st = { k: 'th' };
    var f = function () {
      var r = D[st.k].r.map(function (a) { return a.concat([a[2] / a[1]]); }).sort(function (a, b) { return a[3] - b[3]; });
      var sx = 0, sy = 0; r.forEach(function (a) { sx += a[1]; sy += a[2]; });
      var cx = 0, cy = 0, pts = [[0, 0]], rows = '';
      r.forEach(function (a) { cx += a[1] / sx * 100; cy += a[2] / sy * 100; pts.push([cx, cy]); rows += '<tr><td>' + a[0] + '</td><td>' + (a[1] / sx * 100).toFixed(1) + '</td><td>' + (a[2] / sy * 100).toFixed(1) + '</td><td>' + cx.toFixed(1) + '</td><td>' + cy.toFixed(1) + '</td></tr>'; });
      var area = 0; for (var i = 1; i < pts.length; i++) area += (pts[i][0] - pts[i - 1][0]) * (pts[i][1] + pts[i - 1][1]) / 2;
      var g = (5000 - area) / 5000, X = function (v) { return 30 + v * 2.2; }, Y = function (v) { return 240 - v * 2.2; };
      $('.o', el).innerHTML = '<div class="chips">' + Object.keys(D).map(function (k) { return '<button class="btn btn-sm ' + (st.k === k ? '' : 'btn-ghost') + '" data-k="' + k + '">' + D[k].n + '</button>'; }).join(' ') + '</div>' +
        '<svg viewBox="0 0 270 260" style="width:100%;max-width:360px;display:block;margin:6px auto;background:#f8fafc;border-radius:10px">' +
        '<line x1="30" y1="240" x2="250" y2="240" stroke="#334155"/><line x1="30" y1="240" x2="30" y2="20" stroke="#334155"/>' +
        '<line x1="30" y1="240" x2="250" y2="20" stroke="#dc2626" stroke-dasharray="4"/><text x="150" y="110" font-size="9" fill="#dc2626" transform="rotate(-45 150 110)">even distribution line</text>' +
        '<polyline fill="rgba(37,99,235,.12)" stroke="#2563eb" stroke-width="2.5" points="' + pts.map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' ') + ' 250,240"/>' +
        pts.map(function (p) { return '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="3" fill="#2563eb"/>'; }).join('') +
        '<text x="140" y="256" font-size="9" text-anchor="middle">ร้อยละสะสม X (ประชากร)</text><text x="10" y="130" font-size="9" transform="rotate(-90 10 130)" text-anchor="middle">ร้อยละสะสม Y</text></svg>' +
        '<table class="small" style="width:100%"><tr><th>เรียงตาม Y/X น้อย→มาก</th><th>%X</th><th>%Y</th><th>CX</th><th>CY</th></tr>' + rows + '</table>' +
        '<div class="w">ดัชนีความไม่เท่าเทียม (พื้นที่ระหว่างเส้นทแยงกับเส้นโค้ง ÷ พื้นที่สามเหลี่ยม) ≈ <b>' + g.toFixed(2) + '</b><div class="small">ใกล้เส้นทแยงมุม 45° = กระจายสม่ำเสมอ • ห่างเส้นทแยงมาก = กระจุกตัว (localized)</div></div>';
      $$('[data-k]', el).forEach(function (b) { b.onclick = function () { st.k = b.dataset.k; f(); }; });
    };
    f();
  },
  tally: function (el) {
    el.innerHTML = '<span class="wtag">🧪 จำลอง</span><h3>แบบแจงนับ (tally chart) — นับยานพาหนะที่ผ่านจุดสำรวจ</h3><div class="o"></div>';
    var T = ['รถยนต์', 'รถประจำทาง', 'รถตู้', 'รถบรรทุก', 'จักรยานยนต์', 'จักรยาน'], st = { c: [0, 0, 0, 0, 0, 0] };
    var mark = function (n) { var s = ''; for (var i = 0; i < Math.floor(n / 5); i++) s += '<span style="text-decoration:line-through;letter-spacing:1px">||||</span> '; s += '||||'.slice(0, n % 5); return s || '–'; };
    var f = function () {
      var tot = st.c.reduce(function (a, b) { return a + b; }, 0), mx = Math.max.apply(null, st.c.concat([1]));
      $('.o', el).innerHTML = '<div class="chips">' + T.map(function (t, i) { return '<button class="btn btn-sm btn-ghost" data-i="' + i + '">+ ' + t + '</button>'; }).join(' ') + ' <button class="btn btn-sm" data-a="1">🚦 ปล่อยรถ 10 คัน</button> <button class="btn btn-sm btn-ghost" data-z="1">ล้าง</button></div>' +
        '<table style="width:100%;margin-top:6px;font-size:14px"><tr><th style="text-align:left">ประเภท</th><th style="text-align:left">ขีดแจงนับ</th><th>รวม</th><th style="width:35%">กราฟแท่ง</th></tr>' +
        T.map(function (t, i) { return '<tr><td>' + t + '</td><td style="font-family:monospace">' + mark(st.c[i]) + '</td><td style="text-align:center">' + st.c[i] + '</td><td><div style="background:#60a5fa;height:12px;border-radius:4px;width:' + (st.c[i] / mx * 100) + '%"></div></td></tr>'; }).join('') +
        '<tr><td><b>รวม</b></td><td></td><td style="text-align:center"><b>' + tot + '</b></td><td></td></tr></table>' +
        '<div class="w small">ขีด 1 เส้นต่อ 1 คัน ครบ 5 ขีดให้ขีดทับเป็นกลุ่ม → นับรวมได้เร็ว • ข้อมูลที่ได้เป็น<b>ข้อมูลปฐมภูมิเชิงปริมาณแบบไม่ต่อเนื่อง</b> นำเสนอเป็นกราฟแท่งได้ทันที • ต้องบันทึกวัน เวลา สถานที่ ทิศทาง ผู้บันทึก (ภาพที่ 6.14)</div>';
      $$('[data-i]', el).forEach(function (b) { b.onclick = function () { st.c[+b.dataset.i]++; f(); }; });
      $('[data-a]', el).onclick = function () { var w = [40, 18, 13, 1, 30, 3]; for (var k = 0; k < 10; k++) { var r = Math.random() * 105, j = 0; while (r > w[j]) { r -= w[j]; j++; } st.c[Math.min(j, 5)]++; } f(); };
      $('[data-z]', el).onclick = function () { st.c = [0, 0, 0, 0, 0, 0]; f(); };
    };
    f();
  },
  sampling: function (el) {
    el.innerHTML = '<span class="wtag">🧪 จำลอง</span><h3>เลือกตัวอย่าง 10 ครัวเรือนจาก 100 ครัวเรือน</h3><div class="o"></div>';
    var G = []; for (var i = 0; i < 100; i++) G.push(i < 10 ? 2 : i < 40 ? 1 : 0); // 0 รายได้ต่ำ 60, 1 กลาง 30, 2 สูง 10
    var seed = 3, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    var pos = shuffle(G.map(function (_, i) { return i; })); // ตำแหน่งบ้านบนตาราง
    var st = { m: 'random', sel: [] };
    var pick = function () {
      var ids = G.map(function (_, i) { return i; });
      if (st.m === 'random') st.sel = shuffle(ids).slice(0, 10);
      else if (st.m === 'system') { var s0 = Math.floor(rnd() * 10); st.sel = []; for (var k = 0; k < 10; k++) st.sel.push(pos[s0 + k * 10]); }
      else if (st.m === 'strat') { st.sel = []; [[0, 6], [1, 3], [2, 1]].forEach(function (c) { st.sel = st.sel.concat(shuffle(ids.filter(function (i) { return G[i] === c[0]; })).slice(0, c[1])); }); }
      else { var row = Math.floor(rnd() * 10); st.sel = pos.slice(row * 10, row * 10 + 10); }
    };
    var name = { random: 'สุ่มอย่างง่าย (simple random)', system: 'มีระบบ (systematic) ทุกหลังที่ 10', strat: 'แบ่งเป็นชั้นอย่างมีสัดส่วน (stratified)', cluster: 'กลุ่มพื้นที่ (cluster) เลือกทั้งแถว/หมู่บ้าน' };
    var f = function () {
      var cnt = [0, 0, 0]; st.sel.forEach(function (i) { cnt[G[i]]++; });
      var col = ['#94a3b8', '#60a5fa', '#f59e0b'];
      var cells = ''; pos.forEach(function (id, p) { var on = st.sel.indexOf(id) >= 0; cells += '<rect x="' + (p % 10 * 26 + 3) + '" y="' + (Math.floor(p / 10) * 18 + 3) + '" width="22" height="14" rx="3" fill="' + col[G[id]] + '" stroke="' + (on ? '#dc2626' : 'none') + '" stroke-width="3"/>'; });
      $('.o', el).innerHTML = '<div class="chips">' + Object.keys(name).map(function (k) { return '<button class="btn btn-sm ' + (st.m === k ? '' : 'btn-ghost') + '" data-m="' + k + '">' + name[k].split(' (')[0] + '</button>'; }).join(' ') + ' <button class="btn btn-sm btn-ghost" data-r="1">🎲 สุ่มใหม่</button></div>' +
        '<svg viewBox="0 0 266 186" style="width:100%;max-width:380px;display:block;margin:6px auto">' + cells + '</svg>' +
        '<div class="small">⬜ รายได้ต่ำ 60 • 🟦 กลาง 30 • 🟧 สูง 10 • กรอบแดง = ตัวอย่าง</div>' +
        '<div class="w"><b>' + name[st.m] + '</b><div>ได้ตัวอย่าง: ต่ำ ' + cnt[0] + ' • กลาง ' + cnt[1] + ' • สูง ' + cnt[2] + ' (สัดส่วนจริง 6 : 3 : 1)</div>' +
        '<div class="small">' + ({ random: 'ทุกหน่วยมีโอกาสเท่ากัน แต่อาจไม่ครอบคลุมทุกกลุ่ม', system: 'ง่าย สะดวก แต่ถ้าช่วงชั้นตรงกับรูปแบบประชากรจะเอนเอียง', strat: 'ทุกชั้นมีตัวแทนตามสัดส่วน เหมาะเมื่อสัดส่วนกลุ่มต่างกันชัดเจน', cluster: 'ประหยัดเวลาและค่าใช้จ่าย เหมาะประชากรจำนวนมาก กระจายกว้าง' })[st.m] + '</div></div>' +
        '<div class="small muted">2567 ข้อ 137, 139 • 2568 ข้อ 146 • 2569 ข้อ 141</div>';
      $$('[data-m]', el).forEach(function (b) { b.onclick = function () { st.m = b.dataset.m; pick(); f(); }; });
      $('[data-r]', el).onclick = function () { pick(); f(); };
    };
    pick(); f();
  },
  gpsfix: function (el) {
    el.innerHTML = '<span class="wtag">🧪 จำลอง</span><h3>trilateration และการแปลงพิกัด DMS → DD</h3><div class="o"></div>';
    var S = [[60, 50], [240, 45], [150, 175]], R = [150, 118];
    var st = { e: 0, d: 21, m: 16, s: 35.5 };
    var f = function () {
      var r = S.map(function (p) { var dx = p[0] - R[0], dy = p[1] - R[1]; return Math.sqrt(dx * dx + dy * dy) + st.e * 25; });
      var dd = st.d + st.m / 60 + st.s / 3600;
      $('.o', el).innerHTML = '<svg viewBox="0 0 300 220" style="width:100%;max-width:400px;display:block;margin:auto;background:#f8fafc;border-radius:10px">' +
        S.map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r[i] + '" fill="none" stroke="' + ['#2563eb', '#16a34a', '#d97706'][i] + '" stroke-width="2"/><text x="' + (p[0] - 8) + '" y="' + (p[1] + 5) + '" font-size="15">🛰️</text>'; }).join('') +
        '<circle cx="' + R[0] + '" cy="' + R[1] + '" r="4" fill="#dc2626"/></svg>' +
        '<div class="small">นาฬิกาเครื่องรับคลาดเคลื่อน <b>' + st.e + '</b> หน่วย<input type="range" min="0" max="2" step="0.5" value="' + st.e + '" style="width:100%"></div>' +
        '<div class="w">' + (st.e === 0 ? '✅ วงกลม 3 วงตัดกันที่จุดเดียว = ตำแหน่ง x,y ของเครื่องรับ (ดาวเทียมดวงที่ 4 ให้ค่า z)' : '⚠️ นาฬิกาไม่ตรง → รัศมีทุกวงใหญ่เกินจริง วงกลมไม่ตัดที่จุดเดียว ต้องปรับลดรัศมีเท่า ๆ กัน (ภาพที่ 5.6)') + '<div>ระยะทาง = ความเร็วแสง × เวลาที่สัญญาณเดินทาง</div></div>' +
        '<div class="w"><b>แปลง DMS → DD</b><div class="small"><input type="number" data-k="d" value="' + st.d + '" style="width:60px">° <input type="number" data-k="m" value="' + st.m + '" style="width:60px">′ <input type="number" step="0.1" data-k="s" value="' + st.s + '" style="width:70px">″</div>' +
        '<div>DD = ' + st.d + ' + ' + st.m + '/60 + ' + st.s + '/3,600 = <b>' + dd.toFixed(4) + '°</b></div></div>' +
        '<div class="small muted">2567 ข้อ 128 (trilateration) • 2569 ข้อ 149 (ความเร็วแสง × เวลา) • 2567 ข้อ 138 (21°16′35.5″ = 21.2765°)</div>';
      var g = $('input[type=range]', el); g.onchange = function () { st.e = +g.value; f(); };
      $$('input[data-k]', el).forEach(function (i) { i.onchange = function () { var v = parseFloat(i.value); if (!isNaN(v)) { st[i.dataset.k] = v; f(); } }; });
    };
    f();
  },
  gisbuffer: function (el) {
    el.innerHTML = '<span class="wtag">🧪 จำลอง</span><h3>buffer + intersect: บ้านที่ได้รับผลกระทบจากเสียงสนามบิน</h3><div class="o"></div>';
    var H = [], s = 7; for (var i = 0; i < 40; i++) { s = (s * 9301 + 49297) % 233280; var x = 10 + s / 233280 * 280; s = (s * 9301 + 49297) % 233280; H.push([x, 10 + s / 233280 * 180]); }
    var st = { r: 5, ax: 150, ay: 100 };
    var f = function () {
      var px = st.r * 12, inn = H.filter(function (h) { var dx = h[0] - st.ax, dy = h[1] - st.ay; return Math.sqrt(dx * dx + dy * dy) <= px; });
      $('.o', el).innerHTML = '<svg viewBox="0 0 300 200" style="width:100%;max-width:420px;display:block;margin:auto;background:#f0fdf4;border-radius:10px;cursor:crosshair">' +
        '<circle cx="' + st.ax + '" cy="' + st.ay + '" r="' + px + '" fill="#fecaca" fill-opacity=".55" stroke="#dc2626" stroke-dasharray="4"/>' +
        H.map(function (h) { var dx = h[0] - st.ax, dy = h[1] - st.ay, d = Math.sqrt(dx * dx + dy * dy) <= px; return '<rect x="' + (h[0] - 3) + '" y="' + (h[1] - 3) + '" width="6" height="6" fill="' + (d ? '#dc2626' : '#64748b') + '"/>'; }).join('') +
        '<text x="' + (st.ax - 7) + '" y="' + (st.ay + 6) + '" font-size="16">✈️</text><text x="6" y="194" font-size="9" fill="#475569">มาตราส่วนสมมติ • แตะแผนที่เพื่อย้ายสนามบิน</text></svg>' +
        '<div class="small">รัศมี buffer <b>' + st.r + ' กม.</b><input type="range" min="1" max="10" value="' + st.r + '" style="width:100%"></div>' +
        '<div class="w"><div>① <b>buffer</b> จุดสนามบิน ' + st.r + ' กม. → ได้ชั้นข้อมูลพื้นที่วงกลม</div><div>② <b>intersect</b> กับชั้นข้อมูลบ้าน → บ้านในรัศมี <b>' + inn.length + ' หลัง</b> จาก ' + H.length + ' หลัง</div></div>' +
        '<div class="small muted">buffer = สร้างแนวกันชนรอบจุด/เส้น/พื้นที่ตามระยะ • intersect = เก็บเฉพาะส่วนที่ซ้อนทับ • 2569 ข้อ 146 • 2567 ข้อ 127 (buffer แนวถนนหาพื้นที่เวนคืน)</div>';
      var r = $('input', el); r.onchange = function () { st.r = +r.value; f(); };
      var sv = $('svg', el); sv.onclick = function (e) { var b = sv.getBoundingClientRect(); st.ax = Math.round((e.clientX - b.left) / b.width * 300); st.ay = Math.round((e.clientY - b.top) / b.height * 200); f(); };
    };
    f();
  },
  composite: function (el) {
    el.innerHTML = '<span class="wtag">🧪 จำลอง</span><h3>ภาพสีผสม: เลือกแบนด์ใส่แม่สี R G B</h3><div class="o"></div>';
    var B = ['', 'B1 น้ำเงิน', 'B2 เขียว', 'B3 แดง', 'B4 อินฟราเรดใกล้', 'B5 อินฟราเรดคลื่นสั้น'];
    var cls = [['🌳 ป่า/พืช', [4, 10, 5, 45, 22]], ['💧 น้ำ', [9, 8, 5, 2, 1]], ['🏙️ เมือง', [14, 16, 18, 22, 25]], ['🟫 ดินโล่ง', [10, 15, 22, 28, 35]], ['🔥 พื้นที่ไฟไหม้', [5, 6, 7, 8, 12]]];
    var mx = [14, 16, 22, 45, 35];
    var st = { r: 4, g: 5, b: 3 };
    var f = function () {
      var sel = function (k) { return '<select data-k="' + k + '">' + [1, 2, 3, 4, 5].map(function (i) { return '<option value="' + i + '"' + (st[k] === i ? ' selected' : '') + '>' + B[i] + '</option>'; }).join('') + '</select>'; };
      var c = function (v, i) { return Math.min(255, Math.round(v[i - 1] / mx[i - 1] * 235)); };
      var name = st.r === 3 && st.g === 2 && st.b === 1 ? 'ภาพสีผสมจริง (RGB 321)' : (st.r === 4 || st.g === 4 || st.b === 4 || st.r === 5 || st.g === 5 || st.b === 5) ? 'ภาพสีผสมเท็จ (RGB ' + st.r + st.g + st.b + ')' : 'ภาพสีผสม RGB ' + st.r + st.g + st.b;
      $('.o', el).innerHTML = '<div class="small">🔴 R ' + sel('r') + '</div><div class="small">🟢 G ' + sel('g') + '</div><div class="small">🔵 B ' + sel('b') + '</div>' +
        '<div class="chips" style="margin:6px 0"><button class="btn btn-sm btn-ghost" data-p="321">สีจริง 321</button> <button class="btn btn-sm btn-ghost" data-p="432">สีเท็จ 432</button> <button class="btn btn-sm btn-ghost" data-p="453">สีเท็จ 453</button></div>' +
        '<div class="w"><b>' + name + '</b>' + cls.map(function (x) { var v = x[1]; return '<div style="display:flex;align-items:center;gap:8px;margin-top:4px"><span style="display:inline-block;width:46px;height:24px;border-radius:6px;background:rgb(' + c(v, st.r) + ',' + c(v, st.g) + ',' + c(v, st.b) + ')"></span>' + x[0] + '</div>'; }).join('') + '</div>' +
        '<div class="small muted">แบนด์ตามแบบ Landsat 5 TM • ค่าสะท้อนโดยประมาณ • ใส่ NIR ไว้ที่สีแดง → พืชเป็นสีแดง (ตารางที่ 3.6: ป่าไม้ RGB 453 = ส้มแดง • อ่างเก็บน้ำ = ดำ) • 2567 ข้อ 134 • 2569 ข้อ 137</div>';
      $$('select', el).forEach(function (s) { s.onchange = function () { st[s.dataset.k] = +s.value; f(); }; });
      $$('[data-p]', el).forEach(function (b) { b.onclick = function () { var p = b.dataset.p; st = { r: +p[0], g: +p[1], b: +p[2] }; f(); }; });
    };
    f();
  },
  specsig: function (el) {
    el.innerHTML = '<span class="wtag">🧪 จำลอง</span><h3>ลักษณะบ่งชี้เชิงสเปกตรัม: พืช ดิน น้ำ</h3><div class="o"></div>';
    var C = { veg: [[0.4, 5], [0.45, 4], [0.54, 12], [0.6, 7], [0.67, 4], [0.72, 30], [0.8, 48], [1.3, 45], [1.45, 22], [1.65, 33], [1.9, 10], [2.2, 20], [2.4, 12]],
      soil: [[0.4, 8], [0.5, 12], [0.6, 18], [0.8, 26], [1.0, 30], [1.3, 35], [1.45, 30], [1.6, 38], [1.9, 30], [2.2, 38], [2.4, 33]],
      water: [[0.4, 9], [0.5, 8], [0.6, 5], [0.7, 2], [0.8, 1], [1.0, 0], [2.4, 0]] };
    var at = function (a, x) { for (var i = 1; i < a.length; i++) if (x <= a[i][0]) { var p = a[i - 1], q = a[i]; return p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); } return a[a.length - 1][1]; };
    var st = { w: 0.85 };
    var band = function (w) { return w < 0.5 ? 'สีน้ำเงิน (0.4–0.5)' : w < 0.6 ? 'สีเขียว (0.5–0.6)' : w < 0.7 ? 'สีแดง (0.6–0.7)' : w <= 1.3 ? 'อินฟราเรดใกล้ (0.7–1.3)' : 'อินฟราเรดคลื่นสั้น (1.3–3.0)'; };
    var f = function () {
      var path = function (a, col) { return '<polyline fill="none" stroke="' + col + '" stroke-width="2.5" points="' + a.map(function (p) { return (20 + (p[0] - 0.4) * 140) + ',' + (130 - p[1] * 2.2); }).join(' ') + '"/>'; };
      var x = 20 + (st.w - 0.4) * 140, v = at(C.veg, st.w), s = at(C.soil, st.w), wa = at(C.water, st.w);
      var top = [['พืช', v], ['ดิน', s], ['น้ำ', wa]].sort(function (a, b) { return b[1] - a[1]; })[0][0];
      $('.o', el).innerHTML = '<svg viewBox="0 0 310 150" style="width:100%;max-width:420px;display:block;margin:auto;background:#f8fafc;border-radius:10px">' +
        '<rect x="20" y="10" width="14" height="120" fill="#bfdbfe" opacity=".6"/><rect x="34" y="10" width="14" height="120" fill="#bbf7d0" opacity=".6"/><rect x="48" y="10" width="14" height="120" fill="#fecaca" opacity=".6"/>' +
        path(C.veg, '#16a34a') + path(C.soil, '#a16207') + path(C.water, '#2563eb') + '<line x1="' + x + '" y1="8" x2="' + x + '" y2="132" stroke="#dc2626" stroke-dasharray="3"/>' +
        '<text x="20" y="145" font-size="9">0.4</text><text x="76" y="145" font-size="9">0.8</text><text x="146" y="145" font-size="9">1.3</text><text x="230" y="145" font-size="9">1.9</text><text x="290" y="145" font-size="9">2.4 µm</text></svg>' +
        '<input type="range" min="0.4" max="2.4" step="0.01" value="' + st.w + '" style="width:100%">' +
        '<div class="w"><div>ความยาวคลื่น <b>' + st.w.toFixed(2) + ' µm</b> — ' + band(st.w) + '</div><div>🌿 พืช ≈ ' + Math.round(v) + '% • 🟫 ดิน ≈ ' + Math.round(s) + '% • 💧 น้ำ ≈ ' + Math.round(wa) + '%</div><div>สว่างที่สุดในภาพช่วงคลื่นนี้: <b>' + top + '</b></div></div>' +
        '<div class="small muted">ค่าประมาณจากภาพที่ 3.7 • พืช: ดูดกลืนน้ำเงิน (0.45) และแดง (0.67) สะท้อนเขียว (0.54) สะท้อน NIR สูง 40–50% • ดิน: สะท้อนสูงกว่าน้ำและพืชในช่วงตามองเห็น • น้ำ: สะท้อนต่ำทุกช่วง สูงสุดเมื่อ &lt; 0.6 µm</div>';
      var r = $('input', el); r.onchange = function () { st.w = +r.value; f(); };
    };
    f();
  },
  photoscale: function (el) {
    el.innerHTML = '<span class="wtag">🧪 จำลอง</span><h3>มาตราส่วนภาพถ่ายทางอากาศ</h3><div class="o"></div>';
    var st = { f: 152, H: 3000, h: 0, ov: 60, sl: 30 };
    var f = function () {
      var hg = st.H - st.h, S = hg / (st.f / 1000), cov = 0.23 * S, base = cov * (1 - st.ov / 100), gap = cov * (1 - st.sl / 100);
      var sl = function (k, lb, mn, mx, stp, u) { return '<div class="small">' + lb + ' <b>' + st[k].toLocaleString() + ' ' + u + '</b><input type="range" min="' + mn + '" max="' + mx + '" step="' + stp + '" value="' + st[k] + '" data-k="' + k + '" style="width:100%"></div>'; };
      var bw = Math.max(20, Math.min(200, cov / 40));
      $('.o', el).innerHTML = sl('f', 'ความยาวโฟกัส f', 85, 305, 1, 'มม.') + sl('H', 'ความสูงบินจากระดับทะเล H', 500, 10000, 100, 'ม.') + sl('h', 'ความสูงพื้นที่ h', 0, 2000, 50, 'ม.') + sl('ov', 'ส่วนซ้อน (endlap)', 0, 80, 5, '%') + sl('sl', 'ส่วนเกย (sidelap)', 0, 60, 5, '%') +
        '<svg viewBox="0 0 300 120" style="width:100%;max-width:340px;display:block;margin:6px auto"><polygon points="150,10 ' + (150 - bw / 2) + ',100 ' + (150 + bw / 2) + ',100" fill="#bae6fd" opacity=".7"/><circle cx="150" cy="10" r="5" fill="#0f172a"/><rect x="0" y="100" width="300" height="12" fill="#86efac"/><text x="155" y="60" font-size="10">H − h = ' + hg.toLocaleString() + ' ม.</text></svg>' +
        '<div class="w"><div>📐 มาตราส่วน = f ÷ (H − h) = ' + st.f + ' มม. ÷ ' + hg.toLocaleString() + ' ม. = <b>1 : ' + Math.round(S).toLocaleString() + '</b></div>' +
        '<div>🖼️ ภาพ 23 × 23 ซม. ครอบคลุมพื้นดิน ≈ <b>' + (Math.round(cov / 10) / 100).toLocaleString() + ' × ' + (Math.round(cov / 10) / 100).toLocaleString() + ' กม.</b></div>' +
        '<div>✈️ ระยะเลื่อนระหว่างภาพ (air base) ≈ ' + (Math.round(base / 10) / 100) + ' กม. • ระยะห่างแนวบิน ≈ ' + (Math.round(gap / 10) / 100) + ' กม.</div>' +
        '<div>' + (st.ov >= 55 ? '✅ ส่วนซ้อนพอสำหรับมองภาพสามมิติ' : '⚠️ ส่วนซ้อนน้อยกว่า 50–60% มองภาพสามมิติไม่ได้ทั้งภาพ') + ' • ' + (st.sl >= 20 ? '✅ ส่วนเกยกันพื้นที่ขาดหาย' : '⚠️ ส่วนเกยน้อย เสี่ยงพื้นที่ขาดหาย') + '</div></div>' +
        '<div class="small muted">บินสูงขึ้น → ตัวหารมาก มาตราส่วนเล็ก ครอบคลุมกว้าง รายละเอียดน้อย • เลนส์ยาวขึ้น → มาตราส่วนใหญ่ขึ้น • 2567 ข้อ 121–122 • 2568 ข้อ 132 • 2569 ข้อ 130, 132</div>';
      $$('input[data-k]', el).forEach(function (i) { i.onchange = function () { st[i.dataset.k] = +i.value; if (st.h >= st.H) st.h = st.H - 100; f(); }; });
    };
    f();
  },
  utmcalc: function (el) {
    el.innerHTML = '<span class="wtag">🧪 จำลอง</span><h3>เครื่องคิดพิกัด UTM: ระยะทางและทิศทาง</h3><div class="o"></div>';
    var st = { e1: 213000, n1: 1522000, e2: 216000, n2: 1526000 };
    var f = function () {
      var dE = st.e2 - st.e1, dN = st.n2 - st.n1, d = Math.sqrt(dE * dE + dN * dN), az = (Math.atan2(dE, dN) * 180 / Math.PI + 360) % 360;
      var inp = function (k, lb) { return '<label class="small" style="display:inline-block;margin:3px 6px 3px 0">' + lb + ' <input type="number" step="100" data-k="' + k + '" value="' + st[k] + '" style="width:110px"></label>'; };
      var m = Math.max(Math.abs(dE), Math.abs(dN), 1), sc = 80 / m, x1 = 110 - dE * sc / 2, y1 = 110 + dN * sc / 2, x2 = 110 + dE * sc / 2, y2 = 110 - dN * sc / 2;
      $('.o', el).innerHTML = '<div>' + inp('e1', 'จุด 1 E') + inp('n1', 'N') + '</div><div>' + inp('e2', 'จุด 2 E') + inp('n2', 'N') + '</div>' +
        '<svg viewBox="0 0 220 220" style="width:200px;display:block;margin:6px auto;background:#f8fafc;border-radius:10px">' +
        '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y1 + '" stroke="#2563eb" stroke-dasharray="4"/><line x1="' + x2 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#16a34a" stroke-dasharray="4"/>' +
        '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#dc2626" stroke-width="3"/><circle cx="' + x1 + '" cy="' + y1 + '" r="5"/><circle cx="' + x2 + '" cy="' + y2 + '" r="5" fill="#dc2626"/>' +
        '<text x="' + ((x1 + x2) / 2) + '" y="' + (y1 + 14) + '" font-size="11" fill="#2563eb" text-anchor="middle">ΔE ' + dE.toLocaleString() + '</text><text x="' + (x2 + 4) + '" y="' + ((y1 + y2) / 2) + '" font-size="11" fill="#16a34a">ΔN ' + dN.toLocaleString() + '</text></svg>' +
        '<div class="w"><div>ΔE = ' + dE.toLocaleString() + ' ม. • ΔN = ' + dN.toLocaleString() + ' ม.</div><div>📏 ระยะ = √(ΔE² + ΔN²) = <b>' + Math.round(d).toLocaleString() + ' ม.</b> (' + (Math.round(d) / 1000).toLocaleString() + ' กม.)</div><div>🧭 มุมแอซิมัทกริดจากจุด 1 ไปจุด 2 ≈ <b>' + Math.round(az) + '°</b></div><div>🗺️ บนแผนที่ 1:50,000 ห่างกัน ' + (Math.round(d / 500 * 10) / 10) + ' ซม.</div></div>' +
        '<div class="chips"><button class="btn btn-sm btn-ghost" data-p="0">2567 ข้อ 120</button> <button class="btn btn-sm btn-ghost" data-p="1">2568 ข้อ 149</button></div>' +
        '<div class="small muted">ค่า E เพิ่มไปทางตะวันออก ค่า N เพิ่มไปทางเหนือ (หน่วยเมตร) • อ่าน E ก่อน N (Read Right Up) • ตำรา น.15–16</div>';
      $$('input[data-k]', el).forEach(function (i) { i.onchange = function () { var v = parseFloat(i.value); if (!isNaN(v)) { st[i.dataset.k] = v; f(); } }; });
      $$('[data-p]', el).forEach(function (b) { b.onclick = function () { st = b.dataset.p === '0' ? { e1: 213000, n1: 1522000, e2: 216000, n2: 1526000 } : { e1: 794000, n1: 1854000, e2: 800000, n2: 1862000 }; f(); }; });
    };
    f();
  },
  scalecalc: function (el) {
    el.innerHTML = '<span class="wtag">🧪 จำลอง</span><h3>เครื่องคิดมาตราส่วน</h3><div class="o"></div>';
    var st = { d: 50000, m: 7.5 };
    var fmt = function (v) { return (Math.round(v * 1000) / 1000).toLocaleString('th-TH'); };
    var f = function () {
      var cm = st.m * st.d, km = cm / 100000, kind = st.d > 1000000 ? 'มาตราส่วนเล็ก (เล็กกว่า 1:1,000,000)' : (st.d >= 250000 ? 'มาตราส่วนกลาง (1:250,000 – 1:1,000,000)' : 'มาตราส่วนใหญ่ (ใหญ่กว่า 1:250,000)');
      var pen = 0.2 * st.d / 1000;
      $('.o', el).innerHTML = '<div class="small">มาตราส่วน 1 : <input type="number" data-k="d" value="' + st.d + '" min="100" step="100" style="width:120px"></div>' +
        '<div class="chips">' + [4000, 25000, 50000, 100000, 250000, 400000, 1000000].map(function (v) { return '<button class="btn btn-sm btn-ghost' + (v === st.d ? ' on' : '') + '" data-v="' + v + '">1:' + v.toLocaleString() + '</button>'; }).join(' ') + '</div>' +
        '<div class="small" style="margin-top:6px">ระยะบนแผนที่ <input type="number" data-k="m" value="' + st.m + '" step="0.1" style="width:80px"> ซม.</div>' +
        '<div class="w"><div>📏 มาตราส่วนคำพูด: <b>1 ซม. ต่อ ' + (st.d >= 100000 ? fmt(st.d / 100000) + ' กม.' : fmt(st.d / 100) + ' ม.') + '</b></div>' +
        '<div>🗺️ ระยะจริง = ' + st.m + ' × ' + st.d.toLocaleString() + ' = ' + fmt(cm) + ' ซม. = <b>' + fmt(km) + ' กม.</b></div>' +
        '<div>🚗 ขับรถ 60 กม./ชม. ใช้เวลา ≈ <b>' + fmt(km) + ' นาที</b></div>' +
        '<div>🖊️ เส้นปากกา 0.2 มม. กว้างจริง <b>' + fmt(pen) + ' ม.</b></div>' +
        '<div>🏷️ ' + kind + '</div></div>' +
        '<div class="small muted">ระยะจริง = ระยะบนแผนที่ × ตัวหาร • ซม. → กม. หาร 100,000 • ตัวหารยิ่งมาก มาตราส่วนยิ่งเล็ก • 2568 ข้อ 142, 145, 148 • 2569 ข้อ 123–124</div>';
      $$('[data-v]', el).forEach(function (b) { b.onclick = function () { st.d = +b.dataset.v; f(); }; });
      $$('input[data-k]', el).forEach(function (i) { i.onchange = function () { var v = parseFloat(i.value); if (v > 0) { st[i.dataset.k] = v; f(); } }; });
    };
    f();
  },
  azimuth: function (el) {
    el.innerHTML = '<span class="wtag">🧪 จำลอง</span><h3>มุมแอซิมัท มุมแบริง และทิศเหนือ 3 ชนิด</h3><div class="o"></div>';
    var st = { a: 217, mn: 1.35 };
    var f = function () {
      var a = st.a, b, q;
      if (a <= 90) b = 'N ' + a + '° E'; else if (a <= 180) b = 'S ' + (180 - a) + '° E'; else if (a <= 270) b = 'S ' + (a - 180) + '° W'; else b = 'N ' + (360 - a) + '° W';
      q = a < 90 ? 'NE' : a < 180 ? 'SE' : a < 270 ? 'SW' : 'NW';
      var back = (a + 180) % 360, mag = a - st.mn; mag = (mag + 360) % 360;
      var dm = function (x) { var d = Math.floor(x), m = Math.round((x - d) * 60); if (m === 60) { d++; m = 0; } return d + '° ' + m + '′'; };
      var r = a * Math.PI / 180, x = 110 + 85 * Math.sin(r), y = 110 - 85 * Math.cos(r);
      $('.o', el).innerHTML = '<svg viewBox="0 0 220 220" style="width:200px;display:block;margin:auto"><circle cx="110" cy="110" r="90" fill="#f8fafc" stroke="#94a3b8"/>' +
        ['N', 'E', 'S', 'W'].map(function (t, k) { var rr = k * Math.PI / 2; return '<text x="' + (106 + 100 * Math.sin(rr)) + '" y="' + (114 - 100 * Math.cos(rr)) + '" font-size="12" fill="#475569">' + t + '</text>'; }).join('') +
        '<line x1="110" y1="110" x2="110" y2="20" stroke="#0f172a" stroke-width="2"/><line x1="110" y1="110" x2="' + x + '" y2="' + y + '" stroke="#dc2626" stroke-width="3"/><circle cx="110" cy="110" r="4" fill="#0f172a"/></svg>' +
        '<input type="range" min="0" max="359" value="' + a + '" data-k="a" style="width:100%">' +
        '<div class="w"><div>🧭 แอซิมัท (วัดจากเหนือตามเข็มนาฬิกา): <b>' + a + '°</b> (จตุภาค ' + q + ')</div><div>📐 มุมแบริง: <b>' + b + '</b></div><div>↩️ มุมกลับ (back azimuth): <b>' + back + '°</b></div>' +
        '<div style="margin-top:6px">ถ้าทิศเหนือแม่เหล็กอยู่ทาง<b>ตะวันออก</b>ของทิศเหนือจริง <input type="number" step="0.05" value="' + st.mn + '" data-k="mn" style="width:70px">° → แอซิมัทแม่เหล็ก = ' + a + '° − ' + dm(st.mn) + ' = <b>' + dm(mag) + '</b></div></div>' +
        '<div class="small muted">เหนือแม่เหล็กอยู่ตะวันออก → ลบ • อยู่ตะวันตก → บวก • 2567 ข้อ 112 (217°) และข้อ 119 (110° − 1°21′ = 108°39′)</div>';
      $$('[data-k]', el).forEach(function (i) { i.oninput = function () { var v = parseFloat(i.value); if (!isNaN(v)) { st[i.dataset.k] = v; } }; i.onchange = function () { f(); }; });
    };
    f();
  },
};

/* ---------------- games ---------------- */
var GM = null;
function gameView(u, li) {
  var g = u.lessons[li].game; GM = { u: u, li: li, g: g, ok: 0, total: 0, i: 0 };
  var head = '<button class="btn-ghost btn-sm" id="bBack">← แผนที่หน่วย</button><div class="card" style="margin-top:10px"><div class="muted small mitr">🎮 เกม ' + esc(u.code) + '.' + (li + 1) + '</div><h2>' + esc(g.title) + '</h2><div id="gm"></div></div>';
  render(head); $('#bBack').onclick = function () { openUnit(u.code); };
  if (g.type === 'sort') gSort(); else if (g.type === 'match') gMatch(); else if (g.type === 'rockid') gRock(); else gTF();
}
function gSort() {
  var items = shuffle(GM.g.items); GM.total = items.length;
  var draw = function () { if (GM.i >= items.length) return gEnd(); var it = items[GM.i];
    $('#gm').innerHTML = '<div class="small muted">ข้อ ' + (GM.i + 1) + '/' + items.length + ' • ถูก ' + GM.ok + '</div><div class="gcard">' + esc(it[0]) + '</div><div class="gbin">' + GM.g.cats.map(function (c, j) { return '<button data-j="' + j + '">' + esc(c) + '</button>'; }).join('') + '</div><div id="gf"></div>';
    $$('#gm .gbin button').forEach(function (b) { b.onclick = function () { var ok = Number(b.dataset.j) === it[1]; if (ok) { GM.ok++; cheer(); } else sfx('bad'); $$('#gm .gbin button').forEach(function (x) { x.disabled = true; });
      $('#gf').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✔ ถูกต้อง' : '✘ ที่ถูกคือ “' + esc(GM.g.cats[it[1]]) + '”') + '</div><button class="btn" style="margin-top:8px" id="gn">ต่อไป ▶</button>'; $('#gn').onclick = function () { GM.i++; draw(); }; }; }); };
  draw();
}
function gTF() {
  var items = shuffle(GM.g.items); GM.total = items.length;
  var draw = function () { if (GM.i >= items.length) return gEnd(); var it = items[GM.i];
    $('#gm').innerHTML = '<div class="small muted">ข้อ ' + (GM.i + 1) + '/' + items.length + ' • ถูก ' + GM.ok + '</div><div class="gcard">' + esc(it[0]) + '</div><div class="gbin"><button data-v="1">✔ ถูก</button><button data-v="0">✘ ผิด</button></div><div id="gf"></div>';
    $$('#gm .gbin button').forEach(function (b) { b.onclick = function () { var ok = (b.dataset.v === '1') === it[1]; if (ok) { GM.ok++; cheer(); } else sfx('bad'); $$('#gm .gbin button').forEach(function (x) { x.disabled = true; });
      $('#gf').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✔ ถูกต้อง' : '✘ ข้อความนี้ ' + (it[1] ? 'ถูก' : 'ผิด')) + (it[2] ? ' — ' + esc(it[2]) : '') + '</div><button class="btn" style="margin-top:8px" id="gn">ต่อไป ▶</button>'; $('#gn').onclick = function () { GM.i++; draw(); }; }; }); };
  draw();
}
function gMatch() {
  var P = GM.g.pairs, L = shuffle(P.map(function (_, i) { return i; })), R = shuffle(P.map(function (_, i) { return i; })), sel = null, done = {}, err = 0; GM.total = P.length;
  var draw = function () { $('#gm').innerHTML = '<div class="small muted">แตะคำซ้าย แล้วแตะความหมายขวาที่คู่กัน • ผิด ' + err + ' ครั้ง</div><div class="mgrid"><div>' + L.map(function (i) { return '<button style="width:100%;margin:4px 0" class="' + (done[i] ? 'done' : sel === i ? 'sel' : '') + '" data-l="' + i + '">' + esc(P[i][0]) + '</button>'; }).join('') + '</div><div>' + R.map(function (i) { return '<button style="width:100%;margin:4px 0" class="' + (done[i] ? 'done' : '') + '" data-r="' + i + '">' + esc(P[i][1]) + '</button>'; }).join('') + '</div></div>';
    $$('[data-l]').forEach(function (b) { b.onclick = function () { sel = Number(b.dataset.l); draw(); }; });
    $$('[data-r]').forEach(function (b) { b.onclick = function () { if (sel === null) return toast('แตะคำทางซ้ายก่อน'); var r = Number(b.dataset.r); if (r === sel) { done[r] = 1; sel = null; cheer(); if (Object.keys(done).length === P.length) { GM.ok = Math.max(0, P.length - err); return gEnd(); } } else { err++; sfx('bad'); b.classList.add('err'); setTimeout(draw, 350); return; } draw(); }; }); };
  draw();
}
function gRock() {
  var items = shuffle(GM.g.items).slice(0, GM.g.rounds || GM.g.items.length); GM.total = items.length; GM.rock = true;
  var draw = function () { if (GM.i >= items.length) return gEnd(); var it = items[GM.i], f = GM.u.figures[it[0]];
    var opts = shuffle([it[1]].concat(shuffle(GM.g.names.filter(function (n) { return n !== it[1]; })).slice(0, 3)));
    $('#gm').innerHTML = '<div class="small muted">ภาพที่ ' + (GM.i + 1) + '/' + items.length + ' • ถูก ' + GM.ok + '</div><div class="rockimg"><div class="fig"><img src="' + esc(f.src) + '" alt="ภาพหิน"></div><figcaption>ที่มา: ' + esc(f.credit) + '</figcaption></div><div class="q">หินในภาพคือหินอะไร</div>' +
      opts.map(function (o) { return '<button class="opt" data-o="' + esc(o) + '"><b>🪨</b><span>' + esc(o) + '</span></button>'; }).join('') + '<div id="gf"></div>';
    $$('[data-o]').forEach(function (b) { b.onclick = function () { var ok = b.dataset.o === it[1]; if (ok) { GM.ok++; cheer(); } else sfx('bad'); $$('[data-o]').forEach(function (x) { x.disabled = true; x.classList.add(x.dataset.o === it[1] ? 'right' : x === b ? 'wrong' : 'dim'); });
      $('#gf').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✔ ' : '✘ ที่ถูกคือ ' + esc(it[1]) + ' — ') + esc(it[2] || '') + '</div><button class="btn" style="margin-top:8px" id="gn">ต่อไป ▶</button>'; $('#gn').onclick = function () { GM.i++; draw(); }; }; }); };
  draw();
}
function gEnd() {
  var pct = Math.round(GM.ok * 100 / Math.max(1, GM.total)), st = 'L' + (GM.li + 1) + 'G', u = GM.u, li = GM.li, pass = pct >= CFG.gamePass;
  var p = up(u.code); p.steps = p.steps || {}; var rec = p.steps[st] || { best: 0, n: 0 }; rec.best = Math.max(rec.best || 0, pct); rec.n = (rec.n || 0) + 1; if (GM.rock) rec.rock = 1; p.steps[st] = rec; PROG.units = PROG.units || {}; PROG.units[u.code] = p;
  var rock = !!GM.rock; qTick('lesson'); call('step', { unit: u.code, step: st, percent: pct, title: GM.g.title, rock: rock, game: game() }).then(function (r) { PROG = r.progress; });
  $('#gm').innerHTML = '<div class="center"><div class="score">' + pct + '%</div><p>' + (pass ? '🎉 ผ่านด่านนี้แล้ว ไปทำแบบฝึกหัดต่อได้' : 'ยังไม่ถึง ' + CFG.gamePass + '% ลองเล่นอีกครั้งนะ') + '</p><div class="row" style="justify-content:center"><button class="btn-ghost" id="gr">🔄 เล่นอีกครั้ง</button>' + (pass ? '<button class="btn" id="gx">✍️ ไปแบบฝึกหัด</button>' : '') + '</div></div>';
  if (pass) cheer('win'); else sfx('bad');
  $('#gr').onclick = function () { gameView(u, li); };
  if ($('#gx')) $('#gx').onclick = function () { quizView(u, 'L' + (li + 1) + 'E'); };
}

/* ---------------- quiz ---------------- */
var QZ = null;
function quizView(u, st) {
  var isTest = st === 'pre' || st === 'post';
  if (isTest) {
    call('quizStart', { unit: u.code, step: st }).then(function (r) {
      var bank = r.items.map(function (q, i) { return { id: u.code + '-S' + i, q: q.q, src: q.src, e: '', abcd: q.abcd, c: q.c, a: -1 }; });
      quizDraw(u, st, bank, st === 'pre' ? 'แบบทดสอบก่อนเรียน' : 'แบบทดสอบหลังเรียน', r.attempt);
    });
    return;
  }
  var li = parseInt(st.slice(1), 10) - 1, bank = u.lessons[li].exercise.map(function (q, i) { return { id: u.code + '-L' + (li + 1) + 'E' + i, q: q[0], c: q[1], a: q[2], e: q[3] || '', src: q[4] || '' }; });
  bank = shuffle(bank).map(function (q) { var ord = shuffle(q.c.map(function (_, i) { return i; })); return { id: q.id, q: q.q, src: q.src, e: q.e, abcd: false, c: ord.map(function (i) { return q.c[i]; }), a: ord.indexOf(q.a) }; });
  quizDraw(u, st, bank, 'แบบฝึกหัด ' + u.code + '.' + (li + 1) + ' ' + u.lessons[li].title, null);
}
function quizDraw(u, st, bank, title, attempt) {
  var isTest = st === 'pre' || st === 'post';
  QZ = { u: u, st: st, bank: bank, ans: {}, title: title, attempt: attempt };
  render('<button class="btn-ghost btn-sm" id="bBack">← แผนที่หน่วย</button><div class="card" style="margin-top:10px"><div class="muted small mitr">' + (isTest ? '📝' : '✍️') + ' หน่วย ' + esc(u.code) + '</div><h2>' + esc(title) + '</h2><p class="muted">' + bank.length + ' ข้อ • ' + (st === 'pre' ? 'ทำได้ครั้งเดียว ไม่ต้องกังวลคะแนน' : 'ผ่าน ' + CFG.passPercent + '% • ทำซ้ำได้') + (attempt ? ' • 🔒 สุ่มและตรวจโดยเซิร์ฟเวอร์' : '') + '</p>' +
    bank.map(function (q, i) { return '<div class="w" id="q' + i + '">' + exImg(q.src) + '<div class="q">' + (i + 1) + '. ' + esc(q.q) + '</div>' + q.c.map(function (c, ci) { return '<button class="opt" data-q="' + i + ',' + ci + '"><b>' + (q.abcd ? 'ABCD' : 'กขคง')[ci] + '</b><span>' + esc(c) + '</span></button>'; }).join('') + '</div>'; }).join('') +
    '<div class="navbar"><span class="small muted" id="qc">ตอบแล้ว 0/' + bank.length + '</span><button class="btn-earth" id="bSend">ส่งคำตอบ</button></div></div>');
  $('#bBack').onclick = function () { openUnit(u.code); };
  $$('[data-q]').forEach(function (b) { b.onclick = function () { var a = b.dataset.q.split(',').map(Number); QZ.ans[a[0]] = a[1]; $$('#q' + a[0] + ' .opt').forEach(function (x, j) { x.classList.toggle('sel', j === a[1]); }); $('#qc').textContent = 'ตอบแล้ว ' + Object.keys(QZ.ans).length + '/' + bank.length; }; });
  $('#bSend').onclick = sendQuiz;
}
function sendQuiz() {
  var n = QZ.bank.length, a = Object.keys(QZ.ans).length;
  if (a < n && !$('#bSend').dataset.sure) { $('#bSend').dataset.sure = 1; $('#bSend').textContent = 'ยังเหลือ ' + (n - a) + ' ข้อ แตะอีกครั้งเพื่อส่ง'; return; }
  var u = QZ.u, st = QZ.st, p = up(u.code);
  var exs = u.lessons.map(function (_, i) { var r = (p.steps || {})['L' + (i + 1) + 'E']; return r ? r.best || 0 : 0; });
  var finish = function (r, items) {
    PROG = r.progress; call('game', { game: game() }, true).catch(function () {});
    QZ.bank.forEach(function (q, i) { if (QZ.ans[i] !== undefined) bankMark({ q: q.q, c: q.c, a: q.a, e: q.e, src: /^TGeo/.test(q.src || '') ? q.src : '', u: u.code }, QZ.ans[i] === q.a); });
    quizResult(r, items);
  };
  if (QZ.attempt) {
    var exAvg0 = Math.round(exs.reduce(function (x, y) { return x + y; }, 0) / exs.length);
    call('quizSubmit', { attempt: QZ.attempt, answers: QZ.bank.map(function (_, i) { return QZ.ans[i] === undefined ? null : QZ.ans[i]; }), exerciseAvg: exAvg0, game: game() }).then(function (r) {
      r.review.forEach(function (k, i) { QZ.bank[i].a = k.a; QZ.bank[i].e = k.e; });
      finish(r, QZ.bank.map(function (q, i) { return { ok: QZ.ans[i] === q.a }; }));
    }, function (e) { if (/หมดอายุ|ส่งไปแล้ว/.test(String(e))) setTimeout(function () { openUnit(u.code); }, 1500); });
    return;
  }
  var score = 0, items = QZ.bank.map(function (q, i) { var ok = QZ.ans[i] === q.a; if (ok) score++; return { id: q.id, q: q.q, src: q.src, ok: ok }; });
  if (/E$/.test(st)) { var li = parseInt(st.slice(1), 10) - 1; exs[li] = Math.max(exs[li], Math.round(score * 100 / n)); }
  var exAvg = Math.round(exs.reduce(function (x, y) { return x + y; }, 0) / exs.length);
  call('quiz', { unit: u.code, step: st, score: score, full: n, title: QZ.title, items: [], exerciseAvg: exAvg, game: game() }).then(function (r) { finish(r, items); });
}
function quizResult(r, items) {
  var u = QZ.u, st = QZ.st, L = 'กขคง';
  var head = '<div class="center"><div class="score">' + r.score + '/' + r.full + '</div><div class="mitr" style="font-size:20px">' + r.percent + '%</div>' + (r.fast ? '<p class="fb bad">⚠️ ทำเสร็จเร็วผิดปกติ (' + r.seconds + ' วินาที) ระบบบันทึกคะแนนไว้แต่ไม่นับผ่านและไม่ออกเกียรติบัตร ลองทำใหม่อย่างตั้งใจ</p>' : '') + '<p>' + (st === 'pre' ? 'บันทึกคะแนนก่อนเรียนแล้ว ไปเรียนเนื้อหากัน!' : r.passed ? '🎉 ผ่านเกณฑ์ ' + CFG.passPercent + '%' + (r.newCert ? ' • ได้รับเกียรติบัตร ' + esc(r.newCert) : '') : 'ยังไม่ถึง ' + CFG.passPercent + '% ทบทวนแล้วลองใหม่ได้') + '</p></div>';
  var rev = QZ.bank.map(function (q, i) { var ch = QZ.ans[i];
    return '<div class="w"><div class="q">' + (i + 1) + '. ' + esc(q.q) + (q.src ? ' <span class="pill">' + esc(q.src) + '</span>' : '') + '</div>' + q.c.map(function (c, ci) { return '<div class="opt ' + (ci === q.a ? 'right' : ci === ch ? 'wrong' : 'dim') + '"><b>' + (q.abcd ? 'ABCD' : L)[ci] + '</b><span>' + esc(c) + '</span></div>'; }).join('') + (q.e ? '<div class="fb ' + (ch === q.a ? 'ok' : 'bad') + '">' + rich(q.e) + '</div>' : '') + '</div>'; }).join('');
  render('<div class="card">' + head + '<div class="row" style="justify-content:center">' + (r.passed && /E$/.test(st) ? '<button class="btn" id="bGo">ไปต่อ ▶</button>' : '') + (st !== 'pre' ? '<button class="btn-ghost" id="bAgain">🔄 ทำอีกครั้ง</button>' : '') + (r.newCert ? '<button class="btn-earth" id="bC">🏅 ดูเกียรติบัตร</button>' : '') + '<button class="btn-ghost" id="bMap">แผนที่หน่วย</button></div></div>' +
    '<div class="card"><h3>เฉลยและคำอธิบาย</h3>' + rev + '</div>');
  if (r.passed && st !== 'post' && st !== 'pre') cheer('win'); else if (r.passed) sfx('win');
  $('#bMap').onclick = function () { openUnit(u.code); };
  if ($('#bAgain')) $('#bAgain').onclick = function () { quizView(u, st); };
  if ($('#bC')) $('#bC').onclick = function () { certView(r.newCert); };
  if ($('#bGo')) $('#bGo').onclick = function () { var li = parseInt(st.slice(1), 10); if (li < u.lessons.length) lessonView(u, li); else quizView(u, 'post'); };
}

/* ---------------- ชุดสอบเสมือนจริง TGeo ---------------- */
var MK = null, MOCK = null;
function mockData() { return MOCK ? Promise.resolve(MOCK) : fetch('content/mock.json?v=' + ((window.TGEO_CONFIG || {}).version || '')).then(function (r) { return r.json(); }).then(function (d) { MOCK = d; return d; }); }
function mockHist() { try { return JSON.parse(load('tgeot_mock_' + (ME ? ME.id : 'x')) || '[]'); } catch (e) { return []; } }
/* ---------- ชุดตามสัดส่วนข้อสอบจริง + พยากรณ์คะแนน ---------- */
function bpWeights(d) { var w = {}, n = d.real.length; d.real.forEach(function (q) { w[q.u] = (w[q.u] || 0) + 1; }); Object.keys(w).forEach(function (u) { w[u] = w[u] / n; }); return w; }
function bpBank(d, N) {
  var w = bpWeights(d), us = Object.keys(w), cnt = {}, tot = 0;
  us.forEach(function (u) { cnt[u] = Math.max(1, Math.round(w[u] * N)); tot += cnt[u]; });
  us.sort(function (a, b) { return w[b] - w[a]; }); var k = 0; while (tot > N) { if (cnt[us[k % us.length]] > 1) { cnt[us[k % us.length]]--; tot--; } k++; } k = 0; while (tot < N) { cnt[us[k % us.length]]++; tot++; k++; }
  var out = [];
  us.forEach(function (u) {
    var r = shuffle(d.real.filter(function (q) { return q.u === u; })), pa = shuffle(d.para.filter(function (q) { return q.u === u; }));
    var nr = Math.min(r.length, Math.ceil(cnt[u] * 0.7)), pick = r.slice(0, nr), need = cnt[u] - nr;
    pa.slice(0, need).forEach(function (q) { var o = shuffle(q.c.map(function (_, i) { return i; })); pick.push({ u: q.u, q: q.q, c: o.map(function (i) { return q.c[i]; }), a: o.indexOf(q.a), e: q.e }); });
    if (pick.length < cnt[u]) pick = pick.concat(r.slice(nr, nr + cnt[u] - pick.length));
    out = out.concat(pick);
  });
  return shuffle(out);
}
function fcData(d) {
  var w = bpWeights(d), acc = {}, h = mockHist().filter(function (x) { return x.per; }).slice(-5);
  h.forEach(function (x) { Object.keys(x.per).forEach(function (u) { var a = acc[u] = acc[u] || [0, 0]; a[0] += x.per[u][0]; a[1] += x.per[u][1]; }); });
  var cov = 0, sum = 0, rows = Object.keys(w).map(function (u) { var a = acc[u], r = a && a[1] >= 2 ? a[0] / a[1] : null; if (r !== null) { cov += w[u]; sum += w[u] * r; } return { u: u, w: w[u], r: r, n: a ? a[1] : 0, gain: (r === null ? 0.5 : 1 - r) * w[u] }; });
  return { n: h.length, cov: cov, pred: cov ? Math.round(sum / cov * 100) : null, rows: rows };
}
function fcCard(d) {
  var f = fcData(d), tg = +(load('tgeot_target') || 60);
  if (!f.n) return '<div class="card"><h3>🔮 พยากรณ์คะแนน</h3><p class="small muted">ทำ "🎯 ชุดตามสัดส่วนข้อสอบจริง" อย่างน้อย 1 ครั้ง ระบบจะประเมินคะแนนเทียบเกณฑ์และแนะนำหน่วยที่ควรทบทวน</p></div>';
  var gap = f.pred - tg, top = f.rows.slice().sort(function (a, b) { return b.gain - a.gain; }).slice(0, 3);
  var unit = function (u) { var o = (CFG.outline || []).filter(function (x) { return x.code === u; })[0]; return o ? o.title : ''; };
  return '<div class="card"><h3>🔮 พยากรณ์คะแนน (จาก ' + f.n + ' ครั้งล่าสุด)</h3>' +
    '<div class="row" style="gap:14px;align-items:center"><div class="ring" style="--p:' + f.pred + '"><b>' + f.pred + '%</b></div><div class="grow">' +
    '<label class="small">🎯 เป้าหมายของฉัน <select id="fcT" style="width:auto">' + [50, 55, 60, 65, 70, 75, 80].map(function (v) { return '<option ' + (v === tg ? 'selected' : '') + '>' + v + '</option>'; }).join('') + '</select> %</label>' +
    '<div style="margin-top:6px;font-weight:600;color:' + (gap >= 0 ? 'var(--ok)' : 'var(--earth)') + '">' + (gap >= 0 ? '✅ สูงกว่าเป้า ' + gap + '% — รักษาระดับไว้' : '⚠️ ยังขาดอีก ' + (-gap) + '% จะถึงเป้า') + '</div>' +
    '<div class="small muted">ครอบคลุมเนื้อหา ' + Math.round(f.cov * 100) + '% ของน้ำหนักข้อสอบจริง' + (f.cov < 0.8 ? ' (ทำชุดตามสัดส่วนเพิ่มเพื่อให้แม่นขึ้น)' : '') + '</div></div></div>' +
    '<h4 style="margin:12px 0 6px">📌 ทบทวน 3 หน่วยนี้ได้คะแนนเพิ่มมากที่สุด</h4>' +
    top.map(function (x) { return '<div class="row small" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0;gap:8px"><span><b>หน่วย ' + esc(x.u) + '</b> ' + esc(unit(x.u)) + '<br><span class="muted">ออกสอบ ' + Math.round(x.w * 100) + '% • ' + (x.r === null ? 'ยังไม่มีข้อมูล' : 'ตอบถูก ' + Math.round(x.r * 100) + '%') + '</span></span><button class="btn-ghost btn-sm" data-fcu="' + esc(x.u) + '">ไปเรียน</button></div>'; }).join('') +
    '<p class="small muted" style="margin-top:8px">เป็นการประมาณจากผลฝึกในเครื่องนี้ ไม่ใช่การรับประกันผลสอบจริง</p></div>';
}
function fcBind(d) {
  var t = $('#fcT'); if (t) t.onchange = function () { store('tgeot_target', this.value); mockMenu(); };
  $$('[data-fcu]').forEach(function (b) { b.onclick = function () { openUnit(b.dataset.fcu); }; });
}
function mockMenu() {
  loading(true);
  mockData().then(function (d) {
    loading(false);
    var by = {}; d.real.forEach(function (q) { by[q.y] = (by[q.y] || 0) + 1; });
    var sets = [['y2567', '📘 ฉบับปี 2567', by[2567] + ' ข้อ เรียงตามเลขข้อ'], ['y2568', '📗 ฉบับปี 2568', by[2568] + ' ข้อ เรียงตามเลขข้อ'], ['y2569', '📙 ฉบับปี 2569', by[2569] + ' ข้อ เรียงตามเลขข้อ'],
      ['bp40', '🎯 ชุดตามสัดส่วนข้อสอบจริง 40 ข้อ', 'สุ่มทุกหน่วยตามสัดส่วนที่ออกสอบปี 2567–2569 (ข้อจริง + คู่ขนาน) ใช้พยากรณ์คะแนน'], ['mix60', '🎲 รวมมิตร 60 ข้อ', 'สุ่มจากข้อสอบจริงทั้ง ' + d.real.length + ' ข้อ ทุกหน่วย'], ['para40', '🔁 ข้อสอบคู่ขนาน 40 ข้อ', 'สุ่มจากข้อคู่ขนาน ' + d.para.length + ' ข้อ (ไม่ใช่ข้อสอบจริง)']];
    var h = mockHist().slice(-8).reverse();
    render('<button class="btn-ghost btn-sm" id="bBack">← หน้าหลัก</button><div class="card" style="margin-top:10px"><h2>📝 สอบเสมือนจริง TGeo</h2><p class="muted">ข้อสอบจริงส่วนภูมิศาสตร์เทคนิค ปี 2567–2569 ที่ตรงกับตำรา ' + d.real.length + ' ข้อ เฉลยตรงฉบับตรวจทาน • จบแล้ววิเคราะห์ว่าอ่อนหน่วยใด</p>' +
      '<label class="small">⏱️ เวลาต่อข้อ <select id="mkT" style="width:auto"><option value="60">1 นาที</option><option value="72" selected>1.2 นาที</option><option value="90">1.5 นาที</option><option value="0">ไม่จับเวลา</option></select></label>' +
      '<div style="display:grid;gap:8px;margin-top:10px">' + sets.map(function (x) { return '<button class="unit open" data-mk="' + x[0] + '"><div class="t">' + x[1] + '</div><div class="code">' + esc(x[2]) + '</div></button>'; }).join('') + '</div>' +
      '<p class="small muted" style="margin-top:10px">⚖️ ข้อสอบ TGeo เป็นลิขสิทธิ์ของมูลนิธิ สอวน. ใช้เพื่อการฝึกฝนเท่านั้น • ผลสอบเก็บในเครื่องนี้ ไม่ส่งเข้าระบบคะแนน</p></div>' +
      fcCard(d) + (h.length ? '<div class="card"><h3>ประวัติการสอบ (เครื่องนี้)</h3>' + h.map(function (r) { return '<div class="row small" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:4px 0"><span>' + esc(r.t) + '<br><span class="muted">' + esc(r.at) + '</span></span><b>' + r.s + '/' + r.f + ' (' + Math.round(r.s * 100 / r.f) + '%)</b></div>'; }).join('') + '</div>' : ''));
    $('#bBack').onclick = goHome;
    $$('[data-mk]').forEach(function (b) { b.onclick = function () { mockStart(b.dataset.mk, +$('#mkT').value); }; }); fcBind(d);
  }).catch(function () { loading(false); toast('โหลดข้อสอบไม่สำเร็จ ลองใหม่อีกครั้ง'); });
}
function mockStart(set, per) {
  var d = MOCK, bank, title;
  if (set.charAt(0) === 'y') { var y = +set.slice(1); bank = d.real.filter(function (q) { return q.y === y; }); title = 'ฉบับปี ' + y; }
  else if (set === 'mix60') { bank = shuffle(d.real).slice(0, 60); title = 'รวมมิตร 60 ข้อ'; }
  else if (set === 'bp40') { bank = bpBank(d, 40); title = 'ชุดตามสัดส่วนข้อสอบจริง 40 ข้อ'; }
  else { bank = shuffle(d.para).slice(0, 40).map(function (q) { var o = shuffle(q.c.map(function (_, i) { return i; })); return { u: q.u, q: q.q, c: o.map(function (i) { return q.c[i]; }), a: o.indexOf(q.a), e: q.e }; }); title = 'ข้อสอบคู่ขนาน 40 ข้อ'; }
  MK = { set: set, title: title, bank: bank, ans: {}, t0: Date.now(), limit: per ? per * bank.length : 0, timer: null, done: false };
  render('<div class="card" style="position:sticky;top:0;z-index:5;padding:10px 14px"><div class="row" style="justify-content:space-between"><b class="mitr">📝 ' + esc(title) + '</b><b id="mkClock" class="mitr"></b></div><div class="bar" style="margin-top:6px"><i id="mkBar" style="width:0%"></i></div><small class="muted" id="mkCnt">ตอบแล้ว 0/' + bank.length + '</small></div>' +
    '<div class="card">' + bank.map(function (q, i) { var real = !!q.s; return '<div class="w" id="m' + i + '">' + (real ? exImg(q.s) : '') + '<div class="q">' + (i + 1) + '. ' + esc(q.q) + '</div>' + q.c.map(function (c, ci) { return '<button class="opt" data-m="' + i + ',' + ci + '"><b>' + (real ? 'ABCD' : 'กขคง')[ci] + '</b><span>' + esc(c) + '</span></button>'; }).join('') + '</div>'; }).join('') +
    '<div class="navbar"><button class="btn-ghost" id="mkQuit">ออก</button><button class="btn-earth" id="mkSend">ส่งคำตอบ</button></div></div>');
  hydrate();
  $$('[data-m]').forEach(function (b) { b.onclick = function () { if (MK.done) return; var a = b.dataset.m.split(',').map(Number); MK.ans[a[0]] = a[1]; $$('#m' + a[0] + ' .opt').forEach(function (x, j) { x.classList.toggle('sel', j === a[1]); }); var n = Object.keys(MK.ans).length; $('#mkCnt').textContent = 'ตอบแล้ว ' + n + '/' + MK.bank.length; $('#mkBar').style.width = Math.round(n * 100 / MK.bank.length) + '%'; }; });
  $('#mkSend').onclick = function () { var n = MK.bank.length - Object.keys(MK.ans).length; if (n && !this.dataset.sure) { this.dataset.sure = 1; this.textContent = 'ยังเหลือ ' + n + ' ข้อ แตะอีกครั้งเพื่อส่ง'; return; } mockEnd(false); };
  $('#mkQuit').onclick = function () { if (!this.dataset.sure) { this.dataset.sure = 1; this.textContent = 'แตะอีกครั้งเพื่อออก (ไม่บันทึก)'; return; } clearInterval(MK.timer); MK.done = true; mockMenu(); };
  var tick = function () {
    if (!$('#mkClock')) { clearInterval(MK.timer); return; }
    var used = Math.floor((Date.now() - MK.t0) / 1000), left = MK.limit - used, t = MK.limit ? left : used;
    $('#mkClock').textContent = (MK.limit ? '⏳ ' : '⏱️ ') + Math.floor(Math.max(0, t) / 60) + ':' + ('0' + Math.max(0, t) % 60).slice(-2);
    if (MK.limit && left <= 60) $('#mkClock').style.color = 'var(--earth)';
    if (MK.limit && left <= 0) { toast('หมดเวลา ส่งคำตอบอัตโนมัติ'); mockEnd(true); }
  };
  MK.timer = setInterval(tick, 1000); tick();
}
function mockEnd(timeout) {
  clearInterval(MK.timer); MK.done = true;
  var d = MOCK, n = MK.bank.length, sc = 0, per = {}, used = Math.round((Date.now() - MK.t0) / 1000);
  MK.bank.forEach(function (q, i) { var ok = MK.ans[i] === q.a; if (ok) sc++; var p = per[q.u] = per[q.u] || [0, 0]; p[1]++; if (ok) p[0]++; });
  MK.bank.forEach(function (q, i) { if (MK.ans[i] !== undefined) bankMark({ q: q.q, c: q.c, a: q.a, e: q.e, src: q.s || '', u: q.u }, MK.ans[i] === q.a); });
  var h = mockHist(); h.push({ per: per, t: MK.title, s: sc, f: n, at: new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }) }); store('tgeot_mock_' + (ME ? ME.id : 'x'), JSON.stringify(h.slice(-30)));
  qTick('mock'); if (TOKEN) call('mockSave', { token: TOKEN, title: MK.title, score: sc, full: n, seconds: used, per: per, wrong: MK.bank.filter(function (q, i) { return q.s && MK.ans[i] !== q.a; }).map(function (q) { return q.s.replace('TGeo ', ''); }) }, true).then(bankSync, function () {});
  var units = Object.keys(per).sort(function (a, b) { var x = a.split('.').map(Number), y = b.split('.').map(Number); return x[0] - y[0] || x[1] - y[1]; });
  var weak = units.filter(function (u) { return per[u][1] >= 2; }).sort(function (a, b) { return per[a][0] / per[a][1] - per[b][0] / per[b][1]; }).slice(0, 3);
  var pct = Math.round(sc * 100 / n), L = 'กขคง';
  var rows = units.map(function (u) { var p = per[u], r = Math.round(p[0] * 100 / p[1]), c = r >= 70 ? 'var(--ok)' : r >= 50 ? '#d97706' : 'var(--earth)';
    return '<div style="margin:6px 0"><div class="row small" style="justify-content:space-between"><span><b>' + esc(u) + '</b> ' + esc(d.units[u] || '') + '</span><b style="color:' + c + '">' + p[0] + '/' + p[1] + '</b></div><div class="bar"><i style="width:' + r + '%;background:' + c + '"></i></div></div>'; }).join('');
  var rev = MK.bank.map(function (q, i) { var ch = MK.ans[i], ok = ch === q.a, real = !!q.s;
    return '<div class="w" data-ok="' + (ok ? 1 : 0) + '">' + (real ? exImg(q.s) : '') + '<div class="q">' + (i + 1) + '. ' + esc(q.q) + ' <span class="pill">' + esc(real ? q.s.replace('TGeo ', '') : 'คู่ขนาน') + ' • หน่วย ' + esc(q.u) + '</span></div>' + q.c.map(function (c, ci) { return '<div class="opt ' + (ci === q.a ? 'right' : ci === ch ? 'wrong' : 'dim') + '"><b>' + (real ? 'ABCD' : L)[ci] + '</b><span>' + esc(c) + '</span></div>'; }).join('') + (q.e ? '<div class="fb ' + (ok ? 'ok' : 'bad') + '">' + rich(q.e) + '</div>' : '') + '</div>'; }).join('');
  render('<div class="card center"><div class="muted mitr">📝 ' + esc(MK.title) + (timeout ? ' • หมดเวลา' : '') + '</div><div class="score">' + sc + '/' + n + '</div><div class="mitr" style="font-size:22px">' + pct + '%</div><p class="muted">ใช้เวลา ' + Math.floor(used / 60) + ' นาที ' + used % 60 + ' วินาที • ' + (pct >= 70 ? '🎉 ยอดเยี่ยม พร้อมสอบ' : pct >= 50 ? '💪 ใกล้แล้ว ทบทวนหน่วยที่อ่อน' : '📚 ทบทวนหน่วยที่อ่อนแล้วลองใหม่') + '</p>' +
    (weak.length ? '<div class="small"><b>ควรทบทวน:</b> ' + weak.map(function (u) { return '<button class="btn-ghost btn-sm" data-unit="' + esc(u) + '">หน่วย ' + esc(u) + '</button>'; }).join(' ') + '</div>' : '') +
    '<div class="row" style="justify-content:center;margin-top:10px"><button class="btn" id="mkAgain">🔄 สอบชุดใหม่</button><button class="btn-ghost" id="mkHome">หน้าหลัก</button></div></div>' +
    '<div class="card"><h3>📊 คะแนนรายหน่วย</h3>' + rows + '</div>' +
    '<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">เฉลยและคำอธิบาย</h3><label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="mkWrong" style="width:auto"> เฉพาะข้อที่ผิด</label></div>' + rev + '</div>');
  if (pct >= 70) cheer('win');
  $('#mkAgain').onclick = mockMenu; $('#mkHome').onclick = goHome;
  $$('[data-unit]').forEach(function (b) { b.onclick = function () { openUnit(b.dataset.unit); }; });
  $('#mkWrong').onchange = function () { var on = this.checked; $$('[data-ok]').forEach(function (w) { w.style.display = on && w.dataset.ok === '1' ? 'none' : ''; }); };
}

/* ---------------- คลังข้อที่ทำผิด (ทบทวนเป็นช่วง) ---------------- */
var DAY = 86400000, GAP = [0, DAY, 3 * DAY, 7 * DAY], MASTER = 3, DAILY_GOAL = 10;
function bankKey() { return 'tgeot_bank_' + (ME ? ME.id : 'x'); }
function bankGet() { try { var b = JSON.parse(load(bankKey()) || 'null'); return b && b.items ? b : { items: {}, mastered: 0, log: [] }; } catch (e) { return { items: {}, mastered: 0, log: [] }; } }
function bankPut(b) { var ks = Object.keys(b.items); if (ks.length > 400) ks.sort(function (x, y) { return b.items[x].add - b.items[y].add; }).slice(0, ks.length - 400).forEach(function (k) { delete b.items[k]; }); store(bankKey(), JSON.stringify(b)); store(bankKey() + '_dirty', '1'); }
function bankId(q) { if (q.src) return q.src; var h = 0, t = q.q + '|' + q.c.slice().sort().join('|'); for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return 'h' + (h >>> 0).toString(36); }
/** บันทึกผลการตอบ: ผิด → เข้าคลัง (ถึงกำหนดทันที) • ถูก (ถ้าอยู่ในคลัง) → นับต่อเนื่อง ครบ 3 ครั้งติด (เว้น 1 → 3 → 7 วัน) ออกจากคลัง */
function bankMark(q, ok) {
  if (!ME || !q || !q.c || q.c.length < 2) return;
  var b = bankGet(), id = bankId(q), it = b.items[id], now = Date.now();
  if (!ok) {
    if (!it) { var ans = q.c[q.a]; it = b.items[id] = { q: q.q, c: q.c.slice(), a: q.a, ans: ans, e: q.e || '', src: q.src || '', u: q.u || '', add: now, miss: 0 }; }
    it.st = 0; it.due = now; it.miss = (it.miss || 0) + 1; it.last = now;
  } else if (it) {
    it.st = (it.st || 0) + 1; it.last = now;
    if (it.st >= MASTER) { delete b.items[id]; b.mastered = (b.mastered || 0) + 1; } else it.due = now + GAP[it.st];
  } else return;
  bankPut(b);
}
function bankSync() {
  if (!ME || !TOKEN || load(bankKey() + '_dirty') !== '1') return;
  var b = bankGet(), st = bankStats(), by = {}, miss = {};
  Object.keys(b.items).forEach(function (k) { var it = b.items[k]; by[it.u || '-'] = (by[it.u || '-'] || 0) + 1; if (it.src) miss[it.src.replace('TGeo ', '')] = it.miss || 1; });
  call('bankSave', { token: TOKEN, total: st.total, due: st.due, mastered: st.mastered, byUnit: by, miss: miss }, true).then(function () { store(bankKey() + '_dirty', null); }, function () {});
}
/* ---------- ทบทวนประจำวัน (เว้นระยะ 1-3-7 วัน) ---------- */
function dayKey(t) { var d = new Date(t || Date.now()); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function dailyGet() { var b = bankGet(); b.days = b.days || {}; return b; }
function dailyTick() { var b = dailyGet(), k = dayKey(); b.days[k] = (b.days[k] || 0) + 1; var ks = Object.keys(b.days); if (ks.length > 60) ks.slice(0, ks.length - 60).forEach(function (x) { delete b.days[x]; }); bankPut(b); }
function dailyInfo() {
  var b = dailyGet(), now = Date.now(), ks = Object.keys(b.items), due = ks.filter(function (k) { return b.items[k].due <= now; });
  due.sort(function (x, y) { return b.items[x].due - b.items[y].due; });
  var today = b.days[dayKey()] || 0, goal = Math.min(DAILY_GOAL, today + due.length) || DAILY_GOAL, streak = 0;
  for (var i = today > 0 ? 0 : 1; i < 60; i++) { var n = b.days[dayKey(now - i * DAY)] || 0; if (n > 0) streak++; else break; }
  return { due: due, today: today, goal: goal, streak: streak, total: ks.length, done: today > 0 && due.length === 0 || today >= DAILY_GOAL };
}
function dailyCard() {
  var d = dailyInfo(); if (!d.total && !d.today) return '';
  var pct = Math.min(100, Math.round(d.today * 100 / Math.max(1, d.goal)));
  return '<div class="card daily"><div class="row" style="justify-content:space-between;gap:8px"><b class="mitr">🧠 ทบทวนวันนี้</b><span class="pill">🔥 ทบทวนต่อเนื่อง ' + d.streak + ' วัน</span></div>' +
    '<div class="bar" style="margin:8px 0"><i style="width:' + pct + '%"></i></div>' +
    '<div class="row" style="justify-content:space-between;gap:8px"><span class="small muted">' + (d.done ? '✅ ครบเป้าวันนี้แล้ว (' + d.today + ' ข้อ) — พรุ่งนี้มาต่อนะ' : 'ทำแล้ว ' + d.today + ' • ถึงรอบทบทวน ' + d.due.length + ' ข้อ (เป้า ' + DAILY_GOAL + ' ข้อ/วัน)') + '</span>' +
    (d.due.length ? '<button class="btn-earth btn-sm" id="bDaily">▶ เริ่ม ' + Math.min(DAILY_GOAL, d.due.length) + ' ข้อ</button>' : '') + '</div></div>';
}
function dailyBind() { var b = $('#bDaily'); if (b) b.onclick = function () { bankRun(dailyInfo().due.slice(0, DAILY_GOAL), DAILY_GOAL); }; }
function bankStats() { var b = bankGet(), now = Date.now(), ks = Object.keys(b.items); return { total: ks.length, due: ks.filter(function (k) { return b.items[k].due <= now; }).length, mastered: b.mastered || 0 }; }
function bankView() {
  var b = bankGet(), now = Date.now(), ks = Object.keys(b.items), st = bankStats(), byU = {};
  ks.forEach(function (k) { var it = b.items[k], u = it.u || '-'; (byU[u] = byU[u] || []).push(it); });
  var units = Object.keys(byU).sort(function (a, c) { var x = a.split('.').map(Number), y = c.split('.').map(Number); return x[0] - y[0] || x[1] - y[1]; });
  var next = ks.map(function (k) { return b.items[k].due; }).filter(function (d) { return d > now; }).sort()[0];
  render('<button class="btn-ghost btn-sm" id="bBack">← หน้าหลัก</button><div class="card" style="margin-top:10px"><h2>🔁 คลังข้อที่ทำผิด</h2><p class="muted small">ข้อที่ตอบผิดจากบทเรียน แบบทดสอบ และสอบเสมือนจริงจะเข้าคลังอัตโนมัติ • ระบบเว้นระยะทบทวน: ตอบถูก → กลับมาอีกใน <b>1 วัน → 3 วัน → 7 วัน</b> • ถูกติดกัน 3 รอบ → ออกจากคลัง ✅ • ตอบผิด → เริ่มนับใหม่</p>' +
    '<div class="row" style="gap:8px;margin:8px 0">' + stat('ถึงกำหนดทบทวน', st.due, 'var(--earth)') + stat('อยู่ในคลัง', st.total) + stat('พิชิตแล้ว', st.mastered, 'var(--ok)') + '</div>' +
    (st.total ? '<div class="row"><button class="btn-earth" id="bkDue" ' + (st.due ? '' : 'disabled') + '>▶ ทบทวนที่ถึงกำหนด (' + st.due + ')</button><button class="btn-ghost" id="bkAll">ทบทวนทั้งหมด (' + st.total + ')</button></div>' + (!st.due && next ? '<p class="small muted">ข้อถัดไปถึงกำหนด ' + new Date(next).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }) + '</p>' : '') : '<p>🎉 ยังไม่มีข้อที่ผิดค้างอยู่ — ลองทำ <button class="btn-ghost btn-sm" id="bkMock">📝 สอบเสมือนจริง</button></p>') +
    '<p class="small muted">ข้อมูลคลังเก็บในเครื่องนี้ (เบราว์เซอร์นี้)</p></div>' + dailyCard() +
    (units.length ? '<div class="card"><h3>แยกตามหน่วย</h3>' + units.map(function (u) { var L = byU[u], d = L.filter(function (x) { return x.due <= now; }).length;
      return '<div class="row small" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span><b>หน่วย ' + esc(u) + '</b> ' + L.length + ' ข้อ' + (d ? ' • ถึงกำหนด ' + d : '') + '</span><button class="btn-ghost btn-sm" data-bku="' + esc(u) + '">ทบทวน</button></div>'; }).join('') + '</div>' : ''));
  $('#bBack').onclick = goHome; dailyBind();
  if ($('#bkMock')) $('#bkMock').onclick = mockMenu;
  if ($('#bkDue')) $('#bkDue').onclick = function () { bankRun(ks.filter(function (k) { return b.items[k].due <= now; })); };
  if ($('#bkAll')) $('#bkAll').onclick = function () { bankRun(ks); };
  $$('[data-bku]').forEach(function (x) { x.onclick = function () { bankRun(ks.filter(function (k) { return (b.items[k].u || '-') === x.dataset.bku; })); }; });
}
var BR = null;
function bankRun(keys, lim) {
  var b = bankGet();
  keys = shuffle(keys.filter(function (k) { return b.items[k]; })).slice(0, lim || 20);
  if (!keys.length) return bankView();
  BR = { keys: keys, i: 0, ok: 0, n: 0 }; bankCard();
}
function bankCard() {
  var b = bankGet(), k = BR.keys[BR.i], it = b.items[k];
  if (!it) { BR.i++; return BR.i < BR.keys.length ? bankCard() : bankEnd(); }
  var real = !!it.src, ord = real ? it.c.map(function (_, i) { return i; }) : shuffle(it.c.map(function (_, i) { return i; }));
  var c = ord.map(function (i) { return it.c[i]; }), a = ord.indexOf(it.a), L = real ? 'ABCD' : 'กขคง';
  render('<div class="card"><div class="row" style="justify-content:space-between"><b class="mitr">🔁 ทบทวน ' + (BR.i + 1) + '/' + BR.keys.length + '</b><button class="btn-ghost btn-sm" id="bkStop">หยุด</button></div><div class="bar" style="margin-top:6px"><i style="width:' + Math.round(BR.i * 100 / BR.keys.length) + '%"></i></div></div>' +
    '<div class="card"><div class="w">' + (real ? exImg(it.src) : '') + '<div class="small muted">' + (real ? '📝 ' + esc(it.src) + ' • ' : '') + 'หน่วย ' + esc(it.u) + ' • ผิดมาแล้ว ' + (it.miss || 1) + ' ครั้ง' + (it.st ? ' • ถูกติดกัน ' + it.st + '/' + MASTER : '') + '</div><div class="q">' + esc(it.q) + '</div>' +
    c.map(function (x, ci) { return '<button class="opt" data-bk="' + ci + '"><b>' + L[ci] + '</b><span>' + esc(x) + '</span></button>'; }).join('') + hintHTML('b' + k, it.e, it.u, c.length, a) + '<div id="bkFb"></div></div></div>');
  delete HINTED['b' + k]; hydrate();
  $('#bkStop').onclick = bankEnd;
  $$('[data-bk]').forEach(function (btn) { btn.onclick = function () {
    var ci = +btn.dataset.bk, ok = ci === a;
    $$('[data-bk]').forEach(function (x, j) { x.disabled = true; x.classList.add(j === a ? 'right' : j === ci ? 'wrong' : 'dim'); });
    var hb = HINTED['b' + k]; $$('.hintrow').forEach(function (x) { x.remove(); }); if (!(ok && hb)) bankMark({ q: it.q, c: it.c, a: it.a, e: it.e, src: it.src, u: it.u }, ok); qTick('review'); dailyTick(); BR.n++; if (ok) { BR.ok++; cheer(); } else sfx('bad');
    var left = bankGet().items[k]; if (ok && hb) left = null;
    $('#bkFb').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'bad') + '">' + (ok && hb ? '✔ ถูกต้อง (ใช้คำใบ้) — ข้อนี้ยังอยู่ในคลัง ทวนอีกครั้งโดยไม่ใช้คำใบ้นะ' : ok ? (left ? '✔ ถูกต้อง! จะกลับมาให้ทวนอีกใน ' + Math.round(GAP[left.st] / DAY) + ' วัน' : '✔ ถูกต้อง 3 รอบติด — พิชิตข้อนี้แล้ว 🏆') : '✘ คำตอบคือ ' + L[a] + ' “' + esc(c[a]) + '” — กลับมาทวนอีกครั้งในรอบนี้') + (it.e ? '<br>' + rich(it.e) : '') + '</div><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn" id="bkNext">' + (BR.i + 1 < BR.keys.length ? 'ข้อต่อไป ▶' : 'สรุปผล') + '</button></div>';
    if (!ok && BR.keys.length < 30) BR.keys.push(k);
    $('#bkNext').onclick = function () { BR.i++; BR.i < BR.keys.length ? bankCard() : bankEnd(); };
    $('#bkNext').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }; });
}
function bankEnd() {
  bankSync();
  var st = bankStats(), n = BR.n;
  render('<div class="card center"><h2>สรุปการทบทวน</h2><div class="score">' + BR.ok + '</div><p class="muted">ตอบถูกในรอบนี้ (จาก ' + n + ' ครั้งที่ตอบ)</p><div class="row" style="justify-content:center;gap:8px">' + stat('ยังถึงกำหนด', st.due, 'var(--earth)') + stat('อยู่ในคลัง', st.total) + stat('พิชิตแล้ว', st.mastered, 'var(--ok)') + '</div>' +
    '<div class="row" style="justify-content:center;margin-top:10px"><button class="btn" id="bkBack">กลับคลัง</button><button class="btn-ghost" id="bkHome">หน้าหลัก</button></div></div>');
  $('#bkBack').onclick = bankView; $('#bkHome').onclick = goHome;
}

/* ---------------- 🎮 ติวสดแบบ Kahoot ---------------- */
var LV = null, LVC = ['#e21b3c', '#1368ce', '#d89e00', '#26890c'], LVS = ['▲', '◆', '●', '■'];
/* เสียงประกอบ (สังเคราะห์ด้วย WebAudio ไม่ต้องโหลดไฟล์) */
var LA = { on: (function () { try { return localStorage.getItem('tgeot_lvsnd') !== '0'; } catch (e) { return true; } })(), loop: null, step: 0 };
function lvCtx() { if (!LA.on) return null; try { var C = SFX.ctx = SFX.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (C.state === 'suspended') C.resume(); return C; } catch (e) { return null; } }
function lvTone(f, d, type, vol, at) {
  var C = lvCtx(); if (!C) return; var t = C.currentTime + (at || 0), o = C.createOscillator(), g = C.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(C.destination); o.start(t); o.stop(t + d + 0.02);
}
function lvNoise(d, vol, at, hp) {
  var C = lvCtx(); if (!C) return; var t = C.currentTime + (at || 0), n = Math.floor(C.sampleRate * d), b = C.createBuffer(1, n, C.sampleRate), x = b.getChannelData(0);
  for (var i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
  var s = C.createBufferSource(), g = C.createGain(), f = C.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 800; s.buffer = b; g.gain.value = vol || 0.12; s.connect(f); f.connect(g); g.connect(C.destination); s.start(t);
}
function lvSnd(k) {
  if (!LA.on) return;
  var N = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
  if (k === 'join') { lvTone(N(84), 0.12, 'triangle', 0.12); lvTone(N(91), 0.16, 'triangle', 0.1, 0.07); }
  else if (k === 'tick') lvTone(N(88), 0.05, 'square', 0.05);
  else if (k === 'tock') lvTone(N(81), 0.05, 'square', 0.05);
  else if (k === 'hurry') { lvTone(N(93), 0.08, 'square', 0.08); }
  else if (k === 'lock') { lvTone(N(76), 0.07, 'triangle', 0.14); lvTone(N(83), 0.1, 'triangle', 0.12, 0.06); }
  else if (k === 'ready') { lvTone(N(72), 0.18, 'sawtooth', 0.07); }
  else if (k === 'go') { [72, 76, 79, 84].forEach(function (m, i) { lvTone(N(m), 0.14, 'square', 0.07, i * 0.06); }); }
  else if (k === 'gong') { lvTone(N(45), 1.6, 'sine', 0.25); lvTone(N(57), 1.2, 'triangle', 0.08); lvNoise(0.5, 0.05, 0, 2000); }
  else if (k === 'right') { [72, 76, 79, 84, 88].forEach(function (m, i) { lvTone(N(m), 0.18, 'triangle', 0.12, i * 0.07); }); }
  else if (k === 'wrong') { lvTone(N(55), 0.25, 'sawtooth', 0.09); lvTone(N(50), 0.45, 'sawtooth', 0.09, 0.22); }
  else if (k === 'drum') { for (var i = 0; i < 26; i++) lvNoise(0.06, 0.05 + i * 0.004, i * 0.07, 300); }
  else if (k === 'fanfare') { [[67, 0], [72, 0.15], [76, 0.3], [79, 0.45], [84, 0.7]].forEach(function (x) { lvTone(N(x[0]), x[1] === 0.7 ? 0.9 : 0.16, 'square', 0.08, x[1]); lvTone(N(x[0] - 12), x[1] === 0.7 ? 0.9 : 0.16, 'triangle', 0.08, x[1]); }); }
  else if (k === 'board') { [79, 83, 86].forEach(function (m, i) { lvTone(N(m), 0.12, 'triangle', 0.09, i * 0.09); }); }
}
/* เพลงวนในห้องรอ / ระหว่างคิด */
function lvMusic(kind) {
  if (LA.loop && LA.loop.kind === kind) return; lvMusicStop(); if (!kind || !LA.on) return;
  var N = function (m) { return 440 * Math.pow(2, (m - 69) / 12); }, bass = [48, 48, 55, 55, 53, 53, 50, 55], mel = [72, 76, 79, 76, 74, 77, 81, 79, 76, 79, 84, 79, 77, 74, 71, 74];
  LA.step = 0;
  LA.loop = { kind: kind, id: setInterval(function () {
    var s = LA.step++;
    if (kind === 'lobby') { if (s % 2 === 0) lvTone(N(bass[(s / 2 | 0) % 8]), 0.22, 'triangle', 0.07); lvTone(N(mel[s % 16]), 0.12, 'square', 0.025); if (s % 4 === 2) lvNoise(0.03, 0.03, 0, 6000); }
    else { if (s % 2 === 0) lvTone(N(bass[(s / 4 | 0) % 8] + 12), 0.1, 'triangle', 0.05); if (s % 4 === 0) lvNoise(0.03, 0.035, 0, 5000); }
  }, kind === 'lobby' ? 190 : 230) };
}
function lvMusicStop() { if (LA.loop) clearInterval(LA.loop.id); LA.loop = null; }
function lvSndBtn() { return '<button class="btn-ghost btn-sm" id="lvSnd" title="เปิด/ปิดเสียงติวสด">' + (LA.on ? '🔊' : '🔇') + '</button>'; }
function lvSndBind() { var b = $('#lvSnd'); if (b) b.onclick = function () { LA.on = !LA.on; try { localStorage.setItem('tgeot_lvsnd', LA.on ? '1' : '0'); } catch (e) {} b.textContent = LA.on ? '🔊' : '🔇'; if (!LA.on) lvMusicStop(); else { LV && (LV.mk = ''); lvSnd('join'); } }; }
function lvImg(q) { return q && q.img ? '<img class="lvimg" src="' + esc(q.img) + '" alt="ภาพประกอบโจทย์" referrerpolicy="no-referrer">' : ''; }
function liveStop() { if (LV && LV.timer) clearTimeout(LV.timer); if (LV && LV.tk) clearInterval(LV.tk); lvMusicStop(); LV = null; }
function lvJoinUrl(pin) { return location.href.split('#')[0].split('?')[0] + (window.TGEO_DEMO ? '?demo' : '') + '#live=' + pin; }

/* ---------- นักเรียน ---------- */
function liveJoinView(pin0) {
  pin0 = typeof pin0 === 'string' ? pin0 : ''; liveStop();
  var guest = !TOKEN, nick = load('tgeot_lvnick') || '';
  render('<button class="btn-ghost btn-sm" id="bBack">← ' + (guest ? 'เข้าสู่ระบบ' : 'หน้าหลัก') + '</button><div class="card center lvjoin" style="margin-top:10px"><div class="lvlogo">TGeo<b>!</b></div><h2>🎮 เข้าห้องติวสด</h2><p class="muted">ใส่ Game PIN 4 หลักบนจอครู หรือสแกน QR บนจอ</p><input id="lvPin" inputmode="numeric" maxlength="4" value="' + esc(pin0 || '') + '" placeholder="Game PIN">' +
    (guest ? '<input id="lvNick" maxlength="20" value="' + esc(nick) + '" placeholder="ชื่อเล่น" style="font:600 22px Mitr,sans-serif;text-align:center;max-width:260px;margin:4px auto;display:block;border:3px solid #cbd5e1;border-radius:10px"><p class="small muted">เล่นได้เลยไม่ต้องล็อกอิน • คะแนนไม่บันทึกเข้าระบบ</p>' : '') +
    '<div><button class="btn lventer" id="lvGo">เข้าเกม ▶</button></div></div>');
  $('#bBack').onclick = function () { liveStop(); if (TOKEN && ME) goHome(); else showLogin(); };
  var go = function () { var pin = $('#lvPin').value.replace(/\D/g, ''); if (pin.length !== 4) return toast('PIN ต้องมี 4 หลัก'); if (guest) { var nk = $('#lvNick').value.trim(); if (nk.length < 2) return toast('ตั้งชื่อเล่นอย่างน้อย 2 ตัวอักษร'); store('tgeot_lvnick', nk); liveEnter(pin, nk); } else liveEnter(pin); };
  $('#lvGo').onclick = go; $('#lvPin').onkeydown = function (e) { if (e.key === 'Enter') go(); }; if ($('#lvNick')) $('#lvNick').onkeydown = $('#lvPin').onkeydown;
  if (!pin0) $('#lvPin').focus(); else if ($('#lvNick') && !nick) $('#lvNick').focus();
}
function liveEnter(pin, nick) { lvCtx(); call(nick ? 'liveJoinGuest' : 'liveJoin', nick ? { pin: pin, name: nick } : { pin: pin }).then(function (r) { lvSnd('join'); LV = { pin: pin, title: r.title, key: '', mk: '', gid: r.gid || '' }; livePlay(); }, function (e) { if (nick && /ไม่รู้จัก|unknown/i.test(String(e))) toast('ครูต้องอัปเดตไฟล์ TGeoPlus ก่อน จึงจะเล่นแบบไม่ล็อกอินได้', 5000); }); }
function liveAutoJoin() {
  var k = 'tgeot_lvpend', pin = load(k); if (!pin || !ME) return; store(k, '');
  liveJoinView(pin); setTimeout(function () { liveEnter(pin); }, 200);
}
function livePlay() {
  if (!LV) return;
  call('livePoll', { pin: LV.pin, gid: LV.gid }, true).then(function (s) {
    if (!LV) return;
    if (LV.drawn && !$('#lvStu')) return liveStop();
    var stage = s.phase === 'q' ? (s.ready > 0 ? 'r' : 'q') : s.phase, key = stage + ':' + s.cur + ':' + (s.mine === null ? '' : s.mine);
    if (key !== LV.key) liveStudentDraw(s, LV.key.split(':')[0] + ':' + LV.key.split(':')[1] !== stage + ':' + s.cur); else lvLiveTick(s);
    LV.key = key;
    if (s.phase !== 'end') LV.timer = setTimeout(livePlay, s.phase === 'q' ? (s.ready > 0 ? 700 : 1200) : 1800);
  }, function () { if (LV) LV.timer = setTimeout(livePlay, 3000); });
}
function lvLiveTick(s) {
  var t = $('#lvLeft'); if (t && s.phase === 'q') { t.textContent = s.ready > 0 ? s.ready : s.left; }
  var r = $('#lvReady'); if (r && s.ready > 0) r.textContent = s.ready;
}
function lvHead(s) {
  return '<div class="lvbar"><span>PIN ' + esc(LV.pin) + '</span><b>' + (s.cur >= 0 && s.cur < s.n ? (s.cur + 1) + ' / ' + s.n : esc(LV.title)) + '</b><span>' + (s.streak > 1 ? '🔥' + s.streak + ' ' : '') + '⭐ ' + s.score + '</span>' + lvSndBtn() + '</div>';
}
function liveStudentDraw(s, fresh) {
  var L = s.q && s.q.abcd ? 'ABCD' : 'กขคง', body, cls = 'lvstu';
  if (s.phase === 'lobby') {
    body = '<div class="lvwait"><div class="lvlogo">TGeo<b>!</b></div><h2>คุณอยู่ในเกมแล้ว! 🎉</h2><p>เห็นชื่อตัวเองบนจอครูไหม?</p><div class="lvdots"><i></i><i></i><i></i></div><p class="small">รอครูเริ่มเกม…</p></div>'; cls += ' lvbg';
  } else if (s.phase === 'q' && s.ready > 0) {
    if (fresh) lvSnd('ready');
    body = '<div class="lvready"><p>ข้อ ' + (s.cur + 1) + ' จาก ' + s.n + '</p><div class="lvnum" id="lvReady">' + s.ready + '</div><p>เตรียมตัว!</p></div>'; cls += ' lvbg';
  } else if (s.phase === 'q') {
    if (s.mine === null) {
      if (fresh) lvSnd('go');
      body = '<div class="lvqtxt">' + exImg(s.q.src) + lvImg(s.q) + '<div>' + esc(s.q.q) + '</div><span class="lvclock" id="lvLeft">' + s.left + '</span></div><div class="lvtiles">' + s.q.c.map(function (c, i) {
        return '<button class="lvtile" data-lv="' + i + '" style="background:' + LVC[i] + '"><span class="lvshape">' + LVS[i] + '</span><span class="lvtext"><b>' + L[i] + '</b> ' + esc(c) + '</span></button>'; }).join('') + '</div>';
    } else {
      body = '<div class="lvwait"><div class="lvshape big" style="color:' + LVC[s.mine] + '">' + LVS[s.mine] + '</div><h2>ส่งคำตอบแล้ว!</h2><p>คิดเร็วดี 🤔 รอดูว่าถูกไหม…</p><div class="lvdots"><i></i><i></i><i></i></div></div>'; cls += ' lvbg';
    }
  } else if (s.phase === 'reveal') {
    var last = s.last, ok = last && last.ok;
    if (fresh) lvSnd(ok ? 'right' : 'wrong');
    cls += ok ? ' lvok' : ' lvno';
    body = '<div class="lvres"><div class="lvbig">' + (last === null ? '⌛' : ok ? '✔' : '✘') + '</div><h2>' + (last === null ? 'หมดเวลา!' : ok ? 'ถูกต้อง!' : 'ยังไม่ถูก') + '</h2>' +
      (ok ? '<div class="lvpts">+' + last.pts + '</div>' + (last.bonus ? '<div class="lvstreak">🔥 ตอบถูกติดกัน ' + s.streak + ' ข้อ • โบนัส +' + last.bonus + '</div>' : '') : '<p>คำตอบคือ <b>' + LVS[s.a] + ' ' + L[s.a] + '. ' + esc(s.q.c[s.a]) + '</b></p>' + (s.streak === 0 && last ? '<p class="small">สตรีคหลุด ข้อหน้าเอาใหม่! 💪</p>' : '')) +
      '<div class="lvrank">อันดับ <b>' + (s.rank || '-') + '</b> จาก ' + s.players + (s.move > 0 ? ' <span class="up">▲' + s.move + '</span>' : s.move < 0 ? ' <span class="dn">▼' + (-s.move) + '</span>' : '') + '</div>' +
      (s.behind ? '<p class="small">ตามหลัง ' + esc(s.behind.name) + ' อยู่ ' + s.behind.gap + ' แต้ม</p>' : s.rank === 1 ? '<p class="small">👑 นำอยู่! รักษาไว้นะ</p>' : '') + '</div>';
  } else {
    if (fresh) { lvSnd(s.rank && s.rank <= 3 ? 'fanfare' : 'board'); if (s.rank && s.rank <= 3) cheer('win'); }
    cls += ' lvbg';
    body = '<div class="lvres"><div class="lvbig">' + (s.rank === 1 ? '🥇' : s.rank === 2 ? '🥈' : s.rank === 3 ? '🥉' : '🏁') + '</div><h2>' + (s.rank && s.rank <= 3 ? 'ขึ้นโพเดียม!' : 'จบเกม') + '</h2><div class="lvpts">' + s.score + ' แต้ม</div><div class="lvrank">อันดับ <b>' + (s.rank || '-') + '</b> จาก ' + (s.players || '-') + '</div>' +
      '<div class="lvtop">' + (s.top || []).map(function (t) { return '<div><span>' + (['🥇', '🥈', '🥉'][t.rank - 1] || t.rank + '.') + ' ' + esc(t.name) + '</span><b>' + t.score + '</b></div>'; }).join('') + '</div><button class="btn" id="lvHome">' + (TOKEN ? 'หน้าหลัก' : '🎮 เล่นเกมใหม่') + '</button></div>';
  }
  render('<div id="lvStu" class="' + cls + ' lvover">' + lvHead(s) + body + '</div>'); LV.drawn = true; lvSndBind();
  if ($('#lvHome')) $('#lvHome').onclick = function () { liveStop(); if (TOKEN && ME) goHome(); else liveJoinView(); };
  $$('[data-lv]').forEach(function (b) { b.onclick = function () { var c = +b.dataset.lv; lvSnd('lock'); $$('[data-lv]').forEach(function (x) { x.disabled = true; if (x !== b) x.classList.add('off'); }); b.classList.add('sel');
    call('liveAnswer', { pin: LV.pin, qi: s.cur, c: c, gid: LV.gid }).then(function () { LV.key = ''; clearTimeout(LV.timer); livePlay(); }, function () { LV.key = ''; }); }; });
}

/* ---------- ครู: สร้างและคุมห้อง ---------- */
var LVB = null;
function adminLive() {
  liveStop();
  var units = openUnits(), BK = { phy: 'ก', hum: 'ม', tec: 'ท' }[CERT_KIND] || 'ก';
  render(adminTabs('l') + '<div class="card"><h2>🎮 ติวสด (แบบ Kahoot)</h2><p class="small muted">นักเรียนเข้าเกมได้ 3 ทาง: กด 🎮 ติวสด แล้วใส่ PIN • สแกน QR บนจอ • หรือเล่นแบบไม่ล็อกอิน (ตั้งชื่อเล่น) • ตอบถูก 500–1,000 แต้ม (ยิ่งเร็วยิ่งได้มาก) + โบนัสตอบถูกติดกันสูงสุด +500</p>' +
    '<label>1) เลือกชุดข้อสอบ</label><select id="lvK"><option value="">— เลือกชุด —</option><option value="real">📘 ข้อสอบจริง TGeo 2567–2569</option><option value="para">🧩 ข้อสอบคู่ขนานประจำหน่วย</option><option value="unit">📝 แบบทดสอบประจำหน่วย</option>' +
    '<option value="set:H">🔥 TGeo-Hardcore</option><option value="set:E1">📣 TGeo-Echo70 ชุด 1</option><option value="set:E2">📣 TGeo-Echo70 ชุด 2</option><option value="set:B1">🚀 TGeo-Beyond ชุด 1</option><option value="set:B2">🚀 TGeo-Beyond ชุด 2</option><option value="set:B3">🚀 TGeo-Beyond ชุด 3</option><option value="set:M26">🖼️ TGeo MMT 2026 (ข้อสอบภาพ)</option><option value="set:M25">🖼️ TGeo MMT 2025 (ข้อสอบภาพ)</option><option value="set:M24">🖼️ TGeo MMT 2024 (ข้อสอบภาพ)</option><option value="set:M23">🖼️ TGeo MMT 2023 (ข้อสอบภาพ)</option><option value="set:M22">🖼️ TGeo MMT 2022 (ข้อสอบภาพ)</option><option value="set:M20">🖼️ TGeo MMT 2020 (ข้อสอบภาพ)</option><option value="set:M19">🖼️ TGeo MMT 2019 (ข้อสอบภาพ)</option><option value="set:M18">🖼️ TGeo MMT 2018 (ข้อสอบภาพ)</option><option value="set:ALL">🎲 สุ่มรวมทุกชุด (Hardcore + Echo70 + Beyond)</option></select>' +
    '<div id="lvSW" class="hide"><label>2) เลือกขอบเขต</label><select id="lvS"></select><div class="small muted" id="lvCnt"></div></div>' +
    '<div class="row" style="gap:10px"><label class="grow">จำนวนข้อ<select id="lvN"><option>5</option><option selected>10</option><option>15</option><option>20</option><option>30</option></select></label><label class="grow">เวลาต่อข้อ<select id="lvT"><option value="10">10 วิ</option><option value="20" selected>20 วิ</option><option value="30">30 วิ</option><option value="45">45 วิ</option><option value="60">60 วิ</option><option value="90">90 วิ</option></select></label></div>' +
    '<label class="row" style="gap:6px;margin-top:8px"><input type="checkbox" id="lvAuto" checked style="width:auto"> เฉลยอัตโนมัติเมื่อทุกคนตอบครบ</label>' +
    '<label class="row" style="gap:6px"><input type="checkbox" id="lvFull" style="width:auto"> เปิดโหมดเต็มจอ (สำหรับโปรเจกเตอร์)</label>' +
    '<div class="row" style="gap:8px;margin-top:12px"><button class="btn" id="lvNew" disabled>สร้างเกม ▶</button>' + lvSndBtn() + '</div></div>');
  bindTabs(); lvSndBind();
  var cnt = function () {
    var k = $('#lvK').value, v = $('#lvS').value, n = null;
    if (k.indexOf('set:') === 0 && LVB) { var code = k.slice(4); n = LVB.items.filter(function (q) { return (code === 'ALL' || q.s === code) && (v === 'all' || q.k === v || q.k.charAt(0) === v); }).length; }
    $('#lvCnt').textContent = n === null ? '' : 'มีข้อสอบ ' + n + ' ข้อ' + (n === 0 ? ' — เลือกขอบเขตอื่น' : '');
    $('#lvNew').disabled = !k || n === 0;
  };
  var fill = function () {
    var k = $('#lvK').value, o = [];
    if (k === 'real') o = [['real', 'ทุกปี ทุกหน่วย'], ['y2567', 'ปี 2567'], ['y2568', 'ปี 2568'], ['y2569', 'ปี 2569'], ['mix', 'ผสม ข้อสอบจริง + คู่ขนาน']];
    else if (k === 'para') o = [['para', 'ทุกหน่วย']].concat(units.map(function (u) { return ['p' + u.code, 'หน่วย ' + u.code + ' ' + u.title]; }));
    else if (k === 'unit') o = units.map(function (u) { return [u.code, 'หน่วย ' + u.code + ' ' + u.title]; });
    else if (k.indexOf('set:') === 0) {
      var cats = (LVB && LVB.cats) || {}, mine = Object.keys(cats).filter(function (c) { return c.charAt(0) === BK; }).sort();
      o = [[BK, 'เฉพาะเล่มนี้ (ทุกบท)']].concat(mine.map(function (c) { return [c, 'บท ' + c + ' ' + cats[c]]; })).concat([['all', 'ทุกเล่ม (กายภาพ + มนุษย์ + เทคนิค)']]);
      if (!LVB) fetch('content/livebank.json?v=' + ((window.TGEO_CONFIG || {}).version || '')).then(function (r) { return r.json(); }).then(function (d) { LVB = d; fill(); }).catch(function () {});
    }
    $('#lvSW').classList.toggle('hide', !k);
    $('#lvS').innerHTML = o.map(function (x) { return '<option value="' + esc(x[0]) + '">' + esc(x[1]) + '</option>'; }).join('');
    cnt();
  };
  $('#lvK').onchange = fill; $('#lvS').onchange = cnt;
  $('#lvNew').onclick = function () {
    lvCtx(); var k = $('#lvK').value, sel = $('#lvS'), src = k.indexOf('set:') === 0 ? k + ':' + sel.value : sel.value;
    var title = $('#lvK').options[$('#lvK').selectedIndex].text.replace(/^\W+\s*/, '') + ' • ' + sel.options[sel.selectedIndex].text;
    var full = $('#lvFull').checked;
    call('liveCreate', { token: ADM.token, source: src, title: title, n: $('#lvN').value, sec: $('#lvT').value }).then(function (r) { LV = { pin: r.pin, host: true, key: '', auto: $('#lvAuto').checked, seen: 0, full: full }; if (full) lvFsEnter(); liveHost(); });
  };
}
function lvFsEnter() { try { var d = document.documentElement; (d.requestFullscreen || d.webkitRequestFullscreen || function () {}).call(d); } catch (e) {} }
function lvFsExit() { try { if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} }
function liveHost() {
  if (!LV || !LV.host) return;
  call('liveHost', { token: ADM.token, pin: LV.pin }, true).then(function (s) {
    if (!LV || !LV.host) return;
    if (LV.drawn && !$('#lvRoot')) return liveStop();
    var ready = s.ready || 0, stage = s.phase === 'q' ? (ready > 0 ? 'r' : 'q') : s.phase === 'reveal' && LV.board ? 'b' : s.phase;
    var key = stage + ':' + s.cur + ':' + s.players + ':' + (stage === 'q' ? s.answered : '') + ':' + (s.phase === 'lobby' ? s.names.length : '');
    if (s.phase === 'lobby' && s.players > LV.seen) lvSnd('join');
    LV.seen = s.players;
    if (stage === 'q' && s.answered > (LV.ans || 0)) lvSnd('lock');
    LV.ans = stage === 'q' ? s.answered : 0;
    if (key !== LV.key) liveHostDraw(s, stage, LV.key.split(':').slice(0, 2).join(':') !== stage + ':' + s.cur);
    else lvHostTick(s, stage);
    LV.key = key; LV.s = s;
    var allIn = s.players > 0 && s.answered >= s.players;
    if (s.phase === 'q' && ready === 0 && (s.left <= 0 || (LV.auto && allIn)) && !LV.revealing) { LV.revealing = true; call('liveReveal', { token: ADM.token, pin: LV.pin }, true).then(function () { LV.revealing = false; LV.key = ''; }, function () { LV.revealing = false; }); }
    if (s.phase !== 'end') LV.timer = setTimeout(liveHost, s.phase === 'q' ? 900 : 1500);
  }, function () { if (LV) LV.timer = setTimeout(liveHost, 3000); });
}
function lvHostTick(s, stage) {
  if (stage === 'r') { var r = $('#lvReady'); if (r && r.textContent !== String(s.ready)) { r.textContent = s.ready; lvSnd('ready'); } }
  if (stage === 'q') { var t = $('#lvLeft'); if (t) { t.textContent = s.left; t.parentNode.classList.toggle('hurry', s.left <= 5); if (s.left !== LV.lastLeft && s.left <= 5 && s.left > 0) lvSnd('hurry'); LV.lastLeft = s.left; var ring = $('#lvRing'); if (ring) ring.style.setProperty('--p', Math.round(s.left * 100 / s.sec)); } }
}
function lvPodium(board) {
  var p = [board[1], board[0], board[2]], h = [150, 210, 110], cls = ['p2', 'p1', 'p3'], md = ['🥈', '🥇', '🥉'];
  return '<div class="lvpodium">' + p.map(function (b, i) { return '<div class="pcol ' + cls[i] + '" style="animation-delay:' + [1.2, 2.6, 0.2][i] + 's">' + (b ? '<div class="pname">' + esc(b.name) + '</div><div class="pscore">' + b.score + '</div>' : '<div class="pname">—</div>') + '<div class="pblock" style="height:' + h[i] + 'px">' + md[i] + '</div></div>'; }).join('') + '</div>';
}
function liveHostDraw(s, stage, fresh) {
  var L = s.q && s.q.abcd ? 'ABCD' : 'กขคง', btn = '', body = '', cls = 'lvhost';
  if (stage !== 'lobby') lvMusic(stage === 'q' ? 'think' : null); else lvMusic('lobby');
  if (stage === 'lobby') {
    var url = lvJoinUrl(s.pin);
    body = '<div class="lvlobby"><div class="lvjoinbox"><div><div class="small">เข้าเกมที่ ' + esc(location.host || 'หน้าเว็บบทเรียน') + ' → 🎮 ติวสด</div><div class="lvpin">Game PIN: <b>' + s.pin + '</b></div></div><div class="lvqr" id="lvQr"></div></div>' +
      '<div class="lvcount"><b>' + s.players + '</b> ผู้เล่น</div><div class="lvnames">' + s.names.map(function (n) { return '<span class="lvname" data-kick="' + esc(n) + '" title="แตะเพื่อนำออก">' + esc(n) + '</span>'; }).join('') + (s.players ? '' : '<p class="muted">กำลังรอผู้เล่น…</p>') + '</div></div>';
    btn = '<button class="btn lvstart" id="lvNext"' + (s.players ? '' : ' disabled') + '>▶ เริ่มเกม</button>'; cls += ' lvbg';
  } else if (stage === 'r') {
    if (fresh) lvSnd('ready');
    body = '<div class="lvreadyh"><div class="small">ข้อ ' + (s.cur + 1) + ' / ' + s.n + '</div><h2>' + esc(s.q.q) + '</h2><div class="lvnum" id="lvReady">' + s.ready + '</div></div>'; cls += ' lvbg';
  } else if (stage === 'q') {
    if (fresh) lvSnd('go');
    body = '<div class="lvqhead">' + esc(s.q.q) + '</div><div class="lvmid"><div class="lvtimer" style="--p:100" id="lvRing"><span id="lvLeft">' + s.left + '</span></div>' + exImg(s.q.src) + lvImg(s.q) + '<div class="lvanswers"><b>' + s.answered + '</b><small>ตอบแล้ว / ' + s.players + '</small></div></div>' +
      '<div class="lvtiles host">' + s.q.c.map(function (c, i) { return '<div class="lvtile" style="background:' + LVC[i] + '"><span class="lvshape">' + LVS[i] + '</span><span class="lvtext">' + esc(c) + '</span></div>'; }).join('') + '</div><p class="small muted" style="margin:6px 0 0">' + esc(s.q.src || 'หน่วย ' + s.q.u) + '</p>';
    btn = '<button class="btn-earth" id="lvRev">⏭ เฉลยเลย</button>';
  } else if (stage === 'reveal') {
    if (fresh) lvSnd('gong');
    var mx = Math.max.apply(null, s.dist.concat([1]));
    body = '<div class="lvqhead">' + esc(s.q.q) + '</div><div class="lvbars">' + s.q.c.map(function (c, i) { var ok = i === s.q.a;
      return '<div class="lvbcol' + (ok ? ' ok' : ' dim') + '"><b>' + s.dist[i] + (ok ? ' ✔' : '') + '</b><i style="height:' + Math.max(6, Math.round(s.dist[i] * 160 / mx)) + 'px;background:' + LVC[i] + '"></i><span style="background:' + LVC[i] + '">' + LVS[i] + '</span></div>'; }).join('') + '</div>' +
      '<div class="lvtiles host">' + s.q.c.map(function (c, i) { return '<div class="lvtile' + (i === s.q.a ? '' : ' off') + '" style="background:' + LVC[i] + '"><span class="lvshape">' + LVS[i] + '</span><span class="lvtext">' + esc(c) + (i === s.q.a ? ' ✔' : '') + '</span></div>'; }).join('') + '</div>' +
      '<p class="center mitr" style="margin:8px 0 0">ตอบถูก ' + (s.correct || 0) + ' จาก ' + s.players + ' คน</p>';
    btn = '<button class="btn" id="lvBoard">🏆 ตารางคะแนน</button>';
  } else if (stage === 'b') {
    if (fresh) lvSnd('board');
    body = '<h2 class="center" style="margin:4px 0 10px">🏆 ตารางคะแนน</h2><div class="lvsb">' + s.board.slice(0, 5).map(function (b, i) {
      return '<div class="lvsbrow" style="animation-delay:' + (i * 0.12) + 's"><span class="r">' + b.rank + '</span><span class="grow">' + esc(b.name) + (b.streak > 1 ? ' <small>🔥' + b.streak + '</small>' : '') + '</span>' + (b.move > 0 ? '<span class="up">▲' + b.move + '</span>' : b.move < 0 ? '<span class="dn">▼' + (-b.move) + '</span>' : '') + (b.gain ? '<small class="g">+' + b.gain + '</small>' : '') + '<b>' + b.score + '</b></div>'; }).join('') + '</div>';
    btn = '<button class="btn" id="lvNext">' + (s.cur + 1 < s.n ? 'ข้อต่อไป ▶' : '🏁 ประกาศผล') + '</button>'; cls += ' lvbg';
  } else {
    if (fresh) { lvMusicStop(); lvSnd('drum'); setTimeout(function () { lvSnd('fanfare'); cheer('win'); }, 2500); }
    body = '<h2 class="center" style="margin:0">🏁 ' + esc(s.title) + '</h2>' + lvPodium(s.board) + '<details class="lvall"><summary>ดูคะแนนทุกคน (' + s.board.length + ')</summary>' + s.board.map(function (b) { return '<div class="row" style="justify-content:space-between;border-bottom:1px solid #e5e7eb;padding:4px 0"><span>' + b.rank + '. ' + esc(b.name) + '</span><b>' + b.score + '</b></div>'; }).join('') + '</details>';
    btn = '<button class="btn-ghost" id="lvCopy">📋 คัดลอกผล</button><button class="btn" id="lvAgain">สร้างเกมใหม่</button>'; cls += ' lvbg';
  }
  if (LV.full) cls += ' lvfull';
  render((LV.full ? '' : adminTabs('l')) + '<div class="card ' + cls + '" id="lvRoot"><div class="lvtop2"><span class="pill">PIN ' + s.pin + '</span><span class="small">' + esc(s.title) + '</span><span class="row" style="gap:6px">' + lvSndBtn() + '<button class="btn-ghost btn-sm" id="lvFs" title="เต็มจอ">' + (LV.full ? '🗗 ย่อ' : '⛶ เต็มจอ') + '</button></span></div>' + body + '<div class="row" style="justify-content:flex-end;margin-top:12px;gap:8px">' + (s.phase !== 'end' ? '<button class="btn-ghost btn-sm" id="lvEnd">จบเกม</button>' : '') + btn + '</div></div>');
  LV.drawn = true; if (!LV.full) bindTabs(); lvSndBind();
  $('#lvFs').onclick = function () { LV.full = !LV.full; if (LV.full) lvFsEnter(); else lvFsExit(); LV.key = ''; liveHostDraw(s, stage, false); LV.key = ''; };
  if ($('#lvQr') && window.QRCode) { try { new window.QRCode($('#lvQr'), { text: lvJoinUrl(s.pin), width: LV.full ? 240 : 168, height: LV.full ? 240 : 168 }); } catch (e) {} }
  else if ($('#lvQr')) $('#lvQr').innerHTML = '<div class="small" style="max-width:170px;word-break:break-all">' + esc(lvJoinUrl(s.pin)) + '</div>';
  var act = function (a) { call(a, { token: ADM.token, pin: LV.pin }).then(function () { LV.key = ''; LV.board = false; clearTimeout(LV.timer); liveHost(); }); };
  if ($('#lvNext')) $('#lvNext').onclick = function () { lvCtx(); act('liveNext'); };
  if ($('#lvRev')) $('#lvRev').onclick = function () { act('liveReveal'); };
  if ($('#lvBoard')) $('#lvBoard').onclick = function () { LV.board = true; LV.key = ''; liveHostDraw(LV.s, 'b', true); LV.key = 'b:' + LV.s.cur + ':' + LV.s.players + '::'; };
  if ($('#lvEnd')) $('#lvEnd').onclick = function () { if (this.dataset.sure) act('liveEnd'); else { this.dataset.sure = 1; this.textContent = 'แตะอีกครั้งเพื่อจบ'; } };
  if ($('#lvAgain')) $('#lvAgain').onclick = function () { lvFsExit(); adminLive(); };
  $$('[data-kick]').forEach(function (x) { x.onclick = function () { if (!x.dataset.sure) { x.dataset.sure = 1; x.classList.add('kick'); return; } call('liveKick', { token: ADM.token, pin: LV.pin, name: x.dataset.kick }).then(function () { LV.key = ''; }); }; });
  if ($('#lvCopy')) $('#lvCopy').onclick = function () { var t = ['อันดับ\tชื่อ\tคะแนน'].concat(s.board.map(function (b) { return b.rank + '\t' + b.name + '\t' + b.score; })).join('\n'); if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast('คัดลอกแล้ว'); }); };
}

/* ---------------- tasks / certs / leaderboard ---------------- */
function taskView(u) {
  render('<button class="btn-ghost btn-sm" id="bBack">← แผนที่หน่วย</button><div class="card" style="margin-top:10px"><span class="wtag">📎 ใบงานหน่วย ' + esc(u.code) + '</span><h2>' + esc(u.task.title) + '</h2><div class="content">' + u.task.html + '</div><label>คำตอบ</label><textarea id="tx" rows="6"></textarea><label>แนบรูป (ไม่เกิน 5 MB)</label><input id="tf" type="file" accept="image/*,application/pdf"><button class="btn-earth" style="margin-top:12px" id="bSendT">ส่งใบงาน</button></div>');
  $('#bBack').onclick = function () { openUnit(u.code); };
  $('#bSendT').onclick = function () {
    var f = $('#tf').files[0], send = function (file) { call('submitTask', { unit: u.code, text: $('#tx').value, file: file, max: u.task.max || 10 }).then(function () { toast('✅ ส่งใบงานแล้ว'); openUnit(u.code); }); };
    if (!f) return send(null);
    if (f.size > 5 * 1024 * 1024) return toast('ไฟล์ใหญ่เกิน 5 MB');
    var rd = new FileReader(); rd.onload = function () { send({ name: f.name, mime: f.type, data: String(rd.result).split(',')[1] }); }; rd.readAsDataURL(f);
  };
}
function myTasks() {
  call('myTasks', {}).then(function (list) {
    render('<button class="btn-ghost btn-sm" id="bBack">← หน้าหลัก</button><div class="card" style="margin-top:10px"><h2>📝 ใบงานของฉัน</h2>' + (list.length ? '<div class="tablewrap"><table><tr><th>หน่วย</th><th>ส่งเมื่อ</th><th>คะแนน</th><th>ความเห็นครู</th></tr>' + list.map(function (t) { return '<tr><td>' + esc(t.unit) + '</td><td>' + esc(t.at) + (t.file ? ' • <a href="' + esc(t.file) + '" target="_blank" rel="noopener">ไฟล์</a>' : '') + '</td><td>' + (t.score === null ? 'รอตรวจ' : t.score + '/' + t.max) + '</td><td>' + esc(t.fb || '') + '</td></tr>'; }).join('') + '</table></div>' : '<p class="muted">ยังไม่ได้ส่งใบงาน ใบงานอยู่ในหน้าแผนที่ของแต่ละหน่วย</p>') + '</div>');
    $('#bBack').onclick = goHome;
  });
}
function myCerts() {
  var list = Object.keys(PROG.units || {}).filter(function (k) { return PROG.units[k].cert; });
  render('<button class="btn-ghost btn-sm" id="bBack">← หน้าหลัก</button><div class="card" style="margin-top:10px"><h2>🏅 เกียรติบัตรของฉัน</h2>' + (list.length ? list.map(function (k) { return '<div class="st done"><div class="ic">🏅</div><div class="grow"><b>หน่วย ' + esc(k) + '</b><small>' + esc(PROG.units[k].cert) + '</small></div><button class="btn-earth btn-sm" data-c="' + esc(PROG.units[k].cert) + '">ดู/พิมพ์</button></div>'; }).join('') : '<p class="muted">สอบหลังเรียนผ่านเกณฑ์เพื่อรับเกียรติบัตรประจำหน่วย</p>') + '</div>');
  $('#bBack').onclick = goHome; $$('[data-c]').forEach(function (b) { b.onclick = function () { certView(b.dataset.c); }; });
}
/* ---------- 🎯 ภารกิจประจำสัปดาห์ (คิดในเครื่อง) ---------- */
var QUESTS = [['review', '🔁', 'ทบทวนคลังข้อที่ผิด', 15], ['flash', '🃏', 'พลิกแฟลชการ์ดคำศัพท์', 20], ['map', '🗺️', 'เล่นแผนที่ปริศนาจบรอบ', 2], ['match', '⚡', 'เล่นจับคู่ศัพท์จบเกม', 2],
  ['lesson', '📖', 'เรียนเนื้อหา/เกมให้จบ', 4], ['mock', '📝', 'ทำสอบเสมือนจริง', 1], ['hint0', '🧠', 'ตอบคำถามในบทเรียนถูกโดยไม่ใช้คำใบ้', 15]];
function qWeek() { var d = new Date(), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); var y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() + 'w' + Math.ceil(((t - y) / 864e5 + 1) / 7); }
function qPick() { var w = qWeek(), h = 0; for (var i = 0; i < w.length; i++) h = (h * 31 + w.charCodeAt(i)) >>> 0; var a = QUESTS.slice(), out = []; while (out.length < 3) { var j = h % a.length; out.push(a.splice(j, 1)[0]); h = Math.floor(h / 7) + 13; } return out; }
function qKey() { return 'tgeot_quest_' + (ME ? ME.id : 'x') + '_' + qWeek(); }
function qGet() { try { return JSON.parse(load(qKey()) || '{}'); } catch (e) { return {}; } }
function qTick(ev, n) {
  if (!ME) return; var Q = qPick(), mine = Q.filter(function (q) { return q[0] === ev; })[0]; if (!mine) return;
  var g = qGet(), before = Q.every(function (q) { return (g[q[0]] || 0) >= q[3]; });
  g[ev] = (g[ev] || 0) + (n || 1); store(qKey(), JSON.stringify(g));
  if ((g[ev] - (n || 1)) < mine[3] && g[ev] >= mine[3]) toast('🎯 ภารกิจสำเร็จ: ' + mine[2], 3500);
  if (!before && Q.every(function (q) { return (g[q[0]] || 0) >= q[3]; })) { var k = 'tgeot_questwk_' + ME.id, n2 = (+load(k) || 0) + 1; store(k, String(n2)); setTimeout(function () { cheer('win'); toast('🏆 ทำภารกิจครบทั้งสัปดาห์! (สะสม ' + n2 + ' สัปดาห์)', 5000); }, 400); }
}
function questCard() {
  var Q = qPick(), g = qGet(), all = Q.every(function (q) { return (g[q[0]] || 0) >= q[3]; }), wk = +load('tgeot_questwk_' + (ME ? ME.id : 'x')) || 0;
  var d = new Date(), left = (7 - (d.getDay() || 7)) + 1;
  return '<div class="card quest"><div class="row" style="justify-content:space-between;gap:8px"><b class="mitr">🎯 ภารกิจสัปดาห์นี้</b><span class="pill">' + (all ? '🏆 ครบแล้ว' : 'เหลือ ' + left + ' วัน') + (wk ? ' • สะสม ' + wk + ' สัปดาห์' : '') + '</span></div>' +
    Q.map(function (q) { var v = Math.min(q[3], g[q[0]] || 0), ok = v >= q[3]; return '<div class="qrow' + (ok ? ' ok' : '') + '"><span>' + q[1] + '</span><div class="grow"><div class="small">' + esc(q[2]) + ' <b>' + v + '/' + q[3] + '</b>' + (ok ? ' ✅' : '') + '</div><div class="bar"><i style="width:' + Math.round(v * 100 / q[3]) + '%"></i></div></div></div>'; }).join('') + '</div>';
}

/* ---------- 🏫 แข่งระหว่างห้อง ---------- */
function roomLeagueView() {
  call('roomLeague', {}).then(function (L) {
    render('<button class="btn-ghost btn-sm" id="bBack">← หน้าหลัก</button><div class="card" style="margin-top:10px"><h2>🏆 กระดานคะแนน</h2><div class="wtabs"><button class="btn-ghost btn-sm" data-s="mine">' + (ME.type === 'ภายนอก' ? 'โรงเรียนของฉัน' : 'ห้องของฉัน') + '</button><button class="btn-ghost btn-sm" data-s="all">ทุกห้อง</button><button class="btn-ghost btn-sm on" data-s="rooms">🏫 แข่งระหว่างห้อง</button></div>' +
      '<p class="small muted">จัดอันดับจากแต้มเฉลี่ยต่อคน (ห้องเล็กห้องใหญ่แข่งได้เท่ากัน) • นับห้องที่มีผู้เรียนตั้งแต่ 3 คน</p><div class="tablewrap"><table class="lb"><tr><th>#</th><th>ห้อง/โรงเรียน</th><th>คน</th><th>แต้มเฉลี่ย</th><th>ผ่านเฉลี่ย (หน่วย)</th><th>เข้าเรียนใน 7 วัน</th></tr>' +
      (L.length ? L.map(function (g) { return '<tr><td class="' + (g.me ? 'me' : '') + '">' + (g.rank <= 3 ? ['🥇', '🥈', '🥉'][g.rank - 1] : g.rank) + '</td><td class="' + (g.me ? 'me' : '') + '">' + esc(g.name) + (g.me ? ' (ห้องฉัน)' : '') + '</td><td>' + g.n + '</td><td><b>' + g.avg + '</b></td><td>' + g.done + '</td><td>' + g.act + '%</td></tr>'; }).join('') : '<tr><td colspan="6" class="muted">ยังไม่มีข้อมูล</td></tr>') + '</table></div></div>');
    $('#bBack').onclick = goHome; $$('[data-s]').forEach(function (b) { b.onclick = function () { b.dataset.s === 'rooms' ? roomLeagueView() : leaderboard(b.dataset.s); }; });
  }, function (e) { if (/ไม่รู้จัก|unknown/i.test(String(e))) toast('ครูยังไม่ได้ติดตั้งไฟล์ TGeoPlus ใน Apps Script', 4000); });
}

/* ---------- 💡 คำใบ้ 2 ขั้น (คำถามในบทเรียน + คลังข้อที่ผิด) ---------- */
var HINTED = {};
function hintRef(e, unitCode) {
  var m = String(e || '').match(/(?:น\.|หน้า)\s?\d+(?:\s?[–-]\s?\d+)?(?:\s?,\s?\d+)*/g);
  if (m) return '📖 ทบทวนตำรา ' + m.slice(0, 2).join(', ');
  var o = (CFG.outline || []).filter(function (x) { return x.code === unitCode; })[0];
  return o ? '📖 ทบทวนหน่วย ' + o.code + ' ' + o.title + (o.pages ? ' (หน้า ' + o.pages + ')' : '') : '';
}
function hintHTML(key, e, unitCode, nOpt, ans) {
  var wrong = []; for (var i = 0; i < nOpt; i++) if (i !== ans) wrong.push(i);
  var cut = wrong[Math.floor(Math.random() * wrong.length)];
  return '<div class="hintrow" data-hk="' + esc(key) + '" data-ref="' + esc(hintRef(e, unitCode)) + '" data-cut="' + cut + '"><button class="btn-ghost btn-sm" data-hint>💡 คำใบ้ (1/2)</button><span class="hinttxt small"></span></div>';
}
document.addEventListener('click', function (ev) {
  var b = ev.target.closest && ev.target.closest('[data-hint]'); if (!b) return;
  var row = b.closest('.hintrow'), lv = +(row.dataset.lv || 0) + 1, box = row.parentNode, ref = row.dataset.ref; row.dataset.lv = lv; HINTED[row.dataset.hk] = lv; sfx('tap');
  if (lv === 1 && ref) { $('.hinttxt', row).textContent = ref; b.textContent = '💡 ตัดตัวเลือกผิด (2/2)'; return; }
  var opts = $$('.opt', box), cut = +row.dataset.cut, o = opts[cut];
  if (o) { o.disabled = true; o.classList.add('dim', 'cut'); }
  $('.hinttxt', row).textContent = (ref ? ref + ' • ' : '') + '✂️ ตัดตัวเลือกผิดออก 1 ข้อแล้ว'; b.remove(); row.dataset.lv = 2; HINTED[row.dataset.hk] = 2;
}, true);

/* ---------- 📌 งานที่ได้รับมอบหมาย (นักเรียน) ---------- */
function assignCard() { return '<div id="asgBox"></div>'; }
function assignLoad() {
  call('myAssignments', {}, true).then(function (L) {
    var box = $('#asgBox'); if (!box || !L || !L.length) return;
    var open = L.filter(function (a) { return !a.done; });
    box.innerHTML = '<div class="card asg"><div class="row" style="justify-content:space-between"><b class="mitr">📌 งานที่ครูมอบหมาย</b><span class="pill">' + (open.length ? 'ค้าง ' + open.length + ' งาน' : '✅ ทำครบแล้ว') + '</span></div>' +
      L.slice(0, 6).map(function (a) { return '<div class="asgrow' + (a.done ? ' ok' : a.late ? ' late' : '') + '"><span>' + (a.done ? '✅' : a.late ? '⏰' : '📌') + '</span><div class="grow"><b>' + esc(a.title) + '</b><div class="small muted">' + (a.kind === 'unit' ? 'สอบหลังเรียนผ่านเกณฑ์ หน่วย ' + esc(a.ref) : 'สอบเสมือนจริงได้ ≥ ' + esc(a.ref) + '%') + (a.due ? ' • กำหนดส่ง ' + esc(thDate(a.due)) : '') + (a.late ? ' • <b style="color:var(--bad)">เลยกำหนด</b>' : '') + (a.note ? '<br>' + esc(a.note) : '') + '</div></div>' +
        (a.done ? '' : '<button class="btn-ghost btn-sm" data-asg="' + esc(a.kind) + '" data-ref="' + esc(a.ref) + '">ไปทำ ▶</button>') + '</div>'; }).join('') + '</div>';
    $$('[data-asg]', box).forEach(function (b) { b.onclick = function () { if (b.dataset.asg === 'unit') { var c = $('[data-unit="' + b.dataset.ref + '"]'); if (c) c.click(); else toast('หน่วยนี้ยังไม่เปิด'); } else mockMenu(); }; });
  }, function () {});
}
function thDate(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); if (!m) return s; var M = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']; return (+m[3]) + ' ' + M[+m[2] - 1] + ' ' + (+m[1] + 543); }

/* ---------- 📌 ครู: มอบหมายงาน ---------- */
function adminAssign() {
  call('adminAssignList', { token: ADM.token }).then(function (L) {
    var units = openUnits(), opts = [['all', 'ทุกคน'], ['ภายนอก', 'นักเรียนโรงเรียนอื่น']].concat(CFG.grades.map(function (g) { return [g, g + ' ทุกห้อง']; })).concat(CFG.classes.map(function (r) { return [r, 'ห้อง ' + r]; }));
    render(adminTabs('as') + '<div class="card"><h3 style="margin-top:0">📌 มอบหมายงานใหม่</h3><div class="grid2">' +
      '<div><label>มอบให้</label><select id="asT">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('') + '<option value="__ids">ระบุเลขประจำตัว…</option></select><input id="asIds" class="hide" placeholder="เลขประจำตัว คั่นด้วย , เช่น 34969,35099"></div>' +
      '<div><label>ประเภทงาน</label><select id="asK"><option value="unit">ผ่านสอบหลังเรียนของหน่วย</option><option value="mock">ทำสอบเสมือนจริงได้ตามเกณฑ์</option></select></div>' +
      '<div id="asRefU"><label>หน่วย</label><select id="asU">' + units.map(function (o) { return '<option value="' + esc(o.code) + '">หน่วย ' + esc(o.code) + ' ' + esc(o.title) + '</option>'; }).join('') + '</select></div>' +
      '<div id="asRefM" class="hide"><label>ร้อยละขั้นต่ำ</label><select id="asM"><option>50</option><option selected>60</option><option>70</option><option>80</option></select></div>' +
      '<div><label>กำหนดส่ง</label><input id="asD" type="date"></div><div><label>ชื่องาน</label><input id="asN" placeholder="ตั้งชื่อให้นักเรียนเห็น"></div></div>' +
      '<label>หมายเหตุถึงนักเรียน (ถ้ามี)</label><input id="asNote" placeholder="เช่น ทำก่อนคาบติวสด">' +
      '<div class="row" style="margin-top:10px"><button class="btn" id="asSave">📌 มอบหมาย</button></div></div>' +
      '<div class="card"><h3 style="margin-top:0">งานที่มอบหมายแล้ว (' + L.length + ')</h3>' + (L.length ? L.map(function (a, i) { var pct = a.total ? Math.round(a.done * 100 / a.total) : 0;
        return '<details class="asgadm"><summary><div class="grow"><b>' + esc(a.title) + '</b><div class="small muted">มอบให้ ' + esc(a.target) + ' • ' + (a.kind === 'unit' ? 'หน่วย ' + esc(a.ref) : 'สอบเสมือนจริง ≥ ' + esc(a.ref) + '%') + (a.due ? ' • ส่ง ' + esc(thDate(a.due)) : '') + '</div><div class="bar" style="margin-top:4px"><i style="width:' + pct + '%"></i></div></div><b class="mitr">' + a.done + '/' + a.total + '</b></summary>' +
          '<div class="small" style="margin:8px 0">ยังไม่เสร็จ ' + a.pending.length + ' คน: ' + (a.pending.map(function (s) { return '<span class="pill" style="margin:2px">' + esc(s.room) + ' ' + esc(s.no || '') + ' ' + esc(s.name) + '</span>'; }).join('') || '—') + '</div>' +
          '<div class="row" style="gap:6px"><button class="btn-ghost btn-sm" data-cp="' + i + '">📋 คัดลอกรายชื่อที่ยังไม่เสร็จ</button><button class="btn-ghost btn-sm" data-del="' + esc(a.id) + '">🗑️ ปิดงานนี้</button></div></details>'; }).join('') : '<p class="muted">ยังไม่มีงาน</p>') + '</div>');
    bindTabs();
    var syncK = function () { var m = $('#asK').value === 'mock'; $('#asRefU').classList.toggle('hide', m); $('#asRefM').classList.toggle('hide', !m); };
    $('#asK').onchange = syncK; $('#asT').onchange = function () { $('#asIds').classList.toggle('hide', this.value !== '__ids'); };
    $('#asSave').onclick = function () {
      var k = $('#asK').value, ref = k === 'unit' ? $('#asU').value : $('#asM').value, t = $('#asT').value === '__ids' ? $('#asIds').value.replace(/\s/g, '') : $('#asT').value;
      var title = $('#asN').value.trim() || (k === 'unit' ? 'เรียนให้ผ่านหน่วย ' + ref : 'สอบเสมือนจริงให้ได้ ' + ref + '% ขึ้นไป');
      call('adminAssignSave', { token: ADM.token, target: t, kind: k, ref: ref, title: title, due: $('#asD').value, note: $('#asNote').value }).then(function (r) { toast('✅ ' + r.message); adminAssign(); });
    };
    $$('[data-del]').forEach(function (b) { b.onclick = function () { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'แตะอีกครั้งเพื่อยืนยัน'; return; } call('adminAssignDelete', { token: ADM.token, id: b.dataset.del }).then(function () { toast('ปิดงานแล้ว'); adminAssign(); }); }; });
    $$('[data-cp]').forEach(function (b) { b.onclick = function () { var a = L[+b.dataset.cp], t = ['ห้อง\tเลขที่\tเลขประจำตัว\tชื่อ'].concat(a.pending.map(function (s) { return [s.room, s.no, s.id, s.name].join('\t'); })).join('\n'); if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast('📋 คัดลอกแล้ว'); }); }; });
  }, function (e) { if (/ไม่รู้จัก|unknown/i.test(String(e))) render(adminTabs('as') + '<div class="card"><h3>📌 มอบหมายงาน</h3><p>ต้องติดตั้งไฟล์ <b>TGeoPlus.gs</b> ใน Apps Script ของเล่มนี้ แล้ว Deploy เวอร์ชันใหม่ก่อน</p></div>'), bindTabs(); });
}

/* ---------- 📄 ครู: รายงานผู้เรียนรายบุคคล (พิมพ์/บันทึก PDF) ---------- */
function adminReportView(id) {
  Promise.all([call('adminReport', { token: ADM.token, studentId: id }), fetch('content/mock.json?v=' + ((window.TGEO_CONFIG || {}).version || '')).then(function (r) { return r.json(); }).catch(function () { return null; })]).then(function (a) {
    var r = a[0], mk = a[1], units = openUnits(), pass = r.pass;
    var w = {}; if (mk && mk.real) { mk.real.forEach(function (q) { w[q.u] = (w[q.u] || 0) + 1; }); Object.keys(w).forEach(function (u) { w[u] /= mk.real.length; }); }
    var acc = {}; r.mocks.slice(-5).forEach(function (m) { Object.keys(m.per || {}).forEach(function (u) { var x = acc[u] = acc[u] || [0, 0]; x[0] += m.per[u][0]; x[1] += m.per[u][1]; }); });
    var cov = 0, sum = 0; Object.keys(w).forEach(function (u) { var x = acc[u]; if (x && x[1] >= 2) { cov += w[u]; sum += w[u] * x[0] / x[1]; } });
    var pred = cov ? Math.round(sum / cov * 100) : null, passed = units.filter(function (o) { return r.res[o.code] && r.res[o.code].pass; }).length;
    var weak = units.map(function (o) { var x = r.res[o.code]; return { o: o, v: x && x.post !== '' ? +x.post : null }; }).filter(function (x) { return x.v !== null && x.v < pass; });
    render('<div class="no-print row"><button class="btn-ghost btn-sm" id="rpBack">← กลับ</button><button class="btn-earth btn-sm" id="rpPrint">🖨️ พิมพ์ / บันทึก PDF</button><button class="btn-ghost btn-sm" id="rpCert">🔄 สร้างเกียรติบัตรใหม่ทั้งหมดของคนนี้</button></div>' +
      '<div class="report" id="report"><div class="rphead"><div><h2>รายงานผลการเรียนรายบุคคล</h2><div class="muted">' + esc(CFG.courseName) + ' • ' + esc(CFG.schoolName) + '</div></div><div class="small" style="text-align:right">พิมพ์เมื่อ ' + new Date().toLocaleDateString('th-TH', { dateStyle: 'long' }) + '</div></div>' +
      '<div class="rpinfo"><div><b>' + esc(r.name) + '</b><br>' + (r.type === 'ภายนอก' ? esc(r.room) : 'ห้อง ' + esc(r.room) + ' เลขที่ ' + esc(r.no)) + ' • เลขประจำตัว ' + esc(r.id) + '</div><div class="kpis"><div class="kpi"><b>' + passed + '/' + units.length + '</b>หน่วยที่ผ่าน</div><div class="kpi"><b>' + r.pts + '</b>แต้มสะสม</div><div class="kpi"><b>' + (pred === null ? '–' : pred + '%') + '</b>คะแนนพยากรณ์</div></div></div>' +
      '<h3>ผลรายหน่วย (เกณฑ์ผ่าน ' + pass + '%)</h3><table class="rptab"><tr><th>หน่วย</th><th>ก่อนเรียน</th><th>หลังเรียน (ดีสุด)</th><th>ครั้งที่สอบ</th><th>ผล</th></tr>' +
      units.map(function (o) { var x = r.res[o.code]; return '<tr><td style="text-align:left">' + esc(o.code) + ' ' + esc(o.title) + '</td><td>' + (x && x.pre !== '' ? x.pre + '%' : '–') + '</td><td>' + (x && x.post !== '' ? x.post + '%' : '–') + '</td><td>' + (x ? x.n || 0 : 0) + '</td><td>' + (x && x.pass ? '✅ ผ่าน' : x && x.post !== '' ? '❌ ยังไม่ผ่าน' : 'ยังไม่สอบ') + '</td></tr>'; }).join('') + '</table>' +
      '<h3>สอบเสมือนจริง (ล่าสุด ' + r.mocks.length + ' ครั้ง)</h3>' + (r.mocks.length ? '<table class="rptab"><tr><th>วันที่</th><th>ชุด</th><th>คะแนน</th><th>ร้อยละ</th></tr>' + r.mocks.slice().reverse().map(function (m) { return '<tr><td>' + (m.at ? new Date(m.at).toLocaleDateString('th-TH', { dateStyle: 'medium' }) : '') + '</td><td style="text-align:left">' + esc(m.title) + '</td><td>' + m.score + '/' + m.full + '</td><td>' + m.pct + '%</td></tr>'; }).join('') + '</table>' : '<p class="muted">ยังไม่เคยทำ</p>') +
      '<h3>จุดที่ควรพัฒนา</h3><ul>' + (weak.length ? weak.map(function (x) { return '<li>หน่วย ' + esc(x.o.code) + ' ' + esc(x.o.title) + ' — หลังเรียน ' + x.v + '% (ต่ำกว่าเกณฑ์)</li>'; }).join('') : '') +
      (pred !== null ? '<li>คะแนนพยากรณ์จากสอบเสมือนจริง ≈ ' + pred + '% (ครอบคลุมเนื้อหา ' + Math.round(cov * 100) + '%)</li>' : '') + (r.bank ? '<li>คลังข้อที่ผิด ' + r.bank.total + ' ข้อ (ถึงรอบทบทวน ' + r.bank.due + ' • พิชิตแล้ว ' + r.bank.mastered + ')</li>' : '') + (!weak.length && pred === null && !r.bank ? '<li>ยังไม่มีข้อมูลเพียงพอ</li>' : '') + '</ul>' +
      '<div class="rpfoot"><div>เข้าใช้ล่าสุด ' + esc(r.lastLogin || '–') + '</div><div class="rpsign"><img src="img/signature.png" alt="" onerror="this.remove()"><div>(' + esc(CFG.teacherName || 'ครูผู้สอน') + ')</div><div>' + esc(CFG.teacherPosition || 'ครูผู้สอน') + '</div></div></div></div>');
    $('#rpBack').onclick = function () { adminStudents(); };
    $('#rpCert').onclick = function () { var b = this; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'แตะอีกครั้งเพื่อยืนยัน'; return; } call('adminCertRefresh', { token: ADM.token, studentId: r.id }).then(function (x) { toast('✅ ' + x.message, 4000); b.remove(); }); };
    $('#rpPrint').onclick = function () { document.body.classList.add('print-report'); window.print(); setTimeout(function () { document.body.classList.remove('print-report'); }, 800); };
  }, function (e) { if (/ไม่รู้จัก|unknown/i.test(String(e))) toast('ต้องติดตั้งไฟล์ TGeoPlus.gs ใน Apps Script ก่อน', 5000); });
}

/* ---------- 🏅 เกียรติบัตรเป็นภาพ PNG A4 แนวนอน ---------- */
function certPNG(c) {
  var W = 2339, H = 1654, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var x = cv.getContext('2d');
  var css = getComputedStyle(document.documentElement), col = function (v, d) { return (css.getPropertyValue(v) || d).trim() || d; };
  var brand = col('--brand', '#1e3a8a'), brand2 = col('--brand2', '#3b82f6'), earth = col('--earth', '#b45309'), sand = col('--sand', '#f6efe3'), ink = col('--ink', '#1f2933');
  certArt(x, W, H, { brand: brand, brand2: brand2, earth: earth, sand: sand, ink: ink }, true);
  x.strokeStyle = brand; x.lineWidth = 26; x.strokeRect(40, 40, W - 80, H - 80); x.lineWidth = 6; x.strokeRect(80, 80, W - 160, H - 160); x.strokeStyle = brand2; x.lineWidth = 3; x.strokeRect(96, 96, W - 192, H - 192);
  x.strokeStyle = brand2; x.lineWidth = 8; [[130, 130, 1, 1], [W - 130, 130, -1, 1], [130, H - 130, 1, -1]].forEach(function (p) { x.beginPath(); x.moveTo(p[0], p[1] + p[3] * 150); x.lineTo(p[0], p[1]); x.lineTo(p[0] + p[2] * 150, p[1]); x.stroke(); });
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  var T = function (s, y, font, color) { x.font = font; x.fillStyle = color || ink; x.fillText(s, W / 2, y); };
  T(c.school || '', 300, '500 52px Mitr, sans-serif', '#64748b');
  T('เกียรติบัตร', 450, '500 150px Mitr, sans-serif', brand);
  T('ขอมอบให้ไว้เพื่อแสดงว่า', 560, '400 56px Sarabun, sans-serif');
  T(c.name || '', 720, '500 110px Mitr, sans-serif', earth);
  var nw = Math.min(W - 500, x.measureText(c.name || '').width + 140); x.strokeStyle = brand2; x.lineWidth = 5; x.beginPath(); x.moveTo(W / 2 - nw / 2, 760); x.lineTo(W / 2 + nw / 2, 760); x.stroke();
  T(c.room && !/^ม\.\d/.test(c.room) ? c.room : '', 840, '400 50px Sarabun, sans-serif');
  T('ผ่านการเรียนรู้ ' + (c.title || ''), 950, '600 56px Sarabun, sans-serif');
  T('หลักสูตร ' + (c.course || '') + ' ด้วยคะแนนร้อยละ ' + (c.score || ''), 1030, '400 52px Sarabun, sans-serif');
  T('ให้ไว้ ณ วันที่ ' + (c.date || ''), 1120, '400 50px Sarabun, sans-serif');
  var signs = [[c.teacher, c.teacherPosition, true]].concat(c.director ? [[c.director, c.directorPosition, false]] : []);
  var draw = function (sig) {
    signs.forEach(function (s, i) {
      var cx = signs.length === 1 ? W / 2 : (i === 0 ? W / 2 - 430 : W / 2 + 430);
      if (s[2] && sig) { var sw = 420, sh = sw * sig.height / sig.width; if (sh > 170) { sh = 170; sw = sh * sig.width / sig.height; } x.drawImage(sig, cx - sw / 2, 1335 - sh, sw, sh); }
      x.strokeStyle = '#94a3b8'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 260, 1345); x.lineTo(cx + 260, 1345); x.stroke();
      x.font = '400 46px Sarabun, sans-serif'; x.fillStyle = ink; x.fillText('(' + (s[0] || '') + ')', cx, 1405); x.fillStyle = '#475569'; x.fillText(s[1] || '', cx, 1462);
    });
    var q = document.querySelector('#qr canvas') || document.querySelector('#qr img'), qs = 150;
    if (q) { x.fillStyle = '#fff'; x.fillRect(W - 140 - qs - 12, H - 140 - qs - 12, qs + 24, qs + 24); x.drawImage(q, W - 140 - qs, H - 140 - qs, qs, qs); }
    x.textAlign = 'right'; x.font = '400 30px Sarabun, sans-serif'; x.fillStyle = '#64748b'; x.fillText('เลขที่ ' + (c.no || ''), W - 140 - qs - 30, H - 175); x.fillText('สแกนเพื่อตรวจสอบ', W - 140 - qs - 30, H - 138);
    cv.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'เกียรติบัตร-' + (c.no || 'TGeo') + '.png'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000); toast('🖼️ บันทึกเกียรติบัตรเป็นภาพ A4 แนวนอนแล้ว'); }, 'image/png');
  };
  var go = function () { var im = new Image(); im.onload = function () { draw(im); }; im.onerror = function () { draw(null); }; im.src = 'img/signature.png?v=' + ((window.TGEO_CONFIG || {}).version || ''); };
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('500 60px Mitr'), document.fonts.load('400 40px Sarabun'), document.fonts.load('600 40px Sarabun')]).then(go, go); else go();
}

/* ---------- 🎨 ลายน้ำเกียรติบัตร: เส้นชั้นความสูงจาง (ทุกเล่ม) + ลายประจำเล่ม ---------- */
var CERT_KIND = { tgeo: 'phy', tgeoh: 'hum', tgeot: 'tec' }['tgeot'] || 'phy';
function certColors() {
  var css = getComputedStyle(document.documentElement), col = function (v, d) { return (css.getPropertyValue(v) || '').trim() || d; };
  return { brand: col('--brand', '#1e3a8a'), brand2: col('--brand2', '#3b82f6'), earth: col('--earth', '#b45309'), sand: col('--sand', '#f6efe3'), ink: col('--ink', '#1f2933') };
}
function certArt(x, W, H, C, withBg) {
  var k = W / 2339, rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(CERT_KIND === 'phy' ? 11 : CERT_KIND === 'hum' ? 29 : 47);
  if (withBg) { var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, C.sand); g.addColorStop(0.35, '#ffffff'); g.addColorStop(0.65, '#ffffff'); g.addColorStop(1, C.sand); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
  // เส้นชั้นความสูง: เนินหลายลูก รูปทรงคดเคี้ยว ทุก 5 เส้นเป็นเส้นหลัก (index contour)
  var hills = [[0.06, 0.12, 14, 70], [0.95, 0.9, 14, 66], [0.9, 0.08, 9, 58], [0.08, 0.95, 8, 56], [0.5, 0.55, 6, 120]];
  hills.forEach(function (h, hi) {
    var cx = h[0] * W, cy = h[1] * H, a1 = rnd() * 6.3, a2 = rnd() * 6.3, a3 = rnd() * 6.3;
    for (var i = 1; i <= h[2]; i++) {
      var r0 = i * h[3] * k, idx = i % 5 === 0; x.beginPath();
      for (var t = 0; t <= 6.30; t += 0.04) {
        var r = r0 * (1 + 0.13 * Math.sin(3 * t + a1 + i * 0.07) + 0.07 * Math.sin(5 * t + a2) + 0.04 * Math.sin(8 * t + a3 + i * 0.1));
        var px = cx + r * Math.cos(t) * 1.25, py = cy + r * Math.sin(t) * 0.85; t === 0 ? x.moveTo(px, py) : x.lineTo(px, py);
      }
      x.closePath(); x.strokeStyle = C.brand2; x.globalAlpha = hi === 4 ? (idx ? 0.07 : 0.035) : (idx ? 0.16 : 0.08); x.lineWidth = (idx ? 3.2 : 1.6) * k; x.stroke();
    }
  });
  x.globalAlpha = 1;
  var A = function (a) { x.globalAlpha = a; };
  if (CERT_KIND === 'phy') {
    // ทิวเขา + ภูเขาไฟ + คลื่น ตามธีมภูมิศาสตร์กายภาพ
    var ridge = function (base, amp, col, a, seed) { x.beginPath(); x.moveTo(0, H); for (var X = 0; X <= W; X += 8 * k) { var y = base - amp * (0.55 * Math.abs(Math.sin(X / (260 * k) + seed)) + 0.3 * Math.abs(Math.sin(X / (97 * k) + seed * 2)) + 0.15 * Math.sin(X / (41 * k))); x.lineTo(X, y); } x.lineTo(W, H); x.closePath(); x.fillStyle = col; A(a); x.fill(); };
    ridge(H - 120 * k, 230 * k, C.brand2, 0.06, 1.3); ridge(H - 70 * k, 150 * k, C.brand, 0.06, 2.1);
    var vx = W * 0.82, vb = H - 120 * k; x.beginPath(); x.moveTo(vx - 330 * k, vb); x.lineTo(vx - 70 * k, vb - 330 * k); x.lineTo(vx + 60 * k, vb - 330 * k); x.lineTo(vx + 330 * k, vb); x.closePath(); x.fillStyle = C.earth; A(0.06); x.fill();
    A(0.09); x.fillStyle = C.earth; [[0, 40, 30], [30, 90, 38], [-25, 150, 46], [15, 215, 54]].forEach(function (p) { x.beginPath(); x.arc(vx + p[0] * k, vb - 330 * k - p[1] * k, p[2] * k, 0, 6.3); x.fill(); });
    x.strokeStyle = C.brand2; x.lineWidth = 4 * k; A(0.1); for (var j = 0; j < 3; j++) { x.beginPath(); for (var X2 = 0; X2 <= W * 0.4; X2 += 6 * k) { var y2 = 330 * k + j * 34 * k + 10 * k * Math.sin(X2 / (40 * k) + j); X2 === 0 ? x.moveTo(X2 + 150 * k, y2) : x.lineTo(X2 + 150 * k, y2); } x.stroke(); }
  } else if (CERT_KIND === 'hum') {
    // เส้นขอบฟ้าเมือง + เครือข่ายถนน/ชุมชน + พีระมิดประชากร ตามธีมภูมิศาสตร์มนุษย์
    var X = 0, base = H - 95 * k; x.fillStyle = C.brand; A(0.07);
    while (X < W) { var bw = (50 + rnd() * 90) * k, bh = (90 + rnd() * 300) * k * (Math.abs(X - W / 2) < 500 * k ? 0.55 : 1); x.fillRect(X, base - bh, bw - 8 * k, bh + 95 * k); if (rnd() > 0.7) { x.beginPath(); x.moveTo(X, base - bh); x.lineTo(X + (bw - 8 * k) / 2, base - bh - 50 * k); x.lineTo(X + bw - 8 * k, base - bh); x.fill(); } X += bw; }
    A(0.12); x.strokeStyle = C.brand2; x.lineWidth = 3 * k; var nodes = []; for (var n = 0; n < 16; n++) nodes.push([W * (0.66 + rnd() * 0.3), H * (0.08 + rnd() * 0.34)]);
    nodes.forEach(function (a, i) { nodes.slice(i + 1).forEach(function (b) { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 260 * k) { x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } }); });
    x.fillStyle = C.earth; A(0.16); nodes.forEach(function (a, i) { x.beginPath(); x.arc(a[0], a[1], (i % 4 === 0 ? 16 : 8) * k, 0, 6.3); x.fill(); });
    A(0.08); x.fillStyle = C.brand; var px0 = 250 * k, py0 = 520 * k; [40, 62, 80, 92, 100, 98, 90, 76, 58, 36, 18].forEach(function (v, i) { var w = v * 1.6 * k, y = py0 - i * 30 * k; x.fillRect(px0 - w, y, w - 4 * k, 24 * k); x.fillRect(px0 + 4 * k, y, w * 0.96, 24 * k); });
  } else {
    // กริดพิกัด + วงโคจรดาวเทียม + เข็มทิศ + จุดภาพ (pixel) ตามธีมภูมิศาสตร์เทคนิค
    x.strokeStyle = C.brand2; x.lineWidth = 2 * k; A(0.07);
    for (var gx = 0; gx <= W; gx += 130 * k) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); }
    for (var gy = 0; gy <= H; gy += 130 * k) { x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); }
    var ex = W * 0.82, ey = H * 0.24; A(0.13); x.lineWidth = 3.5 * k; x.beginPath(); x.arc(ex, ey, 120 * k, 0, 6.3); x.stroke();
    x.save(); x.translate(ex, ey); for (var m = -2; m <= 2; m++) { x.beginPath(); x.ellipse(0, 0, Math.abs(m) * 45 * k + 1, 120 * k, 0, 0, 6.3); x.stroke(); } x.beginPath(); x.ellipse(0, 0, 120 * k, 40 * k, 0, 0, 6.3); x.stroke();
    x.rotate(-0.45); x.setLineDash([16 * k, 14 * k]); x.beginPath(); x.ellipse(0, 0, 300 * k, 95 * k, 0, 0, 6.3); x.stroke(); x.setLineDash([]);
    x.fillStyle = C.brand; A(0.2); x.fillRect(260 * k, -40 * k, 40 * k, 28 * k); x.fillRect(220 * k, -32 * k, 34 * k, 12 * k); x.fillRect(306 * k, -32 * k, 34 * k, 12 * k); x.restore();
    var cx2 = W * 0.13, cy2 = H * 0.8; x.save(); x.translate(cx2, cy2); x.fillStyle = C.brand; A(0.09); for (var q = 0; q < 4; q++) { x.beginPath(); x.moveTo(0, -150 * k); x.lineTo(30 * k, 0); x.lineTo(-30 * k, 0); x.closePath(); x.fill(); x.rotate(Math.PI / 2); } x.restore();
    x.font = '700 ' + Math.round(46 * k) + 'px Mitr, sans-serif'; x.textAlign = 'center'; A(0.12); x.fillText('N', cx2, cy2 - 170 * k);
    for (var pxl = 0; pxl < 7; pxl++) for (var pyl = 0; pyl < 5; pyl++) { A(0.03 + rnd() * 0.09); x.fillStyle = rnd() > 0.5 ? C.brand2 : C.brand; x.fillRect(W * 0.62 + pxl * 46 * k, H - 330 * k + pyl * 46 * k, 42 * k, 42 * k); }
  }
  x.restore();
}
function certBg() {
  var el = $('.cert'); if (!el) return;
  try { var cv = document.createElement('canvas'); cv.width = 1400; cv.height = 990; var C = certColors(); certArt(cv.getContext('2d'), 1400, 990, C, true);
    el.style.backgroundImage = 'url(' + cv.toDataURL('image/png') + ')'; el.style.backgroundSize = '100% 100%'; } catch (e) {}
}

function certHTML(c, verified) {
  var url = (c.site || location.href.split('#')[0]) + '#verify=' + encodeURIComponent(c.no);
  return '<div class="cert"><div class="mitr muted">' + esc(c.school) + '</div><h1>เกียรติบัตร</h1><div>ขอมอบให้ไว้เพื่อแสดงว่า</div><div class="nm">' + esc(c.name) + '</div>' + (c.room && !/^ม\.\d/.test(c.room) ? '<div>' + esc(c.room) + '</div>' : '') + '<p>ผ่านการเรียนรู้ ' + esc(c.title) + '<br>หลักสูตร ' + esc(c.course) + ' ด้วยคะแนนร้อยละ ' + esc(c.score) + '</p><div>ให้ไว้ ณ วันที่ ' + esc(c.date) + '</div>' +
    '<div class="signs"><div><img class="sig" src="img/signature.png" alt="" onerror="this.remove()">' + esc(c.teacher) + '<br>' + esc(c.teacherPosition) + '</div>' + (c.director ? '<div>' + esc(c.director) + '<br>' + esc(c.directorPosition) + '</div>' : '') + '</div><div class="certqr"><div class="small muted">เลขที่ ' + esc(c.no) + '<br>สแกนเพื่อตรวจสอบ</div><div id="qr"></div></div></div>' +
    '<script type="text/x" id="qrurl">' + esc(url) + '<\/script>';
}
function drawQR() { var el = $('#qr'), u = $('#qrurl'); if (el && u && window.QRCode) new window.QRCode(el, { text: u.textContent, width: 160, height: 160, correctLevel: window.QRCode.CorrectLevel ? window.QRCode.CorrectLevel.M : 0 }); }
function certView(no) {
  call('certificate', { no: no }).then(function (c) { render('<div class="no-print row"><button class="btn-ghost btn-sm" id="bBack">← หน้าหลัก</button><button class="btn-earth btn-sm" id="bPng">🖼️ ดาวน์โหลด PNG (A4 แนวนอน)</button><button class="btn-ghost btn-sm" id="bPrint">🖨️ พิมพ์ / PDF</button><button class="btn-ghost btn-sm" id="bRe" title="ใช้เมื่อแก้ชื่อ-สกุล ห้อง/โรงเรียน หรือข้อมูลผิด">🔄 สร้างใหม่</button></div><div style="margin-top:12px">' + certHTML(c) + '</div>'); drawQR(); certBg();
    $('#bRe').onclick = function () { var b = this; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '🔄 แตะอีกครั้ง: ดึงชื่อ/ห้อง/คะแนนล่าสุด'; return; } b.disabled = true;
      call('certRefresh', { no: c.no }).then(function (r) { toast('✅ ' + (r.message || 'สร้างใหม่แล้ว') + ' • เลขที่เดิม QR ใช้ได้เหมือนเดิม', 4000); certView(c.no); }, function (e) { b.disabled = false; if (/ไม่รู้จัก|unknown/i.test(String(e))) toast('ครูต้องอัปเดตไฟล์ TGeoPlus ใน Apps Script ก่อน', 4000); }); }; $('#bBack').onclick = goHome; $('#bPng').onclick = function () { setTimeout(function () { certPNG(c); }, 150); }; $('#bPrint').onclick = function () { window.print(); }; });
}
function verifyView(no) {
  call('verify', { no: no }).then(function (c) { render('<div class="card center">' + (c.valid ? '<h2 style="color:var(--ok)">✅ เกียรติบัตรนี้ออกโดยระบบจริง</h2><p>' + esc(c.no) + ' • ' + esc(c.name) + ' • ' + esc(c.title) + ' • ' + esc(c.date) + '</p>' : '<h2 style="color:var(--bad)">❌ ไม่พบเกียรติบัตรเลขนี้</h2>') + '<button class="btn" id="bH">ไปหน้าบทเรียน</button></div>'); $('#bH').onclick = function () { location.hash = ''; ME ? goHome() : showLogin(); }; });
}
function leaderboard(scope) {
  scope = typeof scope === 'string' ? scope : 'mine';
  call('leaderboard', { room: scope }).then(function (d) {
    render('<button class="btn-ghost btn-sm" id="bBack">← หน้าหลัก</button><div class="card" style="margin-top:10px"><h2>🏆 กระดานคะแนน</h2><div class="wtabs"><button class="btn-ghost btn-sm ' + (scope === 'mine' ? 'on' : '') + '" data-s="mine">' + (ME.type === 'ภายนอก' ? 'โรงเรียนของฉัน' : 'ห้องของฉัน') + '</button><button class="btn-ghost btn-sm ' + (scope === 'all' ? 'on' : '') + '" data-s="all">ทุกห้อง</button><button class="btn-ghost btn-sm" data-s="rooms">🏫 แข่งระหว่างห้อง</button></div>' +
      '<div class="tablewrap"><table class="lb"><tr><th>#</th><th>ชื่อ</th><th>ห้อง/โรงเรียน</th><th>ผ่าน (หน่วย)</th><th>แต้ม</th></tr>' + (d.top.length ? '' : '<tr><td colspan="5" class="muted">ยังไม่มีคะแนน เริ่มเรียนเพื่อขึ้นกระดาน</td></tr>') + d.top.map(function (r) { return '<tr><td class="' + (r.me ? 'me' : '') + '">' + (r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : r.rank) + '</td><td class="' + (r.me ? 'me' : '') + '">' + esc(r.name) + (r.me ? ' (ฉัน)' : '') + '</td><td>' + esc(r.room) + '</td><td>' + r.done + '</td><td><b>' + r.pts + '</b></td></tr>'; }).join('') + '</table></div>' +
      (d.me && d.me.rank > 20 ? '<p>อันดับของฉัน: ' + d.me.rank + ' จาก ' + d.total + '</p>' : '') + '</div>');
    $('#bBack').onclick = goHome; $$('[data-s]').forEach(function (b) { b.onclick = function () { b.dataset.s === 'rooms' ? roomLeagueView() : leaderboard(b.dataset.s); }; });
  });
}
function changePw() {
  render('<button class="btn-ghost btn-sm" id="bBack">← หน้าหลัก</button><div class="card" style="margin-top:10px;max-width:480px"><h2>🔑 เปลี่ยนรหัสผ่าน</h2><label>รหัสผ่านเดิม</label><input id="o" type="password"><label>รหัสผ่านใหม่</label><input id="n" type="password"><button class="btn" style="margin-top:12px" id="bS">บันทึก</button></div>');
  $('#bBack').onclick = goHome; $('#bS').onclick = function () { call('changePassword', { oldPassword: $('#o').value, newPassword: $('#n').value }).then(function () { toast('✅ เปลี่ยนรหัสผ่านแล้ว'); goHome(); }); };
}

/* ---------------- ครู ---------------- */
function adminOpen() {
  if (ADM) return adminStudents();
  render('<div class="card" style="max-width:460px;margin:0 auto"><h2>👩‍🏫 สำหรับครู</h2><label>รหัสผ่านครู</label><input id="ap" type="password"><button class="btn" style="margin-top:12px" id="bA">เข้าสู่ระบบ</button><button class="btn-ghost" style="margin:12px 0 0 6px" id="bH">กลับ</button></div>');
  $('#bA').onclick = function () { call('adminLogin', { password: $('#ap').value }).then(function (r) { ADM = r; adminStudents(); }); };
  $('#bH').onclick = function () { ME ? goHome() : showLogin(); };
}
function adminTabs(cur) { return '<div class="card no-print"><div class="row"><h2 class="grow" style="margin:0">👩‍🏫 หน้าครู</h2><a href="' + esc(ADM.sheetUrl) + '" target="_blank" rel="noopener">เปิด Google Sheet ↗</a></div><div class="wtabs" style="margin-top:10px"><button class="btn-ghost btn-sm ' + (cur === 's' ? 'on' : '') + '" id="a1">📊 ผลผู้เรียน</button><button class="btn-ghost btn-sm ' + (cur === 't' ? 'on' : '') + '" id="a2">📝 ตรวจใบงาน</button><button class="btn-ghost btn-sm ' + (cur === 'u' ? 'on' : '') + '" id="a4">📚 งานรายหน่วย</button><button class="btn-ghost btn-sm ' + (cur === 'd' ? 'on' : '') + '" id="a5">📈 แดชบอร์ด</button><button class="btn-ghost btn-sm ' + (cur === 'w' ? 'on' : '') + '" id="a7">🚨 ติดตามผู้เรียน</button><button class="btn-ghost btn-sm ' + (cur === 'as' ? 'on' : '') + '" id="a8">📌 มอบหมายงาน</button><button class="btn-ghost btn-sm ' + (cur === 'l' ? 'on' : '') + '" id="a6">🎮 ติวสด</button><button class="btn-ghost btn-sm" id="a3">ออกจากหน้าครู</button></div></div>'; }
function bindTabs() { $('#a1').onclick = function () { adminStudents(); }; $('#a2').onclick = function () { adminTasks(); }; $('#a4').onclick = function () { adminUnits(); }; $('#a5').onclick = function () { adminDash(); }; $('#a6').onclick = function () { adminLive(); }; $('#a7').onclick = function () { adminWatch(); }; $('#a8').onclick = function () { adminAssign(); }; $('#a3').onclick = function () { ADM = null; ME ? goHome() : showLogin(); }; }
function adminStudents(room) {
  room = room || '';
  call('adminStudents', { token: ADM.token, room: room }).then(function (list) {
    var units = openUnits().map(function (o) { return o.code; });
    var opts = [['', 'ทุกคน'], ['นางรอง', 'นักเรียน' + CFG.schoolName + ' ทั้งหมด'], ['ภายนอก', 'นักเรียนโรงเรียนอื่น']].concat(CFG.grades.map(function (g) { return [g, g + ' ทุกห้อง']; })).concat(CFG.classes.map(function (r) { return [r, r]; }));
    var rooms = '<select id="ar" style="width:auto">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '" ' + (o[0] === room ? 'selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
    render(adminTabs('s') + '<div class="card"><div class="row"><b class="grow">ผู้เรียน ' + list.length + ' คน</b>' + rooms + '<button class="btn-ghost btn-sm" id="csv">📋 คัดลอกเป็นตาราง</button></div><div class="tablewrap"><table><tr><th>ห้อง</th><th>เลขที่</th><th>ชื่อ</th>' + units.map(function (c) { return '<th>' + esc(c) + '<br><small>ก่อน/หลัง</small></th>'; }).join('') + '<th>แต้ม</th><th>เข้าใช้ล่าสุด</th><th></th></tr>' +
      list.map(function (s) { return '<tr><td>' + esc(s.room) + '</td><td>' + (s.no || '-') + '</td><td>' + esc(s.name) + ' <button class="btn-ghost btn-sm" style="padding:0 6px" title="แก้ไขข้อมูล" data-ed="' + esc(s.id) + '">✏️</button><br><small class="muted">' + esc(s.id) + (s.type === 'ภายนอก' ? ' • ' + esc(s.school) + ' จ.' + esc(s.province) + ' ' + esc(s.grade) : '') + '</small></td>' + units.map(function (c) { var x = s.units[c]; return '<td style="background:' + (x && x.pass ? '#dcfce7' : x ? '#fef9c3' : '#fff') + '">' + (x ? esc(x.pre === '' ? '-' : x.pre) + ' / ' + esc(x.post === '' ? '-' : x.post) + (x.pass ? ' 🏅' : '') : '-') + '</td>'; }).join('') + '<td>' + (s.prog ? s.prog.pts : 0) + '</td><td>' + esc(s.last) + '</td><td><button class="btn-ghost btn-sm" data-rp="' + esc(s.id) + '">📄 รายงาน</button> <button class="btn-ghost btn-sm" data-ed="' + esc(s.id) + '">✏️ แก้ไข</button> <button class="btn-ghost btn-sm" data-rs="' + esc(s.id) + '">รีเซ็ตรหัส</button></td></tr>'; }).join('') + '</table></div></div>');
    bindTabs(); $('#ar').onchange = function () { adminStudents(this.value); };
    $$('[data-ed]').forEach(function (b) { b.onclick = function () { adminEditStudent(b.dataset.ed, room); }; }); $$('[data-rp]').forEach(function (b) { b.onclick = function () { adminReportView(b.dataset.rp); }; });
    $$('[data-rs]').forEach(function (b) { b.onclick = function () { if (b.dataset.sure) { call('adminReset', { token: ADM.token, studentId: b.dataset.rs }).then(function (m) { toast(m); }); } else { b.dataset.sure = 1; b.textContent = 'แตะอีกครั้งเพื่อยืนยัน'; } }; });
    $('#csv').onclick = function () { var t = ['ห้อง\tเลขที่\tเลขประจำตัว/อีเมล\tชื่อ\tประเภท\tโรงเรียน\tจังหวัด\t' + units.map(function (c) { return c + ' ก่อน\t' + c + ' หลัง'; }).join('\t') + '\tแต้ม'].concat(list.map(function (s) { return [s.room, s.no, s.id, s.name, s.type, s.school, s.province].concat([].concat.apply([], units.map(function (c) { var x = s.units[c] || {}; return [x.pre === undefined ? '' : x.pre, x.post === undefined ? '' : x.post]; })), [s.prog ? s.prog.pts : 0]).join('\t'); })).join('\n');
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast('คัดลอกแล้ว วางใน Google Sheet ได้เลย'); }, function () { toast('คัดลอกไม่ได้ ใช้ข้อมูลในแท็บ ผลรายหน่วย แทน'); }); };
  });
}
/* ---------- หน้าครู: ติดตามผู้เรียน / หน่วยที่อ่อน / รายงานรายห้อง ---------- */
var AW = { room: '', days: 7 };
function pdt(t) { var m = /^(\d\d)\/(\d\d)\/(\d{4})(?: (\d\d):(\d\d))?/.exec(t || ''); return m ? new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)).getTime() : 0; }
function adminWatch(room) {
  if (room !== undefined) AW.room = room;
  call('adminStudents', { token: ADM.token, room: AW.room }).then(function (list) {
    var now = Date.now(), pass = CFG.passPercent, units = openUnits().map(function (o) { return o.code; }), uname = {};
    openUnits().forEach(function (o) { uname[o.code] = o.title; });
    var S = list.map(function (s) {
      var last = Math.max(pdt(s.last), pdt(s.prog && s.prog.at)), U = s.units || {}, passed = 0, tried = 0, fail = [];
      units.forEach(function (c) { var x = U[c]; if (!x) return; if (x.pre !== '' || x.post !== '') tried++; if (x.pass) passed++; else if (x.post !== '' && x.post !== undefined) fail.push(c); });
      return { s: s, last: last, idle: last ? Math.floor((now - last) / 86400000) : null, passed: passed, tried: tried, fail: fail };
    });
    var idle = S.filter(function (x) { return x.idle === null || x.idle >= AW.days; }).sort(function (a, b) { return (b.idle === null ? 1e9 : b.idle) - (a.idle === null ? 1e9 : a.idle); });
    var stuck = S.filter(function (x) { return x.fail.length; }).sort(function (a, b) { return b.fail.length - a.fail.length; });
    var us = units.map(function (c) { var n = 0, post = 0, pn = 0, ok = 0; list.forEach(function (s) { var x = (s.units || {})[c]; if (!x) return; n++; if (x.post !== '' && x.post !== undefined) { pn++; post += +x.post; if (x.pass) ok++; } }); return { c: c, n: n, pn: pn, avg: pn ? Math.round(post / pn) : null, rate: pn ? Math.round(ok * 100 / pn) : null }; })
      .filter(function (u) { return u.pn >= 1; }).sort(function (a, b) { return a.avg - b.avg; });
    var rooms = {}; S.forEach(function (x) { var r = x.s.type === 'ภายนอก' ? 'ภายนอก' : x.s.room || '-', o = rooms[r] = rooms[r] || { n: 0, act: 0, passed: 0 }; o.n++; if (x.idle !== null && x.idle < 7) o.act++; o.passed += x.passed; });
    var opts = [['', 'ทุกคน'], ['นางรอง', 'นักเรียน' + CFG.schoolName], ['ภายนอก', 'นักเรียนโรงเรียนอื่น']].concat(CFG.grades.map(function (g) { return [g, g + ' ทุกห้อง']; })).concat((CFG.classes || []).map(function (c) { return [c, 'ห้อง ' + c]; }));
    var sel = '<select id="awR" style="width:auto">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '" ' + (o[0] === AW.room ? 'selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
    var dsel = '<select id="awD" style="width:auto">' + [3, 7, 14, 30].map(function (v) { return '<option value="' + v + '" ' + (v === AW.days ? 'selected' : '') + '>ไม่เข้าเรียน ≥ ' + v + ' วัน</option>'; }).join('') + '</select>';
    var nm = function (x) { return esc(x.s.name) + '<br><small class="muted">' + esc(x.s.type === 'ภายนอก' ? x.s.school : 'ห้อง ' + x.s.room + ' เลขที่ ' + (x.s.no || '-')) + '</small>'; };
    var bar = function (v, c) { return v === null ? '-' : '<div style="display:flex;align-items:center;gap:6px"><div style="flex:1;height:8px;background:var(--line);border-radius:4px"><div style="width:' + v + '%;height:8px;border-radius:4px;background:' + c + '"></div></div><b>' + v + '%</b></div>'; };
    render(adminTabs('w') + '<div class="card no-print"><div class="row" style="gap:8px"><b class="grow" style="min-width:200px">🚨 ติดตามผู้เรียน (' + list.length + ' คน)</b>' + sel + dsel + '<button class="btn-ghost btn-sm" id="awCsv">📋 คัดลอกรายชื่อติดตาม</button><button class="btn-ghost btn-sm" id="awPr">🖨️ พิมพ์รายงาน</button></div></div>' +
      '<div class="card"><h3>สรุปรายห้อง</h3><div class="tablewrap"><table><tr><th>ห้อง</th><th>ผู้เรียน</th><th>เข้าเรียนใน 7 วัน</th><th>ผ่านเฉลี่ย (หน่วย/คน)</th></tr>' +
        Object.keys(rooms).sort().map(function (r) { var o = rooms[r]; return '<tr><td>' + esc(r) + '</td><td>' + o.n + '</td><td>' + bar(Math.round(o.act * 100 / o.n), 'var(--brand2)') + '</td><td>' + (o.passed / o.n).toFixed(1) + ' / ' + units.length + '</td></tr>'; }).join('') + '</table></div></div>' +
      '<div class="card"><h3>📉 หน่วยที่ผู้เรียนอ่อนที่สุด (คะแนนหลังเรียนเฉลี่ย)</h3>' + (us.length ? '<div class="tablewrap"><table><tr><th>หน่วย</th><th>สอบหลังเรียน (คน)</th><th>คะแนนเฉลี่ย</th><th>ผ่านเกณฑ์ ' + pass + '%</th></tr>' +
        us.slice(0, 8).map(function (u) { return '<tr><td><b>' + esc(u.c) + '</b> <small>' + esc(uname[u.c] || '') + '</small></td><td>' + u.pn + '</td><td>' + bar(u.avg, u.avg >= pass ? 'var(--ok)' : 'var(--earth)') + '</td><td>' + bar(u.rate, 'var(--brand2)') + '</td></tr>'; }).join('') + '</table></div><p class="small muted">ดูข้อที่ผิดมากที่สุดรายข้อได้ที่แท็บ 📈 แดชบอร์ด</p>' : '<p class="muted small">ยังไม่มีผลสอบหลังเรียน</p>') + '</div>' +
      '<div class="card"><h3>😴 ไม่ได้เข้าเรียน ≥ ' + AW.days + ' วัน (' + idle.length + ' คน)</h3>' + (idle.length ? '<div class="tablewrap"><table><tr><th>ชื่อ</th><th>เข้าใช้ล่าสุด</th><th>ห่างมา</th><th>ผ่านแล้ว</th></tr>' +
        idle.map(function (x) { return '<tr><td>' + nm(x) + '</td><td>' + esc(x.s.last || '-') + '</td><td><b style="color:var(--earth)">' + (x.idle === null ? 'ยังไม่เคยเข้า' : x.idle + ' วัน') + '</b></td><td>' + x.passed + '/' + units.length + '</td></tr>'; }).join('') + '</table></div>' : '<p class="muted small">🎉 ทุกคนเข้าเรียนสม่ำเสมอ</p>') + '</div>' +
      '<div class="card"><h3>🧗 สอบหลังเรียนแล้วยังไม่ผ่าน (' + stuck.length + ' คน)</h3>' + (stuck.length ? '<div class="tablewrap"><table><tr><th>ชื่อ</th><th>หน่วยที่ยังไม่ผ่าน</th></tr>' +
        stuck.map(function (x) { return '<tr><td>' + nm(x) + '</td><td>' + x.fail.map(function (c) { var v = x.s.units[c]; return '<span class="pill">' + esc(c) + ' • ' + esc(v.post) + '%</span>'; }).join(' ') + '</td></tr>'; }).join('') + '</table></div>' : '<p class="muted small">ไม่มี</p>') + '</div>');
    bindTabs();
    $('#awR').onchange = function () { adminWatch(this.value); };
    $('#awD').onchange = function () { AW.days = +this.value; adminWatch(); };
    $('#awPr').onclick = function () { window.print(); };
    $('#awCsv').onclick = function () {
      var t = ['ประเภท\tห้อง\tเลขที่\tชื่อ\tเลขประจำตัว\tเข้าใช้ล่าสุด\tห่างมา (วัน)\tผ่านแล้ว (หน่วย)\tหน่วยที่ยังไม่ผ่าน'].concat(
        idle.map(function (x) { return ['ไม่เข้าเรียน', x.s.room, x.s.no || '', x.s.name, x.s.id, x.s.last || '', x.idle === null ? 'ไม่เคยเข้า' : x.idle, x.passed, x.fail.join(' ')].join('\t'); }),
        stuck.filter(function (x) { return idle.indexOf(x) < 0; }).map(function (x) { return ['ยังไม่ผ่าน', x.s.room, x.s.no || '', x.s.name, x.s.id, x.s.last || '', x.idle === null ? '' : x.idle, x.passed, x.fail.join(' ')].join('\t'); })).join('\n');
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast('คัดลอกแล้ว วางใน Google Sheet ได้เลย'); }, function () { toast('คัดลอกไม่ได้'); });
    };
  });
}
/* ---------- หน้าครู: แก้ไขข้อมูลนักเรียน ---------- */
function adminEditStudent(id, backRoom) {
  call('adminGetStudent', { token: ADM.token, studentId: id }).then(function (s) {
    var ext = s.type === 'ภายนอก', m = /^(.*)\/(\d+)$/.exec(s.room || '') || [], g = s.grade || m[1] || '', rn = m[2] || '';
    var opt = function (arr, cur) { return arr.map(function (x) { var v = Array.isArray(x) ? x[0] : x, t = Array.isArray(x) ? x[1] : x; return '<option value="' + esc(v) + '" ' + (String(v) === String(cur) ? 'selected' : '') + '>' + esc(t) + '</option>'; }).join(''); };
    var pres = ['นาย', 'นางสาว', 'เด็กชาย', 'เด็กหญิง', 'นาง']; if (pres.indexOf(s.prefix) < 0) pres.push(s.prefix);
    var roomsN = []; for (var i = 1; i <= s.maxRoom; i++) roomsN.push([i, i]);
    var gl = s.grades.slice(); if (ext) gl.push('อื่น ๆ');
    render(adminTabs('s') + '<div class="card" style="max-width:560px;margin:0 auto"><h2>✏️ แก้ไขข้อมูลนักเรียน</h2><p class="muted small">เลขประจำตัว/อีเมล <b>' + esc(s.id) + '</b> (ใช้เข้าสู่ระบบ แก้ไม่ได้) • ' + esc(s.type) + '</p>' +
      '<div class="row" style="gap:8px;align-items:flex-end"><div style="width:130px"><label>คำนำหน้า</label><select id="eP">' + opt(pres, s.prefix) + '</select></div><div class="grow"><label>ชื่อ</label><input id="eF" value="' + esc(s.first) + '"></div></div>' +
      '<label>นามสกุล</label><input id="eL" value="' + esc(s.last) + '">' +
      '<div class="row" style="gap:8px;margin-top:4px"><div class="grow"><label>ระดับชั้น</label><select id="eG">' + opt(gl, g) + '</select></div>' +
      (ext ? '</div><label>โรงเรียน</label><input id="eS" value="' + esc(s.school) + '"><label>จังหวัด</label><select id="ePv"><option value="">— เลือกจังหวัด —</option>' + opt(PROVINCES, s.province) + '</select>'
        : '<div class="grow"><label>ห้อง</label><select id="eR">' + opt(roomsN, rn) + '</select></div><div class="grow"><label>เลขที่</label><input id="eN" type="number" min="1" max="70" value="' + esc(s.no) + '"></div></div>') +
      '<div class="row" style="margin-top:14px;gap:8px"><button class="btn" id="eSave">💾 บันทึก</button><button class="btn-ghost" id="eCancel">ยกเลิก</button></div><p id="eErr" class="fb bad hide" style="margin-top:8px"></p>' +
      '<p class="small muted" style="margin-top:10px">ระบบปรับชื่อ/ห้องในชีตความก้าวหน้า ผลรายหน่วย และเกียรติบัตรให้ด้วย • ประวัติการทำแบบทดสอบเดิมคงไว้ • นักเรียนจะเห็นชื่อใหม่เมื่อเข้าสู่ระบบครั้งถัดไป</p></div>');
    bindTabs();
    $('#eCancel').onclick = function () { adminStudents(backRoom); };
    $('#eSave').onclick = function () {
      var pl = { token: ADM.token, studentId: s.id, prefix: $('#eP').value, firstName: $('#eF').value.trim(), lastName: $('#eL').value.trim(), grade: $('#eG').value };
      if (ext) { pl.school = $('#eS').value.trim(); pl.province = $('#ePv').value; } else { pl.roomNo = $('#eR').value; pl.number = $('#eN').value; }
      call('adminUpdateStudent', pl).then(function (r) { toast('✅ ' + r.message, 4000); adminStudents(backRoom); }, function (e) {
        if (/ไม่รู้จักคำสั่ง/.test(String(e))) { $('#eErr').textContent = 'ยังไม่ได้ติดตั้งไฟล์ AdminEdit.gs ใน Apps Script (ดูวิธีในคู่มือ) แล้ว Deploy ใหม่'; $('#eErr').classList.remove('hide'); }
      });
    };
  }, function (e) { if (/ไม่รู้จักคำสั่ง/.test(String(e))) toast('ต้องติดตั้งไฟล์ AdminEdit.gs ใน Apps Script แล้ว Deploy ใหม่ก่อน', 6000); });
}
var AD = { room: '' };
function adminDash(room) {
  if (room !== undefined) AD.room = room;
  Promise.all([call('adminDash', { token: ADM.token, room: AD.room }), mockData().catch(function () { return null; })]).then(function (res) { var d = res[0], M = {}; if (res[1]) res[1].real.forEach(function (q) { M[q.s.replace('TGeo ', '')] = q; });
    var pass = CFG.passPercent, codes = openUnits().map(function (o) { return o.code; }), T = {}; CFG.outline.forEach(function (o) { T[o.code] = o.title; });
    var bar = function (v, c) { return v === null || v === undefined ? '<span class="muted">-</span>' : '<div style="display:flex;align-items:center;gap:6px"><div class="bar" style="flex:1;min-width:50px"><i style="width:' + v + '%;background:' + (c || (v >= pass ? 'var(--ok)' : v >= 50 ? '#d97706' : 'var(--earth)')) + '"></i></div><b style="width:30px;text-align:right">' + v + '</b></div>'; };
    var avg = function (s, n) { return n ? Math.round(s / n) : null; };
    var U = codes.filter(function (c) { return d.units[c]; });
    var tot = { pre: 0, preN: 0, post: 0, postN: 0, pass: 0 }; U.forEach(function (c) { var u = d.units[c]; tot.pre += u.pre; tot.preN += u.preN; tot.post += u.post; tot.postN += u.postN; tot.pass += u.pass; });
    var weakU = U.filter(function (c) { return d.units[c].postN >= 2; }).sort(function (a, b) { return d.units[a].post / d.units[a].postN - d.units[b].post / d.units[b].postN; }).slice(0, 3);
    var unitRows = U.map(function (c) { var u = d.units[c], pre = avg(u.pre, u.preN), post = avg(u.post, u.postN), g = u.pairN ? Math.round(u.gain / u.pairN) : null;
      return '<tr><td><b>' + esc(c) + '</b><br><small class="muted">' + esc(T[c] || '') + '</small></td><td>' + u.n + '</td><td style="min-width:90px">' + bar(pre, '#94a3b8') + '</td><td style="min-width:90px">' + bar(post) + '</td><td>' + (g === null ? '-' : '<b style="color:' + (g >= 0 ? 'var(--ok)' : 'var(--earth)') + '">' + (g > 0 ? '+' : '') + g + '</b>') + '</td><td>' + (u.postN ? Math.round(u.pass * 100 / u.postN) + '%' : '-') + '</td></tr>'; }).join('');
    var itemRows = d.items.map(function (x, i) { return '<details class="w" style="padding:8px"><summary class="small"><b style="color:var(--earth)">' + x.rate + '%</b> ตอบถูก • ' + esc(x.src || 'หน่วย ' + x.unit) + ' • ตอบ ' + x.n + ' ครั้ง</summary><div class="small" style="margin-top:6px">' + esc(qStrip(x.q)) + '<br><span class="muted">หน่วย ' + esc(x.unit) + ' • ก่อนเรียน ' + (x.pre === null ? '-' : x.pre + '%') + ' • หลังเรียน ' + (x.post === null ? '-' : x.post + '%') + '</span></div></details>'; }).join('');
    var mkPer = Object.keys(d.mock.per).sort(function (a, b) { var x = a.split('.').map(Number), y = b.split('.').map(Number); return x[0] - y[0] || x[1] - y[1]; }).map(function (u) { var v = d.mock.per[u]; return '<div class="small" style="margin:4px 0"><b>' + esc(u) + '</b> ' + esc(T[u] || '') + ' <span class="muted">(' + v[0] + '/' + v[1] + ')</span>' + bar(Math.round(v[0] * 100 / v[1])) + '</div>'; }).join('');
    var mkPeople = d.mock.people.sort(function (a, b) { return a.room < b.room ? -1 : a.room > b.room ? 1 : a.no - b.no; }).map(function (x) { return '<tr><td>' + esc(x.room) + '</td><td>' + esc(x.name) + '</td><td>' + x.n + '</td><td>' + x.best + '%</td><td>' + x.last + '%</td><td><small>' + esc(x.at) + '</small></td></tr>'; }).join('');
    var bkPeople = d.bank.people.sort(function (a, b) { return b.due - a.due || b.total - a.total; }).map(function (x) { return '<tr><td>' + esc(x.room) + '</td><td>' + esc(x.name) + '</td><td><b style="color:var(--earth)">' + x.due + '</b></td><td>' + x.total + '</td><td style="color:var(--ok)">' + x.mastered + '</td><td><small>' + esc(Object.keys(x.byUnit).sort(function (a, b) { return x.byUnit[b] - x.byUnit[a]; }).slice(0, 3).map(function (u) { return u + '×' + x.byUnit[u]; }).join(' ')) + '</small></td></tr>'; }).join('');
    var chips = function (L) { return L.length ? L.map(function (w) { var q = M[w[0]]; return '<details class="w" style="padding:8px"><summary class="small"><b style="color:var(--earth)">×' + w[1] + '</b> ' + esc(w[0]) + (q ? ' • หน่วย ' + esc(q.u) : '') + '</summary>' + (q ? '<div class="small" style="margin-top:6px">' + esc(q.q) + '<br><b style="color:var(--ok)">เฉลย ' + 'ABCD'[q.a] + '. ' + esc(q.c[q.a]) + '</b></div>' : '') + '</details>'; }).join('') : '<p class="muted small">ยังไม่มีข้อมูล</p>'; };
    render(adminTabs('d') + '<div class="card"><h2 style="margin:0 0 8px">📈 แดชบอร์ดวิเคราะห์ผล</h2><select id="adr">' + roomOpts(AD.room) + '</select>' +
      '<div class="row" style="gap:8px;margin-top:10px">' + stat('ผู้เรียน', d.students) + stat('ก่อนเรียนเฉลี่ย', avg(tot.pre, tot.preN) === null ? '-' : avg(tot.pre, tot.preN) + '%', '#64748b') + stat('หลังเรียนเฉลี่ย', avg(tot.post, tot.postN) === null ? '-' : avg(tot.post, tot.postN) + '%') + stat('สอบเสมือนจริง', d.mock.n + ' ครั้ง' + (d.mock.avg !== null ? ' • ' + d.mock.avg + '%' : ''), 'var(--earth)') + '</div>' +
      (weakU.length ? '<p class="small" style="margin-top:8px">🎯 <b>ควรสอนซ้ำ:</b> ' + weakU.map(function (c) { return 'หน่วย ' + esc(c) + ' (' + avg(d.units[c].post, d.units[c].postN) + '%)'; }).join(' • ') + '</p>' : '') + '</div>' +
      '<div class="card"><h3>📚 ก่อน–หลังเรียนรายหน่วย</h3><div class="tablewrap"><table><tr><th>หน่วย</th><th>คน</th><th>ก่อนเรียน</th><th>หลังเรียนสูงสุด</th><th>พัฒนาการ</th><th>ผ่าน</th></tr>' + (unitRows || '<tr><td colspan="6" class="muted">ยังไม่มีข้อมูล</td></tr>') + '</table></div><p class="small muted">พัฒนาการ = หลังเรียน − ก่อนเรียน (เฉลี่ยเฉพาะคนที่ทำทั้งสองครั้ง) • เกณฑ์ผ่าน ' + pass + '%</p></div>' +
      '<div class="card"><h3>❗ ข้อที่ตอบผิดมากที่สุด (แบบทดสอบก่อน/หลังเรียน)</h3><p class="small muted">ตอบอย่างน้อย 3 ครั้ง • ข้อมูลรวมทุกห้อง (จากแท็บ สถิติข้อสอบ) • แตะเพื่อดูโจทย์</p>' + (itemRows || '<p class="muted small">ยังไม่มีข้อมูล</p>') + '</div>' +
      '<div class="card"><h3>📝 สอบเสมือนจริง</h3>' + (mkPer || '<p class="muted small">ยังไม่มีนักเรียนส่งผลสอบเสมือนจริง</p>') + '<h4 style="margin-top:10px">ข้อสอบจริงที่ตอบผิดบ่อย</h4>' + chips(d.mock.wrong.slice(0, 10)) +
      (mkPeople ? '<div class="tablewrap" style="margin-top:10px"><table><tr><th>ห้อง</th><th>ชื่อ</th><th>ครั้ง</th><th>ดีสุด</th><th>ล่าสุด</th><th>เมื่อ</th></tr>' + mkPeople + '</table></div>' : '') + '</div>' +
      '<div class="card"><h3>🔁 คลังข้อที่ทำผิดของนักเรียน</h3><p class="small muted">ซิงก์เมื่อนักเรียนกลับหน้าหลัก ส่งสอบ หรือทบทวนเสร็จ</p>' + (bkPeople ? '<div class="tablewrap"><table><tr><th>ห้อง</th><th>ชื่อ</th><th>ถึงกำหนด</th><th>ในคลัง</th><th>พิชิต</th><th>หน่วยที่ผิดมาก</th></tr>' + bkPeople + '</table></div>' : '<p class="muted small">ยังไม่มีข้อมูล</p>') + '<h4 style="margin-top:10px">ข้อสอบจริงที่ค้างในคลังของนักเรียนมากที่สุด</h4>' + chips(d.bank.miss.slice(0, 10)) + '</div>');
    bindTabs(); $('#adr').onchange = function () { adminDash(this.value); };
  });
}
function adminTasks(status) {
  status = status || 'wait';
  call('adminTasks', { token: ADM.token, status: status }).then(function (list) {
    render(adminTabs('t') + '<div class="card"><div class="wtabs">' + [['wait', 'รอตรวจ'], ['done', 'ตรวจแล้ว'], ['all', 'ทั้งหมด']].map(function (s) { return '<button class="btn-ghost btn-sm ' + (s[0] === status ? 'on' : '') + '" data-ts="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div>' +
      (list.length ? list.map(function (t) { return '<div class="w"><b>' + esc(t.name) + '</b> • ' + esc(t.room) + ' • หน่วย ' + esc(t.unit) + ' <small class="muted">' + esc(t.at) + '</small><div style="white-space:pre-wrap;margin:6px 0">' + esc(t.text) + '</div>' + (t.file ? '<a href="' + esc(t.file) + '" target="_blank" rel="noopener">📎 เปิดไฟล์แนบ</a>' : '') +
        '<div class="row" style="margin-top:8px"><input type="number" min="0" max="' + t.max + '" value="' + (t.score === null ? '' : t.score) + '" style="width:90px" id="s' + t.row + '"> / ' + t.max + '<input placeholder="ความเห็นครู" value="' + esc(t.fb || '') + '" class="grow" id="f' + t.row + '"><button class="btn btn-sm" data-g="' + t.row + '">บันทึก</button></div></div>'; }).join('') : '<p class="muted">ไม่มีรายการ</p>') + '</div>');
    bindTabs(); $$('[data-ts]').forEach(function (b) { b.onclick = function () { adminTasks(b.dataset.ts); }; });
    $$('[data-g]').forEach(function (b) { b.onclick = function () { var r = b.dataset.g; call('adminGrade', { token: ADM.token, row: r, score: $('#s' + r).value, feedback: $('#f' + r).value }).then(function () { toast('✅ บันทึกแล้ว'); }); }; });
  });
}

/* ---------- ครู: งานรายหน่วย + ดูเนื้อหา/เฉลย ---------- */
var AU = { code: null, room: '', only: false, open: {} };
function roomOpts(cur) {
  var opts = [['', 'ทุกคน'], ['นางรอง', 'นักเรียน' + CFG.schoolName + ' ทั้งหมด'], ['ภายนอก', 'นักเรียนโรงเรียนอื่น']].concat(CFG.grades.map(function (g) { return [g, g + ' ทุกห้อง']; })).concat(CFG.classes.map(function (r) { return [r, r]; }));
  return opts.map(function (o) { return '<option value="' + esc(o[0]) + '" ' + (o[0] === cur ? 'selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('');
}
function pctCell(rec, pass) { if (!rec || rec.best === undefined) return '<span class="muted">-</span>'; return '<b style="color:' + (rec.best >= pass ? 'var(--ok)' : 'var(--earth)') + '">' + rec.best + '</b><small class="muted">×' + (rec.n || 1) + '</small>'; }
function adminUnits(code) {
  if (code) AU.code = code;
  if (!AU.code) { var ou = openUnits(); AU.code = ou.length ? ou[ou.length - 1].code : CFG.outline[0].code; }
  var o = CFG.outline.filter(function (x) { return x.code === AU.code; })[0] || CFG.outline[0], isOpen = o.status === 'เปิด';
  var chips = '<div class="wtabs" style="flex-wrap:wrap">' + CFG.outline.map(function (x) { return '<button class="btn-ghost btn-sm ' + (x.code === AU.code ? 'on' : '') + '" data-uc="' + esc(x.code) + '" title="' + esc(x.title) + '">' + (x.status === 'เปิด' ? '' : '🔒 ') + esc(x.code) + '</button>'; }).join('') + '</div>';
  var head = adminTabs('u') + '<div class="card"><div class="small muted">เลือกหน่วย (🔒 = ยังไม่เปิดให้นักเรียน)</div>' + chips +
    '<h3 style="margin:10px 0 4px">หน่วย ' + esc(o.code) + ' ' + esc(o.title) + '</h3><div class="small muted">ตำราหน้า ' + esc(o.pages) + ' • สถานะ: ' + esc(o.status) + '</div>' +
    '<div class="row" style="margin-top:8px"><button class="btn btn-sm" id="bPv">👁 ดูเนื้อหา เฉลย และคลังข้อสอบหน่วยนี้</button></div></div>';
  var bindHead = function () { bindTabs(); $$('[data-uc]').forEach(function (b) { b.onclick = function () { AU.open = {}; adminUnits(b.dataset.uc); }; }); $('#bPv').onclick = function () { getUnit(AU.code).then(teacherUnit).catch(function () {}); }; };
  if (!isOpen) { render(head + '<div class="card"><p class="muted">หน่วยนี้ยังไม่เปิดให้นักเรียนเรียน จึงยังไม่มีงานของนักเรียน — กด 👁 เพื่อดูเนื้อหาได้หากมีไฟล์แล้ว</p></div>'); return bindHead(); }
  Promise.all([call('adminUnit', { token: ADM.token, unit: AU.code, room: AU.room }), getUnit(AU.code).catch(function () { return null; })]).then(function (res) {
    var list = res[0], u = res[1], nl = u ? u.lessons.length : 0, pass = CFG.passPercent, gp = CFG.gamePass;
    var act = list.filter(function (s) { return s.u || s.task; }), shown = AU.only ? act : list;
    var avg = function (f) { var v = act.map(f).filter(function (x) { return typeof x === 'number'; }); return v.length ? Math.round(v.reduce(function (a, b) { return a + b; }, 0) / v.length) + '%' : '-'; };
    var nPass = act.filter(function (s) { return s.u && s.u.post && s.u.post.best >= pass; }).length, tk = list.filter(function (s) { return s.task; }), wait = tk.filter(function (s) { return s.task.score === null; }).length;
    var sum = '<div class="ssts">' + stat('เริ่มหน่วยแล้ว', act.length + '/' + list.length + ' คน') + stat('ผ่านหน่วย 🏅', nPass + ' คน', 'var(--ok)') + stat('ก่อนเรียนเฉลี่ย', avg(function (s) { return s.u && s.u.pre ? s.u.pre.p : null; }), '#7c3aed') + stat('หลังเรียนเฉลี่ย (ดีสุด)', avg(function (s) { return s.u && s.u.post ? s.u.post.best : null; }), 'var(--ok)') + stat('ใบงาน ส่ง/รอตรวจ', tk.length + ' / ' + wait, 'var(--earth)') + '</div>';
    var th = '<tr><th>ห้อง</th><th>เลขที่</th><th>ชื่อ</th><th>ก่อน</th>';
    for (var i = 1; i <= nl; i++) th += '<th>บท ' + i + '<br><small>📖 🎮 ✍️</small></th>';
    th += '<th>หลัง<br><small>ดีสุด×ครั้ง</small></th><th>ใบงาน</th><th>🏅</th></tr>';
    var rows = shown.map(function (s) {
      var x = s.u || { steps: {} }, st = x.steps || {}, h = '<tr><td>' + esc(s.room) + '</td><td>' + (s.no || '-') + '</td><td>' + esc(s.name) + (s.type === 'ภายนอก' ? '<br><small class="muted">' + esc(s.school) + '</small>' : '') + '</td><td>' + (x.pre ? x.pre.p + '%' : '<span class="muted">-</span>') + '</td>';
      for (var i = 1; i <= nl; i++) { var c = st['L' + i + 'C'], g = st['L' + i + 'G'], e = st['L' + i + 'E']; h += '<td style="white-space:nowrap">' + (c && c.done ? '✅' : '▫️') + ' ' + pctCell(g, gp) + ' ' + pctCell(e, pass) + '</td>'; }
      var t = s.task, tc = !t ? '<span class="muted">-</span>' : '<button class="btn-ghost btn-sm" data-tk="' + esc(s.id) + '">' + (t.score === null ? '🟠 รอตรวจ' : '✅ ' + t.score + '/' + t.max) + '</button>';
      h += '<td>' + pctCell(x.post, pass) + '</td><td>' + tc + '</td><td>' + (x.cert ? '🏅' : '') + '</td></tr>';
      if (t && AU.open[s.id]) h += '<tr><td colspan="' + (7 + nl) + '" style="background:#fffbeb;text-align:left"><b>ใบงาน</b> <small class="muted">ส่งเมื่อ ' + esc(t.at) + '</small><div style="white-space:pre-wrap;margin:6px 0">' + esc(t.text) + '</div>' + (t.file ? '<a href="' + esc(t.file) + '" target="_blank" rel="noopener">📎 เปิดไฟล์แนบ</a>' : '') +
        '<div class="row" style="margin-top:8px"><input type="number" min="0" max="' + t.max + '" value="' + (t.score === null ? '' : t.score) + '" style="width:90px" id="s' + t.row + '"> / ' + t.max + '<input placeholder="ความเห็นครู" value="' + esc(t.fb || '') + '" class="grow" id="f' + t.row + '"><button class="btn btn-sm" data-g="' + t.row + '">บันทึก</button></div></td></tr>';
      return h;
    }).join('');
    render(head + '<div class="card">' + sum + '<div class="row" style="margin-top:10px"><select id="ar" style="width:auto">' + roomOpts(AU.room) + '</select><label class="small" style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="only" style="width:auto" ' + (AU.only ? 'checked' : '') + '> เฉพาะคนที่เริ่มหน่วยนี้แล้ว</label><span class="grow"></span><button class="btn-ghost btn-sm" id="csv">📋 คัดลอกเป็นตาราง</button></div>' +
      '<div class="small muted" style="margin:6px 0">📖 อ่านครบ • 🎮 เกม • ✍️ แบบฝึก — ตัวเลข = ร้อยละที่ดีที่สุด ×จำนวนครั้ง (เขียว = ผ่านเกณฑ์) • แตะปุ่มใบงานเพื่ออ่านและให้คะแนน</div>' +
      '<div class="tablewrap"><table>' + th + (rows || '<tr><td colspan="' + (7 + nl) + '" class="muted">ไม่มีข้อมูล</td></tr>') + '</table></div></div>');
    bindHead();
    $('#ar').onchange = function () { AU.room = this.value; adminUnits(); };
    $('#only').onchange = function () { AU.only = this.checked; adminUnits(); };
    $$('[data-tk]').forEach(function (b) { b.onclick = function () { AU.open[b.dataset.tk] = !AU.open[b.dataset.tk]; adminUnits(); }; });
    $$('[data-g]').forEach(function (b) { b.onclick = function () { var r = b.dataset.g; call('adminGrade', { token: ADM.token, row: r, score: $('#s' + r).value, feedback: $('#f' + r).value }).then(function () { toast('✅ บันทึกแล้ว'); adminUnits(); }); }; });
    $('#csv').onclick = function () {
      var hd = ['ห้อง', 'เลขที่', 'เลขประจำตัว', 'ชื่อ', 'ก่อนเรียน'];
      for (var i = 1; i <= nl; i++) hd.push('บท' + i + ' อ่าน', 'บท' + i + ' เกม', 'บท' + i + ' แบบฝึก');
      hd.push('หลังเรียนดีสุด', 'จำนวนครั้ง', 'ใบงาน', 'เกียรติบัตร');
      var t = [hd.join('\t')].concat(shown.map(function (s) { var x = s.u || { steps: {} }, st = x.steps || {}, r = [s.room, s.no, s.id, s.name, x.pre ? x.pre.p : ''];
        for (var i = 1; i <= nl; i++) { var c = st['L' + i + 'C'], g = st['L' + i + 'G'], e = st['L' + i + 'E']; r.push(c && c.done ? 'ครบ' : '', g ? g.best : '', e ? e.best : ''); }
        r.push(x.post ? x.post.best : '', x.post ? x.post.n : '', s.task ? (s.task.score === null ? 'รอตรวจ' : s.task.score + '/' + s.task.max) : '', x.cert || ''); return r.join('\t'); })).join('\n');
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast('คัดลอกแล้ว วางใน Google Sheet ได้เลย'); }, function () { toast('คัดลอกไม่ได้'); }); };
  });
}
function bankHTML(items, test) {
  return items.map(function (q, n) { var src = test ? q[3] : '', e = test ? q[4] : q[3];
    return '<div class="w ' + (/TGeo/.test(src) ? 'exam' : '') + '">' + (src ? '<span class="wtag">' + esc(src) + '</span>' : '') + '<div class="q">' + (n + 1) + '. ' + esc(q[0]) + '</div>' +
      q[1].map(function (c, ci) { return '<div class="opt ' + (ci === q[2] ? 'right' : 'dim') + '" style="cursor:default"><b>' + 'ABCD'[ci] + '</b><span>' + esc(c) + '</span></div>'; }).join('') + (e ? '<div class="fb ok">' + esc(e).replace(/\n/g, '<br>') + '</div>' : '') + '</div>'; }).join('');
}
function teacherUnit(u, show) {
  var gameTxt = function (g) { if (!g) return ''; if (g.type === 'tf') return g.items.map(function (it) { return '<li>' + esc(it[0]) + ' — <b>' + (it[1] ? 'ถูก' : 'ผิด') + '</b> <small class="muted">' + esc(it[2] || '') + '</small></li>'; }).join('');
    if (g.type === 'match') return g.pairs.map(function (it) { return '<li>' + esc(it[0]) + ' ↔ <b>' + esc(it[1]) + '</b></li>'; }).join('');
    if (g.type === 'sort') return g.items.map(function (it) { return '<li>' + esc(it[0]) + ' → <b>' + esc(g.cats[it[1]]) + '</b></li>'; }).join('');
    return '<li class="muted">เกมระบุชนิดหิน (สุ่มจากภาพ)</li>'; };
  var h = '<button class="btn-ghost btn-sm" id="bBack">← งานรายหน่วย</button><div class="hero" style="margin-top:10px;background:linear-gradient(160deg,var(--brand),var(--brand-dk))"><div class="mitr" style="opacity:.85">👁 มุมมองครู • หน่วย ' + esc(u.code) + ' • ตำราหน้า ' + esc(u.pages) + '</div><h1 style="font-size:26px">' + esc(u.icon || '') + ' ' + esc(u.title) + '</h1><p style="margin:0">🎯 ' + esc(u.goal) + '</p></div>' +
    '<div class="card" style="margin-top:14px"><div class="steps">';
  u.lessons.forEach(function (l, i) {
    h += '<div class="lessonhead">บทเรียน ' + u.code + '.' + (i + 1) + ' ' + esc(l.title) + '</div>' +
      '<div class="st open"><div class="ic">📖</div><div class="grow"><b>เนื้อหา</b><small>' + l.pages.length + ' หน้า • เปิดดูได้ทุกหน้า เฉลยแสดงอยู่แล้ว</small></div><button class="btn btn-sm" data-pl="' + i + '">เปิดดู</button></div>' +
      '<div class="st open"><div class="ic">🎮</div><div class="grow"><b>เกม: ' + esc(l.game.title) + '</b><small>เฉลยเกม</small></div><button class="btn-ghost btn-sm" data-sh="g' + i + '">' + (show === 'g' + i ? 'ซ่อน' : 'ดูเฉลย') + '</button></div>' + (show === 'g' + i ? '<ul class="small">' + gameTxt(l.game) + '</ul>' : '') +
      '<div class="st open"><div class="ic">✍️</div><div class="grow"><b>แบบฝึกหัด</b><small>' + l.exercise.length + ' ข้อ</small></div><button class="btn-ghost btn-sm" data-sh="e' + i + '">' + (show === 'e' + i ? 'ซ่อน' : 'ดูเฉลย') + '</button></div>' + (show === 'e' + i ? bankHTML(l.exercise, false) : '');
  });
  var real = u.test.filter(function (q) { return /TGeo/.test(q[3]); }).length;
  h += '<div class="lessonhead">คลังข้อสอบก่อน/หลังเรียน</div><div class="st open"><div class="ic">📝</div><div class="grow"><b>คลังข้อสอบ ' + u.test.length + ' ข้อ</b><small>ข้อสอบจริง TGeo ' + real + ' ข้อ • ระบบสุ่ม ' + Math.min(CFG.testCount, u.test.length) + ' ข้อต่อครั้ง</small></div><button class="btn-ghost btn-sm" data-sh="t">' + (show === 't' ? 'ซ่อน' : 'ดูทั้งหมด') + '</button></div>' + (show === 't' ? bankHTML(u.test, true) : '');
  if (u.task) h += '<div class="lessonhead">ใบงาน</div><div class="w"><b>📎 ' + esc(u.task.title) + '</b> <small class="muted">คะแนนเต็ม ' + (u.task.max || 10) + '</small><div class="content">' + u.task.html + '</div></div>';
  render(h + '</div></div>');
  $('#bBack').onclick = function () { adminUnits(u.code); };
  $$('[data-pl]').forEach(function (b) { b.onclick = function () { teacherLesson(u, Number(b.dataset.pl)); }; });
  $$('[data-sh]').forEach(function (b) { b.onclick = function () { teacherUnit(u, show === b.dataset.sh ? null : b.dataset.sh); }; });
}
function teacherLesson(u, li) {
  var L = u.lessons[li], ans = {};
  L.pages.forEach(function (pg, p) { (pg.w || []).forEach(function (w, i) { if (w.t === 'check') ans[p + '_' + i] = w.a; }); });
  LES = { u: u, li: li, L: L, p: 0, ans: ans, done: true, teacher: true };
  drawPage();
}

/* ---------- PWA: ติดตั้งเป็นแอป + เก็บบทเรียนไว้ใช้ออฟไลน์ ---------- */
var INSTALL = null;
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); INSTALL = e; var b = $('#bInst'); if (b) b.classList.remove('hide'); });
function pwaButtons() {
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = window.matchMedia && matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  return (standalone ? '' : '<button class="btn-ghost ' + (INSTALL || ios ? '' : 'hide') + '" id="bInst">📲 ติดตั้งแอป</button>') + '<button class="btn-ghost" id="bOff">📥 เก็บบทเรียนไว้ใช้ออฟไลน์</button><a class="btn-ghost" style="text-align:center;text-decoration:none" href="../tgeo-physical/hub/' + (window.TGEO_DEMO ? '?demo' : '') + '">🧭 รวม 3 เล่ม</a>';
}
function pwaBind() {
  var b = $('#bInst');
  if (b) b.onclick = function () {
    if (INSTALL) { INSTALL.prompt(); INSTALL.userChoice.then(function () { INSTALL = null; b.classList.add('hide'); }); }
    else toast('iPhone/iPad: กดปุ่มแชร์ ⬆️ ใน Safari แล้วเลือก "เพิ่มไปยังหน้าจอโฮม"', 6000);
  };
  var o = $('#bOff'); if (o) o.onclick = offlineAll;
}
function offlineAll() {
  if (!navigator.onLine) return toast('ต้องเชื่อมต่ออินเทอร์เน็ตก่อนดาวน์โหลด');
  if (!('caches' in window) || !navigator.serviceWorker || !navigator.serviceWorker.controller) return toast('เบราว์เซอร์นี้ยังไม่รองรับ ลองรีเฟรชหน้า 1 ครั้งแล้วกดใหม่', 4000);
  var codes = (CFG.outline || []).filter(function (u) { return u.status === 'เปิด'; }).map(function (u) { return u.code; }), urls = [], i = 0;
  toast('📥 กำลังเตรียมรายการ…', 2000); urls.push('content/mock.json?v=' + ((window.TGEO_CONFIG || {}).version || ''));
  Promise.all(codes.map(function (c) { return fetch(fileOf(c) + '?v=' + (window.TGEO_VERSION || '1')).then(function (r) { return r.text(); }).then(function (t) { (t.match(/img\/[\w\-\/.]+?\.(?:webp|png|jpe?g|svg|gif)/g) || []).forEach(function (x) { if (urls.indexOf(x) < 0) urls.push(x); }); }, function () {}); })).then(function () {
    var n = urls.length, done = 0, next = function () {
      if (i >= n) { store('tgeot_offline', String(Date.now())); return toast('✅ เก็บบทเรียน ' + codes.length + ' หน่วย ภาพ ' + n + ' ภาพ ไว้ในเครื่องแล้ว ใช้งานออฟไลน์ได้', 5000); }
      var u = urls[i++]; fetch(u).then(function () {}, function () {}).then(function () { done++; if (done % 10 === 0) toast('📥 ดาวน์โหลดภาพ ' + done + '/' + n, 1500); next(); });
    };
    for (var k = 0; k < 4; k++) next();
  });
}
if ('serviceWorker' in navigator && !/[?&]demo\b/.test(location.search)) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
window.addEventListener('online', function () { netBadge(); oqFlush(); });
window.addEventListener('offline', netBadge);

document.addEventListener('DOMContentLoaded', function () {
  $('#logo').onclick = function () { ME ? goHome() : CFG && showLogin(); };
  $('#adm').onclick = function (e) { e.preventDefault(); if (CFG) adminOpen(); };
  window.addEventListener('hashchange', function () { var lm = /^#live=(\d{4})/.exec(location.hash); if (lm && CFG) { history.replaceState(null, '', location.pathname + location.search); if (!ME) return liveJoinView(lm[1]); store('tgeot_lvpend', lm[1]); liveAutoJoin(); return; } if (/^#verify=/.test(location.hash) && CFG) verifyView(decodeURIComponent(location.hash.slice(8))); });
  boot();
});
window.__tgeo = { drawQR: drawQR };
})();
