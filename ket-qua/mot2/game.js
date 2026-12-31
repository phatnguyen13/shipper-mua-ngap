(() => {
const cv = document.getElementById("c"), g = cv.getContext("2d");
const BUOC = 0.14; // giây cho một ô
const F = "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
let man = 0, md, x, y, tx, ty, coHang, canh, t, chay, hinh, cho, goc, gocDich, W, H, o, ox, oy, doc, nen, gio = 0, chop = 0;
const giu = []; let giuLuc = 0;

function napMan(i) {
  man = i; md = docMan(MAN[i]);
  [x, y] = md.diem.S; tx = x; ty = y; coHang = false; t = 0; chay = false; hinh = 1; cho = null; giu.length = 0;
  doc = null; coGian();
  goc = gocDich = doc ? Math.PI / 2 : 0;
}
const ngapO = (a, b) => md.ngap[b][a] <= t;

/* ---------- điều khiển ---------- */
function enter() {
  if (canh === "menu") { napMan(0); canh = "choi"; }
  else if (canh === "thua") { napMan(man); canh = "choi"; }
  else if (canh === "thang") { napMan(0); canh = "menu"; }
}
// Hướng trên màn hình: 0 lên, 1 xuống, 2 trái, 3 phải. Màn hình dọc thì bản đồ xoay (đổi x với y).
function di(h) {
  if (canh !== "choi") return;
  if (hinh < 1) { cho = h; return; }
  const k = doc ? [2, 3, 0, 1][h] : h, [dx, dy] = HUONG[k];
  gocDich = [-Math.PI / 2, Math.PI / 2, Math.PI, 0][h];
  if (md.tuong(x + dx, y + dy)) return;
  tx = x; ty = y; x += dx; y += dy; hinh = 0; chay = true;
  xet();
}
function xet() {
  if (ngapO(x, y)) { canh = "thua"; return; }
  const la = (c) => md.diem[c][0] === x && md.diem[c][1] === y;
  if (!coHang && la("H")) coHang = true;
  if (coHang && la("K")) { canh = "giao"; gio = 0; }
}
const PHIM = { ArrowUp: 0, ArrowDown: 1, ArrowLeft: 2, ArrowRight: 3 };
addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); if (!e.repeat) enter(); return; }
  const h = PHIM[e.key]; if (h === undefined) return;
  e.preventDefault(); if (e.repeat) return;
  giu.push(h); giuLuc = 0; di(h);
});
addEventListener("keyup", (e) => { const i = giu.lastIndexOf(PHIM[e.key]); if (i >= 0) giu.splice(i, 1); });
addEventListener("blur", () => (giu.length = 0));
let cham = null;
cv.addEventListener("pointerdown", (e) => { cham = { x: e.clientX, y: e.clientY, vuot: false }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", (e) => {
  if (!cham) return;
  const dx = e.clientX - cham.x, dy = e.clientY - cham.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
  di(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : dy < 0 ? 0 : 1);
  cham = { x: e.clientX, y: e.clientY, vuot: true };
});
cv.addEventListener("pointerup", () => { if (cham && !cham.vuot) enter(); cham = null; });
cv.addEventListener("pointercancel", () => (cham = null));

window.game = {
  banDo: () => MAN[man].ban.map((d, b) => [...d].map((c, a) =>
    c === "#" ? "#" : ngapO(a, b) ? "~" : c === "H" || c === "K" ? c : ".").join("")),
  trangThai: () => ({ man: man + 1, x, y, coHang, thang: canh === "thang", thua: canh === "thua" }),
};

