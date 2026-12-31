// Đo độ khó: bước chậm nhất (giây/ô) mà vẫn còn đường thắng. Chạy: node do_man.js
const { MAN, docMan, HUONG } = require("./man.js");
function giai(m, buoc, boNuoc) {
  const d = docMan(m), [sx, sy] = d.diem.S;
  const q = [[sx, sy, 0, 0, ""]], da = new Set([`${sx},${sy},0`]);
  for (const [x, y, co, n, vet] of q) for (const [i, [dx, dy]] of HUONG.entries()) {
    const a = x + dx, b = y + dy;
    if (d.tuong(a, b)) continue;
    const den = n * buoc; // đồng hồ chạy từ bước đầu tiên
    const la = (c) => d.diem[c][0] === a && d.diem[c][1] === b;
    const c2 = co || (la("H") ? 1 : 0), dich = c2 && la("K");
    if (!boNuoc && d.ngap[b][a] <= den + (dich ? 0 : buoc)) continue;
    if (dich) return vet + "UDLR"[i];
    const k = `${a},${b},${c2}`;
    if (!da.has(k)) { da.add(k); q.push([a, b, c2, n + 1, vet + "UDLR"[i]]); }
  }
}
for (const [i, m] of MAN.entries()) {
  let lo = 0, hi = 5;
  for (let j = 0; j < 30; j++) { const g = (lo + hi) / 2; if (giai(m, g)) lo = g; else hi = g; }
  // đi đường ngắn nhất mà không coi nước thì có sống không?
  const thang = giai(m, 0.001, true), d = docMan(m);
  let [x, y] = d.diem.S, chet = false;
  [...thang].forEach((c, n) => { const [dx, dy] = HUONG["UDLR".indexOf(c)]; x += dx; y += dy; if (d.ngap[y][x] <= n * lo) chet = true; });
  console.log(`màn ${i + 1}: chậm nhất ${lo.toFixed(3)} s/ô, đường ngắn nhất ${thang.length} ô, đường thắng ${giai(m, lo)?.length}, cắm đầu đi thẳng ${chet ? "chết" : "sống"}`);
}
