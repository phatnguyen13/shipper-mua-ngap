// Luật chơi và điều khiển. Bản đồ ở man.js, phần vẽ ở hinh.js.
(() => {
  "use strict";
  const BUOC = 0.14;      // giây cho mỗi ô
  // Nhả trước ngưỡng này thì chỉ đi 1 ô, giữ lâu hơn thì chạy liên tục.
  // Dài hơn BUOC vì người thường nhấn một cái có thể lâu hơn một bước.
  const CHO_GIU = 0.22;
  const NHIN_BAN_DO = 3;  // giây đầu màn nước đứng yên
  const HANG_TOI_DA = 6;  // số lần bấm được xếp hàng
  const NGHI_MAN = 1.5;   // giây đứng ở màn hình qua màn
  const HUONG = { len: [0, -1], xuong: [0, 1], trai: [-1, 0], phai: [1, 0] };
  const PHIM = { ArrowUp: "len", ArrowDown: "xuong", ArrowLeft: "trai", ArrowRight: "phai" };

  const canvas = document.getElementById("san");
  const ctx = canvas.getContext("2d");

  let man = 0, ban = [], t = 0;
  let trangThai = "cho", tTrangThai = 0;
  let x = 0, y = 0, tuX = 0, tuY = 0, p = 1, huong = "phai", coHang = false;
  let hang = [];          // các lần bấm trong lúc xe đang trượt, chờ đi lần lượt
  let choNuoc = 0;        // giây còn lại trước khi nước chạy
  let giu = [];           // hướng đang giữ: {nguon, huong, luc}, cái mới nhất nằm cuối

  function doiTrangThai(moi) {
    trangThai = moi;
    tTrangThai = 0;
    if (moi !== "choi") hang = [];
  }

  function napMan(i) {
    man = i;
    const m = window.MAN[i];
    ban = m.ban.map((d) => d.split(""));
    t = 0;
    choNuoc = NHIN_BAN_DO;
    x = tuX = m.xuatPhat.x;
    y = tuY = m.xuatPhat.y;
    p = 1;
    huong = "phai";
    coHang = false;
    hang = [];
    giu = [];
    dangNgap();
  }

  function dangNgap() {
    for (const dot of window.MAN[man].ngap) {
      if (dot.t > t) continue;
      for (const [cx, cy] of dot.o) if (ban[cy]?.[cx] !== undefined) ban[cy][cx] = "~";
    }
  }

  // Trả về true nếu xe lăn bánh
  function di(h) {
    huong = h;
    const nx = x + HUONG[h][0], ny = y + HUONG[h][1];
    const o = ban[ny]?.[nx];
    if (o === undefined || o === "#") return false;
    tuX = x; tuY = y; x = nx; y = ny; p = 0;
    choNuoc = 0;
    if (o === "~") doiTrangThai("thua");
    else if (o === "H") { coHang = true; ban[ny][nx] = "."; }
    else if (o === "K" && coHang) doiTrangThai("xongman");
    return true;
  }

  function bam(h, nguon) {
    giu = giu.filter((g) => g.nguon !== nguon);
    giu.push({ nguon, huong: h, luc: performance.now() });
    if (trangThai !== "choi") return;
    if (p < 1 || hang.length) {
      if (hang.length < HANG_TOI_DA) hang.push(h);
    } else if (di(h) && truoc !== null) {
      // khung kế cộng cả khoảng thời gian trước lúc bấm, nên trừ ra cho bước đầu dài đúng bằng các bước sau
      p = -Math.min(Math.max((performance.now() - truoc) / 1000, 0), 0.05) / BUOC;
    }
  }

  function tha(nguon) {
    giu = giu.filter((g) => g.nguon !== nguon);
  }

  function enter() {
    if (trangThai === "cho" || trangThai === "thang") napMan(0);
    else if (trangThai === "thua") napMan(man);
    else return;
    doiTrangThai("choi");
  }

  function capNhat(dt) {
    tTrangThai += dt;
    if (trangThai === "choi") {
      const conCho = choNuoc;
      choNuoc = Math.max(conCho - dt, 0);
      t += Math.max(dt - conCho, 0);
      dangNgap();
      if (ban[y][x] === "~") doiTrangThai("thua");   // nước ngập ngay chỗ đang đứng
    }
    if (p < 1) p += dt / BUOC;
    if (p >= 1) {
      const du = p - 1;
      p = 1;
      if (trangThai === "choi") {
        let lan = false;
        // lệnh đâm vô tường thì bỏ, lấy lệnh kế luôn
        while (!lan && hang.length && trangThai === "choi") lan = di(hang.shift());
        if (!lan && trangThai === "choi") {
          const g = giu[giu.length - 1];
          if (g && performance.now() - g.luc >= CHO_GIU * 1000) lan = di(g.huong);
        }
        // phần thời gian dư chuyển sang ô kế để chạy liên tục không bị khựng
        if (lan) p = Math.min(du, 0.5);
      }
    }
    if (trangThai === "xongman" && tTrangThai >= NGHI_MAN) {
      if (man < window.MAN.length - 1) { napMan(man + 1); doiTrangThai("choi"); }
      else doiTrangThai("thang");
    }
  }

  function sapNgap() {
    const ds = new Map();
    for (const dot of window.MAN[man].ngap) {
      if (dot.t <= t) continue;
      for (const [cx, cy] of dot.o) {
        const khoa = cx + "," + cy;
        if (!ds.has(khoa) && ban[cy]?.[cx] !== undefined && ban[cy][cx] !== "~")
          ds.set(khoa, { x: cx, y: cy, con: dot.t - t });
      }
    }
    return [...ds.values()];
  }

  const banDo = () => ban.map((d) => d.join(""));

  let truoc = null;
  function khung(luc) {
    requestAnimationFrame(khung);
    // chặn bước nhảy lớn: chuyển tab đi rồi quay lại thì nước không dâng một lèo
    const dt = truoc === null ? 0 : Math.min(Math.max((luc - truoc) / 1000, 0), 0.25);
    truoc = luc;
    capNhat(dt);
    window.HINH.veCanh(ctx, {
      ban: banDo(),
      man: man + 1,
      ten: window.MAN[man].ten,
      t,
      xe: { x: tuX + (x - tuX) * Math.max(p, 0), y: tuY + (y - tuY) * Math.max(p, 0), huong, dangChay: p < 1 },
      coHang,
      choNuoc,
      trangThai,
      tTrangThai,
      sapNgap: sapNgap(),
    });
  }

  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const h = PHIM[e.key];
    if (h) {
      e.preventDefault();
      if (!e.repeat) bam(h, e.key);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (!e.repeat) enter();
    } else if (e.key === " ") e.preventDefault();
  });
  addEventListener("keyup", (e) => { if (PHIM[e.key]) tha(e.key); });
  addEventListener("blur", () => { giu = []; hang = []; });

  // Vuốt: đi 1 ô, vuốt xong để nguyên ngón tay thì chạy tiếp. Chạm: làm thay Enter.
  const VUOT = 24;        // điểm ảnh
  let cham = null;
  addEventListener("pointerdown", (e) => {
    if (!e.isPrimary) return;
    cham = { id: e.pointerId, x: e.clientX, y: e.clientY, huong: null };
  });
  addEventListener("pointermove", (e) => {
    if (!cham || e.pointerId !== cham.id) return;
    const dx = e.clientX - cham.x, dy = e.clientY - cham.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < VUOT) return;
    const h = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "phai" : "trai") : (dy > 0 ? "xuong" : "len");
    cham.x = e.clientX; cham.y = e.clientY;
    if (h !== cham.huong) { cham.huong = h; bam(h, "cham"); return; }
    // ngón tay còn đang lướt thì chưa tính là giữ; đã chạy liên tục rồi thì xê dịch không làm khựng
    const g = giu.find((g) => g.nguon === "cham"), nay = performance.now();
    if (g && nay - g.luc < CHO_GIU * 1000) g.luc = nay;
  });
  function nhac(e) {
    if (!cham || e.pointerId !== cham.id) return;
    // chờ một chút sau khi thua/thắng để khỏi lỡ tay chạm mất màn hình kết quả
    if (e.type === "pointerup" && !cham.huong && (trangThai === "cho" || tTrangThai > 0.4)) enter();
    cham = null;
    tha("cham");
  }
  addEventListener("pointerup", nhac);
  addEventListener("pointercancel", nhac);
  addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
  addEventListener("contextmenu", (e) => e.preventDefault());

  // Canvas lấp tối đa chỗ có được (giữ tỉ lệ 5:4), điểm ảnh thật theo màn hình; hinh.js vẫn vẽ theo 720x576.
  function canhCo() {
    const k = Math.min(document.body.clientWidth / 720, document.body.clientHeight / 576);
    if (!(k > 0)) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.style.width = 720 * k + "px";
    canvas.style.height = 576 * k + "px";
    canvas.width = Math.round(720 * k * dpr);
    canvas.height = Math.round(576 * k * dpr);
    ctx.setTransform(canvas.width / 720, 0, 0, canvas.height / 576, 0, 0);
  }
  addEventListener("resize", canhCo);

  window.game = {
    banDo,
    trangThai: () => ({
      man: man + 1, x, y, coHang,
      thang: trangThai === "thang",
      thua: trangThai === "thua",
    }),
  };

  canhCo();
  napMan(0);
  requestAnimationFrame(khung);
})();
