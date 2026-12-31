'use strict';
const cv = document.getElementById('c'), g = cv.getContext('2d');
const FONT = 'system-ui,"Segoe UI",Roboto,Arial,sans-serif';
const BUOC = 0.17; // giây cho mỗi ô
const DIR = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const cham = matchMedia('(pointer: coarse)').matches;

let W = 0, H = 0, dpr = 1;
let man = 0, che = 'mo'; // mo | choi | xong | thua | thang
let P, gio, chay, tre, hang = [], giu = [], hat = [], gon = [], T = 0, tCheo = 0, chop = 0, lyDo = '';
let TS = 40, OX = 0, OY = 0, xoay = false, nen = null, den = [], HUD = 60;

const lv = () => LEVELS[man];
const o = (x, y) => lv().map[y]?.[x];
const gioNgap = (x, y) => { const c = o(x, y); return c === '0' ? 0 : c >= '1' && c <= '9' ? lv().dot[c - 1] : Infinity; };
const ngap = (x, y) => gioNgap(x, y) <= gio;
const nha = (x, y) => { const c = o(x, y); return c === undefined || c === '#'; };
function tim(ch) { const m = lv().map; for (let y = 0; y < m.length; y++) { const x = m[y].indexOf(ch); if (x >= 0) return [x, y]; } }

window.game = {
  // theo đúng hướng đang hiện trên màn hình (màn dọc thì bản đồ xoay), để khớp với phím bấm
  banDo: () => {
    const b = lv().map.map((d, y) => [...d].map((c, x) =>
      c === '#' ? '#' : ngap(x, y) ? '~' : c === 'H' && !P.coHang ? 'H' : c === 'K' ? 'K' : '.'));
    return (xoay ? b[0].map((_, x) => b.map(d => d[x])) : b).map(d => d.join(''));
  },
  trangThai: () => ({ man: man + 1, x: xoay ? P.y : P.x, y: xoay ? P.x : P.y, coHang: P.coHang, thang: che === 'thang', thua: che === 'thua' }),
};

function vaoMan(i) {
  man = i; const [x, y] = tim('S');
  P = { x, y, tx: x, ty: y, p: 1, coHang: false, goc: xoay ? Math.PI / 2 : 0, huc: 0 };
  [P.huongX, P.huongY] = [1, 0];
  gio = 0; chay = false; tre = 0; hang = []; giu = []; hat = []; gon = []; che = 'choi';
  boCuc();
}

/* ---------- điều khiển ---------- */
// trên màn hình dọc, bản đồ được xoay cho ô to hơn: hướng trên màn hình đổi sang hướng bản đồ
const doiHuong = ([a, b]) => xoay ? [b, a] : [a, b];
function di(d) {
  if (che !== 'choi') return;
  if (hang.length < 3) hang.push(d);
}
function ok() {
  if (che === 'mo' || che === 'thang') vaoMan(0);
  else if (che === 'thua') vaoMan(man);
}
addEventListener('keydown', e => {
  if (DIR[e.key]) {
    e.preventDefault(); if (e.repeat) return;
    giu = giu.filter(k => k !== e.key); giu.push(e.key);
    hang.length = Math.min(hang.length, 1); di(doiHuong(DIR[e.key]));
  } else if (e.key === 'Enter') { e.preventDefault(); ok(); }
  else if ((e.key === 'r' || e.key === 'R') && (che === 'choi' || che === 'thua')) vaoMan(man);
});
addEventListener('keyup', e => { giu = giu.filter(k => k !== e.key); });
addEventListener('blur', () => { giu = []; });

let vuot = null;
cv.addEventListener('pointerdown', e => { vuot = { x: e.clientX, y: e.clientY, da: false }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => {
  if (!vuot) return;
  const dx = e.clientX - vuot.x, dy = e.clientY - vuot.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < (vuot.da ? 46 : 22)) return;
  di(doiHuong(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]));
  vuot = { x: e.clientX, y: e.clientY, da: true };
});
cv.addEventListener('pointerup', () => {
  if (vuot && !vuot.da) { if (che === 'choi' && P.thuaLau) vaoMan(man); else ok(); }
  vuot = null;
});
cv.addEventListener('pointercancel', () => { vuot = null; });

