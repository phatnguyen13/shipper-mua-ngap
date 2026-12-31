# Đội agent làm game "Shipper Mùa Ngập"

Chơi liền: tải repo về, mở `ket-qua/doi2/index.html` (bản của cả đội trong video).

Code của hai cái hộp (harness) trong video: `hop.py` 20 dòng cho một con, `doi.py` 93 dòng cho cả đội. Con AI bên trong gọi qua Claude Code (`claude -p`, tắt hết đồ nghề có sẵn), còn tay, mắt, vòng lặp, hộp thư là của mình tự viết.

| File | Là gì trong video |
|---|---|
| `hop.py` | bản nhỏ nhất, 20 dòng, một con: đọc file này trước |
| `doi.py` | cái hộp: `chay_lenh` là tay, `nhin` là cửa sổ, `vong_lap` là vòng lặp với tờ giấy, `goi` + `hop_thu` là chỗ tụi nó gọi nhau |
| `de_bai.txt` | tờ giấy đề bài |
| `kiem_tra.mjs` | con bot chơi thử, bấm phím thiệt trong trình duyệt |
| `ket-qua/` | bảy cái game tụi nó làm ra, mở `index.html` là chơi |
| `chay-thu/` | log với thư tụi nó gửi nhau |

## Chạy thử

Cần Python 3.10+, Node 20+, Claude Code đã đăng nhập, với Playwright:

```bash
npm install playwright && npx playwright install chromium
```

Chép `hop.py`, `doi.py`, `de_bai.txt`, `kiem_tra.mjs` vô một thư mục trống rồi chạy:

```bash
python3 hop.py        # bản 20 dòng, một con
```

```bash
python3 doi.py mot    # một con làm
```

```bash
python3 doi.py doi    # cả đội năm con
```

Thêm `KHONG_MAT=1` phía trước nếu muốn coi lúc chưa có cửa sổ. Muốn đổi việc thì sửa `de_bai.txt`, `kiem_tra.mjs` với `NHAN_VIEN` trong `doi.py`.

**Cẩn thận:** nó viết lệnh gì là máy chạy lệnh đó. Chạy trong container hay máy ảo, đừng chạy thẳng trên máy đang xài. Lệnh chạy với biến môi trường đã lọc nhưng vẫn đọc được file trên máy. Cả đội tốn hơn hai triệu token một lần.

## Mấy lần chạy ngày 31/12/2026 (cùng model, cùng đề)

| Lần | Ai làm | Có mắt | Thời gian | Token | Kết quả |
|---|---|---|---|---|---|
| `hop` (`hop.py`, 20 dòng) | một con | không | 206 giây | không đo | đậu |
| `mot1` (bản C) | một con | không | 187 giây | 62.033 | đậu |
| `mot2` (bản A) | một con | không | 529 giây | khoảng 149.000 | đậu |
| `mot3` (bản E) | một con | có | 428 giây | 237.331 | đậu |
| `doi2` (bản B) | cả đội | không | 3.083 giây | 2.154.279 | đậu, Phát chọn bản này |
| `doi1` (bản D) | cả đội | không | khoảng 72 phút | không so | đứt giữa chừng vì model lỗi, game vẫn chơi được |
| `doi3` | cả đội | có | khoảng 41 phút | không so | đứt giữa chừng vì model lỗi, game vẫn chơi được |

Mẫu nhỏ, một người chấm. Coi như một câu chuyện, đừng coi là benchmark.

Dòng `hop` là lần chạy trong video. Sau đó file `hop.py` được ngắt dòng lại cho dễ đọc (cách chạy y nguyên) và chạy lại một lần nữa: 5 vòng có lệnh, bot chấm đậu 3 màn, 122 bước.
