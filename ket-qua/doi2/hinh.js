// Phần hình và hiệu ứng của "Shipper Mùa Ngập". Vẽ hết bằng canvas 2D.
(function () {
  "use strict";
  const CO = 48, COT = 15, DONG = 11, W = CO * COT, TREN = 48, H = TREN + CO * DONG;
  const FONT = "system-ui, 'Segoe UI', Roboto, Arial, sans-serif";
  const PI = Math.PI, TAU = PI * 2;

  // số "ngẫu nhiên" cố định theo (a,b,c), để nhà cửa không nhấp nháy
  function bam(a, b, c) {
    let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1103515245);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function o(g, x, y, w, h, mau) { g.fillStyle = mau; g.fillRect(x, y, w, h); }
  function bo(g, x, y, w, h, r, mau, vien, day) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
    g.closePath();
    if (mau) { g.fillStyle = mau; g.fill(); }
    if (vien) { g.strokeStyle = vien; g.lineWidth = day || 1; g.stroke(); }
  }
  function tron(g, x, y, r, mau) { g.fillStyle = mau; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  function bauDuc(g, x, y, rx, ry, mau) { g.fillStyle = mau; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); }
  function net(g, x1, y1, x2, y2, mau, day) {
    g.strokeStyle = mau; g.lineWidth = day || 1; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  }
  function chu(g, s, x, y, co, mau, canh, dam, rong) {
    g.font = (dam || "bold") + " " + co + "px " + FONT;
    g.textAlign = canh || "center"; g.textBaseline = "middle"; g.fillStyle = mau;
    if (rong) g.fillText(s, x, y, rong); else g.fillText(s, x, y);
  }

  const laNha = (ban, x, y) => y >= 0 && y < DONG && x >= 0 && x < COT && ban[y][x] === "#";
  const laDuong = (ban, x, y) => y >= 0 && y < DONG && x >= 0 && x < COT && ban[y][x] !== "#";

  /* ---------------- NỀN TĨNH ---------------- */
  const BIEN = [["PHỞ BÒ", "#c62828", "#ffeb3b"], ["CƠM TẤM", "#1565c0", "#fff"], ["TẠP HÓA", "#2e7d32", "#fff"],
    ["SỬA XE", "#f9a825", "#1a1a1a"], ["CÀ PHÊ", "#4e342e", "#ffe0b2"], ["BÁNH MÌ", "#ef6c00", "#fff"],
    ["HỦ TIẾU", "#ad1457", "#fff"], ["NƯỚC MÍA", "#558b2f", "#fffde7"], ["VÉ SỐ", "#d32f2f", "#fff"],
    ["HỚT TÓC", "#00838f", "#fff"], ["BÚN BÒ", "#b71c1c", "#fff"], ["VÁ XE", "#37474f", "#ffee58"]];
  const TUONG = ["#f2c66d", "#8fc7b5", "#f0a08a", "#a9c4e8", "#e9e0c9", "#c7b2e0", "#f7d9a0"];
  const TON = [["#b0513f", "#8c3b2d", "#cc6d58"], ["#4f7f99", "#3b647c", "#6c9bb4"],
    ["#5f8a68", "#476b4f", "#7ca684"], ["#8d949a", "#6e757b", "#aab1b6"]];

  // Mỗi màn một khu phố. Chỉ đổi cách vẽ, ô nào đi được vẫn giữ nguyên.
  const CHU_DE = [
    { // hẻm bàn cờ, ngày mưa lất phất
      bien: BIEN, tuong: TUONG, ton: TON, cay: 0.12, tiLeTon: 0.45, tiLeSan: 0.72,
      duong: "#4a515c", hat: ["#59616d", "#3d434d"], vach: "rgba(245,205,80,.75)", he: "#a9a091", ke: "#81796b",
      phu: "rgba(40,60,100,.08)", den: 0,
    },
    { // phố lớn, chiều mưa
      bien: [["NGÂN HÀNG", "#0d47a1", "#fff"], ["ĐIỆN MÁY", "#c62828", "#fff"], ["TRÀ SỮA", "#8e24aa", "#fff"],
        ["KHÁCH SẠN", "#263238", "#ffd54f"], ["NHÀ THUỐC", "#00796b", "#fff"], ["SIÊU THỊ", "#e65100", "#fff"]],
      tuong: ["#cfd8dc", "#b0bec5", "#d7ccc8", "#9fb3c8", "#e0d6c8"],
      ton: [["#607d8b", "#455a64", "#90a4ae"], ["#7e6b8f", "#62536f", "#9c8aac"], ["#9e9e9e", "#7b7b7b", "#bdbdbd"]],
      cay: 0.1, tiLeTon: 0.2, tiLeSan: 0.9,
      duong: "#46464f", hat: ["#55555f", "#393941"], vach: "rgba(240,240,235,.8)", he: "#b08a7c", ke: "#86655a",
      phu: "rgba(160,60,70,.2)", den: 0.5,
    },
    { // Thảo Điền, tối mịt, ngập nặng
      bien: [["CAFE", "#1b5e20", "#b9f6ca"], ["PIZZA", "#b71c1c", "#ffe57f"], ["SPA", "#880e4f", "#ff80ab"],
        ["BAR", "#1a237e", "#80d8ff"], ["YOGA", "#004d40", "#a7ffeb"], ["BAKERY", "#4e342e", "#ffd180"]],
      tuong: ["#e8e2d0", "#c9b79c", "#a7b8a0", "#d9c2b0"],
      ton: [["#8d3b2f", "#6d2b22", "#a85243"], ["#3f5f4a", "#2f4838", "#557a62"], ["#4a4f63", "#363a4b", "#61677e"]],
      cay: 0.3, tiLeTon: 0.2, tiLeSan: 0.35,
      duong: "#3b3f4c", hat: ["#4a4f5e", "#2f323d"], vach: "rgba(200,190,140,.55)", he: "#7d7a78", ke: "#5c5a59",
      phu: "rgba(5,8,45,.46)", den: 1,
    },
  ];
  let CD = CHU_DE[0], lech = 0; // lech: xáo lại nhà cửa theo màn
  const laCay = (x, y) => bam(x + lech, y, 1) < CD.cay;

  function mai(g, px, py, cao, x, y) {
    x += lech;
    const loai = bam(x, y, 2);
    if (loai < CD.tiLeTon) { // mái tôn gợn sóng
      const m = CD.ton[Math.floor(bam(x, y, 3) * CD.ton.length)];
      o(g, px + 1, py + 1, 46, cao - 1, m[0]);
      for (let i = 4; i < 46; i += 6) { o(g, px + i, py + 1, 2, cao - 1, m[1]); o(g, px + i + 2, py + 1, 1, cao - 1, m[2]); }
      o(g, px + 1, py + 1, 46, 3, m[2]);
      if (bam(x, y, 4) < 0.5) o(g, px + 8 + bam(x, y, 5) * 20, py + 8, 11, 9, "rgba(120,70,30,.45)"); // miếng vá rỉ
    } else if (loai < CD.tiLeSan) { // sân thượng + bồn nước
      o(g, px + 1, py + 1, 46, cao - 1, "#b9b2a4");
      g.strokeStyle = "#8d877b"; g.lineWidth = 3; g.strokeRect(px + 2.5, py + 2.5, 43, cao - 4);
      const bx = px + 17 + bam(x, y, 6) * 14, by = py + Math.min(cao / 2, 18);
      bauDuc(g, bx + 4, by + 4, 11, 10, "rgba(0,0,0,.28)");
      tron(g, bx, by, 11, "#cfd8dc"); tron(g, bx - 2, by - 2, 7.5, "#eceff1"); tron(g, bx - 3, by - 3, 3, "#fff");
      g.strokeStyle = "#90a4ae"; g.lineWidth = 1; g.beginPath(); g.arc(bx, by, 8, 0, TAU); g.stroke();
      if (cao > 30) for (let i = 0; i < 3; i++) { // chậu kiểng
        const cx = px + 9 + i * 8, cy = py + cao - 8;
        if (bam(x, y, 20 + i) < 0.6) { tron(g, cx, cy, 3.5, "#a1522f"); tron(g, cx, cy - 2, 3.5, "#3f8f3a"); }
      }
    } else { // mái ngói
      o(g, px + 1, py + 1, 46, cao - 1, "#c4653b");
      for (let j = 0; j < cao - 3; j += 6)
        for (let i = (j / 6 % 2) * 4; i < 44; i += 8) {
          g.strokeStyle = "#94452a"; g.lineWidth = 1.2; g.beginPath(); g.arc(px + 4 + i, py + 2 + j, 4, 0, PI); g.stroke();
        }
      o(g, px + 1, py + cao / 2 - 2, 46, 3, "#8a3c22");
    }
    if (bam(x, y, 7) < 0.3) { // ăng ten
      const ax = px + 8 + bam(x, y, 8) * 30, ay = py + 6;
      net(g, ax, ay, ax, ay + 14, "#333", 1); net(g, ax - 6, ay + 2, ax + 6, ay + 2, "#333", 1); net(g, ax - 4, ay + 6, ax + 4, ay + 6, "#333", 1);
    }
  }

  function cay(g, px, py, x, y) {
    x += lech;
    o(g, px + 1, py + 1, 46, 46, CD === CHU_DE[2] ? "#3f5a3a" : "#8f8a7c");
    for (let i = 1; i < 46; i += 12) { net(g, px + i, py + 1, px + i, py + 47, "#7a7569"); net(g, px + 1, py + i, px + 47, py + i, "#7a7569"); }
    bauDuc(g, px + 28, py + 30, 19, 17, "rgba(0,0,0,.3)");
    if (CD === CHU_DE[1] || (CD === CHU_DE[2] && bam(x, y, 29) < 0.5)) { // cau, dừa trên phố
      g.lineCap = "round";
      for (let i = 0; i < 7; i++) {
        const a = i * TAU / 7 + bam(x, y, 30) * 2, cx = Math.cos(a), cy = Math.sin(a);
        g.strokeStyle = i % 2 ? "#3f7d3a" : "#5c9c45"; g.lineWidth = 6;
        g.beginPath(); g.moveTo(px + 23, py + 23); g.quadraticCurveTo(px + 23 + cx * 14 - cy * 6, py + 23 + cy * 14 + cx * 6, px + 23 + cx * 20, py + 23 + cy * 20); g.stroke();
      }
      tron(g, px + 23, py + 23, 5, "#8a6a3a");
      return;
    }
    const mau = ["#2f6b37", "#3c8242", "#4d9a4a", "#68b257"];
    for (let i = 0; i < 16; i++) {
      const k = Math.floor(i / 4), a = bam(x, y, 30 + i) * TAU, r = bam(x, y, 50 + i) * (13 - k * 2.5);
      tron(g, px + 23 - k + Math.cos(a) * r, py + 23 - k + Math.sin(a) * r, 11 - k * 2, mau[k]);
    }
    if (bam(x, y, 9) < 0.5) for (let i = 0; i < 6; i++) // bông phượng
      tron(g, px + 12 + bam(x, y, 60 + i) * 22, py + 12 + bam(x, y, 70 + i) * 22, 2, "#ff6b45");
  }

  function nha(g, ban, x, y) {
    const px = x * CO, py = y * CO;
    o(g, px, py, CO, CO, "#3a3733");
    const matTien = laDuong(ban, x, y + 1);
    if (laCay(x, y)) { cay(g, px, py, x, y); return; }
    if (!matTien) {
      mai(g, px, py, 46, x, y);
      // mái hiên bạt quay ra đường hai bên
      const bat = bam(x + lech, y, 10) < 0.5 ? "#d84343" : "#2e7dbd";
      for (const [co, ben] of [[laDuong(ban, x - 1, y), px], [laDuong(ban, x + 1, y), px + 39]]) {
        if (!co) continue;
        for (let i = 0; i < 6; i++) o(g, ben, py + 6 + i * 6, 9, 6, i % 2 ? "#f5f0e6" : bat);
      }
      return;
    }
    mai(g, px, py, 23, x, y);
    // mặt tiền nhà ống
    o(g, px + 1, py + 23, 46, 24, CD.tuong[Math.floor(bam(x + lech, y, 11) * CD.tuong.length)]);
    o(g, px + 1, py + 23, 46, 2, "rgba(0,0,0,.35)");
    const b = CD.bien[Math.floor(bam(x + lech, y, 12) * CD.bien.length)];
    o(g, px + 2, py + 25, 44, 11, b[1]);
    g.strokeStyle = "rgba(255,255,255,.65)"; g.lineWidth = 1; g.strokeRect(px + 2.5, py + 25.5, 43, 10);
    chu(g, b[0], px + 24, py + 31, 8.5, b[2], "center", "bold", 41);
    for (let i = 0; i < 11; i++) { // mái hiên sọc
      o(g, px + 2 + i * 4, py + 36, 4, 3, i % 2 ? "#fff" : b[1]);
      tron(g, px + 4 + i * 4, py + 39, 2, i % 2 ? "#fff" : b[1]);
    }
    o(g, px + 8, py + 40, 18, 7, "#ffd77a"); // cửa sáng đèn
    for (let i = 11; i < 26; i += 4) o(g, px + i, py + 40, 1, 7, "#8a6a3a");
    o(g, px + 31, py + 40, 11, 5, "#3b5668"); o(g, px + 36, py + 40, 1, 5, "#c9d6dd");
  }

  function duong(g, ban, x, y) {
    const px = x * CO, py = y * CO;
    o(g, px, py, CO, CO, CD.duong);
    for (let i = 0; i < 26; i++)
      o(g, px + bam(x, y, 100 + i) * 46, py + bam(x, y, 140 + i) * 46, 2, 1.5, CD.hat[i % 2]);
    if (bam(x, y, 13) < 0.45) { // vũng nước loang trên nhựa
      const vx = px + 14 + bam(x, y, 14) * 20, vy = py + 14 + bam(x, y, 15) * 20;
      bauDuc(g, vx, vy, 9 + bam(x, y, 16) * 7, 5 + bam(x, y, 17) * 4, "rgba(150,185,220,.17)");
      bauDuc(g, vx - 3, vy - 1, 5, 2, "rgba(220,235,255,.14)");
    }
    const t = laDuong(ban, x - 1, y), p = laDuong(ban, x + 1, y), l = laDuong(ban, x, y - 1), d = laDuong(ban, x, y + 1);
    g.fillStyle = CD.vach;
    if (t && p && !l && !d) { g.fillRect(px + 6, py + 23, 14, 2); g.fillRect(px + 30, py + 23, 14, 2); }
    if (l && d && !t && !p) { g.fillRect(px + 23, py + 6, 2, 14); g.fillRect(px + 23, py + 30, 2, 14); }
    if (bam(x, y, 18) < 0.1) { // nắp cống
      tron(g, px + 33, py + 33, 7, "#33383f"); net(g, px + 28, py + 31, px + 38, py + 31, "#5a616b"); net(g, px + 28, py + 35, px + 38, py + 35, "#5a616b");
    }
    // ánh đèn tiệm hắt xuống đường ướt
    if (laNha(ban, x, y - 1) && !laCay(x, y - 1)) {
      const m = CD.bien[Math.floor(bam(x + lech, y - 1, 12) * CD.bien.length)][1];
      g.save(); g.globalAlpha = 0.2;
      for (let i = 0; i < 6; i++) o(g, px + 8 + bam(x, y, 80 + i) * 6 + i, py + 7 + i * 5, 26 - i * 3, 2, i % 2 ? "#ffd77a" : m);
      g.restore();
    }
    // vỉa hè sát nhà
    const he = (hx, hy, w, h) => {
      o(g, hx, hy, w, h, CD.he);
      if (w > h) for (let i = 0; i < w; i += 8) o(g, hx + i, hy, 1, h, CD.ke);
      else for (let i = 0; i < h; i += 8) o(g, hx, hy + i, w, 1, CD.ke);
    };
    if (!l) { he(px, py, CO, 6); o(g, px, py + 6, CO, 1.5, "#d8d0bf"); }
    if (!d) { he(px, py + 42, CO, 6); o(g, px, py + 41, CO, 1.5, "#d8d0bf"); }
    if (!t) { he(px, py, 6, CO); o(g, px + 6, py, 1.5, CO, "#d8d0bf"); }
    if (!p) { he(px + 42, py, 6, CO); o(g, px + 41, py, 1.5, CO, "#d8d0bf"); }
  }

  function dayDien(g, ban) {
    const nhaO = [];
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) if (laNha(ban, x, y)) nhaO.push([x, y]);
    g.lineCap = "round";
    let n = 0;
    for (let i = 0; i < nhaO.length && n < 9; i++) {
      const [x, y] = nhaO[i];
      if (bam(x, y, 19) > 0.22) continue;
      const ngang = bam(x, y, 21) < 0.65, xa = 2 + Math.floor(bam(x, y, 22) * 3);
      const x1 = x * CO + 24, y1 = y * CO + 14, x2 = x1 + (ngang ? xa * CO : 14), y2 = y1 + (ngang ? 8 : xa * CO);
      for (let k = 0; k < 3; k++) {
        g.strokeStyle = "rgba(15,15,20,.5)"; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x1, y1 + k * 3);
        g.quadraticCurveTo((x1 + x2) / 2 + (ngang ? 0 : 9 + k * 4), (y1 + y2) / 2 + (ngang ? 10 + k * 4 : 0), x2, y2 + k * 2);
        g.stroke();
      }
      tron(g, x1, y1 + 3, 3, "#4b3a2a");
      n++;
    }
  }

  function denDom(g, ban) {
    const quang = (x, y, r, mau) => {
      const q = g.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, "rgba(" + mau + "," + 0.5 * CD.den + ")"); q.addColorStop(1, "rgba(" + mau + ",0)");
      g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) {
      if (!laNha(ban, x, y) || laCay(x, y) || !laDuong(ban, x, y + 1)) continue;
      o(g, x * CO + 8, y * CO + 40, 18, 7, "rgba(255,215,120," + CD.den + ")"); // cửa sáng
      quang(x * CO + 17, y * CO + 50, 30, "255,200,100");
    }
    for (let y = 0; y < DONG; y += 2) for (let x = 0; x < COT; x++) // đèn đường
      if (laDuong(ban, x, y) && bam(x + lech, y, 24) < 0.18) quang(x * CO + 24, y * CO + 24, 52, "255,170,70");
  }

  let khoaNen = "", nen = null, day = null;
  function veLopTinh(ban, tl, man) {
    const khoa = man + "|" + tl + "|" + ban.map((d) => d.replace(/[^#]/g, ".")).join("");
    if (khoa === khoaNen) return;
    khoaNen = khoa;
    CD = CHU_DE[man - 1] || CHU_DE[0]; lech = (man - 1) * 37;
    const tao = () => {
      const c = document.createElement("canvas");
      c.width = Math.round(W * tl); c.height = Math.round(DONG * CO * tl);
      const g = c.getContext("2d"); g.scale(tl, tl);
      return [c, g];
    };
    const [c1, g1] = tao(), [c2, g2] = tao();
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) if (!laNha(ban, x, y)) duong(g1, ban, x, y);
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) if (laNha(ban, x, y)) nha(g1, ban, x, y);
    o(g1, 0, 0, W, DONG * CO, CD.phu); // màu trời phủ lên phố, không phủ lên nước và xe
    if (CD.den) denDom(g1, ban);
    dayDien(g2, ban);
    nen = c1; day = c2;
  }

  /* ---------------- NƯỚC ---------------- */
  function nuoc(g, ban, x, y, now) {
    const px = x * CO, py = y * CO + TREN;
    o(g, px, py, CO, CO, "#0f9fe0");
    o(g, px, py, CO, CO, "rgba(0,70,170," + (0.14 + 0.1 * Math.sin(now * 1.3 + x + y * 2)) + ")");
    g.lineWidth = 2; g.lineCap = "round";
    for (let j = 0; j < 4; j++) { // sóng liền mạch qua các ô
      g.strokeStyle = j % 2 ? "rgba(215,250,255,.85)" : "rgba(0,60,140,.55)";
      g.beginPath();
      for (let i = 0; i <= CO; i += 6) {
        const yy = py + 7 + j * 11.5 + Math.sin((px + i) * 0.13 + now * (j % 2 ? 3 : -2.2) + j * 2) * 2.6;
        if (i) g.lineTo(px + i, yy); else g.moveTo(px, yy);
      }
      g.stroke();
    }
    // bọt trắng ở mép nước
    const kho = (a, b) => laDuong(ban, a, b) && ban[b][a] !== "~";
    const bot = (x1, y1, dx, dy) => {
      for (let i = 2; i < CO; i += 6)
        tron(g, x1 + dx * i, y1 + dy * i, 2 + Math.sin(now * 4 + i + x * 3 + y) * 0.9, "rgba(240,252,250,.85)");
    };
    if (kho(x, y - 1)) bot(px, py + 1.5, 1, 0);
    if (kho(x, y + 1)) bot(px, py + CO - 1.5, 1, 0);
    if (kho(x - 1, y)) bot(px + 1.5, py, 0, 1);
    if (kho(x + 1, y)) bot(px + CO - 1.5, py, 0, 1);
    const r = bam(x, y, 23);
    if (r < 0.3) { // rác trôi: dép, lá, ly nhựa
      const tx = px + 24 + Math.sin(now * 0.9 + x) * 9, ty = py + 24 + Math.sin(now * 2 + y) * 3;
      g.save(); g.translate(tx, ty); g.rotate(Math.sin(now * 0.7 + x + y) * 0.9);
      if (r < 0.1) { bauDuc(g, 0, 0, 4, 8, "#e85d8a"); net(g, -3, -2, 0, -5, "#fff", 1.5); net(g, 3, -2, 0, -5, "#fff", 1.5); }
      else if (r < 0.2) { bauDuc(g, 0, 0, 7, 3.5, "#7fa33a"); net(g, -7, 0, 7, 0, "#55702a", 1); }
      else { bo(g, -4, -5, 8, 10, 2, "rgba(255,255,255,.8)"); o(g, -4, -2, 8, 3, "#d33"); }
      g.restore();
    }
  }

  function canhBao(g, s, now) {
    for (const n of s.sapNgap || []) {
      if (s.ban[n.y] === undefined || s.ban[n.y][n.x] === "~" || !(n.con > 0)) continue;
      const px = n.x * CO, py = n.y * CO + TREN, so = Math.ceil(n.con);
      if (n.con <= 5) {
        const gap = 1 - n.con / 5, nhay = 0.5 + 0.5 * Math.sin(now * (6 + gap * 10));
        o(g, px + 2, py + 2, CO - 4, CO - 4, "rgba(255," + Math.round(170 - gap * 130) + ",30," + (0.22 + nhay * 0.3) + ")");
        for (let i = 0; i < 4; i++) // nước rịn lên
          bauDuc(g, px + 10 + bam(n.x, n.y, 40 + i) * 28, py + 10 + bam(n.x, n.y, 44 + i) * 28, 3 + gap * 11, 2 + gap * 7, "rgba(20,170,240,.8)");
        g.save(); g.setLineDash([7, 5]); g.lineDashOffset = -now * 18;
        g.strokeStyle = n.con <= 2.5 ? "#ff3b30" : "#ffc400"; g.lineWidth = 3;
        g.strokeRect(px + 2.5, py + 2.5, CO - 5, CO - 5); g.restore();
        tron(g, px + 24, py + 24, 18 + nhay * 2, "rgba(20,20,25,.88)");
        chu(g, String(so), px + 24, py + 26, 32, n.con <= 2.5 ? "#ff7a6e" : "#ffd93b");
      } else { // còn lâu: bảng xanh, số giây
        bo(g, px + 8, py + 10, 32, 28, 8, "rgba(10,35,70,.82)", "#6fd0ff", 1.5);
        chu(g, String(so), px + 24, py + 25, 24, "#e3f6ff");
      }
    }
  }

  /* ---------------- ĐIỂM LẤY / GIAO ---------------- */
  function hop(g, x, y, w) {
    o(g, x, y, w, w, "#c8914f"); o(g, x, y, w, 3, "#e0ad6d"); o(g, x + w / 2 - 2, y, 4, w, "#d94a3a");
    g.strokeStyle = "#7a5228"; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w - 1, w - 1);
  }
  function diem(g, loai, x, y, dich, coHang, now) {
    const px = x * CO + 24, py = y * CO + TREN + 24, mau = loai === "H" ? "#ffb300" : "#3ddc84";
    g.save();
    if (!dich) g.globalAlpha = 0.75;
    tron(g, px, py, 19, loai === "H" ? "rgba(255,179,0,.38)" : "rgba(61,220,132,.38)");
    g.strokeStyle = mau; g.lineWidth = 3; g.beginPath(); g.arc(px, py, 19, 0, TAU); g.stroke();
    if (dich) for (let i = 0; i < 2; i++) {
      const k = (now * 0.9 + i / 2) % 1;
      g.globalAlpha = 1 - k; g.beginPath(); g.arc(px, py, 19 + k * 17, 0, TAU); g.stroke(); g.globalAlpha = 1;
    }
    if (loai === "H") {
      if (!coHang) { hop(g, px - 13, py - 2, 13); hop(g, px + 1, py, 12); hop(g, px - 6, py - 13, 13); }
      else chu(g, "✓", px, py, 20, "#fff1c4");
    } else { // chị khách vẫy tay, đội nón lá
      const vay = Math.sin(now * (dich ? 8 : 2)) * 4;
      bauDuc(g, px + 2, py + 9, 11, 5, "rgba(0,0,0,.3)");
      bo(g, px - 8, py - 1, 16, 14, 6, "#e64a7b");
      net(g, px - 6, py + 3, px - 12, py + 8, "#f0c093", 3.5);
      net(g, px + 6, py + 3, px + 13, py - 6 + vay, "#f0c093", 3.5);
      tron(g, px, py - 6, 11, "#e9d08c"); tron(g, px, py - 7, 7, "#f5e2a8"); tron(g, px, py - 8, 2, "#b9994f");
    }
    g.restore();
  }
  // Mũi tên + nhãn: chọn chỗ MỘT lần cho mỗi chặng (màn, trước/sau khi lấy hàng) rồi đứng yên.
  // Nhãn hai dòng nằm trọn trên nóc nhà '#', nên không đè đường, nước hay số đếm.
  const NHAN_CAO = 62;
  let nhoCho = { khoa: "", cho: null };
  function timCho(ban, px, py, rong, so) {
    // khung (tâm, nửa rộng, nửa cao) có chạm ô nào sẽ có số đếm trong màn không
    const dung = (cx, cy, rx, ry) => so.some(([nx, ny]) => Math.abs(nx - cx) < rx + 22 && Math.abs(ny - cy) < ry + 22);
    let ten = null; // hướng mũi tên; bốn phía đều vướng số thì bỏ mũi tên, còn vòng nhấp nháy
    for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) {
      const cx = px + dx * 35.5, cy = py + dy * 35.5, rx = dx ? 17 : 13, ry = dy ? 17 : 13;
      if (cx - rx < 0 || cx + rx > W || cy - ry < TREN || cy + ry > H || dung(cx, cy, rx, ry)) continue;
      ten = { dx, dy, cx, cy, rx, ry }; break;
    }
    const nx = rong / 2 + 1, ny = NHAN_CAO / 2 + 1; // nửa khung nhãn, tính cả viền
    const trenNha = (lx, ly) => {
      for (let y = Math.floor((ly - ny - TREN) / CO); y <= Math.floor((ly + ny - TREN - 0.01) / CO); y++)
        for (let x = Math.floor((lx - nx) / CO); x <= Math.floor((lx + nx - 0.01) / CO); x++)
          if (!laNha(ban, x, y)) return false;
      return true;
    };
    let tot = null;
    for (let ly = TREN + ny; ly <= H - ny; ly++) for (let lx = nx; lx <= W - nx; lx++) {
      // càng gần đích càng tốt, ưu tiên nằm phía trên
      const gia = Math.hypot(lx - px, ly - py) + (ly > py ? 8 : 0);
      if (tot && gia >= tot.gia) continue;
      if (ten && Math.abs(lx - ten.cx) < nx + ten.rx && Math.abs(ly - ten.cy) < ny + ten.ry) continue;
      if (trenNha(lx, ly)) tot = { lx, ly, gia };
    }
    // nhãn phải nằm xa thì kẻ dây nối, miễn dây không cắt qua số
    let day = null;
    if (tot) {
      const gx = Math.max(tot.lx - nx, Math.min(px, tot.lx + nx)), gy = Math.max(tot.ly - ny, Math.min(py, tot.ly + ny));
      const dai = Math.hypot(gx - px, gy - py);
      if (dai > 70) {
        const x1 = px + (gx - px) * 20 / dai, y1 = py + (gy - py) * 20 / dai;
        let cat = false;
        for (let i = 0; i <= 40; i++) if (dung(x1 + (gx - x1) * i / 40, y1 + (gy - y1) * i / 40, 2, 2)) cat = true;
        if (!cat) day = [x1, y1, gx, gy];
      }
    }
    return { ten, nhan: tot, day };
  }
  function muiTen(g, ban, man, x, y, ten, now) {
    const px = x * CO + 24, py = y * CO + TREN + 24;
    const nhun = Math.abs(Math.sin(now * 4)) * 7;
    const dong = ten.split(" ");
    g.font = "bold 26px " + FONT;
    const rong = Math.min(94, Math.max(...dong.map((d) => g.measureText(d).width)) + 12);
    const khoa = [man, x, y, ten, rong].join(";");
    if (nhoCho.khoa !== khoa) {
      const so = window.MAN[man - 1].ngap.flatMap((d) => d.o).map(([a, b]) => [a * CO + 24, b * CO + TREN + 24]);
      nhoCho = { khoa, cho: timCho(ban, px, py, rong, so) };
    }
    const { ten: mt, nhan, day: dayNoi } = nhoCho.cho;
    if (dayNoi) net(g, dayNoi[0], dayNoi[1], dayNoi[2], dayNoi[3], "#fff", 3);
    if (mt) {
      const { dx, dy } = mt;
      g.save(); g.translate(px + dx * (26 + nhun), py + dy * (26 + nhun)); g.rotate(Math.atan2(dx, -dy));
      g.fillStyle = "#ff3d5a"; g.strokeStyle = "#fff"; g.lineWidth = 2.5; g.lineJoin = "round";
      g.beginPath();
      g.moveTo(0, 6); g.lineTo(-11, -8); g.lineTo(-5, -8); g.lineTo(-5, -18); g.lineTo(5, -18); g.lineTo(5, -8); g.lineTo(11, -8);
      g.closePath(); g.stroke(); g.fill();
      g.restore();
    }
    if (!nhan) return;
    bo(g, nhan.lx - rong / 2, nhan.ly - NHAN_CAO / 2, rong, NHAN_CAO, 12, "rgba(20,20,30,.92)", "#fff", 2);
    dong.forEach((d, i) => chu(g, d, nhan.lx, nhan.ly - 13 + i * 28, 26, "#fff", "center", "bold", rong - 8));
  }

  /* ---------------- SHIPPER ---------------- */
  const GOC = { len: 0, phai: PI / 2, xuong: PI, trai: -PI / 2 };
  let gocXe = null, lucTruoc = 0, vet = [];
  function xe(g, s, now) {
    const X = s.xe.x * CO + 24, Y = s.xe.y * CO + TREN + 24;
    const dich = GOC[s.xe.huong] || 0, dt = Math.min(0.05, Math.max(0, now - lucTruoc));
    lucTruoc = now;
    if (gocXe === null) gocXe = dich;
    let lech = Math.atan2(Math.sin(dich - gocXe), Math.cos(dich - gocXe));
    gocXe += lech * Math.min(1, dt * 22);
    const chay = s.xe.dangChay && s.trangThai === "choi", chet = s.trangThai === "thua";

    if (chay && (!vet.length || now - vet[vet.length - 1].t > 0.05)) vet.push({ x: X, y: Y, t: now });
    vet = vet.filter((v) => now - v.t < 0.6 && Math.hypot(v.x - X, v.y - Y) < 150);
    for (const v of vet) { // vệt sóng phía sau
      const k = (now - v.t) / 0.6;
      g.strokeStyle = "rgba(200,225,250," + 0.45 * (1 - k) + ")"; g.lineWidth = 1.5;
      g.beginPath(); g.ellipse(v.x, v.y, 5 + k * 14, 4 + k * 11, 0, 0, TAU); g.stroke();
    }

    g.save();
    g.translate(X, Y);
    bauDuc(g, 3, 4, 16, 18, "rgba(0,0,0,.28)");
    g.rotate(gocXe);
    if (chet) g.rotate(Math.sin(Math.min(1, s.tTrangThai * 3) * PI / 2) * 0.35);
    else g.translate(Math.sin(now * (chay ? 55 : 24)) * (chay ? 0.9 : 0.35), 0);
    g.scale(1.08, 1.08);
    if (!chet) { // đèn pha
      const den = g.createLinearGradient(0, -18, 0, -54);
      den.addColorStop(0, "rgba(255,240,170,.5)"); den.addColorStop(1, "rgba(255,240,170,0)");
      g.fillStyle = den; g.beginPath(); g.moveTo(-4, -18); g.lineTo(-17, -54); g.lineTo(17, -54); g.lineTo(4, -18); g.fill();
    }
    if (chay) for (let i = 0; i < 16; i++) { // té nước hai bên
      const k = (now * 3.2 + bam(i, 1, 1)) % 1, ben = i % 2 ? 1 : -1;
      tron(g, ben * (7 + k * (9 + bam(i, 2, 2) * 9)), 4 + k * (12 + bam(i, 3, 3) * 14), 2.4 * (1 - k) + 0.4, "rgba(215,238,255," + (1 - k) + ")");
    }
    bo(g, -3.5, -23, 7, 13, 3, "#15161a"); bo(g, -4, 11, 8, 12, 3, "#15161a");           // bánh
    bo(g, -8, -13, 16, 28, 7, "#d32f2f", "#7f1212", 1.2);                                  // thân xe
    bo(g, -5, -17, 10, 9, 4, "#ef5350");                                                   // đầu xe
    tron(g, 0, -17, 2.6, chet ? "#777" : "#fff6b0");
    net(g, -13, -11, 13, -11, "#2b2b30", 3);                                               // tay lái
    tron(g, -14, -13, 2.5, "#b8c4cc"); tron(g, 14, -13, 2.5, "#b8c4cc");
    net(g, -7, -2, -11, -10, "#1e88a8", 4.5); net(g, 7, -2, 11, -10, "#1e88a8", 4.5);     // tay áo mưa
    tron(g, -11, -10.5, 2.4, "#f0c093"); tron(g, 11, -10.5, 2.4, "#f0c093");
    bo(g, -10, -7, 20, 14, 7, "#29b6d8", "#146c83", 1.2);                                  // vai áo mưa
    tron(g, 0, -4, 7.8, "#ffca28");                                                        // nón bảo hiểm
    g.strokeStyle = "#8a6400"; g.lineWidth = 1.2; g.beginPath(); g.arc(0, -4, 7.8, 0, TAU); g.stroke();
    o(g, -1.5, -11, 3, 13, "#e53935");
    g.strokeStyle = "#23333d"; g.lineWidth = 2.5; g.beginPath(); g.arc(0, -4, 6.4, PI * 1.2, PI * 1.8); g.stroke();
    tron(g, -3, -6, 1.8, "rgba(255,255,255,.75)");
    // thùng hàng sau xe
    if (s.coHang) {
      bo(g, -11, 5, 22, 18, 3, "#ff7a1a", "#8f3d00", 1.5);
      o(g, -11, 12, 22, 4, "#fff"); hop(g, -5.5, 8, 11);
    } else { // thùng trống, mở nắp
      bo(g, -11, 6, 22, 16, 3, "#ff7a1a", "#8f3d00", 1.5);
      o(g, -8, 9, 16, 10, "#5a2a08"); net(g, -8, 9, 8, 19, "#7b3f14"); o(g, -11, 22, 22, 3, "#ffa35c");
    }
    o(g, -6, 22.5, 3, 2.5, "#ff2d2d"); o(g, 3, 22.5, 3, 2.5, "#ff2d2d");
    g.restore();

    if (chet) { // chết máy: ngập bánh + khói
      for (let i = 0; i < 3; i++) {
        const k = (now * 0.8 + i / 3) % 1;
        g.strokeStyle = "rgba(225,245,245," + (1 - k) + ")"; g.lineWidth = 2;
        g.beginPath(); g.ellipse(X, Y + 6, 14 + k * 22, 8 + k * 12, 0, 0, TAU); g.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const k = (now * 0.7 + i / 6) % 1;
        tron(g, X + Math.sin(k * 6 + i) * 7, Y - k * 40, 3 + k * 7, "rgba(190,190,195," + 0.7 * (1 - k) + ")");
      }
      chu(g, "?!", X + 22, Y - 24, 28, "#fff");
    }
  }

  /* ---------------- MƯA VÀ KHÔNG KHÍ ---------------- */
  function gonMua(g, ban, now) {
    g.lineWidth = 1;
    for (let i = 0; i < 70; i++) {
      const p = now * 1.7 + bam(i, 5, 5), lan = Math.floor(p), k = p - lan;
      const x = bam(i, lan, 6) * W, y = bam(i, lan, 7) * DONG * CO;
      if (!laDuong(ban, Math.floor(x / CO), Math.floor(y / CO))) continue;
      g.strokeStyle = "rgba(205,230,255," + 0.55 * (1 - k) + ")";
      g.beginPath(); g.ellipse(x, y + TREN, 1 + k * 7, 0.6 + k * 4, 0, 0, TAU); g.stroke();
    }
  }
  function mua(g, man, now) {
    const n = 110 + (man - 1) * 85, cao = H + 40;
    g.lineCap = "round";
    for (let lop = 0; lop < 2; lop++) {
      g.strokeStyle = lop ? "rgba(215,232,255,.5)" : "rgba(180,205,240,.28)"; g.lineWidth = lop ? 1.3 : 0.9;
      g.beginPath();
      const dai = lop ? 17 : 10, v = lop ? 760 : 520;
      for (let i = 0; i < n / 2; i++) {
        const y = (bam(i, lop, 8) * cao + now * v) % cao - 20;
        const x = ((bam(i, lop, 9) * (W + 160) - now * v * 0.22) % (W + 160) + W + 160) % (W + 160) - 60;
        g.moveTo(x, y); g.lineTo(x - dai * 0.22, y + dai);
      }
      g.stroke();
    }
  }
  let toi = null;
  function khongKhi(g, man, now) {
    if (!toi) {
      toi = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 480);
      toi.addColorStop(0, "rgba(5,10,30,0)"); toi.addColorStop(1, "rgba(5,10,30,.45)");
    }
    g.fillStyle = toi; g.fillRect(0, TREN, W, H - TREN);
    const chop = now % (man > 2 ? 7 : 11); // sấm chớp
    if (man > 1 && (chop < 0.08 || (chop > 0.16 && chop < 0.22))) o(g, 0, TREN, W, H - TREN, "rgba(220,230,255,.22)");
  }

  /* ---------------- THANH TRÊN VÀ CÁC MÀN ---------------- */
  function haiDong(ten) { // cắt tên màn làm hai dòng cân nhau
    const tu = ten.split(" ");
    let tot = [ten, ""];
    for (let i = 1; i < tu.length; i++) {
      const d = [tu.slice(0, i).join(" "), tu.slice(i).join(" ")];
      if (Math.max(d[0].length, d[1].length) < Math.max(tot[0].length, tot[1].length)) tot = d;
    }
    return tot;
  }
  function thanh(g, s, now) {
    const cho = s.trangThai === "choi" ? s.choNuoc || 0 : 0;
    if (cho > 0) { // đếm ngược nằm trọn trên thanh, không che bản đồ
      o(g, 0, 0, W, TREN, Math.floor(now * 4) % 2 ? "#ffca28" : "#ffb300");
      chu(g, "Xem đường! Nước lên sau " + Math.ceil(cho) + "…", W / 2, 25, 34, "#1c1400", "center", "900", W - 20);
      return;
    }
    o(g, 0, 0, W, TREN, "#14213a"); o(g, 0, TREN - 3, W, 3, "#ffb300");
    bo(g, 6, 4, 124, 38, 9, "#e53935");
    chu(g, "MÀN " + s.man + "/3", 68, 24, 26, "#fff", "center", "bold", 116);
    haiDong(s.ten || "").forEach((d, i) => chu(g, d, 140, 13 + i * 22, 22, "#fff", "left", "bold", 222));
    const viec = s.coHang ? "Giao khách" : "Lấy hàng";
    bo(g, 368, 4, 240, 38, 19, s.coHang ? "#1f8f55" : "#b97700");
    hop(g, 383, 12, 22);
    chu(g, viec, 509, 24, 28, "#fff", "center", "bold", 186);
    const giay = Math.max(0, Math.floor(s.t || 0));
    chu(g, Math.floor(giay / 60) + ":" + String(giay % 60).padStart(2, "0"), W - 10, 24, 32, "#9fd8ff", "right");
  }

  function nutNhac(g, loi, y, now) {
    const k = 0.5 + 0.5 * Math.sin(now * 4);
    g.save(); g.translate(W / 2, y); g.scale(1 + k * 0.02, 1 + k * 0.02);
    bo(g, -270, -29, 540, 58, 29, "#ffb300", "#fff", 3);
    chu(g, loi, 0, 2, 32, "#1c1400", "center", "bold", 510);
    g.restore();
  }
  function tieuDe(g, loi, y, co, mau) {
    g.font = "900 " + co + "px " + FONT; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineJoin = "round"; g.lineWidth = co / 6; g.strokeStyle = "#0b1224"; g.strokeText(loi, W / 2, y, W - 60);
    g.fillStyle = mau; g.fillText(loi, W / 2, y, W - 60);
  }
  function manHinh(g, s, now) {
    const tt = s.trangThai, k = Math.min(1, (s.tTrangThai || 0) * 3);
    if (tt === "choi") return;
    g.save();
    if (tt === "cho") {
      o(g, 0, 0, W, H, "rgba(8,16,36,.8)");
      tieuDe(g, "SHIPPER", 58, 74, "#ffca28");
      tieuDe(g, "MÙA NGẬP", 134, 74, "#5fd4ee");
      chu(g, "Sài Gòn mưa lớn, đơn vẫn phải giao!", W / 2, 196, 28, "#dbe9ff", "center", "italic", 690);
      bo(g, 14, 228, 692, 240, 18, "rgba(20,35,66,.95)", "#5fd4ee", 2);
      const dong = ["Phím mũi tên để đi (điện thoại: vuốt)", "Lấy hàng rồi chở qua cho khách",
        "Chạy vô chỗ ngập là chết máy", "Số trên ô: còn mấy giây thì ngập"];
      dong.forEach((d, i) => {
        const y = 264 + i * 56;
        tron(g, 56, y, 21, "#ffb300"); chu(g, String(i + 1), 56, y + 2, 26, "#1c1400");
        chu(g, d, 92, y + 2, 30, "#fff", "left", "normal", 600);
      });
      nutNhac(g, "Enter hoặc chạm để bắt đầu", 524, now);
    } else {
      g.globalAlpha = k;
      o(g, 0, TREN, W, H - TREN, tt === "thua" ? "rgba(40,8,14,.45)" : "rgba(8,20,40,.5)");
      // thẻ đặt ở nửa không che chiếc xe
      const cy = tt === "thang" ? 300 : (s.xe.y * CO + TREN + 24 < 300 ? 450 : 170);
      g.translate(W / 2, cy); g.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k); g.translate(-W / 2, -cy);
      bo(g, 30, cy - 118, 660, 236, 22, "rgba(17,28,54,.96)", tt === "thua" ? "#ff5a4f" : "#3ddc84", 4);
      if (tt === "thua") {
        tieuDe(g, "Chết máy!", cy - 66, 72, "#ff6b5e");
        chu(g, "Nước ngập tới bugi, dắt bộ thôi…", W / 2, cy + 8, 32, "#e6eeff", "center", "normal", 620);
        nutNhac(g, "Enter hoặc chạm để chơi lại", cy + 76, now);
      } else if (tt === "xongman") {
        tieuDe(g, "Giao xong màn " + s.man + "!", cy - 62, 60, "#5ff0a0");
        chu(g, "Khách cho 5 sao ★★★★★", W / 2, cy + 14, 36, "#ffd93b", "center", "bold", 620);
        chu(g, "Chuẩn bị qua màn kế…", W / 2, cy + 78, 30, "#cfe0ff", "center", "normal");
      } else {
        tieuDe(g, "Xong cả ba màn!", cy - 62, 62, "#ffd93b");
        chu(g, "Shipper huyền thoại mùa ngập", W / 2, cy + 12, 36, "#fff", "center", "bold", 620);
        chu(g, "★ ★ ★", W / 2, cy + 78, 56, "#ffca28");
      }
    }
    g.restore();
    if (tt === "thang") { // pháo giấy
      const mau = ["#ff5252", "#ffd93b", "#3ddc84", "#5fd4ee", "#e879f9"];
      for (let i = 0; i < 110; i++) {
        const y = (bam(i, 1, 90) * H + now * (60 + bam(i, 2, 90) * 90)) % H;
        g.save(); g.translate(bam(i, 3, 90) * W + Math.sin(now * 2 + i) * 14, y); g.rotate(now * 3 + i);
        o(g, -4, -2, 8, 4, mau[i % 5]); g.restore();
      }
    }
  }

  function veCanh(ctx, s) {
    const now = performance.now() / 1000, ban = s.ban;
    ctx.save();
    ctx.lineCap = "butt"; ctx.globalAlpha = 1;
    const m = ctx.getTransform ? ctx.getTransform() : null;
    veLopTinh(ban, m ? Math.max(1, Math.min(3, Math.hypot(m.a, m.b))) : 1, s.man);
    ctx.drawImage(nen, 0, TREN, W, DONG * CO);
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) if (ban[y][x] === "~") nuoc(ctx, ban, x, y, now);
    gonMua(ctx, ban, now);
    canhBao(ctx, s, now);
    let dich = null;
    for (let y = 0; y < DONG; y++) for (let x = 0; x < COT; x++) {
      const c = ban[y][x];
      if (c !== "H" && c !== "K") continue;
      const la = c === (s.coHang ? "K" : "H");
      if (la) dich = [x, y, c === "H" ? "LẤY HÀNG" : "GIAO ĐÂY"];
      diem(ctx, c, x, y, la, s.coHang, now);
    }
    ctx.drawImage(day, 0, TREN, W, DONG * CO);
    khongKhi(ctx, s.man, now);
    if (dich && s.trangThai === "choi") muiTen(ctx, ban, s.man, dich[0], dich[1], dich[2], now);
    xe(ctx, s, now); // xe vẽ sau nhãn: ông shipper không bao giờ bị che
    mua(ctx, s.man, now);
    thanh(ctx, s, now);
    manHinh(ctx, s, now);
    ctx.restore();
  }

  window.HINH = { CO, veCanh };
})();