/* ---------- luật chơi ---------- */
function thua(ly) {
  che = 'thua'; lyDo = ly; tre = 0; hang = [];
  const [u, v] = tam(P.x, P.y);
  for (let i = 0; i < 26; i++) toe(u, v, 3.2);
}
function conDuong() {
  const q = [[P.x, P.y, P.coHang]], da = new Set([`${P.x},${P.y},${P.coHang}`]);
  for (const [x, y, h] of q) for (const [dx, dy] of Object.values(DIR)) {
    const a = x + dx, b = y + dy;
    if (nha(a, b) || ngap(a, b)) continue;
    const h2 = h || o(a, b) === 'H', id = `${a},${b},${h2}`;
    if (h2 && o(a, b) === 'K') return true;
    if (!da.has(id)) { da.add(id); q.push([a, b, h2]); }
  }
  return false;
}
function toiNoi() {
  if (o(P.x, P.y) === 'H' && !P.coHang) { P.coHang = true; P.tHang = T; }
  if (o(P.x, P.y) === 'K' && P.coHang) {
    hang = []; giu = []; tre = 0;
    che = man === LEVELS.length - 1 ? 'thang' : 'xong';
  }
}
function capNhat(dt) {
  if (che === 'xong') { if (P.p < 1) P.p = Math.min(1, P.p + dt / BUOC); tre += dt; if (tre > 1.8) vaoMan(man + 1); return; }
  if (che === 'thang' || che === 'thua') { P.p = Math.min(1, P.p + dt / BUOC); tre += dt; return; }
  if (che !== 'choi') return;
  if (chay) gio += dt;
  let du = dt;
  if (P.p < 1) {
    const can = (1 - P.p) * BUOC;
    if (du < can) { P.p += du / BUOC; du = 0; } else { P.p = 1; du -= can; toiNoi(); if (che !== 'choi') return; }
  }
  if (ngap(P.x, P.y)) return thua('Chết máy! Chạy vô chỗ ngập rồi.');
  if (P.p >= 1) {
    let d = hang.shift();
    if (!d && giu.length) d = doiHuong(DIR[giu[giu.length - 1]]);
    if (d) {
      [P.huongX, P.huongY] = d;
      const a = P.x + d[0], b = P.y + d[1];
      if (nha(a, b)) P.huc = 0.15;
      else {
        P.tx = P.x; P.ty = P.y; P.x = a; P.y = b; P.p = Math.min(0.9, du / BUOC); chay = true;
        if (ngap(a, b)) return thua('Chết máy! Chạy vô chỗ ngập rồi.');
      }
    }
  }
  P.huc = Math.max(0, P.huc - dt);
  P.coLap = chay && !conDuong() ? (P.coLap || 0) + dt : 0;
  if (P.coLap > 1.2) thua('Nước bít hết đường rồi!');
}

/* ---------- bố cục ---------- */
const kichThuoc = () => { const m = lv().map; return xoay ? [m.length, m[0].length] : [m[0].length, m.length]; };
const tam = (x, y) => xoay ? [OX + (y + .5) * TS, OY + (x + .5) * TS] : [OX + (x + .5) * TS, OY + (y + .5) * TS];
function boCuc() {
  dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  const xoayMoi = H > W * 1.1;
  if (P && xoayMoi !== xoay) hang = [];
  xoay = xoayMoi;
  HUD = Math.max(50, Math.min(76, H * .1));
  const [c, r] = kichThuoc();
  // viền ngoài của bản đồ toàn là nhà nên cho phép tràn nửa ô
  TS = Math.floor(Math.min(W / (c - .8), (H - HUD - 26) / (r - .6)));
  OX = Math.round((W - c * TS) / 2); OY = Math.round(HUD + (H - HUD - 26 - r * TS) / 2);
  veNen();
}
addEventListener('resize', boCuc);

