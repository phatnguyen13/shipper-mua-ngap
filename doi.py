"""python3 doi.py mot | doi  -> một con, hoặc cả đội, làm game trong thư mục game/. Cùng một đề (de_bai.txt)."""
import base64, json, os, queue, re, shutil, subprocess, sys, threading, time
from pathlib import Path
DE, dau, token, khoa = Path("de_bai.txt").read_text(), time.time(), [], threading.Lock()
G = Path("game"); G.mkdir(exist_ok=True); shutil.copy("kiem_tra.mjs", G)
def ghi(*c): print(f"{time.time()-dau:6.1f}s ", *c, flush=True)

MAT = "KHONG_MAT" not in os.environ      # chạy với KHONG_MAT=1 để coi thiếu con mắt thì ra sao
def model(ai, luat, chuyen, anh=()):
    # đưa chữ vô, thêm mấy tấm ảnh nếu có, nhận chữ ra
    tin = json.dumps({"type": "user", "message": {"role": "user", "content": [{"type": "text", "text": chuyen}, *({"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": a}} for a in anh)]}}) + "\n"
    for lan in range(3):
        r = subprocess.run(["claude", "-p", "--model", "sonnet", "--tools", "", "--strict-mcp-config", "--setting-sources", "", "--no-session-persistence", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose", "--system-prompt", luat], input=tin, cwd=G, capture_output=True, text=True)
        if not r.returncode: break
        ghi(ai, "model lỗi, gọi lại:", (r.stdout + r.stderr)[:200]); time.sleep(5)
    else: raise RuntimeError("model lỗi 3 lần")
    r = next(d for d in map(json.loads, r.stdout.splitlines()) if d["type"] == "result"); u = r["usage"]
    token.append((ai, u["input_tokens"] + u["cache_creation_input_tokens"] + u["cache_read_input_tokens"], u["output_tokens"])); return r["result"]

SACH = {"PATH": os.environ["PATH"], "HOME": str(Path("nha").absolute()), "TMPDIR": str(Path("nha").absolute()), "PLAYWRIGHT": os.environ.get("PLAYWRIGHT", "playwright"), "LANG": "C.UTF-8", **{k: v for k, v in os.environ.items() if k.startswith("PLAYWRIGHT_")}}   # tay không thấy chìa khóa nào của máy
Path("nha").mkdir(exist_ok=True)
def chay_lenh(ai, lenh):
    ghi(f"{ai} $", lenh.strip().split("\n")[0][:150], f"({len(lenh)} chữ)")
    with khoa: Path("lenh.log").open("a").write(f"\n===== {time.time()-dau:.1f}s {ai}\n{lenh}")
    try: r = subprocess.run(["bash", "-c", lenh], cwd=G, env=SACH, capture_output=True, text=True, errors="replace", timeout=90)
    except subprocess.TimeoutExpired: return "Lệnh chạy quá 90 giây nên bị dừng."
    if (G / "kiem_tra.mjs").read_bytes() != Path("kiem_tra.mjs").read_bytes(): shutil.copy("kiem_tra.mjs", G); ghi("!!!", ai, "sửa file kiểm tra, đã trả lại")
    ra = r.stdout + r.stderr
    with khoa: Path("lenh.log").open("a").write(f"\n----- ra\n{ra[-3000:]}\n")
    if "kiem_tra" in lenh: ghi(f"{ai} kiểm tra:", next((d for d in ra.split("\n") if d.startswith(("ĐẠT", "HƯ"))), "?"))
    return (ra if len(ra) < 9000 else ra[:4000] + "\n… (cắt bớt) …\n" + ra[-4500:]) or "(xong)"

LUAT = """Bạn làm việc trong thư mục game, trên máy của chủ.
Muốn chạy lệnh thì viết một khối ```bash ... ``` rồi dừng lại, máy sẽ chạy và gửi kết quả cho bạn. Ghi file cũng bằng lệnh (cat > ten <<'EOF'). File nháp để trong $TMPDIR.
Khi chắc chắn xong hết thì trả lời ngắn gọn, KHÔNG kèm khối lệnh nào."""
LUAT_MAT = """
Muốn nhìn một tấm hình thì viết khối ```nhin
<đường dẫn file png>
``` (mỗi dòng một file, tối đa 4), máy sẽ gửi hình cho bạn coi. Chụp màn hình game bằng playwright, `ANH=<thư mục> node kiem_tra.mjs` cũng tự chụp sẵn vài tấm. Cái gì để cho người ta nhìn thì phải tự nhìn rồi mới báo xong."""
LUAT_GOI = """
Giao việc cho nhân viên: viết khối ```goi <tên>
<việc cần làm>
``` rồi dừng lại. Giao một lúc nhiều người thì viết nhiều khối. Người đó làm xong thì bạn sẽ nhận được tin."""
NHAN_VIEN = {
    "quanly": "Bạn là quản lý. Bạn KHÔNG tự làm, chỉ giao việc cho nhân viên rồi báo lại cho chủ. Việc nào không phải đợi nhau thì giao cùng một lúc. Mấy người làm chung thì không thấy bài của nhau, nên giao việc phải ghi cho đủ, nhất là chỗ hai bên ráp vô nhau. Bài nào chưa đúng lời chủ thì giao làm lại.\nNhân viên: code (luật chơi, điều khiển, index.html với game.js), ve (hình với hiệu ứng, file hinh.js), man (ba cái bản đồ, file man.js), choi (chơi thử rồi báo chỗ hư, không sửa).",
    "code": "Bạn viết luật chơi với điều khiển. Chỉ ghi index.html với game.js.",
    "ve": "Bạn lo phần hình: vẽ bằng canvas trong file hinh.js. Chỉ ghi file đó.",
    "man": "Bạn làm màn chơi: ba cái bản đồ trong file man.js. Chỉ ghi file đó.",
    "choi": "Bạn chơi thử game rồi báo lại chỗ nào hư, vì sao, ở file nào. Chỉ đọc với chạy, không sửa file nào.",
    "mot": "Bạn làm game một mình.",
}
hop_thu, dang_lam = {t: queue.Queue() for t in [*NHAN_VIEN, "chu"]}, set()
def goi(ten, viec, sep):
    with khoa:
        if ten in dang_lam: hop_thu[ten].put(("tin", sep, viec)); ghi(f"{sep} nhắn {ten} (đang bận): {viec[:90]!r}"); return False
        dang_lam.add(ten)
    ghi(f"{sep} giao việc cho {ten}"); Path("giay").mkdir(exist_ok=True); Path(f"giay/{time.time()-dau:06.0f}-{sep}-{ten}.txt").write_text(viec)
    threading.Thread(target=lam, args=(ten, viec, sep)).start(); return True
def lam(ten, viec, sep):
    try: noi = vong_lap(ten, viec)
    except Exception as e: noi = f"Bị lỗi giữa chừng, chưa làm xong: {e}"
    with khoa: dang_lam.discard(ten)
    ghi(f"{ten} xong"); Path(f"giay/{time.time()-dau:06.0f}-{ten}-{sep}-tra-loi.txt").write_text(noi); hop_thu[sep].put(("xong", ten, noi))
def vong_lap(ten, viec, toi_da=30):
    luat = NHAN_VIEN[ten] + "\n" + (LUAT_GOI if ten == "quanly" else LUAT + (LUAT_MAT if MAT and ten in ("ve", "choi", "mot") else "")) + ("" if ten in ("mot", "quanly") else "\n\nSổ chung, lời chủ dặn cả đội:\n" + DE); chuyen, cho, noi, anh = viec, 0, "", []
    for _ in range(toi_da):
        noi = model(ten, luat, chuyen, anh); anh = []; chuyen += f"\n\n[Bạn]\n{noi}"; khoi = re.findall(r"^```(bash|goi|nhin) *(\w*)\n(.*?)^```", noi, re.S | re.M)
        for loai, ai, nd in khoi:
            if loai == "bash" and ten != "quanly": chuyen += f"\n\n[Kết quả]\n{chay_lenh(ten, nd)}"
            elif loai == "nhin" and MAT:
                for f in nd.split("\n")[:4]:
                    f = (G / f.strip()).resolve()
                    if f.suffix == ".png" and f.is_file(): anh.append(base64.b64encode(f.read_bytes()).decode()); chuyen += f"\n\n[Hình {f.name}: gửi kèm ở lượt này]"; ghi(ten, "nhìn", f.name)
                    elif f.name: chuyen += f"\n\n[Không thấy hình {f.name}]"
            elif loai == "goi" and ten == "quanly" and ai in NHAN_VIEN and ai not in (ten, "mot"): cho += goi(ai, nd.strip(), ten)
        with khoa:
            if not khoi and not cho and hop_thu[ten].empty(): dang_lam.discard(ten); return noi
        doi = not khoi or ten == "quanly"
        while not hop_thu[ten].empty() or (doi and cho):
            loai, ai, tin = hop_thu[ten].get(); doi = False; cho -= loai == "xong"; ghi(f"{ten} đọc thư của {ai}"); chuyen += f"\n\n[Tin từ {ai}{', đã làm xong' if loai == 'xong' else ''}]\n{tin}"
    return "Hết lượt mà chưa xong. " + noi
def chup():   # 5 giây ngó một lần, có gì đổi thì cất một bản để coi lại nó lớn lên ra sao
    cu = None
    while True:
        moi = {f.name: f.read_bytes() for f in G.glob("*") if f.is_file()}
        if moi != cu and len(moi) > 1:
            d = Path(f"ban/{time.time()-dau:06.0f}"); d.mkdir(parents=True, exist_ok=True); [(d / n).write_bytes(x) for n, x in moi.items()]; cu = moi
        time.sleep(5)
threading.Thread(target=chup, daemon=True).start()
sep = "mot" if sys.argv[1] == "mot" else "quanly"; goi(sep, DE, "chu"); print("\n" + hop_thu["chu"].get()[2])
time.sleep(6); tong = {}
for a, v, r in token: x = tong.setdefault(a, [0, 0, 0]); x[0] += 1; x[1] += v; x[2] += r
ghi("XONG", len(token), "lần gọi model,", sum(v + r for _, v, r in token), "token (viết ra", sum(r for *_, r in token), ")", tong)
