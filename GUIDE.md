# Hanoi Memory · Kiến trúc, Nguyên tắc & Hướng dẫn phát triển

Tài liệu này tập hợp các nguyên tắc, cấu trúc và quy trình dùng đi dùng lại cho dự án **Hanoi Memory**. Để xem tiến độ hiện tại và bàn giao phiên làm việc, đọc [dev_status.md](dev_status.md).

## 1. Mục tiêu & phạm vi hai repo

Mục tiêu là đi bộ góc nhìn thứ ba qua những phố quen ở Hà Nội trên Safari iPhone và MacBook, sao cho khi đi qua một căn nhà có thể nhận ra ngay dù chưa thấy biển số.

- **[Hanoi-Memory-Web](https://github.com/lxmhoang/Hanoi-Memory-Web)** (công khai): trình xem 3D tương tác trên web, nhân vật, điều khiển, tuyến nháp và dữ liệu lưới đã đóng gói. Chỉ cần repo này khi sửa giao diện, camera, điều khiển hoặc tuyến nháp.
- **[Hanoi-Memory](https://github.com/lxmhoang/Hanoi-Memory)** (riêng tư): mã nguồn dựng hình Blender (`engine/`, `assets/`, `materials/`, `streets/`, `references/`, `viewer/`, `tests/`). Chỉ truy cập khi được cấp quyền.
- **Bảo mật dữ liệu:** Không đưa dữ liệu riêng tư hay ảnh Street View gốc lên repo công khai.
- **Tiết kiệm ngữ cảnh:** Mở đúng tệp cần sửa; bỏ qua các tệp nhị phân (`ngo00..ngo07`), ảnh `.webp` và toàn bộ nội dung `path.json` khi chỉ sửa điều khiển/giao diện.

## 2. Chạy trên máy & xuất bản

```bash
git clone https://github.com/lxmhoang/Hanoi-Memory-Web.git
cd Hanoi-Memory-Web
python3 -m http.server 8000 --bind 127.0.0.1
```

- Mở `http://127.0.0.1:8000/` (WebGL 2 mặc định) hoặc `http://127.0.0.1:8000/?cpu=1` (ép chế độ Canvas 2D CPU để kiểm thử).
- Trang dùng ES modules và `fetch` nên cần chạy qua HTTP. Không cần `npm`, khóa API hay Blender để chạy web.
- GitHub Pages tự xuất bản từ thư mục gốc nhánh `main`. Luôn giữ đường dẫn tài nguyên tương đối vì trang nằm dưới `/Hanoi-Memory-Web/`. Kiểm tra thay đổi trước khi đưa lên `main`.

## 3. Cấu trúc mã nguồn web

| Tệp | Vai trò |
|---|---|
| `index.html` | Bố cục HUD, responsive desktop/mobile, dialog ảnh nhà 84 |
| `walk.js` | Vòng lặp 3D WebGL 2, nhân vật (`person`), đường đi (`at`), camera & chống xuyên tường (`collider`, `camClip`), điều khiển, bản đồ nhỏ (`ui`) |
| `city.js` | Tuyến ngoài ngõ dạng khối nháp (`legs`, `build`) |
| `cpu.js` | Bộ vẽ tam giác phần mềm bằng Canvas 2D khi thiết bị thiếu WebGL 2 (hoặc truyền `?cpu=1`) |
| `path.json`, `ngo00`–`ngo07` | Đường camera và lưới 3D đã nén của tour Ngõ 82 |
| `Nha84_1.webp`, `GocXien84.webp`, `ChiTietCua84.webp` | Ba ảnh render Blender cận cảnh nhà 84 |

Lưu ý hành vi hiện tại:
- Hai cảnh (`Ngõ 82` và `Tuyến nháp`) chuyển bằng nút và đặt lại vị trí. Chưa có đi ngang tự do hay chuyển cảnh liền mạch.
- Khi đi ngược, nhân vật quay đầu nhưng camera vẫn căn theo hướng tuyến; không nhầm xoay góc nhìn với đổi hướng di chuyển.

## 4. Tuyến ngoài ngõ (3,3 km)

Hành trình đi bộ: đầu ngõ 82 → Trần Cung → Nguyễn Phong Sắc → Tô Hiệu (Nghĩa Tân) → khu công viên Nghĩa Đô → Nguyễn Văn Huyên → Hoàng Quốc Việt → 3 Trần Cung (điểm cuối gần ngã tư, chưa khép kín về đầu ngõ 82).

- [Đối chiếu năm điểm trên Google Maps](https://www.google.com/maps/dir/21.0484105,105.7901187/21.0417135,105.7947073/21.0394912,105.7970264/21.0404009,105.7972352/21.0464506,105.790247/data=!4m2!4m1!3e2) (~3,3 km; web cộng các chặng thành 3.365 m).
- Mỗi phần tử `legs` trong `city.js` là `[x, y, tên, số_mét_đến_điểm_kế]`. Tọa độ phác tay và cự ly ghi riêng nên vận tốc nhìn thấy có thể khác giữa các đoạn. Không dùng mô hình để chỉ đường.
- Khi sửa tuyến trong `city.js`, kiểm tra đồng thời: điều kiện theo chỉ số trong `build`, phép chiếu bản đồ nhỏ trong `ui` (`walk.js`) và hướng camera tại các khúc cua.
- Về dữ liệu 3D: hiện các chặng trong `city.js` dựng chung vào một buffer nháp; khi nâng cấp sang mô hình chi tiết thật sẽ tách file lưới riêng và tải dần theo từng chặng sẵn có.

## 5. Mô hình Blender & đóng gói sang web

- Trong repo riêng tư `Hanoi-Memory`: dùng Python 3.11/3.12, Blender 4.3, chạy `python3 build.py tour` hoặc `python3 build.py house` sau khi cài requirements. Sao lưu chỉnh sửa tay trước khi dựng lại.
- Trong `streets/ngo-82/`: `tour.py`, `facades.json`, `route.json` cho tour; `house84.py`, `84.json` cho nhà 84; cửa xếp ở `assets/folding_gate.py`.
- Xuất lưới: chạy Blender theo lệnh xuất của `video.sh` để tạo `geo` bằng `engine/export.py` (tour sinh thêm `movieposes`). Bộ xuất hiện lấy hình học và màu cơ bản, bỏ qua đối tượng ngoài `MESH` và `FONT`.
- Định dạng gói web hiện tại (`ngo00..ngo07`):
  - Mỗi bản ghi `geo` gồm 15 `float32`: 3 đỉnh XYZ, pháp tuyến XYZ, màu RGB (đơn vị mét, Z hướng lên).
  - Đóng gói: làm tròn tọa độ `× 200` thành `int16` little-endian, lấy hiệu liên tiếp từng trục từ `0` trên toàn bộ đỉnh (ghi hết X → Y → Z), nối tiếp RGB `uint8` từng tam giác. Hệ số sáng trước khi đổi byte: `clip(0.84 + 0.27 * dot(normal, [0.6, -0.25, 0.78]), 0.62, 1.12)`.
  - Nén gzip cả luồng rồi chia mỗi phần `270.000` byte. Hàm `alley()` hiện đọc cứng 8 phần — **định hướng ưu tiên là tự động hóa bước đóng gói và bỏ giới hạn cứng số phần (đọc từ manifest)**.
- `path.json`: lấy mỗi 4 dòng `movieposes`, giữ dòng cuối, làm tròn 4 chữ số thập phân. Mỗi điểm là `[x, y, yaw_radian, quãng_đường_tích_lũy_m]`, hướng tiến `[sin(yaw), cos(yaw)]`. Kiểm tra khoảng cách tăng dần, không trùng dòng cuối; luôn cập nhật lưới, đường và mốc cùng nhau.

## 6. Dựng từng nhà Việt Nam theo ảnh & tái sử dụng cấu kiện

**Nguyên tắc cốt lõi:** *Tái sử dụng cách dựng cấu kiện; quyết định hình dáng và bố cục riêng cho từng căn.* Hai nhà cùng dùng cửa xếp vẫn khác nhau ở độ lùi, bề rộng cửa, nhịp cột, ban công và phần cơi nới.

### Kiến trúc 3 tầng cấu kiện

1. **Tầng 1 — Cấu kiện dùng chung (gần như nguyên vẹn):** điều hòa, bồn nước, anten, cột điện, công tơ, gạch/ngói/tôn, xe máy, chậu cây.
2. **Tầng 2 — Cấu kiện tham số hóa:** cùng thuật toán nhưng tùy biến kích thước, số nhịp, màu sơn, độ mở, độ cũ (ví dụ `assets/folding_gate.py` cho cửa xếp; tương tự với ban công, lan can, cửa sổ, mái hiên).
3. **Tầng 3 — Kiến trúc riêng từng căn:** chiều rộng lô, tỉ lệ từng tầng, độ lùi, vị trí cửa, phần cơi nới, bất đối xứng, biển hiệu/số nhà, vết tích thời gian và hàm dựng riêng cho chi tiết đặc biệt.

### 3 nguyên tắc tiết kiệm token khi xây và dùng thư viện

1. **Giữ 1 file mục lục ngắn duy nhất (`assets/CATALOG.md` hoặc `assets/manifest.json`):** liệt kê tên cấu kiện, tham số, giá trị mặc định và ví dụ 1 dòng (~1–2 KB) để agent đọc mục lục thay vì mở hàng chục file `.py`.
2. **Quy tắc 2–3 lần (tránh khái quát hóa quá sớm):** lần đầu gặp chi tiết lạ thì viết thẳng vào hàm riêng của căn đó; chỉ tách vào `assets/` khi gặp lại ở căn thứ 2–3.
3. **Giá trị mặc định chuẩn Hà Nội:** cấu kiện có sẵn thông số mặc định hợp lý (ví dụ cửa xếp cao `2,7 m`, 8 khoảng, màu ghi, mở `0%`) để dữ liệu mỗi căn chỉ cần ghi phần *khác mặc định* (~20–50 dòng JSON thay vì hàng trăm dòng Python).

### Quy trình 6 bước cho một căn mới

1. **Xác định đúng lô:** ghi đoạn đường, trái/phải theo chiều đi, thứ tự căn, số nhà và hai căn giáp ranh; đối chiếu mã lô kỹ thuật (ví dụ `06-L-02`).
2. **Đọc ảnh:** dùng ảnh chính diện chia nhịp ngang và góc xiên xem chiều sâu; tách rõ phần quan sát được, đo được, ước lượng và chưa biết. Không tự suy kích thước thật từ một ảnh phối cảnh thiếu thước chuẩn.
3. **Dựng khối trước:** đặt mốc ở nền sát mặt tiền; ghi chiều rộng lô, cao độ sàn từng tầng, độ lùi, phần nhô ra. Tách từng tầng riêng, không sao chép nhịp tầng trệt lên trên.
4. **Chọn cách dựng:** dùng cấu kiện có sẵn với tham số riêng khi phù hợp; viết hàm riêng trong nguồn Blender cho lô vát, sân, tầng lệch hoặc khung sắt cơi nới.
5. **Đối chiếu:** đặt camera Blender gần góc ảnh gốc để so đường mái, mép tường chung, tỉ lệ cửa, ban công và đường chân tường trước khi thêm chi tiết nhỏ; kiểm tra cả hai căn kề.
6. **Ghép vào tour:** thay đúng mặt tiền nháp, kiểm tra không chồng mặt, hở tường, chắn đường hay xuyên camera khi đi hai chiều; ghi rõ mức hoàn thành trong Blender và trên web.

### Schema dữ liệu từng căn & nâng cấp

Hiện `streets/ngo-82/facades.json` mới đọc 4 trường phẳng (`height_m`, `gate`, `metal`, `wall`):

```json
{
  "06-L-02": {"height_m": 9.6, "gate": "folding", "metal": "536a72", "wall": "ead9c9", "status": "estimated"}
}
```

Định hướng nâng cấp trước khi dựng 10 căn đầu ngõ 82: mở rộng schema hỗ trợ `width_m`, `setback_m`, danh sách `floors` riêng từng tầng và móc hàm `custom` cho phần cơi nới/dị biệt, vẫn giữ giá trị mặc định tương thích ngược cho các căn cũ.

### Thang mức chi tiết (LOD) & ngân sách tam giác trên web

| Mức | Khi nào dùng | Dấu hiệu hoàn thành | Ngân sách tham khảo trên web |
|---|---|---|---|
| LOD 0 | Tuyến mới chưa khảo sát | Khối nháp giữ chỗ, đi qua được | < 200 tam giác/căn |
| LOD 1 | Đã thấy tổng thể | Đúng bề rộng, chiều cao, số tầng, mái, độ lùi | ~300–1.000 tam giác/căn |
| LOD 2 | Đã thấy mặt tiền | Cửa, cửa sổ, ban công, mái che đúng nhịp từng tầng | ~2.000–5.000 tam giác/căn |
| LOD 3 | Căn có nét riêng | Đủ bất đối xứng, cơi nới, vật liệu, dấu hiệu nhận biết | ~8.000–15.000 tam giác/căn |
| LOD 4 | Điểm nhấn cần xem gần (như nhà 84) | Chi tiết cơ khí, bề mặt cũ, nhiều góc đối chiếu | Chỉ dùng cho ảnh cận cảnh hoặc nạp riêng khi ở gần |

*Lưu ý:* Các chi tiết cơ khí siêu nhỏ (bản lề, ổ khóa, tay nắm) giữ cho render cận cảnh/LOD 4; không nhồi vào lưới đi bộ cả phố để tránh quá tải RAM trên Safari iPhone.

## 7. Nguyên tắc hiệu năng trên trình duyệt & Safari iPhone

Hiện tại WebGL 2 trong `walk.js` tải và vẽ toàn bộ 704.840 tam giác của Ngõ 82 trong một lệnh `drawArrays` (~50 MB RAM sau giải nén). Khi mở rộng chi tiết và chiều dài tuyến, áp dụng dần 3 kỹ thuật:

1. **Frustum Culling:** chia phố thành các cụm ~20–30 m có hộp bao (*bounding box*), mỗi khung hình chỉ vẽ cụm nằm trong góc nhìn và tầm sương mù (~100 m) để giảm tải GPU.
2. **Tải dần theo đoạn / chặng (Streaming):** tách file lưới theo từng đoạn hoặc chặng có sẵn, chỉ nạp đoạn gần nhân vật và giải phóng đoạn đã đi xa để giảm RAM và chống sập tab trên iPhone.
3. **LOD theo khoảng cách & Instancing:** nhà ở xa hiện khối đơn giản (LOD 1–2), lại gần mới chuyển bản chi tiết (LOD 3–4); cấu kiện lặp nhiều dùng *instancing*.

## 8. Lộ trình tổng thể

| Giai đoạn | Nội dung chính |
|---|---|
| 1 | Hoàn thiện kiến trúc phần mềm, tự động hóa xuất Blender → web (manifest động), nâng schema `facades.json` theo tầng và lập mục lục thư viện cấu kiện (`assets/CATALOG.md`) |
| 2 | Dựng chi tiết **10 căn đầu ngõ 82** làm bài đo thực tế khả năng tái sử dụng, mức tiết kiệm token và ngân sách tam giác trên Safari iPhone |
| 3 | Hoàn thiện toàn bộ ngõ 82 (kết hợp Frustum Culling / chia cụm nếu cần) |
| 4 | Mở rộng sang tuyến 3,3 km (Trần Cung, Nguyễn Phong Sắc, Nghĩa Tân, Công viên Nghĩa Đô, Nguyễn Văn Huyên, Hoàng Quốc Việt) theo từng chặng tải dần |
| 5 | Bổ sung con người, phương tiện, âm thanh và thời tiết |