/* ---------- vẽ nền phố ---------- */
const bam = (a, b, k = 0) => { let h = (a * 374761393 + b * 668265263 + k * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function khoi(c, x, y, w, h, r, mau) { c.fillStyle = mau; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function tron(c, x, y, r, mau) { c.fillStyle = mau; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function chu(c, s, x, y, co, mau, dam = 800, can = 'center') { c.font = `${dam} ${co}px ${FONT}`; c.textAlign = can; c.textBaseline = 'middle'; c.fillStyle = mau; c.fillText(s, x, y); }
const BIEN = [['PHỞ', '#c8302b'], ['TẠP HÓA', '#1d6fb8'], ['CÀ PHÊ', '#6b3f22'], ['SỬA XE', '#d9820f'], ['BÁNH MÌ', '#b8860b'], ['HỦ TIẾU', '#b23a48'], ['NHÀ THUỐC', '#178a50'], ['CƠM TẤM', '#c2571a']];
const TON = ['#a5483c', '#3f7590', '#4f8268', '#b0703a', '#7a7f8c', '#8a4f6d', '#c29a55', '#5b6f9e'];
const TUONG = ['#e8c872', '#9fd0c4', '#e9a48f', '#b7c8e8', '#d9e0a8', '#e6d5bd'];

function veNha(c, u, v, x0, y0, duongDuoi) {
  const s = TS, a = bam(u, v, man), b = bam(u, v, 7), k = bam(u, v, 13);
  c.fillStyle = '#242c38'; c.fillRect(x0, y0, s, s);
  if (a > .9) { // cây me trong hẻm
    c.fillStyle = '#39424a'; c.fillRect(x0, y0, s, s);
    tron(c, x0 + s * .56, y0 + s * .6, s * .4, '#0005');
    for (let i = 0; i < 9; i++) tron(c, x0 + s * (.25 + .5 * bam(u, v, i + 20)), y0 + s * (.22 + .5 * bam(u, v, i + 40)), s * (.17 + .09 * bam(u, v, i + 60)), ['#1f5a3a', '#2b7247', '#38875a'][i % 3]);
    return;
  }
  const mai = duongDuoi ? s * .64 : s - 2, mau = TON[b * TON.length | 0];
  khoi(c, x0 + 1, y0 + 1, s - 2, mai, 2, mau);
  if (k < .72) { // mái tôn
    for (let i = 3; i < s - 3; i += s / 8) { c.fillStyle = '#0003'; c.fillRect(x0 + i, y0 + 2, s / 22, mai - 2); c.fillStyle = '#fff2'; c.fillRect(x0 + i + s / 22, y0 + 2, s / 40, mai - 2); }
    c.fillStyle = '#fff3'; c.fillRect(x0 + 1, y0 + 1, s - 2, s * .05);
  } else { // sân thượng
    khoi(c, x0 + s * .1, y0 + s * .08, s * .8, mai - s * .16, 2, '#8d939b');
    for (let i = 0; i < 3; i++) tron(c, x0 + s * (.2 + i * .13), y0 + mai - s * .16, s * .07, '#3c8b55');
  }
  if (b > .62) { // bồn nước inox
    const cx = x0 + s * (.35 + .3 * a), cy = y0 + mai * .42;
    tron(c, cx + s * .06, cy + s * .07, s * .19, '#0006');
    const gr = c.createRadialGradient(cx - s * .06, cy - s * .06, 1, cx, cy, s * .2);
    gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#78858f'); tron(c, cx, cy, s * .18, gr);
    c.strokeStyle = '#5d6972'; c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, s * .09, 0, 7); c.stroke();
  }
  if (!duongDuoi) return;
  // mặt tiền quay ra đường
  const fy = y0 + s * .64, tuong = TUONG[a * 31 % TUONG.length | 0];
  c.fillStyle = tuong; c.fillRect(x0 + 1, fy, s - 2, s * .36);
  c.fillStyle = '#0003'; c.fillRect(x0 + 1, fy, s - 2, s * .04);
  if (k < .36 && s >= 30) {
    const [ten, m] = BIEN[bam(u, v, 3) * BIEN.length | 0];
    khoi(c, x0 + s * .05, fy + s * .03, s * .9, s * .18, 2, m);
    chu(c, ten, x0 + s / 2, fy + s * .125, Math.min(s * .14, s * 1.2 / ten.length), '#fff6d8');
    khoi(c, x0 + s * .2, fy + s * .23, s * .6, s * .13, 1, '#ffd36b'); den.push([x0 + s / 2, y0 + s * 1.05, s * .8]);
  } else if (k < .7) { // mái hiên sọc
    const m = b > .5 ? '#d94b45' : '#2b80b9';
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#f3ead8' : m; c.fillRect(x0 + i * s / 6, fy + s * .05, s / 6 + .5, s * .13); tron(c, x0 + (i + .5) * s / 6, fy + s * .18, s / 12, i % 2 ? '#f3ead8' : m); }
    khoi(c, x0 + s * .34, fy + s * .24, s * .32, s * .12, 1, '#3a2d28');
  } else {
    for (const i of [.14, .58]) { const sang = bam(u, v, i * 100 | 0) > .4; khoi(c, x0 + s * i, fy + s * .09, s * .28, s * .2, 1, sang ? '#ffd87a' : '#33465c'); if (sang) den.push([x0 + s * (i + .14), y0 + s, s * .5]); c.fillStyle = '#0005'; c.fillRect(x0 + s * (i + .13), fy + s * .09, 1.5, s * .2); }
  }
}

function veNen() {
  nen = document.createElement('canvas'); nen.width = cv.width; nen.height = cv.height;
  const c = nen.getContext('2d'); c.scale(dpr, dpr); den = [];
  c.fillStyle = '#242c38'; c.fillRect(0, 0, W, H);
  const [cot, dong] = kichThuoc(), s = TS;
  const tuong = (u, v) => { if (u < 0 || v < 0 || u >= cot || v >= dong) return true; return xoay ? nha(v, u) : nha(u, v); };
  const u0 = -Math.ceil(OX / s), u1 = Math.ceil((W - OX) / s), v0 = -Math.ceil(OY / s), v1 = Math.ceil((H - OY) / s);
  for (let v = v0; v < v1; v++) for (let u = u0; u < u1; u++) { // đường
    if (tuong(u, v)) continue;
    const x0 = OX + u * s, y0 = OY + v * s;
    c.fillStyle = '#4b5566'; c.fillRect(x0, y0, s, s);
    for (let i = 0; i < 22; i++) { c.fillStyle = i % 2 ? '#ffffff0c' : '#00000022'; c.fillRect(x0 + bam(u, v, i) * s, y0 + bam(u, v, i + 30) * s, 2, 2); }
    const L = !tuong(u - 1, v), R = !tuong(u + 1, v), U = !tuong(u, v - 1), D = !tuong(u, v + 1);
    c.fillStyle = '#d8c25a99';
    if (L && R && !U && !D) c.fillRect(x0 + s * .28, y0 + s * .48, s * .44, s * .05);
    if (U && D && !L && !R) c.fillRect(x0 + s * .48, y0 + s * .28, s * .05, s * .44);
    if (bam(u, v, 91) > .86) { tron(c, x0 + s * .7, y0 + s * .7, s * .12, '#2f3846'); tron(c, x0 + s * .7, y0 + s * .7, s * .08, '#566175'); }
    if (bam(u, v, 92) > .7) { c.fillStyle = '#9ab8e01c'; c.beginPath(); c.ellipse(x0 + s * .4, y0 + s * .55, s * .32, s * .16, bam(u, v, 5) * 3, 0, 7); c.fill(); }
    // lề đường
    c.fillStyle = '#9aa0a8';
    if (!U) c.fillRect(x0, y0, s, s * .07); if (!D) c.fillRect(x0, y0 + s * .93, s, s * .07);
    if (!L) c.fillRect(x0, y0, s * .07, s); if (!R) c.fillRect(x0 + s * .93, y0, s * .07, s);
  }
  for (let v = v0; v < v1; v++) for (let u = u0; u < u1; u++) if (tuong(u, v)) veNha(c, u, v, OX + u * s, OY + v * s, !tuong(u, v + 1));
  c.fillStyle = '#10204055'; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'lighter';
  for (const [x, y, r] of den) { const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, '#ffb84a30'); gr.addColorStop(1, '#ffb84a00'); tron(c, x, y, r, gr); }
  c.globalCompositeOperation = 'source-over';
  // dây điện chằng chịt
  c.strokeStyle = '#0a0d1466';
  for (let i = 0; i < 4; i++) {
    const y = OY + (1 + bam(i, man, 4) * (dong - 2)) * s, lech = (bam(i, man, 5) - .5) * s * 2.4;
    c.lineWidth = 1;
    for (let j = 0; j < 2; j++) { c.beginPath(); c.moveTo(0, y + j * 4); c.quadraticCurveTo(W * (.3 + .4 * bam(i, j, 6)), y + lech + j * 7, W, y + lech * .5 - j * 3); c.stroke(); }
  }
}

/* ---------- vẽ động ---------- */
function toe(x, y, m = 1) { const a = Math.random() * 6.3, v = (20 + Math.random() * 45) * m; hat.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .25 + Math.random() * .3 }); }

