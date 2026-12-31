// Bản đồ: '#' nhà, '.' đường, 'S' xuất phát, 'H' lấy hàng, 'K' khách.
// nguon: [cột, dòng, giây bắt đầu ngập, giây để nước lan thêm 1 ô]
const CAC_MAN = [
  { ten: "Mưa đầu mùa", quan: "Quận 3", mon: "cơm tấm", mua: 1,
    bd: ["#############",
         "#H....#.....#",
         "#.###.#.###.#",
         "#.#.......#.#",
         "#.#.##.##.#.#",
         "#...........#",
         "#.###.#.###.#",
         "#S....#....K#",
         "#############"],
    nguon: [[6,5,4,2.2],[11,1,9,2.4]] },
  { ten: "Triều cường", quan: "Bình Thạnh", mon: "trà sữa", mua: 1.5,
    bd: ["###############",
         "#S....#......H#",
         "#.###.#.####.##",
         "#.#.........#.#",
         "#.#.###.###.#.#",
         "#.....#.#.....#",
         "###.#.#.#.###.#",
         "#...#.....#...#",
         "#.#####.###.#.#",
         "#K..........#.#",
         "###############"],
    nguon: [[7,7,5,1.8],[13,3,13,2],[1,5,17,2]] },
  { ten: "Đại hồng thủy", quan: "Quận 7", mon: "bánh sinh nhật", mua: 2.2,
    bd: ["#################",
         "#K..#.......#...#",
         "#.#.#.#####.#.#.#",
         "#.#...#...#...#.#",
         "#.###.#.#.###.#.#",
         "#.....#.#.....#.#",
         "###.###.###.###.#",
         "#.......S.......#",
         "#.###.#####.###.#",
         "#...#...#...#...#",
         "###.###.#.###.#.#",
         "#.......#.....#H#",
         "#################"],
    nguon: [[8,7,3,1.5],[5,5,10,1.7],[15,1,15,1.6],[1,11,12,1.8]] },
];

// Thời điểm (giây) mỗi ô bị ngập. Chỗ lấy hàng và nhà khách ở trên cao, không ngập.
function tinhNgap(m) {
  const H = m.bd.length, W = m.bd[0].length, t = m.bd.map(d => [...d].map(() => Infinity));
  for (const [sx, sy, tre, nhip] of m.nguon) {
    const q = [[sx, sy, 0]], da = new Set([sy * W + sx]);
    for (const [x, y, d] of q) {
      if (!"HK".includes(m.bd[y][x])) t[y][x] = Math.min(t[y][x], tre + d * nhip);
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const a = x + dx, b = y + dy;
        if (a < 0 || b < 0 || a >= W || b >= H || m.bd[b][a] === "#" || da.has(b * W + a)) continue;
        da.add(b * W + a); q.push([a, b, d + 1]);
      }
    }
  }
  return t;
}
if (typeof module !== "undefined") module.exports = { CAC_MAN, tinhNgap };