/* ---------- vẽ nền ---------- */
const ham = (a, b, k = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
const chon = (ds, r) => ds[Math.floor(r * ds.length)];
function hop(c, a, b, w, h, r, mau) {
  c.beginPath();
  c.moveTo(a + r, b); c.arcTo(a + w, b, a + w, b + h, r); c.arcTo(a + w, b + h, a, b + h, r);
  c.arcTo(a, b + h, a, b, r); c.arcTo(a, b, a + w, b, r); c.closePath();
  c.fillStyle = mau; c.fill();
}
function elip(c, a, b, rx, ry, mau) { c.beginPath(); c.ellipse(a, b, rx, ry, 0, 0, 7); c.fillStyle = mau; c.fill(); }
const cot = () => (doc ? md.cao : md.rong), dong = () => (doc ? md.rong : md.cao);
const tam = (a, b) => (doc ? [ox + (b + .5) * o, oy + (a + .5) * o] : [ox + (a + .5) * o, oy + (b + .5) * o]);
const tuongMH = (a, b) => (doc ? md.tuong(b, a) : md.tuong(a, b));

function coGian() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cu = doc; doc = H > W && md.rong > md.cao;
  if (cu !== null && cu !== doc) { goc = gocDich = gocDich + (doc ? 1 : -1) * Math.PI / 2; giu.length = 0; }
  o = Math.min((W - 8) / cot(), (H - 92) / dong());
  ox = (W - o * cot()) / 2; oy = 64 + (H - 92 - o * dong()) / 2;
  nen = document.createElement("canvas"); nen.width = cv.width; nen.height = cv.height;
  const c = nen.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); veNen(c);
}
function veNen(c) {
  const troi = c.createLinearGradient(0, 0, 0, H); troi.addColorStop(0, "#17233b"); troi.addColorStop(1, "#0b1120");
  c.fillStyle = troi; c.fillRect(0, 0, W, H);
  c.fillStyle = "#3b4252"; c.fillRect(ox, oy, o * cot(), o * dong());
  for (let b = 0; b < dong(); b++) for (let a = 0; a < cot(); a++) {
    const px = ox + a * o, py = oy + b * o;
    if (tuongMH(a, b)) continue;
    for (let i = 0; i < 14; i++) { c.fillStyle = ham(a, b, i) > .5 ? "#ffffff12" : "#00000025"; c.fillRect(px + ham(a, b, i + 20) * o, py + ham(a, b, i + 40) * o, 1.5, 1.5); }
    // lề đường sát nhà
    c.fillStyle = "#8b8478";
    const le = o * .09;
    if (tuongMH(a, b - 1)) c.fillRect(px, py, o, le);
    if (tuongMH(a, b + 1)) c.fillRect(px, py + o - le, o, le);
    if (tuongMH(a - 1, b)) c.fillRect(px, py, le, o);
    if (tuongMH(a + 1, b)) c.fillRect(px + o - le, py, le, o);
    // vạch kẻ
    c.fillStyle = "#e9c85a99";
    if (!tuongMH(a - 1, b) && !tuongMH(a + 1, b) && tuongMH(a, b - 1) && tuongMH(a, b + 1)) c.fillRect(px + o * .3, py + o * .48, o * .4, o * .04);
    if (tuongMH(a - 1, b) && tuongMH(a + 1, b) && !tuongMH(a, b - 1) && !tuongMH(a, b + 1)) c.fillRect(px + o * .48, py + o * .3, o * .04, o * .4);
    // ánh đèn phản chiếu trên đường ướt
    if (ham(a, b, 3) > .72) {
      const mau = chon(["255,190,90", "255,80,130", "80,220,255"], ham(a, b, 4));
      const q = c.createRadialGradient(px + o / 2, py + o / 2, 0, px + o / 2, py + o / 2, o * .5);
      q.addColorStop(0, `rgba(${mau},.28)`); q.addColorStop(1, `rgba(${mau},0)`); c.fillStyle = q; c.fillRect(px, py, o, o);
    }
  }
  for (let b = 0; b < dong(); b++) for (let a = 0; a < cot(); a++) if (tuongMH(a, b)) veNha(c, a, b);
  // dây điện giăng
  c.strokeStyle = "#05070caa"; c.lineWidth = 1;
  for (let i = 0; i < 9; i++) {
    const y1 = oy + ham(i, 1) * o * dong(), y2 = y1 + (ham(i, 2) - .5) * o * 2;
    c.beginPath(); c.moveTo(ox, y1); c.quadraticCurveTo(ox + o * cot() / 2, (y1 + y2) / 2 + o * .7, ox + o * cot(), y2); c.stroke();
  }
}
function veNha(c, a, b) {
  const px = ox + a * o, py = oy + b * o, r = ham(a, b, 1), loai = ham(a, b, 2);
  c.fillStyle = "#1a1f2b"; c.fillRect(px, py, o + .5, o + .5);
  const m = o * .04, w = o - 2 * m, cao = w - o * .2;
  // mặt tiền có cửa sổ sáng đèn
  c.fillStyle = chon(["#e7c48f", "#9fd0c4", "#e8a3a0", "#c9d6ea", "#f0dc8c"], ham(a, b, 5)); c.fillRect(px + m, py + m + cao, w, o * .2);
  for (let i = 0; i < 3; i++) { c.fillStyle = ham(a, b, 10 + i) > .4 ? "#ffd977" : "#2c3850"; c.fillRect(px + o * (.13 + i * .28), py + m + cao + o * .045, o * .17, o * .11); }
  if (loai < .34) { // mái tôn
    hop(c, px + m, py + m, w, cao, o * .05, chon(["#a8483c", "#3f7f8c", "#8a8f98", "#b06a3b", "#4d8a62"], r));
    c.fillStyle = "#00000030"; for (let i = 1; i < 7; i++) c.fillRect(px + m + (w * i) / 7, py + m, o * .035, cao);
    c.fillStyle = "#ffffff30"; c.fillRect(px + m, py + m, w, o * .06);
  } else if (loai < .57) { // mái ngói
    hop(c, px + m, py + m, w, cao / 2, o * .04, "#c4603f"); hop(c, px + m, py + m + cao / 2, w, cao / 2, o * .04, "#9c4630");
    c.fillStyle = "#00000028"; for (let i = 1; i < 6; i++) c.fillRect(px + m, py + m + (cao * i) / 6, w, o * .025);
  } else { // sân thượng: bồn nước, cây kiểng, đồ phơi
    hop(c, px + m, py + m, w, cao, o * .05, chon(["#b9b1a3", "#8fa3b0", "#c7b08e"], r));
    c.strokeStyle = "#00000040"; c.lineWidth = o * .05; c.strokeRect(px + m * 3, py + m * 3, w - m * 4, cao - m * 4);
    if (loai < .75) { elip(c, px + o * .58, py + o * .4, o * .24, o * .21, "#00000040"); elip(c, px + o * .52, py + o * .34, o * .22, o * .2, "#cfd8df"); elip(c, px + o * .47, py + o * .29, o * .09, o * .07, "#fff"); }
    else if (loai < .88) for (let i = 0; i < 4; i++) elip(c, px + o * (.22 + .19 * i), py + o * (.24 + .22 * ham(a, b, i)), o * .12, o * .11, i % 2 ? "#2f7d45" : "#48a058");
    else for (let i = 0; i < 4; i++) { c.fillStyle = chon(["#e25555", "#3f7fd0", "#f2c14e", "#fff"], ham(a, b, i)); c.fillRect(px + o * (.16 + .18 * i), py + o * .3, o * .13, o * .24); }
  }
  if (!tuongMH(a, b + 1) && ham(a, b, 8) > .55 && o > 30) { // bảng hiệu
    const chu = chon(["PHỞ", "CƠM TẤM", "TẠP HÓA", "CÀ PHÊ", "BÁNH MÌ", "SỬA XE", "HỦ TIẾU", "TRÀ SỮA"], ham(a, b, 9));
    hop(c, px + o * .06, py + o * .6, o * .88, o * .2, 2, chon(["#d7263d", "#1565c0", "#0f8a5f", "#e8760c"], ham(a, b, 11)));
    c.fillStyle = "#fff"; c.font = `bold ${o * .145}px ${F}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(chu, px + o / 2, py + o * .705, o * .82);
  }
}

/* ---------- vẽ động ---------- */
function veNuoc(nay) {
  for (let b = 0; b < md.cao; b++) for (let a = 0; a < md.rong; a++) {
    if (md.tuong(a, b)) continue;
    const [cx, cy] = tam(a, b), con = md.ngap[b][a] - t;
    if (con > 0) { // sắp ngập: nước rỉ lên cho người chơi thấy trước
      if (con < 3 && chay) {
        const k = 1 - con / 3;
        elip(g, cx, cy, o * .48 * k, o * .38 * k, `rgba(96,150,180,${.25 + .3 * k})`);
        g.strokeStyle = `rgba(150,225,255,${.35 + .3 * Math.sin(nay * 9)})`; g.lineWidth = 2; g.strokeRect(cx - o * .42, cy - o * .42, o * .84, o * .84);
      }
      continue;
    }
    g.globalAlpha = Math.min(1, .35 + (-con) * 1.6);
    g.fillStyle = "#4f8298"; g.fillRect(cx - o / 2 - .5, cy - o / 2 - .5, o + 1, o + 1);
    g.strokeStyle = "#bfe9f0aa"; g.lineWidth = Math.max(1, o * .03);
    for (let i = 0; i < 2; i++) {
      const s = Math.sin(nay * 2.2 + a * 1.7 + b + i * 2.6) * o * .1, yy = cy - o * .2 + i * o * .38;
      g.beginPath(); g.moveTo(cx - o * .34 + s, yy); g.quadraticCurveTo(cx - o * .15 + s, yy - o * .09, cx + s, yy);
      g.quadraticCurveTo(cx + o * .15 + s, yy + o * .09, cx + o * .3 + s, yy); g.stroke();
    }
    if (ham(a, b, 12) > .8) { // rác trôi
      const s = Math.sin(nay * 1.3 + a + b) * o * .15;
      hop(g, cx + s - o * .08, cy + s * .5, o * .16, o * .07, 2, chon(["#e8e2c8", "#e25555", "#7cb342"], ham(a, b, 13)));
    }
    g.globalAlpha = 1;
  }
}
function veDiem(c, nay) {
  const [a, b] = md.diem[c], [cx, cy] = tam(a, b), dich = c === "H" ? !coHang : coHang, n = Math.sin(nay * 4) * o * .08;
  if (c === "H") { // quán, thùng hàng
    hop(g, cx - o * .42, cy - o * .42, o * .84, o * .24, 3, "#d7263d");
    for (let i = 0; i < 4; i += 2) { g.fillStyle = "#fff"; g.fillRect(cx - o * .42 + o * .21 * (i + 1), cy - o * .42, o * .21, o * .24); }
    if (!coHang) { hop(g, cx - o * .2, cy - o * .08, o * .4, o * .36, 3, "#c68a4e"); g.fillStyle = "#f1d9a6"; g.fillRect(cx - o * .04, cy - o * .08, o * .08, o * .36); }
  } else if (canh !== "giao" && canh !== "thang") { // khách che dù
    elip(g, cx, cy + o * .24, o * .14, o * .1, "#2b6cb0"); elip(g, cx, cy + o * .06, o * .13, o * .13, "#f3c9a0");
    for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(cx, cy - o * .12); g.arc(cx, cy - o * .12, o * .29, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4); g.fillStyle = i % 2 ? "#ffd23f" : "#ee4266"; g.fill(); }
  }
  if (dich) {
    g.strokeStyle = "#ffe45e"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, o * (.5 + .06 * Math.sin(nay * 5)), 0, 7); g.stroke();
    const chu = c === "H" ? "LẤY HÀNG" : "KHÁCH", s = Math.max(10, o * .22);
    g.font = `bold ${s}px ${F}`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(chu).width + 10, yy = cy - o * .72 + n;
    hop(g, cx - w / 2, yy - s * .7, w, s * 1.4, 4, "#ffe45e"); g.fillStyle = "#1a1f2b"; g.fillText(chu, cx, yy);
    g.beginPath(); g.moveTo(cx - 5, yy + s * .7); g.lineTo(cx + 5, yy + s * .7); g.lineTo(cx, yy + s * .7 + 6); g.fillStyle = "#ffe45e"; g.fill();
  }
}
function veShipper(nay) {
  const k = hinh * hinh * (3 - 2 * hinh), [ax, ay] = tam(tx, ty), [bx, by] = tam(x, y);
  const cx = ax + (bx - ax) * k, cy = ay + (by - ay) * k, chet = canh === "thua", chayXe = hinh < 1;
  g.save(); g.translate(cx, cy);
  if (chet) { g.strokeStyle = "#dff6ff"; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const r = ((nay * .7 + i / 3) % 1); g.globalAlpha = 1 - r; g.beginPath(); g.ellipse(0, 0, o * (.2 + r * .6), o * (.15 + r * .45), 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }
  g.rotate(goc + (chet ? .5 : 0)); g.scale(o, o);
  if (!chet) { // đèn pha
    const den = g.createRadialGradient(.35, 0, 0, .35, 0, .9); den.addColorStop(0, "#fff3b066"); den.addColorStop(1, "#fff3b000");
    g.fillStyle = den; g.beginPath(); g.moveTo(.35, 0); g.arc(.35, 0, .9, -.4, .4); g.fill();
  }
  if (chayXe) for (let i = 0; i < 5; i++) { const r = (nay * 6 + i / 5) % 1; elip(g, -.45 - r * .3, (i - 2) * .08 * (1 + r), .035, .025, `rgba(200,235,255,${.8 - r * .8})`); }
  g.translate(0, chayXe ? Math.sin(nay * 45) * .012 : Math.sin(nay * 12) * .005);
  elip(g, -.02, .07, .42, .2, "#00000055");
  hop(g, .24, -.06, .2, .12, .05, "#111"); hop(g, -.44, -.07, .2, .14, .05, "#111");   // bánh
  hop(g, -.3, -.13, .6, .26, .12, "#d62f3c");                                           // thân xe
  g.fillStyle = "#222"; g.fillRect(.2, -.23, .05, .46);                                 // ghi đông
  elip(g, .34, 0, .06, .07, "#ffe9a0");
  hop(g, -.46, -.19, .3, .38, .05, coHang ? "#16a34a" : "#0f766e");                     // thùng hàng
  g.strokeStyle = "#ffffffaa"; g.lineWidth = .025; g.strokeRect(-.43, -.16, .24, .32);
  if (coHang) { g.fillStyle = "#ffe45e"; g.fillRect(-.36, -.07, .1, .14); }
  elip(g, -.01, 0, .14, .22, "#2563eb");                                                // áo mưa
  g.strokeStyle = "#2563eb"; g.lineWidth = .07; g.beginPath(); g.moveTo(.02, -.17); g.lineTo(.21, -.19); g.moveTo(.02, .17); g.lineTo(.21, .19); g.stroke();
  elip(g, .06, 0, .15, .14, "#ffc21c"); elip(g, .13, 0, .06, .09, "#1f2937"); elip(g, .02, -.05, .05, .035, "#fff8"); // nón bảo hiểm
  g.restore();
  if (chet) { g.font = `bold ${o * .34}px ${F}`; g.textAlign = "center"; g.fillStyle = "#fff"; g.fillText("Chết máy!", cx, cy - o * .55); }
}
const mua = Array.from({ length: 260 }, (_, i) => [ham(i, 1), ham(i, 2), .6 + ham(i, 3)]);
function veMua(nay) {
  g.lineWidth = 1.2; g.strokeStyle = "#cfe6ff66"; g.beginPath();
  for (const [a, b, v] of mua) { const yy = ((b + nay * v * 1.3) % 1) * (H + 40) - 20, xx = (((a - nay * v * .18) % 1) + 1) % 1 * W; g.moveTo(xx, yy); g.lineTo(xx - 3 * v, yy + 15 * v); }
  g.stroke();
  g.strokeStyle = "#cfe6ff55"; // giọt nước bắn
  for (let i = 0; i < 45; i++) { const p = nay * 2.2 + ham(i, 4), r = p % 1, n = Math.floor(p); g.beginPath(); g.ellipse(ham(i, n) * W, ham(n, i, 5) * H, 1 + r * 6, .5 + r * 3, 0, 0, 7); g.globalAlpha = 1 - r; g.stroke(); }
  g.globalAlpha = 1;
  if (Math.random() < .0015) chop = .3;
  if (chop > .02) { g.fillStyle = `rgba(220,235,255,${chop})`; g.fillRect(0, 0, W, H); chop *= .85; }
}
function chu(s, yy, co, mau, dam = true) {
  g.font = `${dam ? "bold " : ""}${co}px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = mau; g.fillText(s, W / 2, yy, W - 20);
}
function bang(ds) {
  g.fillStyle = "#060b16aa"; g.fillRect(0, 0, W, H);
  const w = Math.min(W - 16, 520), h = ds.reduce((s, d) => s + d[1] * 1.7, 40);
  hop(g, (W - w) / 2, (H - h) / 2, w, h, 16, "#14203aee");
  let yy = (H - h) / 2 + 20;
  for (const [s, co, mau] of ds) { chu(s, yy + co * .85, co, mau, co > 16); yy += co * 1.7; }
}
function ve(nay) {
  g.drawImage(nen, 0, 0, W, H);
  veNuoc(nay); veDiem("H", nay); veDiem("K", nay); veShipper(nay); veMua(nay);
  const nho = W < 560;
  g.fillStyle = "#060b16cc"; g.fillRect(0, 0, W, 54);
  chu(`Màn ${man + 1}/3 · ${MAN[man].ten}`, 18, nho ? 16 : 20, "#fff");
  chu(coHang ? "📦 Có hàng rồi, chở qua cho khách!" : "Chạy tới lấy hàng", 40, nho ? 13 : 15, "#ffe45e");
  if (canh === "choi" && !chay) chu("Nước chỉ dâng khi bạn bắt đầu chạy. Tính đường trước đi!", H - 14, 14, "#9fe3ff");
  else if (canh === "choi") chu(`⏱ ${t.toFixed(1)} giây · nước đang dâng`, H - 14, 14, "#9fe3ff");
  if (canh === "menu") bang([["SHIPPER", 38, "#ffe45e"], ["MÙA NGẬP", 38, "#6fd3ff"], ["Lấy hàng, giao cho khách, đừng để chết máy.", 15, "#fff"], ["Phím mũi tên hoặc vuốt để chạy", 15, "#c9d6ea"], ["Nhấn Enter (hoặc chạm) để bắt đầu", 19, "#fff"]]);
  if (canh === "giao") chu("✅ Giao thành công!", H / 2, nho ? 30 : 44, "#ffe45e");
  if (canh === "thua" && gio > .6) bang([["Chết máy rồi!", 30, "#ff8a80"], ["Nước ngập tới bugi, dắt bộ thôi.", 15, "#c9d6ea"], ["Nhấn Enter (hoặc chạm) để chơi lại màn này", 17, "#fff"]]);
  if (canh === "thang") bang([["Giao hết đơn! 🎉", 32, "#ffe45e"], ["Khách cho 5 sao. Bạn là vua mùa ngập.", 16, "#fff"], ["Nhấn Enter (hoặc chạm) để về đầu", 17, "#c9d6ea"]]);
}

let truoc = performance.now();
function lap(luc) {
  const dt = Math.max(0, Math.min(.1, (luc - truoc) / 1000)); truoc = luc;
  if (hinh < 1) hinh = Math.min(1, hinh + dt / BUOC);
  let lech = gocDich - goc; lech = Math.atan2(Math.sin(lech), Math.cos(lech)); goc += lech * Math.min(1, dt * 22);
  if (canh === "choi") {
    if (chay) { t += dt; if (ngapO(x, y)) canh = "thua"; }
    if (giu.length) giuLuc += dt;
    if (hinh >= 1) {
      if (cho !== null) { const h = cho; cho = null; di(h); }
      else if (giu.length && giuLuc > .22) di(giu[giu.length - 1]);
    }
    gio = 0;
  } else {
    cho = null; gio += dt;
    if (canh === "giao" && gio > 1.3) { if (man < 2) { napMan(man + 1); canh = "choi"; } else canh = "thang"; }
  }
  ve(luc / 1000);
  requestAnimationFrame(lap);
}
canh = "menu"; napMan(0);
addEventListener("resize", coGian);
requestAnimationFrame(lap);
})();