function veNuocVaCanhBao() {
  const s = TS, m = lv().map;
  for (let y = 0; y < m.length; y++) for (let x = 0; x < m[y].length; x++) {
    if (nha(x, y)) continue;
    const t = gioNgap(x, y); if (t === Infinity) continue;
    const [cx, cy] = tam(x, y), x0 = cx - s / 2, y0 = cy - s / 2, con = t - gio;
    if (con > 0) {
      // đường trũng: càng gần giờ ngập thì nước càng rịn lên
      const gan = Math.max(0, 1 - con / 3);
      khoi(g, x0 + s * .08, y0 + s * .08, s * .84, s * .84, s * .2, '#1d2b4466');
      g.fillStyle = `rgba(122,108,82,${.25 + gan * .5})`;
      for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x0 + s * (.25 + .5 * bam(x, y, i)), y0 + s * (.25 + .5 * bam(x, y, i + 9)), s * (.09 + .2 * gan), s * (.06 + .14 * gan), 0, 0, 7); g.fill(); }
      const gap = con < 3, nhay = gap && (T * 5 | 0) % 2;
      const r = s * .25 * (nhay ? 1.14 : 1);
      tron(g, cx, cy, r, gap ? '#e8453cdd' : '#0e1a2ecc');
      g.strokeStyle = gap ? '#fff' : '#6fd0ff'; g.lineWidth = Math.max(1.5, s * .035);
      g.beginPath(); g.arc(cx, cy, r, -1.57, -1.57 + 6.283 * con / t); g.stroke();
      chu(g, String(Math.ceil(con)), cx, cy + 1, s * .27, '#fff');
    } else {
      const len = t === 0 ? 1 : Math.min(1, -con / .5 + .45), mep = s * .5 * (1 - len);
      // nối liền với ô ngập bên cạnh
      const noi = (dx, dy) => { const [a, b] = xoay ? [dy, dx] : [dx, dy]; return !nha(x + a, y + b) && ngap(x + a, y + b); };
      const l = noi(-1, 0) ? 0 : mep, r = noi(1, 0) ? 0 : mep, u = noi(0, -1) ? 0 : mep, d = noi(0, 1) ? 0 : mep;
      const R = s * .3;
      const tl = noi(-1, 0) || noi(0, -1) ? 0 : R, tr = noi(1, 0) || noi(0, -1) ? 0 : R, br = noi(1, 0) || noi(0, 1) ? 0 : R, bl = noi(-1, 0) || noi(0, 1) ? 0 : R;
      khoi(g, x0 + l, y0 + u, s - l - r, s - u - d, [tl, tr, br, bl], '#7d7a5c');
      khoi(g, x0 + l, y0 + u, s - l - r, s - u - d, [tl, tr, br, bl], '#2f86b899');
      g.strokeStyle = '#e4f5ffbb'; g.lineWidth = 2;
      for (let i = 0; i < 2; i++) {
        const yy = y0 + s * (.3 + .42 * i), dx = Math.sin(T * 1.8 + x * 1.7 + y + i * 3) * s * .12;
        g.beginPath(); g.moveTo(cx - s * .24 + dx, yy); g.quadraticCurveTo(cx - s * .08 + dx, yy - s * .08, cx + s * .08 + dx, yy); g.stroke();
      }
      const k = bam(x, y, 55), nhp = Math.sin(T * 2.2 + x + y * 2) * s * .03;
      if (k > .84) { // dép trôi
        g.save(); g.translate(cx, cy + nhp); g.rotate(k * 40 + Math.sin(T * .7) * .3);
        khoi(g, -s * .08, -s * .15, s * .16, s * .3, s * .08, '#f2a93b'); g.strokeStyle = '#2b6a4a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-s * .07, 0); g.lineTo(0, -s * .09); g.lineTo(s * .07, 0); g.stroke(); g.restore();
      } else if (k < .1) { tron(g, cx - s * .1, cy + nhp, s * .08, '#7cbf5a'); tron(g, cx + s * .04, cy + nhp + s * .04, s * .06, '#5da246'); }
    }
  }
}

