// Luật chơi và điều khiển. Bản đồ lấy từ man.js, hình vẽ do hinh.js lo.
(function () {
  'use strict';

  var RONG = 720, CAO = 576;
  var GIAY_MOI_O = 0.14;
  var GIAY_QUA_MAN = 1.5;
  var BAO_TRUOC = 4;          // báo ô sắp ngập trước mấy giây
  var NGUONG_VUOT = 24;       // px màn hình
  var CHO_LAP = 0.32;         // giữ phím, hay ngón tay đứng yên, lâu chừng này mới chạy liên tục
  var RUNG_TAY = 6;           // ngón tay xê dịch trong chừng này px vẫn coi là đứng yên
  var LECH_TRUC = 1.5;        // đang kéo ngang muốn rẽ dọc (hay ngược lại) thì phải lệch rõ
  var HUONG = { len: [0, -1], xuong: [0, 1], trai: [-1, 0], phai: [1, 0] };
  var PHIM = { ArrowUp: 'len', ArrowDown: 'xuong', ArrowLeft: 'trai', ArrowRight: 'phai' };

  var canvas = document.getElementById('man-hinh');
  var ctx = canvas.getContext('2d');

  var manHinh = 'batdau';
  var lyDo = null;            // 'ket' hoặc 'chetmay' khi thua, còn lại null
  var soMan = 0;              // 0..2
  var luoi = [];              // mảng ký tự của màn đang chơi
  var x = 0, y = 0;           // ô đang đứng, hoặc ô đang chạy vô
  var tuX = 0, tuY = 0;       // ô vừa rời
  var tienDo = 1;             // 0..1, bằng 1 là đang đứng yên
  var huong = 'xuong';
  var coHang = false;
  var tMan = 0, t = 0, tChuyen = 0;

  var lenhCho = null;         // một lệnh bấm sớm
  var dangGiu = [];           // phím mũi tên đang giữ {h, luc, lap}, cái mới nhất ở cuối
  var cham = null;            // ngón tay đang chạm

  function doiManHinh(moi, viSao) {
    lyDo = viSao || null;
    manHinh = moi;
    tChuyen = 0;
    lenhCho = null;
  }

  function napMan(i) {
    var m = window.MAN[i];
    soMan = i;
    luoi = m.map.map(function (dong) { return dong.split(''); });
    x = tuX = m.batDau.x;
    y = tuY = m.batDau.y;
    tienDo = 1;
    huong = 'xuong';
    coHang = false;
    tMan = 0;
    lenhCho = null;
    dangNgap();
  }

  function batDauChoi(i) {
    dangGiu.length = 0;            // vào màn mới thì không tự chạy theo phím còn giữ
    if (cham) { cham.huong = null; cham.lap = false; }
    napMan(i);
    doiManHinh('choi');
  }

  // Trả về true nếu vừa có thêm ô ngập.
  function dangNgap() {
    var lich = window.MAN[soMan].lich, moi = false;
    for (var i = 0; i < lich.length; i++) {
      if (lich[i].t > tMan) continue;
      for (var j = 0; j < lich[i].o.length; j++) {
        var o = lich[i].o[j];
        if (luoi[o[1]] && luoi[o[1]][o[0]] === '.') {
          luoi[o[1]][o[0]] = '~';
          moi = true;
        }
      }
    }
    return moi;
  }

  function sapNgap() {
    var lich = window.MAN[soMan].lich, ra = [], da = {};
    for (var i = 0; i < lich.length; i++) {
      var con = lich[i].t - tMan;
      if (con <= 0 || con > BAO_TRUOC) continue;
      for (var j = 0; j < lich[i].o.length; j++) {
        var ox = lich[i].o[j][0], oy = lich[i].o[j][1], khoa = ox + ',' + oy;
        if (!luoi[oy] || luoi[oy][ox] !== '.') continue;
        if (da[khoa]) da[khoa].con = Math.min(da[khoa].con, con);
        else ra.push(da[khoa] = { x: ox, y: oy, con: con });
      }
    }
    return ra;
  }

  function diDuoc(h) {
    var dong = luoi[y + HUONG[h][1]];
    var o = dong && dong[x + HUONG[h][0]];
    return !!o && o !== '#';
  }

  // Đã giữ đủ lâu thì bật chạy liên tục, và giữ nguyên cho tới khi nhả.
  function duocLap(giu) {
    if (!giu.lap && performance.now() - giu.luc >= CHO_LAP * 1000) giu.lap = true;
    return giu.lap;
  }

  // Đang đứng yên thì chọn hướng kế: lệnh bấm sớm, rồi tới phím/ngón tay đang giữ.
  function thuDi() {
    if (manHinh !== 'choi' || tienDo < 1) return false;
    var chon = [];
    if (lenhCho) chon.push(lenhCho);
    for (var i = dangGiu.length - 1; i >= 0; i--) if (duocLap(dangGiu[i])) chon.push(dangGiu[i].h);
    if (cham && cham.huong && duocLap(cham)) chon.push(cham.huong);
    lenhCho = null;
    if (!chon.length) return false;
    for (var k = 0; k < chon.length; k++) {
      var h = chon[k];
      if (!diDuoc(h)) continue;
      huong = h;
      tuX = x; tuY = y;
      x += HUONG[h][0];
      y += HUONG[h][1];
      tienDo = 0;
      return true;
    }
    huong = chon[0];
    return false;
  }

  function kiemNgap() {
    // Đang chạy vô chỗ ngập thì cho bánh xe tới mép nước rồi mới chết máy.
    if (luoi[y][x] === '~' && tienDo >= 0.5) {
      doiManHinh('thua', 'chetmay');
      return true;
    }
    return false;
  }

  // Ô gần nhất có chữ `dich` đi tới được từ (tx, ty) mà không qua nhà hay nước, không có thì null.
  function timO(tx, ty, dich) {
    var hang = [[tx, ty]], da = {};
    da[tx + ',' + ty] = true;
    for (var i = 0; i < hang.length; i++) {
      var cx = hang[i][0], cy = hang[i][1];
      if (luoi[cy][cx] === dich) return hang[i];
      for (var h in HUONG) {
        var nx = cx + HUONG[h][0], ny = cy + HUONG[h][1], khoa = nx + ',' + ny;
        var o = luoi[ny] && luoi[ny][nx];
        if (!o || o === '#' || o === '~' || da[khoa]) continue;
        da[khoa] = true;
        hang.push([nx, ny]);
      }
    }
    return null;
  }

  // Hết đường giao hàng thì thua. Đang chạy giữa hai ô thì (x, y) là ô sắp tới,
  // vì không quay đầu giữa chừng được. Ô đó mà ngập thì để kiemNgap xử.
  function kiemKet() {
    if (manHinh !== 'choi' || luoi[y][x] === '~') return;
    var conDuong;
    if (coHang) {
      conDuong = timO(x, y, 'K');
    } else {
      var hang = timO(x, y, 'H');
      conDuong = hang && timO(hang[0], hang[1], 'K');
    }
    if (!conDuong) doiManHinh('thua', 'ket');
  }

  function toiNoi() {
    if (luoi[y][x] === 'H') coHang = true;
    if (luoi[y][x] === 'K' && coHang) {
      doiManHinh(soMan === window.MAN.length - 1 ? 'thang' : 'quaman');
    }
  }

  function chay(dt) {
    while (dt > 1e-9 && manHinh === 'choi') {
      if (tienDo >= 1) thuDi();
      var dangDi = tienDo < 1;
      var buoc = dangDi ? Math.min(dt, (1 - tienDo) * GIAY_MOI_O) : dt;
      dt -= buoc;
      tMan += buoc;
      var moiNgap = dangNgap();
      if (dangDi) {
        tienDo += buoc / GIAY_MOI_O;
        if (tienDo > 1 - 1e-6) tienDo = 1;
      }
      if (kiemNgap()) return;
      var coTruoc = coHang;
      if (dangDi && tienDo === 1) toiNoi();
      if (moiNgap || coHang !== coTruoc) kiemKet();
    }
  }

  // Enter trên máy tính, chạm trên điện thoại.
  function xacNhan() {
    if (manHinh === 'batdau' || manHinh === 'thang') batDauChoi(0);
    else if (manHinh === 'thua') batDauChoi(soMan);
  }

  function raLenh(h) {
    if (manHinh !== 'choi') return;
    lenhCho = h;
    thuDi();
  }

  window.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var h = PHIM[e.key];
    if (h) {
      e.preventDefault();
      if (e.repeat) return;
      boGiu(h);
      // Đang chạy liên tục mà bấm thêm hướng khác thì hướng mới chạy luôn, khỏi chờ lại.
      var dangLap = dangGiu.filter(duocLap).length > 0;
      dangGiu.push({ h: h, luc: performance.now(), lap: dangLap });
      raLenh(h);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) xacNhan();
    } else if (e.key === ' ') {
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', function (e) {
    if (PHIM[e.key]) boGiu(PHIM[e.key]);
  });
  function boGiu(h) {
    for (var i = dangGiu.length - 1; i >= 0; i--) if (dangGiu[i].h === h) dangGiu.splice(i, 1);
  }

  // Vuốt: qua ngưỡng là đi ngay, dừng tay mà vẫn giữ thì chạy tiếp, kéo sang hướng khác thì rẽ.
  window.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    cham = { id: e.pointerId, x: e.clientX, y: e.clientY, huong: null, man: manHinh,
             nx: e.clientX, ny: e.clientY, luc: performance.now(), lap: false };
  });
  window.addEventListener('pointermove', function (e) {
    if (!cham || e.pointerId !== cham.id) return;
    // luc là lần cuối ngón tay còn di chuyển.
    if (Math.max(Math.abs(e.clientX - cham.nx), Math.abs(e.clientY - cham.ny)) > RUNG_TAY) {
      cham.nx = e.clientX;
      cham.ny = e.clientY;
      cham.luc = performance.now();
    }
    var dx = e.clientX - cham.x, dy = e.clientY - cham.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < NGUONG_VUOT) return;
    var h = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'phai' : 'trai') : (dy > 0 ? 'xuong' : 'len');
    cham.x = e.clientX;
    cham.y = e.clientY;
    if (h === cham.huong) return;
    if (cham.huong) {
      // Kéo xéo không được đổi qua đổi lại giữa ngang và dọc.
      var ngang = HUONG[cham.huong][0] !== 0;
      if (ngang && h !== 'trai' && h !== 'phai' && Math.abs(dy) < Math.abs(dx) * LECH_TRUC) return;
      if (!ngang && h !== 'len' && h !== 'xuong' && Math.abs(dx) < Math.abs(dy) * LECH_TRUC) return;
    }
    cham.huong = h;
    raLenh(h);
  });
  window.addEventListener('pointerup', function (e) {
    if (!cham || e.pointerId !== cham.id) return;
    // Chỉ tính là chạm nếu không vuốt và ngón tay đặt xuống sau khi màn chữ đã hiện.
    var laCham = !cham.huong && cham.man === manHinh && tChuyen > 0.3;
    cham = null;
    if (laCham) xacNhan();
  });
  window.addEventListener('pointercancel', function (e) {
    if (cham && e.pointerId === cham.id) cham = null;
  });
  document.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
  window.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });
  window.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  function coGian() {
    var tiLe = Math.min(window.innerWidth / RONG, window.innerHeight / CAO);
    var dpr = window.devicePixelRatio || 1;
    var w = Math.floor(RONG * tiLe), h = Math.floor(CAO * tiLe);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    var bw = Math.round(w * dpr), bh = Math.round(h * dpr);
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
  }
  window.addEventListener('resize', coGian);

  var truoc = null;
  // Rời tab: bỏ khoảng thời gian vắng mặt và nhả hết phím.
  function nghiTay() { truoc = null; dangGiu.length = 0; cham = null; lenhCho = null; }
  document.addEventListener('visibilitychange', nghiTay);
  window.addEventListener('blur', nghiTay);

  function ve() {
    var tl = Math.min(tienDo, 1);
    ctx.setTransform(canvas.width / RONG, 0, 0, canvas.height / CAO, 0, 0);
    ctx.save();
    window.Hinh.ve(ctx, {
      man: soMan + 1,
      tenMan: window.MAN[soMan].ten,
      map: banDo(),
      sapNgap: sapNgap(),
      shipper: {
        px: tuX + (x - tuX) * tl,
        py: tuY + (y - tuY) * tl,
        huong: huong,
        dangChay: manHinh === 'choi' && tienDo < 1
      },
      coHang: coHang,
      manHinh: manHinh,
      lyDo: lyDo,
      t: t,
      tMan: tMan,
      tChuyen: tChuyen
    });
    ctx.restore();
  }

  function khung(luc) {
    // Chặn dt để máy khựng hay chuyển tab thì nước không nhảy vọt.
    var dt = truoc === null ? 0 : Math.min(Math.max((luc - truoc) / 1000, 0), 0.1);
    truoc = luc;
    t = luc / 1000;
    tChuyen += dt;
    chay(dt);
    if (manHinh === 'quaman' && tChuyen >= GIAY_QUA_MAN) batDauChoi(soMan + 1);
    ve();
    requestAnimationFrame(khung);
  }

  function banDo() {
    return luoi.map(function (dong) { return dong.join(''); });
  }

  window.game = {
    banDo: banDo,
    trangThai: function () {
      return { man: soMan + 1, x: x, y: y, coHang: coHang, thang: manHinh === 'thang', thua: manHinh === 'thua' };
    }
  };

  napMan(0);
  coGian();
  requestAnimationFrame(khung);
})();
