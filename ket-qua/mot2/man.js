// Dữ liệu ba màn. S = chỗ xuất phát, H = lấy hàng, K = khách.
// Nguồn nước [x, y, lúc bắt đầu, độ trễ mỗi ô lan]: tính theo "nhịp", một nhịp dài `nhip` giây.
const MAN = [
  { ten: "Hẻm Bình Thạnh", nhip: 1, nguon: [[10, 1, 0, 4], [9, 3, 5, 2]],
    ban: [
      "#############",
      "#K..........#",
      "#.###.###.#.#",
      "#.###.###.#.#",
      "#...........#",
      "#.#.###.###.#",
      "#.#.###.###H#",
      "#S..........#",
      "#############",
    ] },
  { ten: "Kênh Tẻ, Quận 4", nhip: 1, nguon: [[12, 7, 0, 4], [3, 4, 18, 3], [13, 7, 13, 2]],
    ban: [
      "#################",
      "#S....#.........#",
      "#.###.#.###.###.#",
      "#.#.......#...#.#",
      "#.#.##.##.###.#.#",
      "#......#........#",
      "#.####.#.##.###.#",
      "#....#...##...#.#",
      "####.#.#....#.#.#",
      "#K.....#.####..H#",
      "#################",
    ] },
  { ten: "Nguyễn Hữu Cảnh", nhip: 1, nguon: [[6, 8, 0, 2], [2, 7, 27, 6], [1, 4, 7, 2], [14, 6, 4, 4]],
    ban: [
      "#####################",
      "#.....#.......#....K#",
      "#.###.#.#####.#.###.#",
      "#.#.......#.......#.#",
      "#.#.##.##.#.##.##.#.#",
      "#....#..........#...#",
      "###.##.###.###.##.###",
      "#......#.....#......#",
      "#.####.#.###.#.####.#",
      "#.#.......#.......#.#",
      "#.#.#####.#.#####.#.#",
      "#S....#.......#....H#",
      "#####################",
    ] },
];

const HUONG = [[0, -1], [0, 1], [-1, 0], [1, 0]];

// Đọc một màn: tìm S, H, K và tính lúc (giây) từng ô đường bị ngập.
function docMan(m) {
  const cao = m.ban.length, rong = m.ban[0].length, diem = {};
  m.ban.forEach((d, y) => [...d].forEach((c, x) => { if ("SHK".includes(c)) diem[c] = [x, y]; }));
  const tuong = (x, y) => (m.ban[y]?.[x] ?? "#") === "#";
  const ngap = m.ban.map((d) => Array(d.length).fill(Infinity));
  for (const [sx, sy, t0, tre] of m.nguon) {
    const q = [[sx, sy, 0]], da = new Set([sx + "," + sy]);
    for (const [x, y, d] of q) {
      ngap[y][x] = Math.min(ngap[y][x], (t0 + d * tre) * m.nhip);
      for (const [dx, dy] of HUONG) {
        const k = x + dx + "," + (y + dy);
        if (!tuong(x + dx, y + dy) && !da.has(k)) { da.add(k); q.push([x + dx, y + dy, d + 1]); }
      }
    }
  }
  return { cao, rong, diem, tuong, ngap };
}
if (typeof module !== "undefined") module.exports = { MAN, docMan, HUONG };