function veQuan() {
  const s = TS, [hx, hy] = tim('H'), [x, y] = tam(hx, hy), [kx, ky] = tim('K'), [a, b] = tam(kx, ky);
  const nay = Math.abs(Math.sin(T * 3.4)) * s * .14;
  const vong = (x, y, mau) => { g.strokeStyle = mau; g.lineWidth = s * .06; g.beginPath(); g.arc(x, y, s * (.34 + .1 * ((T * 1.2) % 1)), 0, 7); g.stroke(); };
  const bang = (x, y, t, mau) => { const co = Math.max(10, s * .24); g.font = `800 ${co}px ${FONT}`; const w = g.measureText(t).width + co; const yy = y - s * .72 - nay; const xx = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x)); khoi(g, xx - w / 2, yy - co * .8, w, co * 1.6, co * .5, mau); g.beginPath(); g.moveTo(x - 5, yy + co * .7); g.lineTo(x + 5, yy + co * .7); g.lineTo(x, yy + co * 1.3); g.fill(); chu(g, t, xx, yy + 1, co, '#fff'); };
  if (!P.coHang) { // quán: xe đẩy với dù
    vong(x, y, '#ffb23e');
    tron(g, x - s * .24, y + s * .26, s * .09, '#111'); tron(g, x + s * .24, y + s * .26, s * .09, '#111');
    khoi(g, x - s * .36, y - s * .04, s * .72, s * .3, 3, '#cfd8df'); khoi(g, x - s * .3, y + s * .02, s * .6, s * .16, 2, '#e0621c');
    chu(g, 'QUÁN', x, y + s * .105, s * .13, '#fff');
    for (let i = 0; i < 6; i++) { const m = i % 2 ? '#fff3d6' : '#e8432f'; g.fillStyle = m; g.fillRect(x - s * .42 + i * s * .14, y - s * .34, s * .14 + .5, s * .18); tron(g, x - s * .35 + i * s * .14, y - s * .16, s * .07, m); }
    bang(x, y, 'LẤY HÀNG', '#e0621c');
  }
  // khách đứng che dù
  if (che !== 'xong' && che !== 'thang') {
    vong(a, b, P.coHang ? '#59f0a0' : '#59f0a055');
    const vay = Math.sin(T * 8) * s * .05;
    khoi(g, a - s * .13, b - s * .02, s * .26, s * .34, s * .1, '#e05a9b');
    g.strokeStyle = '#f2c29b'; g.lineWidth = s * .07; g.beginPath(); g.moveTo(a + s * .09, b + s * .06); g.lineTo(a + s * .27, b - s * .1 + vay); g.stroke();
    tron(g, a, b - s * .12, s * .13, '#f2c29b');
    g.fillStyle = '#2a1c18'; g.beginPath(); g.arc(a, b - s * .14, s * .14, 3.14, 6.29); g.fill();
    tron(g, a - s * .05, b - s * .11, s * .018, '#222'); tron(g, a + s * .05, b - s * .11, s * .018, '#222');
    bang(a, b, 'KHÁCH', '#168a5a');
  }
}

// xe nhìn từ trên xuống, đầu xe quay về +x
function veXe(c, s, coHang, chayMau) {
  c.fillStyle = '#0006'; c.beginPath(); c.ellipse(-s * .02, s * .07, s * .46, s * .2, 0, 0, 7); c.fill();
  khoi(c, s * .25, -s * .07, s * .2, s * .14, s * .06, '#111');      // bánh trước
  khoi(c, -s * .44, -s * .07, s * .2, s * .14, s * .06, '#111');     // bánh sau
  khoi(c, -s * .3, -s * .13, s * .6, s * .26, s * .11, '#d5362f');   // thân xe
  khoi(c, s * .14, -s * .11, s * .2, s * .22, s * .09, '#ee5248');
  c.strokeStyle = '#222'; c.lineWidth = s * .05; c.beginPath(); c.moveTo(s * .23, -s * .22); c.lineTo(s * .23, s * .22); c.stroke();
  tron(c, s * .23, -s * .23, s * .04, '#9fb4c8'); tron(c, s * .23, s * .23, s * .04, '#9fb4c8');
  tron(c, s * .35, 0, s * .05, '#fff3b0');
  // ông shipper mặc áo mưa
  c.strokeStyle = '#2f7fd6'; c.lineWidth = s * .09; c.lineCap = 'round';
  for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, k * s * .13); c.quadraticCurveTo(s * .1, k * s * .24, s * .22, k * s * .18); c.stroke(); }
  c.fillStyle = '#3d93e8'; c.beginPath(); c.ellipse(-s * .02, 0, s * .17, s * .2, 0, 0, 7); c.fill();
  tron(c, s * .07, 0, s * .14, chayMau || '#ffc928');                 // nón bảo hiểm
  c.strokeStyle = '#fff'; c.lineWidth = s * .03; c.beginPath(); c.moveTo(-s * .05, 0); c.lineTo(s * .14, 0); c.stroke();
  c.strokeStyle = '#1c2a3c'; c.lineWidth = s * .05; c.beginPath(); c.arc(s * .07, 0, s * .11, -.8, .8); c.stroke();
  // thùng hàng sau yên
  khoi(c, -s * .46, -s * .2, s * .3, s * .4, s * .05, '#0f7a45');
  khoi(c, -s * .44, -s * .18, s * .26, s * .36, s * .04, '#1fae64');
  if (coHang) { khoi(c, -s * .39, -s * .09, s * .16, s * .18, 2, '#f4c95d'); c.fillStyle = '#c8302b'; c.fillRect(-s * .325, -s * .09, s * .03, s * .18); }
  else { c.strokeStyle = '#bff3d8'; c.lineWidth = s * .025; c.strokeRect(-s * .39, -s * .1, s * .16, s * .2); }
}

