// Luật chơi và điều khiển. Bản đồ ở man.js, hình ở hinh.js.
(() => {
  'use strict';
  const MOI_BUOC = 150;   // ms cho một ô
  const BAO_TRUOC = 2000; // ms báo trước ô sắp ngập
  const CHO_QUA_MAN = 1500;
  const GIU_DE_CHAY = 400; // ms giữ yên ngón sau khi vuốt thì chạy liên tục
  const RUNG = 8;          // px ngón tay nhúc nhích mà vẫn coi là giữ yên
  const HUONG = { len: [0, -1], xuong: [0, 1], trai: [-1, 0], phai: [1, 0] };
  const PHIM = { ArrowUp: 'len', ArrowDown: 'xuong', ArrowLeft: 'trai', ArrowRight: 'phai' };

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  // gio là đồng hồ riêng của game: đứng lại khi tab bị ẩn để nước không dâng lén.
  let gio = 0, truoc = performance.now();
  let manHinh, doiLuc, man, ban, x, y, tuX, tuY, buocLuc, dangBuoc, huong, coHang;
  let vaoLuc, ketLuc, dotNgap, lyDo;
  let hangDoi = []; // các bước đã bấm mà chưa đi
  let dangGiu = []; // các hướng đang giữ, cái bấm sau cùng nằm cuối
  let cham = null; // ngón tay đang chạm

  function doiManHinh(moi, luc = gio) {
    manHinh = moi;
    doiLuc = luc;
  }

  function napMan(i) {
    const m = window.MAN[i];
    man = i;
    ban = m.ban.map((dong) => [...dong]);
    x = tuX = m.xuatPhat.x;
    y = tuY = m.xuatPhat.y;
    huong = 'xuong';
    coHang = false;
    dangBuoc = false;
    hangDoi = [];
    lyDo = null;
    dangGiu = [];
    cham = null;
    dotNgap = 0;
    vaoLuc = ketLuc = gio;
  }

  function choiMan(i) {
    napMan(i);
    doiManHinh('choi');
  }

  function ketThuc(kieu, luc, vi = null) {
    ketLuc = luc;
    lyDo = vi;
    hangDoi = [];
    doiManHinh(kieu, luc);
  }

  function buoc(h, luc) {
    huong = h;
    const nx = x + HUONG[h][0], ny = y + HUONG[h][1];
    const o = ban[ny]?.[nx];
    if (!o || o === '#') return false;
    tuX = x; tuY = y;
    x = nx; y = ny;
    buocLuc = luc;
    dangBuoc = true;
    if (o === '~') ketThuc('thua', luc, 'ngap');
    else if (o === 'H') coHang = true;
    else if (o === 'K' && coHang) ketThuc(man === window.MAN.length - 1 ? 'thang' : 'xongMan', luc);
    return true;
  }

  function dangNuoc(luc) {
    for (const [cx, cy] of window.MAN[man].ngap[dotNgap++].o) {
      if (ban[cy]?.[cx] === '.') ban[cy][cx] = '~';
    }
    if (ban[y][x] === '~') ketThuc('thua', luc, 'ngap');
    else if (!conDuong()) ketThuc('thua', luc, 'ketDuong');
  }

  // BFS trên bản đồ hiện tại: từ ô (sx, sy) còn đường khô tới ô mang chữ dich không?
  // Trả về tọa độ ô đích, hoặc null.
  function timToi(sx, sy, dich) {
    const hang = [[sx, sy]], daQua = new Set([sx + ',' + sy]);
    for (const [cx, cy] of hang) {
      if (ban[cy][cx] === dich) return [cx, cy];
      for (const [dx, dy] of Object.values(HUONG)) {
        const nx = cx + dx, ny = cy + dy, o = ban[ny]?.[nx], khoa = nx + ',' + ny;
        if (!o || o === '#' || o === '~' || daQua.has(khoa)) continue;
        daQua.add(khoa);
        hang.push([nx, ny]);
      }
    }
    return null;
  }

  function conDuong() {
    if (coHang) return !!timToi(x, y, 'K');
    const h = timToi(x, y, 'H');
    return !!h && !!timToi(h[0], h[1], 'K');
  }

  // Đưa game tới thời điểm hiện tại, xử lý nước dâng và hết bước theo đúng thứ tự.
  function capNhat() {
    const nay = performance.now();
    gio += Math.min(Math.max(nay - truoc, 0), 100);
    truoc = nay;
    if (cham?.huong && gio - cham.dungTu >= GIU_DE_CHAY) cham.chay = true;

    while (manHinh === 'choi') {
      const dot = window.MAN[man].ngap[dotNgap];
      const lucNgap = dot ? vaoLuc + dot.t : Infinity;
      const lucHetBuoc = dangBuoc ? buocLuc + MOI_BUOC : Infinity;
      if (Math.min(lucNgap, lucHetBuoc) > gio) break;
      if (lucNgap <= lucHetBuoc) {
        dangNuoc(lucNgap);
      } else {
        dangBuoc = false;
        // Đi bước đã bấm kế tiếp (đụng tường thì bỏ); hết hàng đợi mới tính phím/ngón đang giữ.
        let di = false;
        while (!di && hangDoi.length) di = buoc(hangDoi.shift(), lucHetBuoc);
        const giu = dangGiu[dangGiu.length - 1] ?? (cham?.chay ? cham.huong : null);
        if (!di && giu) buoc(giu, lucHetBuoc);
      }
    }
    // Đang đứng yên mà ngón đã giữ đủ lâu thì bắt đầu chạy.
    if (manHinh === 'choi' && !dangBuoc && cham?.chay) buoc(cham.huong, gio);
    if (manHinh !== 'choi' && dangBuoc && gio >= buocLuc + MOI_BUOC) dangBuoc = false;
    if (manHinh === 'xongMan' && gio - doiLuc >= CHO_QUA_MAN) choiMan(man + 1);
  }

  function bamHuong(h) {
    if (manHinh !== 'choi') return;
    if (dangBuoc) hangDoi.push(h);
    else buoc(h, gio);
  }

  function bamEnter() {
    if (manHinh === 'batDau') choiMan(0);
    else if (manHinh === 'thua') choiMan(man);
    else if (manHinh === 'thang') {
      napMan(0);
      doiManHinh('batDau');
    }
  }

  addEventListener('keydown', (e) => {
    const h = PHIM[e.key];
    if (!h && e.key !== 'Enter') return;
    e.preventDefault();
    if (e.repeat) return;
    capNhat();
    if (!h) return bamEnter();
    dangGiu = dangGiu.filter((d) => d !== h);
    dangGiu.push(h);
    bamHuong(h);
  });
  addEventListener('keyup', (e) => {
    const h = PHIM[e.key];
    if (!h) return;
    capNhat();
    dangGiu = dangGiu.filter((d) => d !== h);
  });
  addEventListener('blur', () => { dangGiu = []; hangDoi = []; cham = null; });

  // Một cái vuốt đi đúng một ô; vuốt xong còn giữ ngón thì mới chạy liên tục. Chạm nhẹ thay cho Enter.
  const NGUONG = 24; // px màn hình
  addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) return;
    cham = { id: e.pointerId, x: e.clientX, y: e.clientY, huong: null, chay: false };
  });
  addEventListener('pointermove', (e) => {
    if (!cham || e.pointerId !== cham.id) return;
    capNhat();
    if (!cham) return; // vừa qua màn
    const px = e.clientX, py = e.clientY;
    if (cham.huong && !cham.chay) {
      // Vẫn là cái vuốt đó: không đi thêm, chỉ ghi lại lúc ngón còn trượt.
      cham.x = px;
      cham.y = py;
      if (Math.hypot(px - cham.dungX, py - cham.dungY) > RUNG) {
        cham.dungX = px;
        cham.dungY = py;
        cham.dungTu = gio;
      }
      return;
    }
    const dx = px - cham.x, dy = py - cham.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < NGUONG) return;
    const h = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'phai' : 'trai') : (dy > 0 ? 'xuong' : 'len');
    cham.x = px;
    cham.y = py;
    if (h === cham.huong) return;
    cham.huong = h; // vuốt lần đầu, hoặc kéo đổi hướng khi đang chạy
    cham.dungX = px;
    cham.dungY = py;
    cham.dungTu = gio;
    bamHuong(h);
  });
  addEventListener('pointerup', (e) => {
    if (!cham || e.pointerId !== cham.id) return;
    capNhat();
    const chamNhe = cham && !cham.huong;
    cham = null;
    if (chamNhe) bamEnter();
  });
  addEventListener('pointercancel', () => { cham = null; });
  addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  function sapNgap() {
    const o = [];
    if (manHinh !== 'choi') return o;
    const ds = window.MAN[man].ngap;
    for (let i = dotNgap; i < ds.length && vaoLuc + ds[i].t <= gio + BAO_TRUOC; i++) {
      for (const [cx, cy] of ds[i].o) if (ban[cy]?.[cx] === '.') o.push([cx, cy]);
    }
    return o;
  }

  function khung(t) {
    capNhat();
    const p = dangBuoc ? Math.min((gio - buocLuc) / MOI_BUOC, 1) : 1;
    ctx.save();
    window.HINH.ve(ctx, {
      manHinh,
      lyDo,
      tiLe: canvas.clientWidth / 800,
      tuLuc: gio - doiLuc,
      man: man + 1,
      tenMan: window.MAN[man].ten,
      ban: ban.map((d) => d.join('')),
      sapNgap: sapNgap(),
      shipper: { x: tuX + (x - tuX) * p, y: tuY + (y - tuY) * p, huong, dangChay: p < 1 },
      coHang,
      thoiGian: (manHinh === 'choi' ? gio : ketLuc) - vaoLuc,
    }, t);
    ctx.restore();
    requestAnimationFrame(khung);
  }

  window.game = {
    banDo: () => ban.map((d) => d.join('')),
    trangThai: () => ({ man: man + 1, x, y, coHang, thang: manHinh === 'thang', thua: manHinh === 'thua' }),
  };

  napMan(0);
  doiManHinh('batDau');
  requestAnimationFrame(khung);
})();
