import os, re, subprocess
from functools import partial

LUAT = """Muốn chạy lệnh thì viết một khối ```bash ... ``` rồi dừng lại chờ kết quả.
Chắc chắn xong hết thì trả lời ngắn gọn, không kèm khối lệnh nào."""
CLAUDE = ["claude", "-p", "--model", "sonnet", "--tools", "", "--strict-mcp-config",
          "--setting-sources", "", "--no-session-persistence", "--system-prompt", LUAT]
SACH = {k: v for k, v in os.environ.items() if k.startswith(("PATH", "HOME", "PLAYWRIGHT"))}
run = partial(subprocess.run, capture_output=True, text=True)

giay = open("de_bai.txt").read()
for vong in range(30):
    tra_loi = run(CLAUDE, input=giay).stdout
    giay += "\n\n[Bạn]\n" + tra_loi
    lenh = re.search(r"^```bash\n(.*?)^```", tra_loi, re.S | re.M)
    if not lenh: break
    kq = run(["bash", "-c", lenh[1]], env=SACH, timeout=90)
    giay += "\n\n[Kết quả]\n" + kq.stdout + kq.stderr
    print(f"vòng {vong + 1}: tờ giấy {len(giay)} ký tự", flush=True)
print(tra_loi)