function veShipper(dt) {
  const s = TS, [x1, y1] = tam(P.tx, P.ty), [x2, y2] = tam(P.x, P.y), p = P.p;
  let x = x1 + (x2 - x1) * p, y = y1 + (y2 - y1) * p;
  const [du, dv] = xoay ? [P.huongY, P.huongX] : [P.huongX, P.huongY];
  const dich = Math.atan2(dv, du), lech = Math.atan2(Math.sin(dich - P.goc), Math.cos(dich - P.goc));
  P.goc += lech * Math.min(1, dt * 22);
  if (P.huc) { x += du * Math.sin(P.huc / .15 * 3.14) * s * .08; y += dv * Math.sin(P.huc / .15 * 3.14) * s * .08; }
  const dangChay = p < 1 && che === 'choi';
  if (dangChay && Math.random() < dt * 70) toe(x - du * s * .4, y - dv * s * .4, .8);
  const chet = che === 'thua' && ngap(P.x, P.y);
  g.save(); g.translate(x, y + (chet ? 0 : Math.sin(T * 38) * (dangChay ? .9 : .35))); g.rotate(P.goc + (chet ? Math.min(tre * 1.5, .5) : 0));
  if (!chet) { // đèn pha
    const gr = g.createRadialGradient(s * .35, 0, 0, s * .35, 0, s * 1.7); gr.addColorStop(0, '#fff2a866'); gr.addColorStop(1, '#fff2a800');
    g.fillStyle = gr; g.beginPath(); g.moveTo(s * .35, 0); g.arc(s * .35, 0, s * 1.7, -.42, .42); g.fill();
  }
  veXe(g, s * 1.15, P.coHang);
  g.restore();
  if (chet) { // nước ngập tới yên, khói bốc lên
    g.fillStyle = '#6f6445aa'; g.beginPath(); g.ellipse(x, y + s * .12, s * .48 * Math.min(1, tre * 3), s * .26, 0, 0, 7); g.fill();
    for (let i = 0; i < 4; i++) { const k = (tre * .9 + i / 4) % 1; tron(g, x + Math.sin(k * 8 + i) * s * .12, y - k * s * .9, s * (.08 + k * .14), `rgba(210,215,225,${.6 * (1 - k)})`); }
  }
  if (P.coHang && T - P.tHang < 1) chu(g, 'Đã lấy hàng!', x, y - s * .7 - (T - P.tHang) * s * .5, Math.max(12, s * .28), '#ffe58a');
}

function veMua(dt, nang) {
  // gợn nước trên mặt đường
  if (gon.length < 46 * nang && Math.random() < .7) gon.push({ x: Math.random() * W, y: Math.random() * H, t: 0 });
  g.lineWidth = 1;
  gon = gon.filter(r => (r.t += dt) < .5);
  for (const r of gon) { g.strokeStyle = `rgba(200,225,255,${.45 * (1 - r.t * 2)})`; g.beginPath(); g.ellipse(r.x, r.y, 2 + r.t * 18, 1 + r.t * 9, 0, 0, 7); g.stroke(); }
  hat = hat.filter(h => (h.t -= dt) > 0);
  g.fillStyle = '#cfe6ffcc';
  for (const h of hat) { h.x += h.vx * dt; h.y += h.vy * dt; g.fillRect(h.x, h.y, 2.2, 2.2); }
  const n = Math.min(520, W * H / 3600 * nang);
  for (let lop = 0; lop < 2; lop++) {
    g.strokeStyle = lop ? '#d5e8ff66' : '#a9c4ee40'; g.lineWidth = lop ? 1.3 : 1; g.beginPath();
    const v = lop ? 900 : 620, dai = lop ? 20 : 12;
    for (let i = lop; i < n; i += 2) {
      const y = (bam(i, 1) * (H + 40) + T * v) % (H + 40) - 20;
      const x = ((bam(i, 2) * (W + 200) - T * v * .18) % (W + 200) + W + 200) % (W + 200) - 100;
      g.moveTo(x, y); g.lineTo(x - dai * .18, y + dai);
    }
    g.stroke();
  }
  if (Math.random() < dt * .08 * nang) chop = .22;
  if (chop > 0) { chop -= dt; g.fillStyle = `rgba(220,235,255,${Math.max(0, chop) * .9})`; g.fillRect(0, 0, W, H); }
}

