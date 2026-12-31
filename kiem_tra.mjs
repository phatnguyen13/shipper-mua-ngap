// Con bot chơi thử: mở game bằng trình duyệt thiệt, bấm phím thiệt, coi có qua được ba màn không.
import { createRequire } from "node:module"; import path from "node:path";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), loi = [];
p.on("pageerror", (e) => loi.push(String(e.stack ?? e).slice(0, 300))); p.on("console", (m) => m.type() === "error" && loi.push(m.text().slice(0, 200)));
const nghi = (ms) => p.waitForTimeout(ms), xong = async (dat, chu) => { if (process.env.ANH) await p.screenshot({ path: `${process.env.ANH}/cuoi.png` }); console.log((dat && !loi.length ? "ĐẠT: " : "HƯ: ") + chu); [...new Set(loi)].slice(0, 5).forEach((l) => console.log("  lỗi:", l)); await b.close(); process.exit(dat && !loi.length ? 0 : 1); };
const xem = () => p.evaluate(() => ({ bd: window.game.banDo(), ...window.game.trangThai() }));
const D = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
function duong(s) { // đường ngắn nhất tới hàng hoặc khách, né chỗ đang ngập
  const dich = s.coHang ? "K" : "H", q = [[s.x, s.y, null]], da = new Set([`${s.x},${s.y}`]);
  for (const [x, y, dau] of q) { if (s.bd[y]?.[x] === dich && dau) return dau;
    for (const [k, [dx, dy]] of Object.entries(D)) { const c = s.bd[y + dy]?.[x + dx], id = `${x + dx},${y + dy}`; if (!c || c === "#" || c === "~" || da.has(id)) continue; da.add(id); q.push([x + dx, y + dy, dau ?? k]); } }
}
setTimeout(() => xong(false, "chơi thử quá 55 giây chưa xong"), 55000);
await p.goto("file://" + path.resolve("index.html")); await nghi(800);
if (process.env.ANH) await p.screenshot({ path: `${process.env.ANH}/mo-dau.png` });
await p.keyboard.press("Enter"); await nghi(700);
if (!(await p.evaluate(() => typeof window.game?.banDo === "function" && typeof window.game?.trangThai === "function"))) await xong(false, "không có window.game.banDo() với trangThai()");
let man = 0, thua = 0, buoc = 0, ngap = 0, dung = 0;
for (;;) {
  const s = await xem();
  if (s.thang) await xong(ngap > 0, ngap ? `qua hết 3 màn, ${buoc} bước, thua ${thua} lần` : "qua hết 3 màn mà không thấy nước dâng");
  if (s.man !== man) { man = s.man; thua = 0; console.log(`màn ${man}: ${s.bd[0].length} x ${s.bd.length}`); s.bd.forEach((d) => console.log("  " + d)); await nghi(300); if (process.env.ANH) await p.screenshot({ path: `${process.env.ANH}/man-${man}.png` }); }
  if (s.thua) { if (++thua >= 4) await xong(false, `màn ${man}: thua 4 lần, không qua được`); await nghi(500); await p.keyboard.press("Enter"); await nghi(900); continue; }
  const k = duong(s); ngap = Math.max(ngap, s.bd.join("").split("~").length - 1);
  if (!k) { if (++dung > 25) await xong(false, `màn ${man}: đang ở (${s.x},${s.y}), ${s.coHang ? "có" : "chưa có"} hàng, không có đường tới ${s.coHang ? "khách" : "chỗ lấy hàng"}`); await nghi(200); continue; }
  await p.keyboard.press(k); buoc++; let doi = false;
  for (let i = 0; i < 20 && !doi; i++) { await nghi(50); const t = await xem(); doi = t.x !== s.x || t.y !== s.y || t.man !== s.man || t.thua || t.thang; }
  if (doi) dung = 0; else if (++dung > 8) await xong(false, `màn ${man}: ở (${s.x},${s.y}) bấm ${k} mà không đi`);
}
