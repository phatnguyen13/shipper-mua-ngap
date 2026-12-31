/* hinh.js — toàn bộ hình và hiệu ứng của "Shipper Mùa Ngập". Giao diện: window.Hinh.ve(ctx, s) */
(function () {
  'use strict';
  const W = 720, H = 576, O = 48, TOP = 48, COT = 15, DONG = 11, TAU = Math.PI * 2;
  const FONT = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';

  const bam = (x, y, k) => { let n = (x * 374761393 + y * 668265263 + (k || 0) * 1442695041) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const kep = (v, a, b) => v < a ? a : v > b ? b : v;
  const chon = (a, r) => a[Math.floor(r * a.length) % a.length];
  const oChu = (m, x, y) => (m[y] && m[y][x]) || '#';
  const laDuong = (m, x, y) => oChu(m, x, y) !== '#';

  function hcn(c, x, y, w, h, mau) { c.fillStyle = mau; c.fillRect(x, y, w, h); }
  function bo(c, x, y, w, h, r, mau, vien, day) {
    c.beginPath(); c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    if (mau) { c.fillStyle = mau; c.fill(); }
    if (vien) { c.strokeStyle = vien; c.lineWidth = day || 1; c.stroke(); }
  }
  function tron(c, x, y, r, mau) { c.fillStyle = mau; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function bauDuc(c, x, y, rx, ry, mau) { c.fillStyle = mau; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
  function duong(c, pts, mau, day) { c.strokeStyle = mau; c.lineWidth = day; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke(); }
  function chu(c, s, x, y, co, mau, canh, vien, rong) {
    c.font = `800 ${co}px ${FONT}`; c.textAlign = canh || 'center'; c.textBaseline = 'middle';
    if (vien) { c.lineJoin = 'round'; c.lineWidth = Math.max(2.5, co / 6); c.strokeStyle = vien; c.strokeText(s, x, y, rong); }
    c.fillStyle = mau; c.fillText(s, x, y, rong);
  }

  /* ───────────── Nền tĩnh: đường nhựa + nhà cửa (vẽ sẵn vào canvas đệm) ───────────── */
  const dem = { khoa: '', nen: null, day: null };
  const BIEN = [['PHỞ BÒ', '#c62828', '#ffe57f'], ['CƠM TẤM', '#f9a825', '#5d1500'], ['TẠP HÓA', '#1565c0', '#fff'], ['SỬA XE', '#2e7d32', '#fff'],
    ['CÀ PHÊ', '#4e342e', '#ffe0b2'], ['BÁNH MÌ', '#ef6c00', '#fff'], ['HỦ TIẾU', '#ad1457', '#fff'], ['NƯỚC MÍA', '#558b2f', '#fffde7'], ['NHÀ THUỐC', '#eceff1', '#00695c'], ['BÚN BÒ', '#b71c1c', '#fff']];
  const TUONG = ['#f2c879', '#8fc9b9', '#e99c8b', '#b7d08a', '#e8dcc0', '#c6a6d8', '#f0b35e', '#9fc3dd'];

  function veDuong(c, m, x, y) {
    const X = x * O, Y = TOP + y * O;
    hcn(c, X, Y, O, O, '#454b57');
    for (let i = 0; i < 46; i++) {
      const a = bam(x, y, i * 3 + 7), b = bam(x, y, i * 3 + 8), r = bam(x, y, i * 3 + 9);
      hcn(c, X + a * 47, Y + b * 47, 1.2, 1.2, r > .5 ? 'rgba(190,205,225,.16)' : 'rgba(0,0,0,.22)');
    }
    const T = laDuong(m, x - 1, y), P = laDuong(m, x + 1, y), L = laDuong(m, x, y - 1), Xg = laDuong(m, x, y + 1);
    c.fillStyle = 'rgba(235,235,220,.38)';
    if (T && P && !L && !Xg) { c.fillRect(X + 6, Y + 23, 14, 2); c.fillRect(X + 30, Y + 23, 12, 2); }
    if (L && Xg && !T && !P) { c.fillRect(X + 23, Y + 6, 2, 14); c.fillRect(X + 23, Y + 30, 2, 12); }
    // vũng nước mưa loang loáng
    if (bam(x, y, 91) > .62) {
      const px = X + 14 + bam(x, y, 92) * 20, py = Y + 14 + bam(x, y, 93) * 20;
      bauDuc(c, px, py, 11, 6, 'rgba(120,160,200,.22)'); bauDuc(c, px - 3, py - 2, 5, 1.6, 'rgba(220,235,255,.25)');
    }
    if (bam(x, y, 94) > .9) { tron(c, X + 15, Y + 32, 6, '#2d3139'); c.strokeStyle = '#6a707c'; c.lineWidth = 1; c.beginPath(); c.arc(X + 15, Y + 32, 4, 0, TAU); c.stroke(); duong(c, [X + 11, Y + 32, X + 19, Y + 32], '#6a707c', 1); }
    // lề đường sát nhà
    const le = (ax, ay, w, h, ngang) => {
      hcn(c, ax, ay, w, h, '#8d8a86');
      c.fillStyle = 'rgba(0,0,0,.22)';
      for (let i = 8; i < O; i += 12) ngang ? c.fillRect(ax + i, ay, 1, h) : c.fillRect(ax, ay + i, w, 1);
    };
    if (!L) { le(X, Y, O, 4, true); hcn(c, X, Y + 4, O, 3, 'rgba(0,0,0,.28)'); }
    if (!Xg) le(X, Y + O - 4, O, 4, true);
    if (!T) le(X, Y, 4, O, false);
    if (!P) le(X + O - 4, Y, 4, O, false);
  }

  function veCay(c, X, Y, x, y) {
    hcn(c, X, Y, O, O, '#8b867f');
    c.fillStyle = 'rgba(0,0,0,.15)'; for (let i = 0; i < O; i += 12) { c.fillRect(X + i, Y, 1, O); c.fillRect(X, Y + i, O, 1); }
    bauDuc(c, X + 27, Y + 30, 21, 16, 'rgba(0,0,0,.35)');
    const la = ['#1f5b34', '#2b7442', '#3a8c4c', '#55a75a'];
    for (let i = 0; i < 24; i++) {
      const lop = Math.floor(i / 6), g = bam(x, y, i + 20) * TAU, r = bam(x, y, i + 50) * (15 - lop * 2.5);
      tron(c, X + 24 - lop * 1.5 + Math.cos(g) * r, Y + 22 - lop * 1.5 + Math.sin(g) * r, 9 - lop, la[lop]);
    }
    if (bam(x, y, 5) > .5) for (let i = 0; i < 9; i++) tron(c, X + 9 + bam(x, y, i + 70) * 28, Y + 7 + bam(x, y, i + 80) * 26, 1.8, '#ff6d4d'); // phượng
  }

  function maiNha(c, X, Y, w, h, x, y, k) {
    const r = bam(x, y, k);
    if (r < .38) { // mái tôn gợn sóng
      const mau = chon(['#8d99a3', '#a4553f', '#3f7d6a', '#9b8b72', '#b5483c'], bam(x, y, k + 1));
      hcn(c, X, Y, w, h, mau);
      for (let i = 2; i < w; i += 5) { hcn(c, X + i, Y, 1.6, h, 'rgba(255,255,255,.22)'); hcn(c, X + i + 1.8, Y, 1.4, h, 'rgba(0,0,0,.22)'); }
      hcn(c, X, Y + h * .48, w, 2, 'rgba(0,0,0,.25)');
      if (bam(x, y, k + 2) > .5) { hcn(c, X + w * .2, Y + h * .55, w * .35, h * .3, 'rgba(120,60,20,.45)'); }
      if (bam(x, y, k + 3) > .6) { bo(c, X + w * .55, Y + 6, 9, 6, 2, '#b0553a'); bo(c, X + 5, Y + h - 11, 8, 6, 2, '#777'); }
    } else if (r < .72) { // sân thượng có bồn nước
      hcn(c, X, Y, w, h, chon(['#b9ada0', '#a9b0ad', '#c4ab94'], bam(x, y, k + 1)));
      c.strokeStyle = 'rgba(60,45,35,.55)'; c.lineWidth = 3; c.strokeRect(X + 2.5, Y + 2.5, w - 5, h - 5);
      const bx = X + w * (bam(x, y, k + 4) > .5 ? .64 : .36), by = Y + h * .42, br = Math.min(11, w * .3, h * .36);
      bauDuc(c, bx + 4, by + 5, br, br * .85, 'rgba(0,0,0,.3)');
      tron(c, bx, by, br, '#8e9aa5'); tron(c, bx - 1, by - 1, br * .82, '#cfd8df'); tron(c, bx - 2, by - 2, br * .45, '#eef4f8');
      c.strokeStyle = '#78848f'; c.lineWidth = 1; c.beginPath(); c.arc(bx, by, br * .65, 0, TAU); c.stroke(); tron(c, bx, by, 2, '#56616b');
      if (w > 30) {
        const ax = X + (bx > X + w / 2 ? 6 : w - 18);
        if (bam(x, y, k + 5) > .5) { duong(c, [ax, Y + 9, ax + 13, Y + 9], '#444', 1); ['#e53935', '#fdd835', '#29b6f6'].forEach((m, i) => hcn(c, ax + i * 4.5, Y + 9, 3.5, 6, m)); }
        else { [0, 1, 2].forEach(i => { tron(c, ax + 2 + i * 5, Y + h - 9 - (i % 2) * 3, 3.5, '#3c8d4a'); tron(c, ax + 2 + i * 5, Y + h - 9 - (i % 2) * 3, 1.3, '#ff8a80'); }); }
      }
    } else { // mái ngói
      hcn(c, X, Y, w, h / 2, '#b4533a'); hcn(c, X, Y + h / 2, w, h / 2, '#8e3c2b');
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1;
      for (let j = 5, d = 0; j < h; j += 6, d++) for (let i = (d % 2) * 3; i < w; i += 6) { c.beginPath(); c.arc(X + i + 3, Y + j - 2, 3, 0, Math.PI); c.stroke(); }
      hcn(c, X, Y + h / 2 - 2, w, 3, '#d9795c');
      bo(c, X + w * .62, Y + 4, 7, 9, 1, '#d8cbb8', '#6d5a48');
    }
  }

  function matTien(c, X, Y, w, x, y, man) { // mặt tiền nhìn ra đường phía dưới, cao 22px
    const tuong = chon(TUONG, bam(x, y, 31)), bien = chon(BIEN, bam(x, y, 33) + x * .1);
    hcn(c, X, Y, w, 22, tuong);
    hcn(c, X, Y, w, 2, 'rgba(0,0,0,.35)');
    // cửa sắt kéo và đèn trong nhà
    const sang = man === 3 ? '#ffd66b' : man === 2 ? '#f4c46a' : '#6d5340';
    const cx = X + 4, cw = w * .55;
    hcn(c, cx, Y + 12, cw, 10, sang);
    for (let i = 3; i < cw; i += 4) hcn(c, cx + i, Y + 12, 1, 10, 'rgba(30,20,10,.45)');
    hcn(c, X + w * .7, Y + 13, w * .22, 6, man >= 2 ? '#ffe9a8' : '#3d5873');
    duong(c, [X + w * .81, Y + 13, X + w * .81, Y + 19], '#2c2c2c', 1);
    // bảng hiệu
    bo(c, X + 2, Y + 1, w - 4, 9.5, 1.5, bien[1], 'rgba(0,0,0,.4)', .8);
    chu(c, bien[0], X + w / 2, Y + 6.2, 8, bien[2], 'center', null, w - 7);
    // mái hiên sọc
    const h1 = chon(['#d32f2f', '#1976d2', '#388e3c', '#f57c00'], bam(x, y, 35));
    for (let i = 0, n = 0; i < w - 2; i += 6, n++) {
      const m = n % 2 ? '#fff3e0' : h1, ww = Math.min(6, w - 2 - i);
      hcn(c, X + 1 + i, Y + 11, ww, 3, m); tron(c, X + 1 + i + ww / 2, Y + 14, ww / 2, m);
    }
    hcn(c, X, Y + 21, w, 1, '#4a3b30');
  }

  function veNha(c, m, x, y, man) {
    const X = x * O, Y = TOP + y * O, ho = laDuong(m, x, y + 1);
    if (bam(x, y, man * 11 + 1) < .13) { veCay(c, X, Y, x, y); return; }
    hcn(c, X, Y, O, O, '#3b3430');
    if (ho) {
      maiNha(c, X + 1, Y + 1, O - 2, 25, x, y, 100);
      hcn(c, X + 1, Y + 23, O - 2, 3, 'rgba(0,0,0,.25)');
      matTien(c, X + 1, Y + 26, O - 2, x, y, man);
    } else if (bam(x, y, 41) > .55) { // hai căn nhà ống hẹp
      maiNha(c, X + 1, Y + 1, 22, 46, x, y, 200); maiNha(c, X + 25, Y + 1, 22, 46, x, y, 300);
    } else maiNha(c, X + 1, Y + 1, 46, 46, x, y, 400);
    if (!laDuong(m, x + 1, y)) hcn(c, X + O - 3, Y, 3, ho ? 26 : O, 'rgba(0,0,0,.2)');
  }

  function veNen(m, man, sc) {
    const tao = () => { const cv = document.createElement('canvas'); cv.width = Math.round(W * sc); cv.height = Math.round(H * sc); const c = cv.getContext('2d'); c.scale(sc, sc); return [cv, c]; };
    const [nen, c] = tao();
    hcn(c, 0, 0, W, H, '#2b2f38');
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) if (laDuong(m, x, y)) veDuong(c, m, x, y);
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) if (!laDuong(m, x, y)) veNha(c, m, x, y, man);
    // bóng bảng hiệu in xuống đường ướt
    for (let y = 0; y < DONG - 1; y++) for (let x = 0; x < COT; x++) if (!laDuong(m, x, y) && laDuong(m, x, y + 1) && bam(x, y, man * 11 + 1) >= .13) {
      const X = x * O, Y = TOP + (y + 1) * O, mau = chon(BIEN, bam(x, y, 33) + x * .1)[1];
      c.globalAlpha = man === 1 ? .17 : .28;
      for (let i = 0; i < 6; i++) { const rx = X + 6 + bam(x, y, i + 60) * 32; hcn(c, rx, Y + 6 + bam(x, y, i + 66) * 8, 2 + bam(x, y, i + 72) * 4, 8 + bam(x, y, i + 78) * 20, i % 2 ? mau : '#ffd88a'); }
      c.globalAlpha = 1;
    }
    // dây điện chằng chịt (lớp trên cùng)
    const [day, d] = tao();
    const cot = [];
    for (let y = 1; y < DONG; y += 3) for (let x = 0; x < COT; x += 4) {
      const xx = x + Math.floor(bam(x, y, man) * 3);
      if (xx < COT && !laDuong(m, xx, y)) cot.push([xx * O + 8, TOP + y * O + 8]);
    }
    cot.forEach((a, i) => cot.slice(i + 1).forEach((b, j) => {
      const kc = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (kc > 250) return;
      for (let k = 0; k < 3; k++) {
        d.strokeStyle = 'rgba(12,12,16,.42)'; d.lineWidth = .8; d.beginPath();
        d.moveTo(a[0] + k * 2, a[1] + k);
        d.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 9 + k * 5 + (j % 3) * 3, b[0] + k * 2, b[1] + k); d.stroke();
      }
    }));
    cot.forEach(([x, y]) => { bauDuc(d, x + 4, y + 4, 5, 4, 'rgba(0,0,0,.3)'); tron(d, x + 1, y, 4.5, '#77716a'); tron(d, x, y - 1, 2.5, '#a9a299'); d.strokeStyle = '#111'; d.lineWidth = .8; d.beginPath(); d.arc(x + 2, y + 1, 7, .3, 4.4); d.stroke(); });
    dem.nen = nen; dem.day = day;
  }

  /* ───────────── Nước ngập và cảnh báo ───────────── */
  function veNuoc(c, m, t) {
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) {
      if (oChu(m, x, y) !== '~') continue;
      const X = x * O, Y = TOP + y * O;
      hcn(c, X, Y, O, O, '#2587a8');
      c.lineWidth = 2; c.lineCap = 'round';
      for (let j = 0; j < 4; j++) { // sóng liền mạch giữa các ô
        const yy = Y + 6 + j * 12;
        c.strokeStyle = j % 2 ? 'rgba(160,230,240,.55)' : 'rgba(10,60,90,.45)';
        c.beginPath();
        for (let i = 0; i <= O; i += 4) { const v = yy + Math.sin((X + i) * .13 + t * 2.6 + j * 1.7 + y) * 2.4; i ? c.lineTo(X + i, v) : c.moveTo(X + i, v); }
        c.stroke();
      }
      const pha = (t * .7 + bam(x, y, 3)) % 1;
      c.strokeStyle = `rgba(225,250,255,${.7 * (1 - pha)})`; c.lineWidth = 1.2;
      c.beginPath(); c.ellipse(X + 10 + bam(x, y, 4) * 28, Y + 10 + bam(x, y, 5) * 28, 2 + pha * 11, 1 + pha * 6, 0, 0, TAU); c.stroke();
      const vat = bam(x, y, 6), bx = X + 24 + Math.sin(t * .9 + x * 3) * 8, by = Y + 24 + Math.sin(t * 2 + y * 5) * 3;
      if (vat < .13) { c.save(); c.translate(bx, by); c.rotate(Math.sin(t + x) * .6); bauDuc(c, 0, 0, 4.5, 8, '#e84a6f'); duong(c, [-3, -1, 0, -5, 3, -1], '#fff', 1.4); c.restore(); } // dép trôi
      else if (vat < .28) { c.save(); c.translate(bx, by); c.rotate(t * .4 + y); bauDuc(c, 0, 0, 7, 3.5, '#8bbf3f'); duong(c, [-7, 0, 6, 0], '#4f7a22', 1); c.restore(); }
      // bọt trắng ở mép nước
      const mep = (co, ax, ay, ngang) => {
        if (!co) return;
        for (let i = 3; i < O; i += 6) { const r = 2.2 + Math.sin(t * 4 + i + x * 2 + y) * .9; tron(c, ngang ? ax + i : ax, ngang ? ay : ay + i, r, 'rgba(235,252,255,.85)'); }
      };
      mep(oChu(m, x, y - 1) !== '~', X, Y + 1.5, true); mep(oChu(m, x, y + 1) !== '~', X, Y + O - 1.5, true);
      mep(oChu(m, x - 1, y) !== '~', X + 1.5, Y, false); mep(oChu(m, x + 1, y) !== '~', X + O - 1.5, Y, false);
    }
    c.lineCap = 'butt';
  }

  function veSapNgap(c, ds, t) {
    for (const o of ds) {
      const X = o.x * O, Y = TOP + o.y * O, gap = kep(1 - o.con / 4, 0, 1);
      const nhip = .5 + .5 * Math.sin(t * Math.PI * 2 * (o.con < 1.5 ? 4 : o.con < 2.5 ? 2.2 : 1.2));
      const mau = o.con < 1.5 ? '#ff3b30' : o.con < 2.8 ? '#ff8a00' : '#ffd600';
      c.save(); c.beginPath(); c.rect(X, Y, O, O); c.clip();
      // nước rỉ lên, loang rộng dần
      for (let i = 0; i < 5; i++) {
        const gx = X + 8 + bam(o.x, o.y, i + 11) * 32, gy = Y + 8 + bam(o.x, o.y, i + 17) * 32, r = 4 + gap * 20 + Math.sin(t * 3 + i) * 1.2;
        bauDuc(c, gx, gy, r, r * .7, 'rgba(50,165,200,.5)');
      }
      c.globalAlpha = .12 + .3 * nhip * (.4 + gap); hcn(c, X, Y, O, O, mau); c.globalAlpha = 1;
      c.restore();
      c.strokeStyle = mau; c.lineWidth = 2.5 + nhip * 1.5; c.setLineDash([8, 4]); c.lineDashOffset = -t * 20;
      c.strokeRect(X + 3, Y + 3, O - 6, O - 6); c.setLineDash([]);
      chu(c, String(Math.max(1, Math.ceil(o.con))), X + 24, Y + 25, 24 + nhip * 4 * gap, '#fff', 'center', o.con < 1.5 ? '#a30000' : '#5a3500');
    }
  }

  /* ───────────── Chỗ lấy hàng và khách ───────────── */
  function hopQua(c, x, y, s) {
    bo(c, x - s / 2, y - s / 2, s, s, 2, '#d9a35b', '#6b451c', 1.2);
    hcn(c, x - s / 2, y - s / 2, s, s * .3, '#edbd75');
    hcn(c, x - 1.5, y - s / 2, 3, s, '#d32f2f'); hcn(c, x - s / 2, y - 1, s, 2.5, '#d32f2f');
    tron(c, x - 3, y - s / 2 - 1, 2.6, '#e53935'); tron(c, x + 3, y - s / 2 - 1, 2.6, '#e53935');
  }
  function vongSang(c, x, y, mau, t) {
    for (let i = 0; i < 2; i++) {
      const p = (t * .9 + i * .5) % 1;
      c.strokeStyle = mau; c.globalAlpha = 1 - p; c.lineWidth = 3;
      c.beginPath(); c.arc(x, y, 14 + p * 22, 0, TAU); c.stroke();
    }
    c.globalAlpha = .28; tron(c, x, y, 23, mau); c.globalAlpha = 1;
  }
  function muiTen(c, x, y, mau, nhan, t, duoi) {
    const nhun = Math.abs(Math.sin(t * 4)) * 6, d = duoi ? 1 : -1, ay = y + d * (27 + nhun);
    c.fillStyle = mau; c.strokeStyle = '#fff'; c.lineWidth = 2; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x, ay); c.lineTo(x - 9, ay + d * 10); c.lineTo(x + 9, ay + d * 10); c.closePath(); c.stroke(); c.fill();
    c.font = `800 20px ${FONT}`;
    const w = c.measureText(nhan).width + 14, bx = kep(x - w / 2, 2, W - w - 2), by = ay + d * 10 - (duoi ? 0 : 25);
    bo(c, bx, by, w, 25, 7, mau, '#fff', 1.5); chu(c, nhan, bx + w / 2, by + 13.5, 20, '#fff');
  }
  function veLayHang(c, X, Y, sang, t) {
    const x = X + 24, y = Y + 24;
    c.globalAlpha = sang ? 1 : .55;
    bauDuc(c, x + 2, y + 15, 19, 6, 'rgba(0,0,0,.35)');
    bo(c, x - 18, y - 2, 36, 18, 3, '#a9713d', '#53320f', 1.2);
    for (let i = -12; i < 18; i += 8) duong(c, [x + i, y, x + i, y + 15], 'rgba(60,30,5,.5)', 1);
    if (sang) { hopQua(c, x - 7, y - 5 + Math.sin(t * 3) * 1.2, 16); hopQua(c, x + 9, y - 2, 12); }
    duong(c, [x - 17, y - 2, x - 17, y - 16], '#ddd', 2); duong(c, [x + 17, y - 2, x + 17, y - 16], '#ddd', 2);
    for (let i = 0; i < 6; i++) { const m = i % 2 ? '#fff' : '#e53935'; hcn(c, x - 21 + i * 7, y - 21, 7, 6, m); tron(c, x - 17.5 + i * 7, y - 15, 3.5, m); }
    c.globalAlpha = 1;
  }
  function veKhach(c, X, Y, sang, t, vui) {
    const x = X + 24, y = Y + 24, vay = sang || vui ? Math.sin(t * (vui ? 14 : 8)) : 0;
    const nhay = vui ? -Math.abs(Math.sin(t * 8)) * 5 : 0;
    c.globalAlpha = sang || vui ? 1 : .65;
    bauDuc(c, x, y + 18, 12, 4, 'rgba(0,0,0,.4)');
    c.save(); c.translate(0, nhay); c.lineCap = 'round';
    duong(c, [x - 4, y + 8, x - 5, y + 18], '#26324f', 4.5); duong(c, [x + 4, y + 8, x + 5, y + 18], '#26324f', 4.5);
    bo(c, x - 9, y - 5, 18, 17, 6, '#e91e63', '#7a0f36', 1.2);
    duong(c, [x - 8, y - 1, x - 13, y + 8], '#f2b98c', 4);
    if (sang || vui) duong(c, [x + 8, y - 1, x + 15, y - 6, x + 15 + vay * 5, y - 15], '#f2b98c', 4);
    else duong(c, [x + 8, y - 1, x + 13, y + 8], '#f2b98c', 4);
    tron(c, x, y - 9, 8, '#f7c9a0'); tron(c, x - 3, y - 9, 1.3, '#222'); tron(c, x + 3, y - 9, 1.3, '#222');
    c.strokeStyle = '#8a2b2b'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y - 7, 3, .3, Math.PI - .3); c.stroke();
    c.fillStyle = '#f1d999'; c.strokeStyle = '#8a7034'; c.lineWidth = 1; // nón lá
    c.beginPath(); c.moveTo(x, y - 24); c.lineTo(x + 15, y - 12); c.quadraticCurveTo(x, y - 8.5, x - 15, y - 12); c.closePath(); c.fill(); c.stroke();
    duong(c, [x, y - 24, x - 6, y - 11], '#b99a55', .8); duong(c, [x, y - 24, x + 6, y - 11], '#b99a55', .8);
    c.restore(); c.lineCap = 'butt'; c.globalAlpha = 1;
  }

  /* ───────────── Shipper nhìn từ trên (mặc định quay mặt lên) ───────────── */
  const GOC = { len: 0, phai: Math.PI / 2, xuong: Math.PI, trai: -Math.PI / 2 };
  function veXe(c, coHang, chay, t) {
    const lac = chay ? Math.sin(t * 38) * .7 : Math.sin(t * 22) * .25;
    bauDuc(c, 3, 3, 13, 23, 'rgba(0,0,0,.38)');
    // bánh xe có gai lăn
    for (const by of [-18, 17]) {
      bo(c, -4, by - 7, 8, 14, 3.5, '#0e0e10', '#555', .8);
      const pha = chay ? (t * 60) % 4 : 0;
      for (let i = -6 + pha; i < 6; i += 4) duong(c, [-3, by + i, 3, by + i], '#6a6a70', 1);
    }
    c.save(); c.translate(lac, 0);
    bo(c, -9, -13, 18, 29, 7, '#d32f2f', '#5f0b0b', 1.2);   // thân xe
    bo(c, -6, -18, 12, 9, 4, '#ef5350', '#5f0b0b', 1);      // dè trước
    bo(c, -3, -20, 6, 4, 2, '#fff6b0');                      // đèn pha
    c.lineCap = 'round';
    duong(c, [-13, -10, 13, -10], '#2b2b2f', 3.5);           // ghi đông
    tron(c, -14, -10, 2.4, '#111'); tron(c, 14, -10, 2.4, '#111');
    duong(c, [-12, -12, -14, -15], '#999', 1); duong(c, [12, -12, 14, -15], '#999', 1);
    tron(c, -15, -15.5, 2.3, '#b9dcec'); tron(c, 15, -15.5, 2.3, '#b9dcec');
    duong(c, [-7, 2, -10, -3], '#2d3b63', 5); duong(c, [7, 2, 10, -3], '#2d3b63', 5); // chân
    // tay cầm lái, áo mưa
    duong(c, [-8, -1, -11, -9], '#00a86b', 4.5); duong(c, [8, -1, 11, -9], '#00a86b', 4.5);
    tron(c, -11.5, -9.5, 2.3, '#e8b48a'); tron(c, 11.5, -9.5, 2.3, '#e8b48a');
    const bay = chay ? Math.sin(t * 25) * 1.6 : 0;
    c.fillStyle = '#00b875'; c.strokeStyle = '#00593a'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(-8, -5); c.quadraticCurveTo(0, -9, 8, -5); c.lineTo(12 + bay, 8); c.quadraticCurveTo(0, 11 - bay, -12 - bay, 8); c.closePath(); c.fill(); c.stroke();
    // thùng hàng
    if (coHang) {
      bo(c, -11, 7, 22, 17, 3, '#ff9800', '#7a3e00', 1.5);
      hcn(c, -11, 14, 22, 2.5, '#fff3e0');
      hopQua(c, 0, 15, 13);
    } else {
      bo(c, -11, 7, 22, 17, 3, '#ff9800', '#7a3e00', 1.5);
      bo(c, -8, 10, 16, 11, 2, '#4a2a08'); duong(c, [-8, 15.5, 8, 15.5], '#7a4a18', 1);
    }
    // nón bảo hiểm
    tron(c, 0, -3, 8, '#fdd835'); c.strokeStyle = '#7a5b00'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, -3, 8, 0, TAU); c.stroke();
    c.strokeStyle = '#1d2a35'; c.lineWidth = 3; c.beginPath(); c.arc(0, -3, 6.3, -Math.PI * .82, -Math.PI * .18); c.stroke();
    duong(c, [0, -6, 0, 4], '#e53935', 2.2); tron(c, -3, -4, 1.8, 'rgba(255,255,255,.75)');
    bo(c, -4, 23, 8, 3, 1, '#ff1744'); // đèn hậu
    c.restore(); c.lineCap = 'butt';
  }

  let hat = [], tTruoc = 0, truocXY = null, sinh = 0;
  function capNhatHat(s, x, y) {
    const dt = kep(s.t - tTruoc, 0, .05); tTruoc = s.t;
    const sh = s.shipper;
    if (truocXY && Math.hypot(x - truocXY[0], y - truocXY[1]) > O * 2) hat = [];
    truocXY = [x, y];
    if (sh.dangChay && s.manHinh === 'choi') {
      sinh += dt * 70;
      const g = GOC[sh.huong] || 0, fx = Math.sin(g), fy = -Math.cos(g);
      while (sinh >= 1) {
        sinh--; const b = Math.random() < .5 ? -1 : 1, v = 30 + Math.random() * 60;
        hat.push({ x: x - fx * 18 - fy * b * 6, y: y - fy * 18 + fx * b * 6, vx: -fx * v * .6 - fy * b * v, vy: -fy * v * .6 + fx * b * v, d: 0, s: .25 + Math.random() * .25 });
      }
    }
    for (const p of hat) { p.d += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .92; p.vy *= .92; }
    hat = hat.filter(p => p.d < p.s).slice(-90);
  }

  function veShipper(c, s) {
    const sh = s.shipper, t = s.t, ket = s.manHinh === 'thua' && s.lyDo === 'ket';
    let px = sh.px, py = sh.py;
    if (ket) { // lăn nốt vô ô sắp tới rồi đứng yên
      const [ox, oy] = oDung(sh), k = kep(s.tChuyen / .15, 0, 1);
      px += (ox - px) * k; py += (oy - py) * k;
    }
    const x = (px + .5) * O, y = TOP + (py + .5) * O;
    capNhatHat(s, x, y);
    for (const p of hat) tron(c, p.x, p.y, 2.4 * (1 - p.d / p.s) + .5, `rgba(205,232,255,${.9 * (1 - p.d / p.s)})`);
    const chet = s.manHinh === 'thua' && !ket, g = GOC[sh.huong] || 0;
    if (s.man >= 2 && !chet) { // đèn pha rọi
      c.save(); c.translate(x, y); c.rotate(g); c.globalCompositeOperation = 'lighter';
      const gr = c.createLinearGradient(0, -18, 0, -96);
      gr.addColorStop(0, `rgba(255,235,150,${s.man === 3 ? .42 : .25})`); gr.addColorStop(1, 'rgba(255,235,150,0)');
      c.fillStyle = gr; c.beginPath(); c.moveTo(-3, -19); c.lineTo(-28, -96); c.lineTo(28, -96); c.lineTo(3, -19); c.closePath(); c.fill(); c.restore();
    }
    c.save(); c.translate(x, y);
    if (!chet) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 23, 0, TAU); c.stroke(); }
    c.rotate(chet ? g + .5 : g); veXe(c, s.coHang, sh.dangChay, t); c.restore();
    if (chet) {
      bauDuc(c, x, y + 6, 27, 17, 'rgba(37,135,168,.72)');
      for (let i = 0; i < 3; i++) { const p = (s.tChuyen * .8 + i / 3) % 1; c.strokeStyle = `rgba(230,250,255,${1 - p})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y + 6, 14 + p * 28, 8 + p * 17, 0, 0, TAU); c.stroke(); }
      for (let i = 0; i < 5; i++) { const p = (s.tChuyen * .7 + i / 5) % 1; tron(c, x + Math.sin(i * 7 + p * 5) * 9, y - 6 - p * 34, 4 + p * 7, `rgba(190,190,195,${.75 * (1 - p)})`); }
      chu(c, '!', x + 20, y - 22, 28, '#ffeb3b', 'center', '#b71c1c');
    }
  }

  /* ───────────── Mưa ───────────── */
  function veMua(c, t, n, manh) {
    for (let i = 0; i < 26 * manh; i++) { // hạt rơi chạm đất
      const chuKy = t * 2.2 + bam(i, 1, 2), k = Math.floor(chuKy), p = chuKy - k;
      const x = bam(i, k, 3) * W, y = TOP + bam(i, k, 4) * (H - TOP);
      c.strokeStyle = `rgba(210,230,255,${.5 * (1 - p)})`; c.lineWidth = 1;
      c.beginPath(); c.ellipse(x, y, 1 + p * 6, .5 + p * 3, 0, 0, TAU); c.stroke();
    }
    for (let lop = 0; lop < 2; lop++) {
      const v = 480 + lop * 260, dai = 10 + lop * 7, rong = W + 120;
      c.strokeStyle = lop ? 'rgba(215,232,255,.42)' : 'rgba(180,205,240,.28)'; c.lineWidth = lop ? 1.2 : .8;
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const y = (bam(i, lop, 8) * (H + 40) + t * v) % (H + 40) - 20;
        const x = ((bam(i, lop, 9) * rong - t * v * .22) % rong + rong) % rong - 60;
        c.moveTo(x, y); c.lineTo(x - dai * .22, y + dai);
      }
      c.stroke();
    }
  }

  /* ───────────── HUD ───────────── */
  function veHUD(c, s) {
    hcn(c, 0, 0, W, TOP, '#14202e'); hcn(c, 0, TOP - 3, W, 3, '#2fa3c4');
    bo(c, 6, 5, 108, 36, 9, '#ffca28'); chu(c, `MÀN ${s.man}/3`, 60, 24, 22, '#3b2500', 'center', null, 100);
    chu(c, s.tenMan || '', 124, 24, 22, '#eaf6ff', 'left', null, 212);
    const co = s.coHang;
    bo(c, 344, 5, 210, 36, 9, co ? '#1b8a5a' : '#d35400', '#fff', 1.5);
    if (co) { tron(c, 364, 17, 6, '#f7c9a0'); bo(c, 356, 24, 16, 13, 5, '#ff80ab'); } else hopQua(c, 364, 25, 19);
    chu(c, co ? 'GIAO KHÁCH' : 'LẤY HÀNG', 465, 24, 22, '#fff', 'center', null, 164);
    // mực nước
    let ngap = 0, tong = 0;
    for (const d of s.map || []) for (const k of d) if (k !== '#') { tong++; if (k === '~') ngap++; }
    const p = tong ? ngap / tong : 0;
    chu(c, 'NGẬP', 562, 24, 21, '#9fd8ea', 'left', null, 62);
    bo(c, 630, 16, 82, 16, 8, '#2a3b4f');
    if (p > 0) bo(c, 630, 16, Math.max(16, 82 * p), 16, 8, p > .6 ? '#ff5252' : '#35b6dd');
  }

  /* ───────────── Cảnh nhìn ngang cho các màn chữ ───────────── */
  function xeNgang(c, x, y, k, t, chay, coHang) {
    c.save(); c.translate(x, y + (chay ? Math.sin(t * 30) * .8 : 0)); c.scale(k, k); c.lineCap = 'round';
    for (const bx of [-24, 26]) {
      tron(c, bx, 0, 12, '#101012'); tron(c, bx, 0, 6, '#aab3bd');
      for (let i = 0; i < 4; i++) { const g = (chay ? t * 14 : .4) + i * Math.PI / 2; duong(c, [bx, 0, bx + Math.cos(g) * 9, Math.sin(g) * 9], '#8a929c', 1.5); }
    }
    c.fillStyle = '#d32f2f'; c.beginPath(); c.moveTo(-36, -8); c.quadraticCurveTo(-30, -24, -4, -20); c.lineTo(4, -6); c.lineTo(14, -6); c.lineTo(22, -34); c.lineTo(28, -33); c.lineTo(36, -10); c.quadraticCurveTo(26, -18, 16, -2); c.lineTo(-10, -2); c.quadraticCurveTo(-22, -18, -36, -8); c.fill();
    duong(c, [23, -34, 18, -43], '#333', 3); tron(c, 31, -26, 3.5, '#fff6b0');
    duong(c, [-6, -24, 8, -19, 10, -6], '#2d3b63', 7); duong(c, [10, -5, 16, -5], '#222', 5);
    c.fillStyle = '#00b875'; c.beginPath(); c.moveTo(-6, -49); c.quadraticCurveTo(6, -48, 8, -38); c.lineTo(4, -23); c.lineTo(-17 - (chay ? Math.sin(t * 20) * 3 : 0), -21); c.closePath(); c.fill();
    duong(c, [0, -41, 8, -32, 18, -41], '#00a86b', 5); tron(c, 18, -42, 3, '#e8b48a');
    tron(c, 3, -55, 8, '#f7c9a0'); c.fillStyle = '#fdd835'; c.beginPath(); c.arc(1, -57, 11, Math.PI * .92, Math.PI * 2.02); c.fill();
    duong(c, [3, -67, 1, -57], '#e53935', 2); tron(c, 7, -54, 1.3, '#222'); duong(c, [-7, -54, 1, -47], '#333', 1);
    bo(c, -44, -46, 27, 24, 3, '#ff9800', '#7a3e00', 1.5); hcn(c, -44, -37, 27, 3, '#fff3e0');
    if (coHang) hopQua(c, -30, -52, 13);
    c.restore();
  }

  function canhPho(c, t, nang) {
    const gr = c.createLinearGradient(0, 0, 0, 430);
    gr.addColorStop(0, nang ? '#3f8fd0' : '#18233f'); gr.addColorStop(.6, nang ? '#ffb877' : '#4a5378'); gr.addColorStop(1, nang ? '#ffe0a3' : '#8a6f86');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    if (nang) ['#ff5252', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#ab47bc'].forEach((m, i) => { c.strokeStyle = m; c.globalAlpha = .6; c.lineWidth = 9; c.beginPath(); c.arc(360, 420, 340 - i * 9, Math.PI, TAU); c.stroke(); c.globalAlpha = 1; });
    else for (let i = 0; i < 9; i++) { const x = (i * 105 + t * 7) % 900 - 90; bauDuc(c, x, 24 + (i % 3) * 18, 80, 24, 'rgba(30,36,62,.6)'); }
    const xa = nang ? '#6d5f8e' : '#2b3152';
    for (let i = 0; i < 16; i++) hcn(c, i * 47, 300 - bam(i, 1, 50) * 80, 40, 140, xa);
    // Bitexco và Landmark 81
    c.fillStyle = xa; c.beginPath(); c.moveTo(92, 400); c.quadraticCurveTo(82, 240, 118, 150); c.quadraticCurveTo(142, 250, 138, 400); c.fill(); bauDuc(c, 137, 232, 19, 4, xa);
    for (let i = 0; i < 5; i++) hcn(c, 590 + i * 9, 190 - (2 - Math.abs(i - 2)) * 40, 8, 220, xa);
    hcn(c, 611, 82, 2, 30, xa);
    // dãy nhà ống
    for (let i = 0, x = 0; x < W; i++) {
      const w = 56 + bam(i, 2, 51) * 30, cao = 70 + bam(i, 3, 52) * 70, y = 440 - cao;
      hcn(c, x, y, w - 2, cao, chon(TUONG, bam(i, 4, 53))); hcn(c, x, y, w - 2, cao, nang ? 'rgba(255,190,110,.12)' : 'rgba(20,25,60,.38)');
      if (i % 2) { bo(c, x + w * .3, y - 17, 18, 15, 6, '#c3ced6'); hcn(c, x + w * .3 + 3, y - 3, 2, 4, '#555'); hcn(c, x + w * .3 + 13, y - 3, 2, 4, '#555'); }
      else { c.fillStyle = '#9c4a37'; c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x + w / 2, y - 16); c.lineTo(x + w, y); c.fill(); }
      for (let j = y + 8; j < 372; j += 26) for (let k = x + 8; k < x + w - 20; k += 22) { hcn(c, k, j, 14, 16, bam(k | 0, j | 0, 54) > .45 ? '#ffd873' : '#35405f'); duong(c, [k + 7, j, k + 7, j + 16], '#222', 1); }
      const b = BIEN[i % BIEN.length];
      bo(c, x + 2, 386, w - 6, 17, 2, b[1]); chu(c, b[0], x + w / 2 - 1, 395, 11, b[2], 'center', null, w - 10);
      for (let k = 0; k < w - 4; k += 9) hcn(c, x + 1 + k, 405, Math.min(9, w - 4 - k), 7, (k / 9) % 2 ? '#fff3e0' : '#d32f2f');
      hcn(c, x + 8, 416, w - 18, 24, '#4a3426');
      x += w;
    }
    for (let k = 0; k < 4; k++) { c.strokeStyle = 'rgba(8,8,14,.75)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 300 + k * 9); c.quadraticCurveTo(200, 350 + k * 12, 420, 296 + k * 7); c.quadraticCurveTo(580, 345 + k * 6, W, 310 + k * 10); c.stroke(); }
    hcn(c, 418, 286, 6, 154, '#57514c');
    // đường ngập loang bóng đèn
    hcn(c, 0, 440, W, H - 440, nang ? '#4c7f9c' : '#1f4a66');
    for (let i = 0; i < 70; i++) { const x = bam(i, 5, 55) * W, y = 446 + bam(i, 6, 56) * 124; hcn(c, x + Math.sin(t * 2 + i) * 6, y, 8 + bam(i, 7, 57) * 30, 2, chon(['rgba(255,216,115,.55)', 'rgba(160,230,240,.4)', 'rgba(255,110,130,.4)'], bam(i, 8, 58))); }
  }

  function nhapNhay(c, s, y, t) {
    c.globalAlpha = .65 + .35 * Math.sin(t * 5);
    bo(c, 90, y - 24, 540, 48, 24, '#ffca28', '#fff', 2); chu(c, s, 360, y + 1, 26, '#3b2500', 'center', null, 500);
    c.globalAlpha = 1;
  }

  function manBatDau(c, s) {
    const t = s.t;
    canhPho(c, t, false);
    const x = (t * 90) % (W + 200) - 100;
    xeNgang(c, x, 455, 1.15, t, true, true);
    for (let i = 0; i < 14; i++) { const p = (t * 3 + i / 14) % 1; tron(c, x - 40 - p * 55, 466 - Math.sin(p * Math.PI) * (10 + (i % 4) * 6), 3 * (1 - p) + .5, `rgba(200,235,255,${1 - p})`); }
    veMua(c, t, 130, 1);
    chu(c, 'SHIPPER', 360, 62, 52, '#ffca28', 'center', '#3a1500');
    chu(c, 'MÙA NGẬP', 360, 120 + Math.sin(t * 2) * 2, 58, '#7fe3ff', 'center', '#062a45');
    bo(c, 40, 156, 640, 160, 16, 'rgba(10,18,32,.88)', '#2fa3c4', 2);
    chu(c, 'Lấy hàng, chở tới khách trước khi nước dâng', 360, 182, 24, '#fff', 'center', null, 610);
    chu(c, 'Đi: phím mũi tên  •  Điện thoại: vuốt', 360, 218, 23, '#bfe8ff', 'center', null, 610);
    chu(c, 'Chạy vô chỗ ngập là chết máy!', 360, 254, 23, '#ff8a80', 'center', null, 610);
    chu(c, 'Ô viền nhấp nháy có số: sắp ngập', 360, 290, 23, '#ffe082', 'center', null, 610);
    nhapNhay(c, 'Nhấn Enter hoặc chạm để bắt đầu', 525, t);
  }

  function manThua(c, s) {
    const t = s.t, a = kep((s.tChuyen - .5) / .4, 0, 1);
    if (a <= 0) return;
    c.globalAlpha = a;
    hcn(c, 0, 0, W, H, 'rgba(6,14,30,.74)');
    bo(c, 70, 104, 580, 372, 18, '#12243a', '#ff5252', 3);
    chu(c, 'CHẾT MÁY!', 360, 156, 46, '#ff5252', 'center', '#fff');
    chu(c, 'Nước vô bô rồi, dắt bộ thôi…', 360, 200, 25, '#dbeeff', 'center', null, 540);
    xeNgang(c, 360, 330, 1.5, t, false, s.coHang);
    c.fillStyle = 'rgba(37,135,168,.85)'; c.beginPath(); c.moveTo(190, 385);
    for (let x = 190; x <= 530; x += 8) c.lineTo(x, 318 + Math.sin(x * .05 + t * 3) * 4);
    c.lineTo(530, 385); c.fill();
    for (let i = 0; i < 4; i++) { const p = (t * .6 + i / 4) % 1; tron(c, 282 - p * 30, 312 - p * 55, 4 + p * 9, `rgba(180,185,195,${.7 * (1 - p)})`); }
    c.globalAlpha = a; nhapNhay(c, 'Nhấn Enter hoặc chạm để chơi lại', 425, t); c.globalAlpha = 1;
  }

  /* ───────────── Hết đường: tô vùng còn chạy được, đánh dấu chỗ bị cắt ───────────── */
  // Ô xe đứng khi hết đường: đang chạy dở thì là ô sắp tới, ô phía sau có thể đã ngập.
  function oDung(sh) {
    const tron1 = (v, toi) => Math.abs(v - Math.round(v)) < .001 ? Math.round(v) : toi(v);
    return [tron1(sh.px, sh.huong === 'trai' ? Math.floor : Math.ceil), tron1(sh.py, sh.huong === 'len' ? Math.floor : Math.ceil)];
  }

  function manKet(c, s) {
    const t = s.t, a = kep((s.tChuyen - .3) / .4, 0, 1);
    if (a <= 0 || !s.shipper) return;
    const m = s.map || [], [sx, sy] = oDung(s.shipper), toi = new Set([sx + ',' + sy]), hang = [[sx, sy]];
    const HUONG = [[0, -1, 0, 0, 1, 0], [0, 1, 0, 1, 1, 1], [-1, 0, 0, 0, 0, 1], [1, 0, 1, 0, 1, 1]];
    for (const [x, y] of hang) for (const [dx, dy] of HUONG) {
      const nx = x + dx, ny = y + dy, k = oChu(m, nx, ny);
      if (k === '#' || k === '~' || toi.has(nx + ',' + ny)) continue;
      toi.add(nx + ',' + ny); hang.push([nx, ny]);
    }
    c.save(); c.globalAlpha = a;
    // làm tối mọi chỗ xe không tới được, viền vùng còn lại, chỗ nước chặn thì viền đỏ
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) if (!toi.has(x + ',' + y)) hcn(c, x * O, TOP + y * O, O, O, 'rgba(4,8,20,.5)');
    c.lineCap = 'round';
    for (const [x, y] of hang) for (const [dx, dy, x1, y1, x2, y2] of HUONG) {
      if (toi.has((x + dx) + ',' + (y + dy))) continue;
      const nuoc = oChu(m, x + dx, y + dy) === '~';
      duong(c, [(x + x1) * O, TOP + (y + y1) * O, (x + x2) * O, TOP + (y + y2) * O], nuoc ? '#ff3b30' : '#ffe082', nuoc ? 6 : 2.5);
    }
    // vùng cần chừa ra [trên, dưới, mức quan trọng]: ông shipper và các dấu bị cắt
    const moc = [[TOP + sy * O, TOP + (sy + 1) * O, 2]];
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) {
      const k = oChu(m, x, y);
      if (!(k === 'K' || (k === 'H' && !s.coHang)) || toi.has(x + ',' + y)) continue;
      const X = (x + .5) * O, Y = TOP + (y + .5) * O, r = 17 + Math.sin(t * 5) * 2;
      moc.push(y > 8 ? [Y - 46, Y + 25, 5] : [Y - 25, Y + 48, 5]);
      for (const [mau, day] of [['#fff', 11], ['#e53935', 6]]) { duong(c, [X - r, Y - r, X + r, Y + r], mau, day); duong(c, [X + r, Y - r, X - r, Y + r], mau, day); }
      chu(c, 'BỊ CẮT', kep(X, 48, W - 48), y > 8 ? Y - 34 : Y + 36, 22, '#fff', 'center', '#8e0000');
    }
    // đặt bảng chữ ở chỗ che ít nhất, ưu tiên nửa dưới
    const cao = 172;
    let by = 398, it = 1e9;
    for (let y = 400; y >= 50; y -= 5) {
      let che = 0;
      for (const [tren, duoi, nang] of moc) che += Math.max(0, Math.min(duoi, y + cao) - Math.max(tren, y)) * nang;
      if (che < it) { it = che; by = y; }
    }
    bo(c, 40, by, 640, cao, 18, 'rgba(18,36,58,.95)', '#ff5252', 3);
    chu(c, 'HẾT ĐƯỜNG!', 360, by + 36, 42, '#ff5252', 'center', '#fff');
    chu(c, 'Nước vây kín, không giao được nữa', 360, by + 82, 26, '#dbeeff', 'center', null, 610);
    nhapNhay(c, 'Nhấn Enter hoặc chạm để chơi lại', by + 134, t);
    c.restore();
  }

  function phaoGiay(c, t, n) {
    const mau = ['#ff5252', '#ffca28', '#69f0ae', '#40c4ff', '#ff80ab'];
    for (let i = 0; i < n; i++) {
      const y = (bam(i, 1, 61) * H + t * (60 + bam(i, 2, 62) * 90)) % H, x = bam(i, 3, 63) * W + Math.sin(t * 2 + i) * 14;
      c.save(); c.translate(x, y); c.rotate(t * 3 + i); hcn(c, -4, -2, 8, 4 * Math.abs(Math.cos(t * 4 + i)) + 1, mau[i % 5]); c.restore();
    }
  }

  function manQua(c, s) {
    const k = kep(s.tChuyen / .25, 0, 1);
    hcn(c, 0, TOP, W, H - TOP, `rgba(8,30,30,${.45 * k})`);
    c.save(); c.translate(360, 290); c.scale(.7 + .3 * k, .7 + .3 * k);
    bo(c, -250, -105, 500, 210, 20, '#0f3d33', '#69f0ae', 3);
    chu(c, 'GIAO HÀNG THÀNH CÔNG!', 0, -66, 32, '#ffca28', 'center', '#3a1500', 470);
    chu(c, 'Khách cho 5 sao  ★★★★★', 0, -24, 25, '#fff59d');
    xeNgang(c, -200 + (s.tChuyen / 1.5) * 400 % 400, 58, .9, s.t, true, false);
    chu(c, 'Đơn kế tiếp đang tới…', 0, 84, 23, '#b9f6ca');
    c.restore();
    phaoGiay(c, s.tChuyen, 70);
  }

  function manThang(c, s) {
    const t = s.t;
    canhPho(c, t, true);
    xeNgang(c, 360, 488, 1.5, t, false, false);
    phaoGiay(c, t, 110);
    chu(c, 'XONG CẢ 3 MÀN!', 360, 80, 52, '#ffca28', 'center', '#5a1d00');
    chu(c, 'Mưa tạnh rồi — bạn là shipper đỉnh nhất Sài Gòn!', 360, 130, 25, '#fff', 'center', '#1c2f55', 680);
    chu(c, '★ ★ ★', 360, 180 + Math.sin(t * 3) * 4, 46, '#fff176', 'center', '#8a5200');
  }

  /* ───────────── Khung hình ───────────── */
  function ve(c, s) {
    c.save(); c.lineCap = 'butt'; c.setLineDash([]); c.globalAlpha = 1;
    const mh = s.manHinh, t = s.t;
    if (mh === 'batdau' || mh === 'thang') { hat = []; mh === 'batdau' ? manBatDau(c, s) : manThang(c, s); c.restore(); return; }
    const m = s.map || [], sh = s.shipper;
    const tf = c.getTransform ? c.getTransform() : { a: 1, b: 0 };
    const sc = kep(Math.hypot(tf.a, tf.b) || 1, 1, 3);
    const khoa = s.man + '|' + sc.toFixed(3) + '|' + m.join('').replace(/[^#]/g, '.');
    if (khoa !== dem.khoa) { veNen(m, s.man, sc); dem.khoa = khoa; hat = []; }
    c.drawImage(dem.nen, 0, 0, W, H);
    veNuoc(c, m, t);
    // trời tối dần theo màn
    hcn(c, 0, TOP, W, H - TOP, s.man === 1 ? 'rgba(90,120,170,.07)' : s.man === 2 ? 'rgba(25,30,80,.2)' : 'rgba(8,10,45,.34)');
    veSapNgap(c, s.sapNgap || [], t);
    const co = s.coHang, dich = [];
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) {
      const k = oChu(m, x, y);
      if (k !== 'H' && k !== 'K') continue;
      const X = x * O, Y = TOP + y * O, sang = k === (co ? 'K' : 'H') && mh === 'choi';
      if (sang) { vongSang(c, X + 24, Y + 24, k === 'H' ? '#ffb300' : '#ff4081', t); dich.push([k, X, Y, y]); }
      if (k === 'H') veLayHang(c, X, Y, !co, t); else veKhach(c, X, Y, sang, t, mh === 'quaman');
    }
    veShipper(c, s);
    c.drawImage(dem.day, 0, 0, W, H);
    veMua(c, t, 70 + s.man * 40, .5 + s.man * .35);
    if (s.man === 3) { const p = (t % 7.3); if (p < .35) hcn(c, 0, TOP, W, H - TOP, `rgba(220,230,255,${.3 * Math.abs(Math.sin(p * 26)) * (1 - p / .35)})`); }
    for (const [k, X, Y, y] of dich) muiTen(c, X + 24, Y + 24, k === 'H' ? '#e65100' : '#d81b60', k === 'H' ? 'LẤY HÀNG' : 'GIAO ĐÂY', t, y === 0);
    veHUD(c, s);
    if (mh === 'choi' && s.tMan < 1.8 && sh) { // chỉ chỗ ông shipper lúc vào màn
      const x = (sh.px + .5) * O, y = TOP + (sh.py + .5) * O, a = kep(1.8 - s.tMan, 0, 1);
      c.globalAlpha = a; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 26 + Math.abs(Math.sin(t * 6)) * 8, 0, TAU); c.stroke();
      chu(c, 'BẠN', x, sh.py > 9 ? y - 42 : y + 44, 22, '#fff', 'center', '#000'); c.globalAlpha = 1;
    }
    if (mh === 'quaman') manQua(c, s);
    if (mh === 'thua') s.lyDo === 'ket' ? manKet(c, s) : manThua(c, s);
    c.restore();
  }

  window.Hinh = { ve };
})();