/* ---------- chữ trên màn hình ---------- */
function vuaKhung(s, x, y, co, mau, rong, dam) { g.font = `${dam || 800} ${co}px ${FONT}`; const w = g.measureText(s).width; chu(g, s, x, y, w > rong ? co * rong / w : co, mau, dam); }
function veHUD() {
  g.fillStyle = '#0b1220e6'; g.fillRect(0, 0, W, HUD); g.fillStyle = '#ffc928'; g.fillRect(0, HUD - 2, W, 2);
  const h = HUD, co = Math.min(h * .27, W / 30), l = lv();
  chu(g, `Màn ${man + 1}/3 · ${l.ten}`, 12, h * .32, Math.max(13, co * 1.15), '#fff', 800, 'left');
  chu(g, P.coHang ? `Giao ${l.mon} cho khách` : `Tới quán lấy ${l.mon}`, 12, h * .7, Math.max(11, co * .9), P.coHang ? '#7df5b4' : '#ffb566', 600, 'left');
  const toi = l.dot.find(t => t > gio);
  const s = !chay ? 'Nước chờ bạn nổ máy' : toi ? `Nước dâng sau ${Math.ceil(toi - gio)}s` : 'Nước đã lên đỉnh';
  chu(g, s, W - 12, h * (W < 560 ? .7 : .5), W < 560 ? 11 : Math.max(13, co), !chay ? '#9fdcff' : toi && toi - gio < 3 ? '#ff7a6e' : '#9fdcff', 800, 'right');
  const goiY = !chay ? (cham ? 'Số trên đường = còn mấy giây thì ngập. Tính đường rồi vuốt để chạy.' : 'Số trên đường = còn mấy giây thì ngập. Tính đường rồi bấm mũi tên. R: chơi lại.') : '';
  if (goiY) { khoi(g, W / 2 - Math.min(W - 12, 620) / 2, H - 27, Math.min(W - 12, 620), 24, 12, '#0b1220dd'); vuaKhung(goiY, W / 2, H - 15, 13, '#dceaff', Math.min(W - 30, 600), 600); }
}
function hop(tieude, mau, dong, nut) {
  const w = Math.min(W - 24, 460), h = 160, x = (W - w) / 2, y = (H - h) / 2;
  khoi(g, x, y, w, h, 18, '#0b1220ee'); g.strokeStyle = mau; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y, w, h, 18); g.stroke();
  vuaKhung(tieude, W / 2, y + 42, 32, mau, w - 30);
  vuaKhung(dong, W / 2, y + 86, 17, '#e6efff', w - 30, 600);
  vuaKhung(nut, W / 2, y + 128, 15, (T * 2 | 0) % 2 ? '#fff' : '#ffc928', w - 30);
}

