// Toàn bộ hình và hiệu ứng của "Shipper Mùa Ngập". Chỉ lộ ra window.HINH.ve(ctx, s, t).
(function () {
  'use strict';
  const O = 40, COT = 20, DONG = 14, W = 800, H = 560, PI = Math.PI, TAU = PI * 2;
  const F = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';

  let TL = 1; // bề rộng hiển thị / 800
  const manNho = () => TL < 0.75;
  // cỡ chữ canvas sao cho trên màn thật còn ít nhất khoảng 11px
  const coChu = (co) => manNho() ? Math.max(co, Math.ceil(11 / TL)) : co;

  // số "ngẫu nhiên" cố định theo ô, để mỗi khung hình vẽ y như nhau
  function bam(a, b, c) {
    let n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function hop(g, x, y, w, h, r, mau) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
    g.closePath();
    if (mau) { g.fillStyle = mau; g.fill(); }
  }
  function tron(g, x, y, r, mau) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = mau; g.fill(); }
  function bau(g, x, y, rx, ry, mau) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = mau; g.fill(); }
  function o(g, x, y, w, h, mau) { g.fillStyle = mau; g.fillRect(x, y, w, h); }
  function chu(g, s, x, y, co, mau, canh, dam, rong) {
    g.font = (dam || 'bold') + ' ' + co + 'px ' + F;
    g.textAlign = canh || 'center'; g.textBaseline = 'middle';
    g.fillStyle = mau;
    if (rong) g.fillText(s, x, y, rong); else g.fillText(s, x, y);
  }
  const laNha = (ban, x, y) => y < 0 || y >= DONG || x < 0 || x >= COT || ban[y][x] === '#';

  // ================= NỀN TĨNH (đường + nhà) =================
  const BIEN = [
    ['PHỞ BÒ', '#c62828', '#ffeb3b'], ['CƠM TẤM', '#1565c0', '#fff'], ['BÁNH MÌ', '#f9a825', '#8e1b0e'],
    ['CÀ PHÊ', '#4e342e', '#ffe0b2'], ['SỬA XE', '#2e7d32', '#fff'], ['TẠP HÓA', '#ad1457', '#fff'],
    ['HỦ TIẾU', '#ef6c00', '#fff'], ['NƯỚC MÍA', '#558b2f', '#fffde7'], ['THUỐC TÂY', '#00838f', '#fff'],
    ['BÚN BÒ', '#b71c1c', '#fff'], ['VÁ XE', '#263238', '#ffee58'], ['CHÈ', '#6a1b9a', '#fff']
  ];
  const TON = [['#b0493a', '#8c3429', '#d06a58'], ['#3f7187', '#2e5668', '#5b93aa'], ['#5d8a63', '#46694b', '#7cab82'],
               ['#8b9499', '#6b7378', '#aab3b8'], ['#a4673c', '#7e4c2a', '#c4875a']];
  const TUONG = ['#e8c27a', '#9fd0c4', '#e9a8a0', '#b9c6e8', '#d9d3b8', '#c7e09a', '#f0b56b'];

  function veDuong(g, ban, x, y) {
    const px = x * O, py = y * O;
    o(g, px, py, O, O, '#3b424d');
    for (let i = 0; i < 22; i++) {
      o(g, px + bam(x, y, i) * 39, py + bam(x, y, i + 50) * 39, 1.4, 1.4, i % 2 ? '#4a525e' : '#2f353f');
    }
    if (bam(x, y, 91) < 0.35) bau(g, px + 10 + bam(x, y, 92) * 20, py + 10 + bam(x, y, 93) * 20, 8 + bam(x, y, 94) * 8, 4 + bam(x, y, 95) * 4, 'rgba(130,165,200,0.16)');
    const tr = !laNha(ban, x - 1, y), ph = !laNha(ban, x + 1, y), tn = !laNha(ban, x, y - 1), du = !laNha(ban, x, y + 1);
    // vạch giữa đường
    g.fillStyle = 'rgba(245,205,90,0.55)';
    if (tr && ph && !tn && !du) { g.fillRect(px + 5, py + 19, 12, 2); g.fillRect(px + 25, py + 19, 12, 2); }
    if (tn && du && !tr && !ph) { g.fillRect(px + 19, py + 5, 2, 12); g.fillRect(px + 19, py + 25, 2, 12); }
    if (bam(x, y, 71) < 0.07) {
      tron(g, px + 26, py + 27, 6.5, '#2a2f37'); tron(g, px + 26, py + 27, 5, '#4b525c');
      o(g, px + 22, py + 26, 8, 1.5, '#2a2f37');
    }
    // lề đường sát nhà
    const le = (lx, ly, w, h, ngang) => {
      o(g, lx, ly, w, h, '#8d8f93');
      g.fillStyle = '#5f6268';
      for (let i = 9; i < 40; i += 10) ngang ? g.fillRect(lx + i, ly, 1, h) : g.fillRect(lx, ly + i, w, 1);
    };
    if (!tn) le(px, py, O, 4, true);
    if (!du) le(px, py + O - 4, O, 4, true);
    if (!tr) le(px, py, 4, O, false);
    if (!ph) le(px + O - 4, py, 4, O, false);
  }

  function veMaiTon(g, px, py, k, doc) {
    const c = TON[k];
    o(g, px + 2, py + 2, 36, 36, c[0]);
    for (let i = 4; i < 36; i += 5) {
      if (doc) { o(g, px + 2 + i, py + 2, 2, 36, c[1]); o(g, px + 4 + i, py + 2, 1, 36, c[2]); }
      else { o(g, px + 2, py + 2 + i, 36, 2, c[1]); o(g, px + 2, py + 4 + i, 36, 1, c[2]); }
    }
    g.fillStyle = 'rgba(255,255,255,0.28)';
    if (doc) g.fillRect(px + 2, py + 19, 36, 2); else g.fillRect(px + 19, py + 2, 2, 36);
  }
  function veBonNuoc(g, x, y) {
    bau(g, x + 4, y + 5, 10, 9, 'rgba(0,0,0,0.35)');
    o(g, x - 9, y - 9, 3, 18, '#55595e'); o(g, x + 6, y - 9, 3, 18, '#55595e');
    hop(g, x - 12, y - 7, 24, 14, 6, '#c9d3da');
    o(g, x - 10, y - 5, 20, 3, '#f4f8fa'); o(g, x - 10, y + 2, 20, 3, '#8f9ca6');
    for (const d of [-6, 0, 6]) o(g, x + d, y - 7, 1.5, 14, '#97a4ae');
    tron(g, x, y, 3, '#eef3f6'); tron(g, x, y, 1.5, '#78858f');
  }
  function veCay(g, x, y, k) {
    bau(g, x + 4, y + 5, 16, 14, 'rgba(0,0,0,0.35)');
    const mau = ['#1f5b33', '#2a7440', '#38904c', '#55ab58'];
    for (let i = 0; i < 13; i++) {
      const m = i < 5 ? 0 : i < 9 ? 1 : i < 12 ? 2 : 3, r = 10 - m * 2.2;
      tron(g, x + (bam(k, i, 3) - 0.5) * (22 - m * 5) - m, y + (bam(k, i, 4) - 0.5) * (22 - m * 5) - m, r, mau[m]);
    }
    for (let i = 0; i < 6; i++) tron(g, x + (bam(k, i, 8) - 0.5) * 24, y + (bam(k, i, 9) - 0.5) * 24, 1.3, k % 2 ? '#e8462f' : '#9bd873');
  }
  function veDu(g, x, y, k) {
    for (const [dx, dy] of [[-12, 9], [12, 8], [-11, -9]]) { o(g, x + dx - 3.5, y + dy - 3.5, 7, 7, '#e53935'); o(g, x + dx - 2, y + dy - 2, 4, 4, '#ff7961'); }
    bau(g, x + 4, y + 5, 13, 13, 'rgba(0,0,0,0.3)');
    const hai = [['#e53935', '#fafafa'], ['#1e88e5', '#ffee58'], ['#43a047', '#fafafa'], ['#fb8c00', '#3949ab']][k % 4];
    for (let i = 0; i < 8; i++) {
      g.beginPath(); g.moveTo(x, y); g.arc(x, y, 13, i * PI / 4, (i + 1) * PI / 4); g.closePath();
      g.fillStyle = hai[i % 2]; g.fill();
    }
    tron(g, x, y, 2.2, '#37474f');
  }

  function veNha(g, ban, x, y) {
    const px = x * O, py = y * O, r = bam(x, y, 1), k = Math.floor(bam(x, y, 2) * 1000);
    o(g, px, py, O, O, '#262a33');
    const coDuoi = y + 1 < DONG && ban[y + 1][x] !== '#';
    if (r < 0.34) {
      veMaiTon(g, px, py, k % TON.length, k % 3 !== 0);
      if (bam(x, y, 5) < 0.3) veBonNuoc(g, px + 20, py + 16);
    } else if (r < 0.56) { // sân thượng bê tông
      o(g, px + 2, py + 2, 36, 36, TUONG[k % TUONG.length]);
      o(g, px + 5, py + 5, 30, 30, '#8a8780'); o(g, px + 5, py + 5, 30, 3, 'rgba(0,0,0,0.25)');
      if (k % 2) veBonNuoc(g, px + 20, py + 19);
      else { // cục nóng máy lạnh, chậu cây, dây phơi
        o(g, px + 8, py + 9, 13, 10, '#dfe3e6'); tron(g, px + 14.5, py + 14, 3.6, '#788389');
        for (let i = 0; i < 3; i++) { o(g, px + 25, py + 9 + i * 8, 6, 6, '#a1522d'); tron(g, px + 28, py + 12 + i * 8, 3.6, '#3c9a4b'); }
        o(g, px + 7, py + 27, 16, 1, '#333');
        ['#ef5350', '#42a5f5', '#fff176'].forEach((m, i) => o(g, px + 8 + i * 5, py + 27, 4, 6, m));
      }
    } else if (r < 0.70) { // mái ngói
      o(g, px + 2, py + 2, 36, 36, '#b5563a');
      for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) {
        g.beginPath(); g.arc(px + 5 + i * 6 + (j % 2) * 3, py + 3 + j * 6, 3, 0, PI);
        g.strokeStyle = '#873a27'; g.lineWidth = 1.2; g.stroke();
      }
      o(g, px + 2, py + 18, 36, 3, '#d98262');
    } else if (r < 0.84) { // vỉa hè có cây
      o(g, px + 1, py + 1, 38, 38, '#77736c');
      g.fillStyle = '#65615b';
      for (let i = 1; i < 39; i += 10) { g.fillRect(px + i, py + 1, 1, 38); g.fillRect(px + 1, py + i, 38, 1); }
      veCay(g, px + 20, py + 19, k);
    } else if (r < 0.92) { // quán cóc
      o(g, px + 1, py + 1, 38, 38, '#9a8c78');
      veDu(g, px + 20, py + 19, k);
    } else { // nhà ống mái tôn hẹp, hai căn
      veMaiTon(g, px, py, k % TON.length, true);
      o(g, px + 20, py + 2, 18, 36, TUONG[(k >> 2) % TUONG.length]);
      o(g, px + 23, py + 6, 12, 28, '#7f8c8d'); o(g, px + 25, py + 9, 8, 10, '#2f3b44'); o(g, px + 25, py + 22, 8, 8, '#ffd873');
    }
    // viền sáng tối cho nhà nổi khối
    o(g, px + 1, py + 1, 38, 1.5, 'rgba(255,255,255,0.22)');
    o(g, px + 37, py + 2, 2, 36, 'rgba(0,0,0,0.28)');
    // mặt tiền + bảng hiệu quay ra đường
    if (coDuoi && y > 0 && bam(x, y, 7) < 0.6) {
      const b = BIEN[Math.floor(bam(x, y, 8) * BIEN.length)];
      o(g, px + 1, py + 22, 38, 3, 'rgba(0,0,0,0.35)');
      for (let i = 0; i < 7; i++) o(g, px + 1 + i * 38 / 7, py + 23, 38 / 7 + 0.5, 4, i % 2 ? '#f5f5f5' : b[1]);
      o(g, px + 1, py + 27, 38, 12, b[1]); o(g, px + 2, py + 28, 36, 10, b[1]);
      g.strokeStyle = b[2]; g.lineWidth = 0.8; g.strokeRect(px + 2, py + 28, 36, 10);
      chu(g, b[0], px + 20, py + 33.5, 8, b[2], 'center', 'bold', 34);
    } else if (coDuoi) {
      o(g, px + 2, py + 33, 36, 6, TUONG[k % TUONG.length]);
      for (let i = 0; i < 3; i++) o(g, px + 6 + i * 11, py + 34, 7, 4, bam(x, y, 20 + i) < 0.5 ? '#ffd873' : '#37474f');
    }
  }

  function veNen(g, ban) {
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) if (ban[y][x] !== '#') veDuong(g, ban, x, y);
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) if (ban[y][x] === '#') veNha(g, ban, x, y);
    // bóng nhà đổ xuống đường
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) {
      if (ban[y][x] === '#') continue;
      if (laNha(ban, x, y - 1)) o(g, x * O, y * O, O, 6, 'rgba(0,0,10,0.28)');
      if (laNha(ban, x - 1, y)) o(g, x * O, y * O, 5, O, 'rgba(0,0,10,0.22)');
    }
    // dây điện chằng chịt
    g.lineWidth = 1;
    for (let i = 0; i < 9; i++) {
      const y0 = 40 + bam(i, 1, 6) * 480, y1 = y0 + (bam(i, 2, 6) - 0.5) * 120;
      const x0 = bam(i, 3, 6) * 560, x1 = x0 + 160 + bam(i, 4, 6) * 240;
      for (let d = 0; d < 6; d += 3) {
        g.strokeStyle = 'rgba(10,10,14,0.38)';
        g.beginPath(); g.moveTo(x0, y0 + d); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 18 + d * 2, x1, y1 + d); g.stroke();
      }
    }
  }

  let kho = null, khoKhoa = '';
  function layNen(ban) {
    const khoa = ban.map(d => d.replace(/[^#]/g, '.')).join('');
    if (khoa === khoKhoa) return kho;
    try {
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d');
      if (!g) return null;
      veNen(g, ban); kho = c; khoKhoa = khoa;
      return c;
    } catch (e) { return null; }
  }

  // ================= NƯỚC =================
  function veNuoc(g, ban, t) {
    const ngap = [];
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) if (ban[y][x] === '~') ngap.push([x, y]);
    for (const [x, y] of ngap) {
      o(g, x * O, y * O, O, O, '#2f8fae');
      bau(g, x * O + 12 + bam(x, y, 31) * 16, y * O + 12 + bam(x, y, 32) * 16, 16, 9, 'rgba(120,105,60,0.28)');
    }
    g.lineCap = 'round';
    for (const [x, y] of ngap) {
      const px = x * O, py = y * O;
      // gợn sóng
      g.lineWidth = 1.6; g.strokeStyle = 'rgba(190,240,255,0.65)';
      for (let i = 0; i < 2; i++) {
        const yy = py + 11 + i * 18, pha = t / 380 + x * 1.3 + y * 0.7 + i * 2, dx = Math.sin(t / 900 + i * 3 + y) * 4;
        g.beginPath();
        for (let j = 0; j <= 4; j++) {
          const xx = px + 9 + i * 6 + j * 4 + dx, v = yy + Math.sin(pha + j * 1.5) * 2;
          j ? g.lineTo(xx, v) : g.moveTo(xx, v);
        }
        g.stroke();
      }
      // vòng giọt mưa
      for (let i = 0; i < 2; i++) {
        const p = t / 750 + bam(x, y, 40 + i), n = Math.floor(p), f = p - n;
        g.strokeStyle = 'rgba(230,250,255,' + (0.8 * (1 - f)).toFixed(2) + ')'; g.lineWidth = 1.1;
        g.beginPath(); g.ellipse(px + 7 + bam(x + n, y, i) * 26, py + 7 + bam(x, y + n, i + 7) * 26, 1 + f * 8, 0.7 + f * 5.5, 0, 0, TAU); g.stroke();
      }
      // đồ trôi: dép, lá
      const v = bam(x, y, 55);
      if (v < 0.16) {
        const fx = px + 20 + Math.sin(t / 1100 + x) * 6, fy = py + 20 + Math.cos(t / 1300 + y) * 5;
        g.save(); g.translate(fx, fy); g.rotate(Math.sin(t / 1600 + x * y) * 1.2 + v * 30);
        if (v < 0.06) { bau(g, 0, 0, 4, 8, '#f06292'); o(g, -3, -3, 6, 1.6, '#fff'); }
        else { bau(g, 0, 0, 3, 6.5, '#8bbf3f'); o(g, -0.4, -6, 0.8, 12, '#4f7a22'); }
        g.restore();
      }
      // bọt trắng ở mép nước
      g.strokeStyle = 'rgba(235,252,255,0.9)'; g.lineWidth = 2.5;
      const kho2 = (a, b) => b >= 0 && b < DONG && a >= 0 && a < COT && ban[b][a] !== '~';
      const mep = (x0, y0, dx, dy, nx, ny) => {
        g.beginPath();
        for (let j = 0; j <= 8; j++) {
          const l = 1.6 + Math.sin(t / 260 + j * 1.7 + x + y) * 1.3, xx = x0 + dx * j * 5 + nx * l, yy = y0 + dy * j * 5 + ny * l;
          j ? g.lineTo(xx, yy) : g.moveTo(xx, yy);
        }
        g.stroke();
      };
      if (kho2(x, y - 1)) mep(px, py, 1, 0, 0, 1);
      if (kho2(x, y + 1)) mep(px, py + O, 1, 0, 0, -1);
      if (kho2(x - 1, y)) mep(px, py, 0, 1, 1, 0);
      if (kho2(x + 1, y)) mep(px + O, py, 0, 1, -1, 0);
    }
  }

  function veSapNgap(g, ds, t) {
    if (!ds) return;
    const nhay = 0.5 + 0.5 * Math.sin(t / 85);
    for (const [x, y] of ds) {
      const px = x * O, py = y * O, cx = px + 20, cy = py + 20;
      o(g, px, py, O, O, 'rgba(60,185,230,' + (0.18 + 0.3 * nhay).toFixed(2) + ')');
      for (let i = 0; i < 4; i++) { // nước loang từ bốn phía
        const p = (t / 900 + i * 0.25) % 1;
        bau(g, px + 8 + bam(x, y, i) * 24, py + 8 + bam(x, y, i + 4) * 24, 3 + p * 12, 2 + p * 8, 'rgba(110,210,245,' + (0.55 * (1 - p)).toFixed(2) + ')');
      }
      g.save();
      g.setLineDash([7, 4]); g.lineDashOffset = -t / 40;
      g.lineWidth = 2.5; g.strokeStyle = nhay > 0.5 ? '#ffe033' : '#ff7a1a';
      g.strokeRect(px + 2, py + 2, O - 4, O - 4);
      g.restore();
      g.beginPath(); g.moveTo(cx, cy - 11); g.lineTo(cx + 11, cy + 8); g.lineTo(cx - 11, cy + 8); g.closePath();
      g.fillStyle = nhay > 0.5 ? '#ffe033' : '#ffb01a'; g.fill();
      g.lineWidth = 1.5; g.strokeStyle = '#3a2200'; g.stroke();
      o(g, cx - 1.5, cy - 4, 3, 7, '#3a2200'); o(g, cx - 1.5, cy + 4.5, 3, 2.5, '#3a2200');
    }
  }

  // ================= HÀNG & KHÁCH =================
  function veThung(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    hop(g, -8, -7, 16, 14, 2, '#d99a4e');
    o(g, -8, -7, 16, 4, '#eab56d'); o(g, -2, -7, 4, 14, '#c0392b');
    g.strokeStyle = '#6b4317'; g.lineWidth = 1; g.strokeRect(-8, -7, 16, 14);
    g.restore();
  }
  function vongSang(g, cx, cy, mau, t) {
    for (let i = 0; i < 2; i++) {
      const p = (t / 1100 + i * 0.5) % 1;
      g.globalAlpha = 1 - p; g.lineWidth = 3; g.strokeStyle = mau;
      g.beginPath(); g.arc(cx, cy, 16 + p * 20, 0, TAU); g.stroke();
    }
    g.globalAlpha = 1;
  }
  function veDiem(g, x, y, loai, chon, xong, t) {
    const px = x * O, py = y * O, cx = px + 20, cy = py + 20, mau = loai === 'H' ? '#ffb300' : '#ff2d75';
    const khach = loai === 'K';
    if (chon || khach) tron(g, cx, cy, 20, khach ? 'rgba(255,70,135,0.45)' : 'rgba(255,200,40,0.35)');
    if (chon) vongSang(g, cx, cy, mau, t);
    g.globalAlpha = xong ? 0.55 : 1;
    hop(g, px + 2, py + 2, 36, 36, 8, chon || khach ? mau : '#6d7480');
    hop(g, px + 5, py + 5, 30, 30, 6, '#fff8e6');
    if (!khach) {
      if (xong) { g.strokeStyle = '#2e7d32'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 8, cy); g.lineTo(cx - 2, cy + 6); g.lineTo(cx + 9, cy - 7); g.stroke(); }
      else veThung(g, cx, cy, 1.4);
    } else { // khách mặc áo mưa đang vẫy
      const vay = Math.sin(t / (chon ? 130 : 260)) * 3;
      g.strokeStyle = '#6a1b9a'; g.lineWidth = 4.5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx + 3, cy + 2); g.lineTo(cx + 11, cy - 7 + vay); g.stroke();
      tron(g, cx + 11, cy - 8 + vay, 3, '#f2c49a');
      g.beginPath(); g.moveTo(cx - 12, cy + 14); g.quadraticCurveTo(cx - 1, cy - 17, cx + 10, cy + 14); g.closePath();
      g.fillStyle = '#7b1fa2'; g.fill();
      tron(g, cx - 1, cy - 5, 7.5, '#f2c49a');
      g.beginPath(); g.arc(cx - 1, cy - 6, 8, PI, TAU); g.fillStyle = '#2b1a15'; g.fill();
      tron(g, cx - 4, cy - 4, 1.3, '#111'); tron(g, cx + 2, cy - 4, 1.3, '#111');
    }
    g.globalAlpha = 1;
  }
  // bảng tên nằm gọn trong canvas, không lấn lên thanh thông tin
  function veNhan(g, s, cx, cy, mau, nen) {
    const co = coChu(11), h = co + 6;
    g.font = 'bold ' + co + 'px ' + F;
    const w = g.measureText(s).width + 14;
    const x = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, cx)), y = Math.max(O + h / 2 + 1, Math.min(H - h / 2 - 1, cy));
    hop(g, x - w / 2, y - h / 2, w, h, h / 2, nen);
    chu(g, s, x, y + 0.5, co, mau);
  }
  // khách luôn có tên, kể cả khi chưa tới lượt giao
  function veTenKhach(g, k, dich, sp) {
    const h = coChu(11) + 6, cx = k[0] * O + 20;
    let duoi = k[1] < 2 || (sp && sp.x === k[0] && sp.y === k[1] - 1);
    // tránh đè lên mũi tên và nhãn của chỗ đang cần tới
    if (dich && Math.abs(dich[0] - k[0]) <= 3 && dich[1] < k[1] && k[1] - dich[1] <= 2) duoi = true;
    if (k[1] >= DONG - 1) duoi = false;
    veNhan(g, 'KHÁCH', cx, duoi ? k[1] * O + O + h / 2 : k[1] * O - h / 2, '#fff', '#d81b60');
  }
  function veChiDan(g, x, y, loai, t) {
    const mau = loai === 'H' ? '#ffc107' : '#ff4f81', nhun = Math.abs(Math.sin(t / 240)) * 7;
    const cx = x * O + 20, duoi = y < 3; // sát trên thì chỉ từ dưới lên
    g.save();
    g.translate(cx, duoi ? y * O + 40 + nhun : y * O - nhun);
    if (duoi) g.scale(1, -1);
    g.beginPath(); g.moveTo(0, 5); g.lineTo(-11, -8); g.lineTo(-4.5, -8); g.lineTo(-4.5, -17); g.lineTo(4.5, -17); g.lineTo(4.5, -8); g.lineTo(11, -8); g.closePath();
    g.fillStyle = mau; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke(); g.fill();
    g.restore();
    const h = coChu(11) + 6;
    veNhan(g, loai === 'H' ? 'LẤY HÀNG' : 'GIAO KHÁCH', cx, duoi ? y * O + 58 + h / 2 : y * O - 19 - h / 2, mau, 'rgba(15,20,32,0.92)');
  }

  // ================= SHIPPER =================
  const GOC = { len: 0, phai: PI / 2, xuong: PI, trai: -PI / 2 };
  let gocCu = 0, tCu = 0;

  // vẽ xe quay lên trên, tâm tại (0,0)
  function veXe(g, coHang, t, chay) {
    bau(g, 3, 4, 12, 20, 'rgba(0,0,0,0.38)');
    hop(g, -3.5, -21, 7, 11, 3, '#111'); hop(g, -3.5, 11, 7, 11, 3, '#111');
    hop(g, -7, -14, 14, 29, 6, '#c62828');
    o(g, -5, -12, 2, 22, 'rgba(255,255,255,0.3)');
    hop(g, -5, -18, 10, 8, 4, '#e53935'); // chắn bùn trước
    tron(g, 0, -17, 2.6, '#fff6c2');
    // ghi đông + gương
    o(g, -12, -11.5, 24, 3, '#263238'); o(g, -12.5, -12, 4, 4, '#000'); o(g, 8.5, -12, 4, 4, '#000');
    bau(g, -11, -15, 2.8, 2, '#cfd8dc'); bau(g, 11, -15, 2.8, 2, '#cfd8dc');
    // chân
    const nhip = chay ? Math.sin(t / 70) * 0.4 : 0;
    bau(g, -8.5, -3 + nhip, 3, 5, '#263238'); bau(g, 8.5, -3 - nhip, 3, 5, '#263238');
    // tay
    g.strokeStyle = '#0f8f4d'; g.lineWidth = 4.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-7, -1); g.lineTo(-10, -10); g.moveTo(7, -1); g.lineTo(10, -10); g.stroke();
    tron(g, -10, -10.5, 2.2, '#f2c49a'); tron(g, 10, -10.5, 2.2, '#f2c49a');
    // thân áo mưa
    bau(g, 0, 0, 10, 7.5, '#17a85c');
    o(g, -8, 2, 16, 1.8, '#e8ff70');
    // thùng hàng phía sau
    hop(g, -10.5, 6, 21, 17, 3, '#0b5e35');
    if (coHang) {
      hop(g, -9, 7.5, 18, 14, 2, '#19b565');
      veThung(g, 0, 14.5, 0.82);
    } else {
      hop(g, -8, 8.5, 16, 12, 2, '#06301c');
      g.strokeStyle = '#3f8f68'; g.lineWidth = 1; g.beginPath(); g.moveTo(-8, 8.5); g.lineTo(8, 20.5); g.moveTo(8, 8.5); g.lineTo(-8, 20.5); g.stroke();
    }
    o(g, -6, 22.5, 4, 2, '#ff3b30'); o(g, 2, 22.5, 4, 2, '#ff3b30');
    // nón bảo hiểm
    tron(g, 0, -3.5, 7.3, '#0d3b22');
    tron(g, 0, -3.5, 6.4, '#ffd600');
    o(g, -1.4, -9.6, 2.8, 12, '#e65100');
    g.beginPath(); g.arc(0, -3.5, 6.4, -PI * 0.82, -PI * 0.18); g.strokeStyle = '#1a2733'; g.lineWidth = 2.6; g.stroke();
    tron(g, -2.8, -5, 1.6, 'rgba(255,255,255,0.8)');
  }

  function veShipper(g, s, t) {
    const sp = s.shipper;
    if (!sp) return;
    const cx = sp.x * O + 20, cy = sp.y * O + 20, dich = GOC[sp.huong] || 0;
    const thua = s.manHinh === 'thua', chet = thua && s.lyDo !== 'ketDuong'; // kẹt đường thì xe còn khô
    const dt = Math.min(100, Math.max(0, t - tCu)); tCu = t;
    let lech = ((dich - gocCu + PI) % TAU + TAU) % TAU - PI;
    gocCu += lech * Math.min(1, dt / 45);
    const chay = sp.dangChay && !thua;
    g.save();
    g.translate(cx, cy); g.rotate(gocCu); g.scale(1.12, 1.12);
    if (!chet) { // đèn pha
      for (let i = 0; i < 3; i++) {
        g.beginPath(); g.moveTo(-3, -18); g.lineTo(-13 - i * 5, -72 + i * 14); g.quadraticCurveTo(0, -84 + i * 14, 13 + i * 5, -72 + i * 14); g.lineTo(3, -18); g.closePath();
        g.fillStyle = 'rgba(255,240,170,0.09)'; g.fill();
      }
    }
    if (chay) { // nước văng hai bên và phía sau
      for (let i = 0; i < 22; i++) {
        const p = (t / 300 + i / 22) % 1, ben = i % 2 ? 1 : -1;
        tron(g, ben * (6 + p * (8 + bam(i, 2, 2) * 12)), 14 + p * (10 + bam(i, 3, 3) * 18), 2.4 * (1 - p) + 0.5, 'rgba(205,235,255,' + (0.9 * (1 - p)).toFixed(2) + ')');
      }
    } else if (!chet) {
      const p = (t / 700) % 1;
      tron(g, 6 + p * 2, 24 + p * 10, 2 + p * 4, 'rgba(210,215,225,' + (0.4 * (1 - p)).toFixed(2) + ')');
    }
    // quầng trắng để luôn thấy ông shipper
    bau(g, 0, 1, 17, 25, 'rgba(255,255,255,0.22)');
    if (chay) g.translate(Math.sin(t / 38) * 0.6, 0);
    veXe(g, s.coHang, t, chay);
    g.restore();
    if (chet) {
      o(g, cx - 20, cy - 2, 40, 22, 'rgba(47,143,174,0.55)');
      for (let i = 0; i < 4; i++) {
        const p = (t / 1200 + i / 4) % 1;
        tron(g, cx + Math.sin(i * 2 + t / 300) * 6, cy - 6 - p * 30, 3 + p * 8, 'rgba(225,228,235,' + (0.75 * (1 - p)).toFixed(2) + ')');
      }
    }
  }

  // ================= MƯA & KHÔNG KHÍ =================
  function veVongMua(g, t) {
    g.lineWidth = 1;
    for (let i = 0; i < 55; i++) {
      const p = t / 520 + bam(i, 0, 11), n = Math.floor(p), f = p - n;
      g.strokeStyle = 'rgba(200,225,255,' + (0.42 * (1 - f)).toFixed(2) + ')';
      g.beginPath(); g.ellipse(bam(i, n, 12) * W, bam(n, i, 13) * H, 1 + f * 5, 0.6 + f * 3, 0, 0, TAU); g.stroke();
    }
  }
  function veMua(g, t, nang) {
    const lop = [[130, 11, 0.42, 0.32, 1], [90, 17, 0.6, 0.42, 1.3], [36, 27, 0.85, 0.55, 1.8]];
    g.lineCap = 'butt';
    lop.forEach(([so, dai, toc, mo, day], l) => {
      g.strokeStyle = 'rgba(195,220,255,' + mo + ')'; g.lineWidth = day;
      g.beginPath();
      const n = Math.round(so * nang);
      for (let i = 0; i < n; i++) {
        const y = (bam(i, l, 21) * (H + 60) + t * toc * (0.85 + bam(i, l, 22) * 0.3)) % (H + 60) - 30;
        const x = ((bam(i, l, 23) * (W + 200) - y * 0.28 - t * 0.02) % (W + 200) + W + 200) % (W + 200) - 40;
        g.moveTo(x, y); g.lineTo(x - dai * 0.28, y + dai);
      }
      g.stroke();
    });
  }
  let khiCache = null;
  function veKhongKhi(g, t, man) {
    o(g, 0, 0, W, H, ['rgba(20,40,85,0.08)', 'rgba(20,35,80,0.14)', 'rgba(25,20,70,0.2)'][(man || 1) - 1] || 'rgba(20,40,85,0.1)');
    if (!khiCache || khiCache.ctx !== g) {
      const v = g.createRadialGradient(W / 2, H / 2, 240, W / 2, H / 2, 520);
      v.addColorStop(0, 'rgba(5,10,25,0)'); v.addColorStop(1, 'rgba(5,10,25,0.45)');
      khiCache = { ctx: g, v };
    }
    o(g, 0, 0, W, H, khiCache.v);
    const c = t % 9000; // chớp nhẹ
    if (man >= 2 && (c < 90 || (c > 170 && c < 240))) o(g, 0, 0, W, H, 'rgba(220,230,255,0.16)');
  }

  // ================= THANH THÔNG TIN =================
  function veThanhNho(g, s) {
    const co = Math.min(28, coChu(15));
    hop(g, 3, 1, W - 6, 38, 9, 'rgba(12,18,32,0.94)');
    const giay = Math.floor((s.thoiGian || 0) / 1000);
    chu(g, 'MÀN ' + (s.man || 1) + '/3', 14, 21, co, '#ffd54f', 'left', 'bold', 112);
    chu(g, s.tenMan || '', 138, 21, co, '#e3f2fd', 'left', 'bold', 296);
    hop(g, 446, 4, 244, 32, 14, s.coHang ? '#c2185b' : '#e09200');
    chu(g, s.coHang ? 'GIAO KHÁCH' : 'LẤY HÀNG', 568, 21, co, '#fff', 'center', 'bold', 224);
    chu(g, Math.floor(giay / 60) + ':' + String(giay % 60).padStart(2, '0'), W - 14, 21, co, '#b3e5fc', 'right', 'bold', 86);
  }
  function veThanh(g, s) {
    if (manNho()) { veThanhNho(g, s); return; }
    hop(g, 6, 5, W - 12, 30, 9, 'rgba(12,18,32,0.9)');
    g.strokeStyle = 'rgba(130,180,230,0.5)'; g.lineWidth = 1; g.stroke();
    chu(g, 'MÀN ' + (s.man || 1) + '/3', 20, 21, 15, '#ffd54f', 'left');
    chu(g, s.tenMan || '', 102, 21, 14, '#e3f2fd', 'left', 'bold', 250);
    const viec = s.coHang ? 'Chở hàng qua cho KHÁCH' : 'Chạy tới LẤY HÀNG';
    hop(g, 372, 9, 250, 22, 11, s.coHang ? '#c2185b' : '#e09200');
    veThung(g, 388, 20, 0.85);
    chu(g, viec, 507, 20.5, 13, '#fff', 'center', 'bold', 210);
    const giay = Math.floor((s.thoiGian || 0) / 1000);
    chu(g, Math.floor(giay / 60) + ':' + String(giay % 60).padStart(2, '0'), W - 20, 21, 15, '#b3e5fc', 'right');
    chu(g, '🌧 Nước đang lên', 686, 21, 11, '#81d4fa', 'center', 'normal', 100);
  }

  // ================= CÁC MÀN HÌNH =================
  function veThanhPho(g, t) {
    const tr = g.createLinearGradient(0, 0, 0, H);
    tr.addColorStop(0, '#0b1230'); tr.addColorStop(0.55, '#31406b'); tr.addColorStop(0.75, '#8a5c78'); tr.addColorStop(1, '#1a2f4a');
    o(g, 0, 0, W, H, tr);
    // tháp xa: Landmark 81 và Bitexco
    g.fillStyle = '#1d2650';
    for (let i = 0; i < 6; i++) g.fillRect(636 + i * 7, 150 + Math.abs(i - 2.5) * 34, 7, 250);
    o(g, 655, 118, 2, 50, '#1d2650');
    g.beginPath(); g.moveTo(96, 400); g.lineTo(100, 215); g.quadraticCurveTo(122, 150, 140, 185); g.lineTo(148, 400); g.fill();
    bau(g, 146, 232, 24, 4, '#2b3866');
    for (let i = 0; i < 26; i++) {
      const x = i * 32 - 10, h = 60 + bam(i, 5, 5) * 90;
      o(g, x, 395 - h, 30, h, '#18203f');
      for (let j = 0; j < 12; j++) if (bam(i, j, 9) < 0.35) o(g, x + 5 + (j % 3) * 8, 402 - h + Math.floor(j / 3) * 13, 4, 6, '#ffcf6e');
    }
    // dãy nhà ống mặt tiền
    for (let i = 0; i < 12; i++) {
      const x = i * 68 - 6, h = 70 + bam(i, 1, 4) * 55, y = 430 - h;
      o(g, x, y, 66, h, TUONG[i % TUONG.length]); o(g, x, y, 66, h, 'rgba(20,20,60,0.42)');
      g.beginPath(); g.moveTo(x - 2, y); g.lineTo(x + 33, y - 14); g.lineTo(x + 68, y); g.fillStyle = TON[i % 5][1]; g.fill();
      if (i % 3 === 1) { hop(g, x + 12, y - 27, 28, 14, 6, '#b9c4cc'); o(g, x + 16, y - 24, 20, 3, '#eef3f6'); o(g, x + 16, y - 13, 3, 8, '#555'); o(g, x + 34, y - 13, 3, 8, '#555'); }
      for (let j = 0; j < 2; j++) o(g, x + 9 + j * 28, y + 12, 20, 22, bam(i, j, 14) < 0.6 ? '#ffd27a' : '#232b45');
      o(g, x + 4, y + 36, 58, 3, '#333a55');
      const b = BIEN[i % BIEN.length];
      o(g, x + 3, 430 - 34, 60, 15, b[1]); chu(g, b[0], x + 33, 430 - 26, 10, b[2], 'center', 'bold', 56);
      o(g, x + 10, 430 - 18, 46, 18, '#20263c'); o(g, x + 14, 430 - 16, 38, 16, '#e8a94f');
    }
    // đường ngập phản chiếu đèn
    o(g, 0, 430, W, 130, '#1f5a72');
    for (let i = 0; i < 70; i++) {
      const y = 436 + bam(i, 2, 30) * 118, x = bam(i, 3, 30) * W + Math.sin(t / 500 + i) * 8;
      o(g, x, y, 14 + bam(i, 4, 30) * 30, 1.8, i % 4 ? 'rgba(160,225,250,0.3)' : 'rgba(255,200,110,0.5)');
    }
  }
  function veXeLon(g, x, y, sc, coHang, t) {
    g.save(); g.translate(x, y + Math.sin(t / 260) * 2); g.scale(sc, sc); g.rotate(PI / 2);
    veXe(g, coHang, t, true);
    g.restore();
    for (let i = 0; i < 26; i++) {
      const p = (t / 420 + i / 26) % 1;
      tron(g, x - 14 * sc - p * 60, y + 6 * sc - Math.sin(p * PI) * (12 + bam(i, 1, 1) * 26), 3.5 * (1 - p) + 0.6, 'rgba(210,240,255,' + (1 - p).toFixed(2) + ')');
    }
  }
  function tieuDe(g, s, y, co, mau) {
    g.font = '900 ' + co + 'px ' + F; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = co / 6; g.strokeStyle = '#0a0f24'; g.strokeText(s, W / 2, y + 3);
    g.strokeText(s, W / 2, y); g.fillStyle = mau; g.fillText(s, W / 2, y);
  }
  function nut(g, s, y, t) {
    const k = 1 + Math.sin(t / 260) * 0.03;
    g.save(); g.translate(W / 2, y); g.scale(k, k);
    hop(g, -190, -21, 380, 42, 21, '#ffca28');
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
    chu(g, s, 0, 1, 17, '#2b1a00', 'center', 'bold', 350);
    g.restore();
  }
  function manBatDau(g, t) {
    veThanhPho(g, t);
    veMua(g, t, 1);
    tieuDe(g, 'SHIPPER', 58, 54, '#ffffff');
    tieuDe(g, 'MÙA NGẬP', 118, 62, '#4fd6ff');
    if (manNho()) {
      const co = Math.min(30, coChu(16));
      hop(g, 90, 166, 620, co * 5.6, 16, 'rgba(10,16,34,0.88)');
      ['Lấy hàng, chở cho khách', 'trước khi nước ngập!', 'Ô nhấp nháy là sắp ngập', 'Vuốt hoặc phím mũi tên'].forEach((d, i) =>
        chu(g, d, W / 2, 166 + co * (0.85 + i * 1.3), co, ['#fff', '#fff', '#ffe066', '#b3e5fc'][i], 'center', 'bold', 590));
      veXeLon(g, ((t / 7) % 1000) - 100, 430, 2.3, true, t);
      hop(g, 130, 488, 540, 56, 28, '#ffca28');
      chu(g, 'Chạm hoặc Enter để chơi', W / 2, 517, co, '#2b1a00', 'center', 'bold', 510);
      return;
    }
    hop(g, 180, 162, 440, 100, 14, 'rgba(10,16,34,0.86)');
    chu(g, 'Lấy hàng 📦 rồi chở qua cho khách 🙋', W / 2, 184, 16, '#fff');
    chu(g, 'Nước dâng dần, chạy vô chỗ ngập là chết máy!', W / 2, 210, 14, '#8fdcff');
    chu(g, 'Ô nhấp nháy ⚠ là sắp ngập. Tính đường trước!', W / 2, 232, 14, '#ffe066');
    chu(g, 'Máy tính: phím mũi tên  •  Điện thoại: vuốt', W / 2, 252, 12, '#c5cbe0', 'center', 'normal');
    veXeLon(g, ((t / 7) % 1000) - 100, 478, 2.3, true, t);
    nut(g, 'Nhấn Enter để bắt đầu (hoặc chạm)', 532, t);
  }
  function phuMo(g, a, mau) { o(g, 0, 0, W, H, 'rgba(' + mau + ',' + (a * 0.72).toFixed(2) + ')'); }
  function bang(g, a, vien) {
    g.translate(0, (1 - a) * 30); g.globalAlpha = a;
    // màn nhỏ: phóng cả bảng quanh tâm, chữ 14px thành khoảng 11px trên màn thật
    const z = manNho() ? Math.min(1.65, 11 / (14 * TL)) : 1;
    g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
    hop(g, 170, 140, 460, 280, 20, 'rgba(14,20,40,0.95)');
    g.lineWidth = 4; g.strokeStyle = vien; g.stroke();
  }
  function veChetMay(g, s, t) {
    tieuDe(g, 'Chết máy!', 192, 46, '#ff6b5e');
    chu(g, 'Nước vô bô rồi… đẩy bộ thôi!', W / 2, 236, 16, '#e1f5fe');
    g.save(); g.translate(400, 300); g.rotate(PI / 2 + 0.08); g.scale(2, 2); veXe(g, s.coHang, t, false); g.restore();
    g.beginPath(); g.moveTo(230, 340);
    for (let x = 230; x <= 570; x += 10) g.lineTo(x, 308 + Math.sin(x / 22 + t / 220) * 4);
    g.lineTo(570, 340); g.closePath(); g.fillStyle = 'rgba(47,143,174,0.85)'; g.fill();
    for (let i = 0; i < 5; i++) {
      const p = (t / 1400 + i / 5) % 1;
      tron(g, 350 + Math.sin(i + t / 400) * 8 - p * 20, 292 - p * 40, 3 + p * 9, 'rgba(220,225,235,' + (0.6 * (1 - p)).toFixed(2) + ')');
    }
  }
  function veKetDuong(g, s, t) {
    tieuDe(g, 'Hết đường!', 192, 46, '#ff6b5e');
    chu(g, 'Nước chặn hết lối rồi', W / 2, 236, 16, '#e1f5fe');
    o(g, 230, 262, 340, 78, '#3b424d');
    g.save(); g.translate(400, 301); g.rotate(PI / 2); g.scale(1.6, 1.6); veXe(g, s.coHang, t, false); g.restore();
    for (const [x0, huong] of [[230, 1], [570, -1]]) { // nước ép vào từ hai đầu đường
      g.beginPath(); g.moveTo(x0, 262);
      for (let y = 262; y <= 340; y += 6) g.lineTo(x0 + huong * (92 + Math.sin(y / 11 + t / 220) * 6), Math.min(y, 340));
      g.lineTo(x0, 340); g.closePath(); g.fillStyle = 'rgba(47,143,174,0.92)'; g.fill();
    }
  }
  function manKetQua(g, s, t) {
    const a = Math.min(1, (s.tuLuc || 0) / 300);
    g.save();
    if (s.manHinh === 'xongMan') {
      phuMo(g, a, '5,25,20'); bang(g, a, '#43e07f');
      tieuDe(g, 'GIAO HÀNG XONG!', 190, 36, '#6dffa0');
      chu(g, 'Màn ' + s.man + ' hoàn thành  •  Khách boa 5 sao', W / 2, 232, 16, '#fff');
      for (let i = 0; i < 5; i++) ngoiSao(g, 320 + i * 40, 272, Math.max(0, Math.min(1, (s.tuLuc - 150 - i * 110) / 180)) * 17);
      veXeLon(g, 400, 342, 1.8, false, t);
      chu(g, 'Đang qua màn kế…', W / 2, 396, 14, '#b3e5fc');
    } else if (s.manHinh === 'thua') {
      // chờ một chút cho người chơi thấy xe lội nước
      phuMo(g, a * 0.8, '10,20,45'); bang(g, a, '#4fc3f7');
      if (s.lyDo === 'ketDuong') veKetDuong(g, s, t);
      else veChetMay(g, s, t);
      nut(g, 'Nhấn Enter hoặc chạm để chơi lại', 380, t);
    } else {
      phuMo(g, a, '30,10,40'); bang(g, a, '#ffd54f');
      tieuDe(g, 'THẮNG RỒI!', 192, 46, '#ffd54f');
      chu(g, 'Giao đủ 3 đơn giữa Sài Gòn ngập nước.', W / 2, 238, 16, '#fff');
      chu(g, 'Shipper của năm! 🏆', W / 2, 262, 16, '#ffb3c8');
      veXeLon(g, 400, 318, 2.1, true, t);
      nut(g, 'Nhấn Enter chơi từ đầu (hoặc chạm)', 385, t);
    }
    g.restore();
    if (s.manHinh === 'thang') {
      const mau = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb'];
      for (let i = 0; i < 90; i++) {
        const y = (bam(i, 1, 60) * H + t * (0.06 + bam(i, 2, 60) * 0.1)) % (H + 20) - 10;
        g.save(); g.translate(bam(i, 3, 60) * W + Math.sin(t / 500 + i) * 20, y); g.rotate(t / 300 + i);
        o(g, -4, -2, 8, 4 * Math.abs(Math.sin(t / 200 + i)) + 1, mau[i % 5]); g.restore();
      }
    }
  }
  function ngoiSao(g, x, y, r) {
    if (r <= 0) return;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -PI / 2 + i * PI / 5, d = i % 2 ? r * 0.45 : r;
      g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    g.closePath(); g.fillStyle = '#ffd740'; g.fill();
  }

  // ================= VẼ CHÍNH =================
  function ve(ctx, s, t) {
    if (!s) return;
    t = t || 0;
    TL = Math.max(0.34, s.tiLe > 0 ? s.tiLe : 1);
    ctx.save();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const ban = s.ban;
    if (s.manHinh === 'batDau' || !ban || ban.length < DONG) {
      manBatDau(ctx, t);
      ctx.restore();
      return;
    }
    const nen = layNen(ban);
    if (nen) ctx.drawImage(nen, 0, 0); else { o(ctx, 0, 0, W, H, '#262a33'); veNen(ctx, ban); }
    veVongMua(ctx, t);
    veNuoc(ctx, ban, t);
    veSapNgap(ctx, s.sapNgap, t);

    let diemH = null, diemK = null;
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) {
      if (ban[y][x] === 'H') diemH = [x, y];
      if (ban[y][x] === 'K') diemK = [x, y];
    }
    // game có thể bỏ chữ H sau khi lấy hàng: khi đó đơn giản là không vẽ
    if (diemH) veDiem(ctx, diemH[0], diemH[1], 'H', !s.coHang, s.coHang, t);
    if (diemK) veDiem(ctx, diemK[0], diemK[1], 'K', !!s.coHang, false, t);
    veShipper(ctx, s, t);

    veKhongKhi(ctx, t, s.man);
    veMua(ctx, t, [0.7, 1, 1.35][(s.man || 1) - 1] || 1);
    const dich = s.manHinh === 'choi' ? (s.coHang ? diemK : diemH) : null;
    if (diemK && !(s.coHang && s.manHinh === 'choi')) veTenKhach(ctx, diemK, dich, s.shipper);
    if (s.manHinh === 'choi') {
      const d = s.coHang ? diemK : diemH;
      if (d) veChiDan(ctx, d[0], d[1], s.coHang ? 'K' : 'H', t);
    }
    veThanh(ctx, s);
    if (s.manHinh === 'xongMan' || s.manHinh === 'thua' || s.manHinh === 'thang') {
      // thua: để 0,4 giây cho người chơi thấy xe chết máy trước khi hiện bảng
      if (s.manHinh !== 'thua') manKetQua(ctx, s, t);
      else if ((s.tuLuc || 0) > 400) manKetQua(ctx, Object.assign({}, s, { tuLuc: s.tuLuc - 400 }), t);
    }
    ctx.restore();
  }

  window.HINH = { ve };
})();