function veMoDau(dt) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0d1630'); gr.addColorStop(.6, '#3b3f66'); gr.addColorStop(.74, '#a5607a');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const dat = H * .74, k = Math.min(W / 1000, H / 650);
  // đường chân trời: Landmark 81, Bitexco, chợ Bến Thành
  const thap = (x, w, h, mau) => { g.fillStyle = mau; g.fillRect(x, dat - h, w, h); for (let i = 0; i < h / 14 - 1; i++) for (let j = 0; j < w / 11 - 1; j++) if (bam(i, j, x | 0) > .66) { g.fillStyle = '#ffd87acc'; g.fillRect(x + 6 + j * 11, dat - h + 9 + i * 14, 4, 6); } };
  for (let i = 0; i < W / 55 + 1; i++) thap(i * 55, 50, (50 + bam(i, 3) * 110) * k, '#232a4a');
  for (let i = 0; i < 5; i++) thap(W * .8 + (i - 2) * 17 * k, 16 * k, (330 - Math.abs(i - 2) * 55) * k, '#171d38');
  g.fillStyle = '#171d38'; g.fillRect(W * .8 - 2, dat - 385 * k, 3, 60 * k);
  g.beginPath(); g.moveTo(W * .15, dat); g.quadraticCurveTo(W * .15 - 8 * k, dat - 210 * k, W * .15 + 34 * k, dat - 290 * k); g.quadraticCurveTo(W * .15 + 62 * k, dat - 200 * k, W * .15 + 58 * k, dat); g.fill();
  g.beginPath(); g.ellipse(W * .15 + 56 * k, dat - 190 * k, 30 * k, 7 * k, 0, 0, 7); g.fill();
  const bx = W * .5; g.fillStyle = '#c9a15a'; g.fillRect(bx - 150 * k, dat - 62 * k, 300 * k, 62 * k); g.fillRect(bx - 34 * k, dat - 135 * k, 68 * k, 80 * k);
  g.fillStyle = '#8c3f34'; g.beginPath(); g.moveTo(bx - 165 * k, dat - 60 * k); g.lineTo(bx - 135 * k, dat - 88 * k); g.lineTo(bx + 135 * k, dat - 88 * k); g.lineTo(bx + 165 * k, dat - 60 * k); g.moveTo(bx - 44 * k, dat - 133 * k); g.lineTo(bx, dat - 166 * k); g.lineTo(bx + 44 * k, dat - 133 * k); g.fill();
  tron(g, bx, dat - 110 * k, 17 * k, '#fff6da'); g.strokeStyle = '#333'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, dat - 122 * k); g.lineTo(bx, dat - 110 * k); g.lineTo(bx + 9 * k, dat - 106 * k); g.stroke();
  for (let i = -4; i <= 4; i++) if (i) khoi(g, bx + i * 33 * k - 10 * k, dat - 40 * k, 20 * k, 40 * k, [10 * k, 10 * k, 0, 0], '#5a3b30');
  // đường ngập
  g.fillStyle = '#2b4258'; g.fillRect(0, dat, W, H - dat);
  g.strokeStyle = '#d6ecff33'; g.lineWidth = 2;
  for (let i = 0; i < 50; i++) { const y = dat + 6 + bam(i, 9) * (H - dat - 8), x = (bam(i, 8) * W + Math.sin(T + i) * 20); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 18 + bam(i, 7) * 40, y); g.stroke(); }
  // ông shipper chạy ngang
  const sx = ((T * 130 + W * .4 + 150) % (W + 300)) - 150, sk = Math.max(.6, k) * 1.1, sy = dat + (H - dat) * .2;
  if (Math.random() < .8) toe(sx - 55 * sk, sy + 20 * sk, 1.3);
  g.save(); g.translate(sx, sy + Math.sin(T * 30)); g.scale(sk, sk);
  for (const x of [-42, 42]) { tron(g, x, 14, 19, '#0c0f16'); tron(g, x, 14, 9, '#8d99a8'); }
  khoi(g, -52, -14, 70, 24, 11, '#d5362f'); khoi(g, 24, -26, 20, 40, 9, '#ee5248');
  g.strokeStyle = '#222'; g.lineWidth = 6; g.beginPath(); g.moveTo(34, -20); g.lineTo(26, -44); g.stroke(); tron(g, 45, -18, 6, '#fff3b0');
  g.fillStyle = '#3d93e8'; g.beginPath(); g.moveTo(-28, -8); g.quadraticCurveTo(-12, -68, 8, -58); g.lineTo(30, -38); g.lineTo(14, -30); g.lineTo(16, -6); g.fill();
  tron(g, 3, -68, 16, '#ffc928'); khoi(g, 6, -71, 14, 9, 4, '#1c2a3c');
  khoi(g, -70, -52, 40, 40, 6, '#1fae64'); chu(g, 'SHIP', -50, -32, 14, '#fff');
  g.restore();
  veMua(dt, 1.3);
  const co = Math.min(W / 11, H / 8, 84), y = Math.max(co, H * .15);
  g.lineJoin = 'round'; g.font = `900 ${co}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = '#0b1220'; g.lineWidth = co * .18;
  g.strokeText('SHIPPER MÙA NGẬP', W / 2, y); chu(g, 'SHIPPER MÙA NGẬP', W / 2, y, co, '#ffc928', 900);
  vuaKhung('Sài Gòn mưa lớn, triều cường lên. Giao cho kịp trước khi đường thành sông!', W / 2, y + co * .9, 18, '#e6efff', W - 24, 600);
  const by = H - Math.max(46, (H - dat) * .3);
  khoi(g, W / 2 - 170, by - 30, 340, 60, 30, '#0b1220dd');
  vuaKhung(cham ? 'Chạm để bắt đầu' : 'Nhấn Enter để bắt đầu', W / 2, by - 8, 20, (T * 2 | 0) % 2 ? '#fff' : '#ffc928', 310);
  vuaKhung(cham ? 'Vuốt để chạy' : 'Phím mũi tên để chạy · R chơi lại màn', W / 2, by + 15, 12, '#a9bbd6', 310, 600);
}

/* ---------- vòng lặp ---------- */
let truoc = performance.now();
function khung(nay) {
  const dt = Math.min(.05, Math.max(0, (nay - truoc) / 1000)); truoc = nay; T += dt;
  capNhat(dt);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineCap = 'round';
  if (che === 'mo') veMoDau(dt);
  else {
    g.drawImage(nen, 0, 0, W, H);
    veNuocVaCanhBao(); veQuan(); veShipper(dt);
    veMua(dt, lv().mua * (chay ? 1 : .7));
    veHUD();
    P.thuaLau = che === 'thua' && tre > .4;
    if (che === 'thua' && tre > .5) hop('THUA RỒI', '#ff6b5e', lyDo, cham ? 'Chạm để chơi lại màn này' : 'Nhấn Enter để chơi lại màn này');
    if (che === 'xong') hop('GIAO THÀNH CÔNG!', '#59f0a0', `Khách ${lv().quan} cho 5 sao ★★★★★`, `Qua màn ${man + 2}…`);
    if (che === 'thang' && tre > .3) hop('SHIPPER HUYỀN THOẠI!', '#ffc928', 'Giao đủ 3 đơn giữa mùa ngập Sài Gòn.', cham ? 'Chạm để chơi lại từ đầu' : 'Nhấn Enter để chơi lại từ đầu');
  }
  requestAnimationFrame(khung);
}
vaoMan(0); che = 'mo';
requestAnimationFrame(khung);
