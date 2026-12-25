# Hanoi Memory · Bàn giao phát triển

Cập nhật ngày 26/12/2026. Bản web đối chiếu tại commit `887c1c4` trên nhánh `main`.

**[Mở bản đang chạy](https://lxmhoang.github.io/Hanoi-Memory-Web/)** · [Mã nguồn web](https://github.com/lxmhoang/Hanoi-Memory-Web)

## Đọc trước khi sửa

Mục tiêu là đi bộ góc nhìn thứ ba qua những phố quen ở Hà Nội trên Safari iPhone và MacBook. Người dùng muốn giữ tour ngõ 82 Trần Cung và dùng cảnh nháp cho phần đường mở rộng. Ưu tiên hiện tại là đi được toàn tuyến. Chỉ nâng chi tiết từng nhà khi người dùng yêu cầu. Tài liệu này ghi nhận hiện trạng, chưa giao thêm tính năng mới.

Chỉ cần repo này để sửa giao diện, nhân vật, camera và tuyến nháp. Để tiết kiệm ngữ cảnh, đọc mục liên quan bên dưới rồi mở đúng tệp. Bỏ qua các tệp nhị phân, ảnh và nội dung đầy đủ của `path.json` khi chỉ sửa điều khiển.

## Chạy trên máy

```bash
git clone https://github.com/lxmhoang/Hanoi-Memory-Web.git
cd Hanoi-Memory-Web
python3 -m http.server 8000 --bind 127.0.0.1
```

Mở [localhost](http://127.0.0.1:8000/). Trang dùng ES modules và fetch nên cần HTTP. Không cần npm, khóa API hay Blender để chạy web. GitHub Pages tự xuất bản từ thư mục gốc nhánh main. Giữ đường dẫn tài nguyên tương đối vì trang nằm dưới /Hanoi-Memory-Web/. Kiểm tra thay đổi trước khi đưa lên main.

## Những gì đã có

| Phần | Hiện trạng | Nơi sửa |
|---|---|---|
| Ngõ 82 | Tour khoảng 338 m đi vào, vòng quanh và trở về đầu ngõ. Nhiều nhà còn ước lệ. | `path.json`, `ngo00` đến `ngo07`, các mốc trong `walk.js` |
| Nhân vật | Người đội mũ đỏ, đeo ba lô, có chuyển động tay chân. Đi tới hoặc ngược theo đường cố định. Kéo để xoay camera. | `walk.js` — person, at, frame, start |
| Điều khiển | Giữ ↑/↓ hoặc W/S, nút cảm ứng, tự đi, tốc độ 1×/2×/5×, thanh vị trí và danh sách chặng. | `index.html`, `walk.js` — ui, select, jump |
| Nhà 84 | Ba ảnh render Blender trong mục Ảnh nhà 84. Mô hình chi tiết chưa ghép vào cảnh đi bộ. | Ba tệp WebP và gallery trong `walk.js` |
| Tuyến nháp | Cảnh riêng, chọn bằng nút Tuyến nháp. Đường, cây, hồ và khối nhà sinh bằng mã. | `city.js` — legs, build |
| Hiển thị | WebGL 2 mặc định. Canvas 2D tự vẽ tam giác bằng CPU khi thiếu WebGL 2, có thể chậm. Cả hai cần giải nén gzip qua DecompressionStream. | `walk.js` và `cpu.js` |

Hai cảnh chuyển bằng nút và đặt lại vị trí. Chưa có đi ngang tự do, va chạm hay chuyển cảnh liền mạch. Khi đi ngược, nhân vật quay lại nhưng camera vẫn căn theo hướng tuyến. Không nhầm việc xoay góc nhìn với đổi hướng di chuyển.

## Tuyến ngoài ngõ

Theo hành trình đi bộ người dùng cung cấp, từ đầu ngõ 82 đi Trần Cung → Nguyễn Phong Sắc → Tô Hiệu qua Nghĩa Tân → khu công viên Nghĩa Đô → Nguyễn Văn Huyên → Hoàng Quốc Việt → 3 Trần Cung. Điểm cuối gần ngã tư, chưa khép lại đến đầu ngõ 82.

[Đối chiếu năm điểm trên Google Maps](https://www.google.com/maps/dir/21.0484105,105.7901187/21.0417135,105.7947073/21.0394912,105.7970264/21.0404009,105.7972352/21.0464506,105.790247/data=!4m2!4m1!3e2). Maps có thể tính lại đường giữa các điểm.

Maps hiển thị khoảng 3,3 km. Web cộng các chặng thành 3.365 m. Mỗi dòng legs là `[x, y, tên, số_mét_đến_điểm_kế]`. Tọa độ phác tay và cự ly ghi riêng nên vận tốc nhìn thấy có thể thay đổi. Không dùng mô hình để chỉ đường. Khi thay tuyến, kiểm tra cả các điều kiện theo chỉ số trong build, phép chiếu bản đồ trong ui và hướng camera tại khúc cua.

## Khi cần sửa mô hình gốc

Nguồn Blender nằm ở [Hanoi-Memory](https://github.com/lxmhoang/Hanoi-Memory) riêng tư, mốc `8e0b25c`. Chỉ truy cập nếu được cấp quyền. Trình xem trong repo đó dùng MP4. Bản tương tác nằm ở repo web này. Không đưa dữ liệu riêng hay ảnh Street View gốc lên repo công khai.

- Dùng Python 3.11/3.12, Blender 4.3 và hướng dẫn trong README của repo Blender. Chạy `python3 build.py tour` hoặc `python3 build.py house` sau khi cài requirements. Sao lưu các chỉnh sửa tay trước khi dựng lại.
- Trong `streets/ngo-82/`, xem `tour.py`, `facades.json`, `route.json` cho tour và `house84.py`, `84.json` cho nhà 84. Cửa xếp nằm trong `assets/folding_gate.py`. Dùng chung cấu kiện, tùy biến từng lô và giữ hàm riêng cho nhà đặc biệt.
- Quá trình đóng gói sang web chưa tự động hóa trong repo. Trong thư mục build, chạy Blender theo lệnh xuất của `video.sh` để tạo `geo` bằng `engine/export.py`. Tour sinh `movieposes`. Dựng lại có thể khác bản đang chạy.
- Bản web hiện có 704.840 tam giác. Mỗi bản ghi geo gồm 15 float32 theo thứ tự ba đỉnh XYZ, pháp tuyến XYZ, màu RGB. Tọa độ tính bằng mét, Z hướng lên. Để đóng gói, làm tròn tọa độ nhân 200 thành int16 little-endian, lấy hiệu liên tiếp từng trục từ 0 trên toàn bộ các đỉnh, ghi hết X rồi Y rồi Z. Nối tiếp RGB uint8 từng tam giác. Hệ số sáng trước khi đổi màu sang byte là `clip(0.84 + 0.27 * dot(normal, [0.6,-0.25,0.78]), 0.62, 1.12)`. Nén gzip cả luồng rồi chia mỗi phần 270.000 byte. Hàm alley hiện đọc đúng 8 phần. Nếu số phần đổi, sửa bộ nạp và xóa phần dư trong bản build mới.
- `path.json` lấy mỗi 4 dòng movieposes, giữ cả dòng cuối, làm tròn 4 chữ số thập phân. Mỗi điểm là `[x, y, yaw_radian, quãng_đường_tích_lũy_m]`. Hướng tiến là `[sin(yaw), cos(yaw)]`. Kiểm tra khoảng cách tăng dần, không trùng dòng cuối. Cập nhật lưới, đường và mốc cùng nhau.

## Dựng từng nhà Việt Nam theo ảnh

**Tái sử dụng cách dựng cấu kiện. Quyết định hình dáng và bố cục riêng cho từng căn.** Hai nhà cùng dùng cửa xếp vẫn có thể khác nhau ở độ lùi, bề rộng cửa, nhịp cột, vị trí cầu thang, ban công và phần cơi nới. Chỉ thay màu hoặc đổi ngẫu nhiên loại cửa sẽ làm mất những khác biệt này.

### Quy trình cho một căn mới

1. **Xác định đúng lô.** Ghi đoạn đường, bên trái/phải theo chiều đi, thứ tự căn, số nhà nếu đọc được và hai căn giáp ranh. Ghi mã lô hiện tại kèm ảnh hoặc sơ đồ đối chiếu riêng tư. Khi chia lại lô, kiểm tra lại mã trước khi gán dữ liệu.
2. **Đọc ảnh.** Nếu có, dùng góc gần chính diện để chia các khoảng ngang và góc xiên để thấy chiều sâu. Ghi ngày, hướng nhìn và vật che khuất. Tách phần quan sát được, kích thước đo được, số ước lượng và phần chưa biết. Nếu thiếu thước chuẩn, giữ tỉ lệ tương đối và đánh dấu ước lượng. Không tự gán kích thước thật cho cửa từ một ảnh phối cảnh.
3. **Dựng khối trước.** Đặt mốc ở nền sát mặt tiền, ghi chiều rộng lô, cao độ sàn từng tầng, độ lùi và phần nhô ra theo mét. Chia từng tầng riêng. Ví dụ tầng trệt có cửa xếp lệch phải và cửa sổ bên trái, tầng trên có thể là ban công kín chạy suốt chiều ngang. Không tự sao chép nhịp tầng trệt lên trên.
4. **Chọn cách dựng.** Nếu hình dáng phù hợp với cấu kiện có sẵn, truyền kích thước, vị trí, số nhịp và vật liệu riêng. Nếu gặp lô vát, nhà có sân, tầng lệch hoặc khung sắt cơi nới, viết hàm riêng cho phần đó trong nguồn Blender. Vẫn có thể gọi lại hàm dựng cửa hay lan can bên trong. Chỉ đưa chi tiết thành cấu kiện chung khi có nhu cầu dùng lại.
5. **Đối chiếu.** Đặt camera Blender gần góc ảnh gốc. So đường mái, mép tường chung, tỉ lệ cửa, ban công và đường chân tường trước khi thêm vết ố, gỉ, dây điện, biển số. Dùng góc xiên kiểm tra phần nhô ra. Kiểm tra cả hai căn kề để phát hiện thay đổi ngoài ý muốn.
6. **Ghép vào tour.** Thay đúng mặt tiền nháp, kiểm tra không chồng mặt, hở tường, chắn đường hay xuyên camera. Đi qua từ hai hướng. Giữ bản nháp trong lịch sử Git để có thể hoàn tác. Ghi rõ mức đã hoàn thành trong Blender và trên web vì hai bản có thể khác nhau.

### Chọn mức chi tiết theo nhu cầu

Đây là thang lập kế hoạch cho từng căn. Web chưa tự đổi mức chi tiết theo khoảng cách.

| Mức | Khi nào dùng | Dấu hiệu hoàn thành |
|---|---|---|
| LOD 0 | Tuyến mới chưa khảo sát | Có khối nháp giữ chỗ, đi qua được |
| LOD 1 | Đã thấy tổng thể | Phân biệt được bề rộng, chiều cao, số tầng, mái và độ lùi |
| LOD 2 | Đã thấy mặt tiền | Cửa, cửa sổ, ban công, mái che đặt đúng nhịp từng tầng |
| LOD 3 | Căn có nét riêng | Dựng phần bất đối xứng, cơi nới, vật liệu và dấu hiệu nhận biết theo ảnh |
| LOD 4 | Điểm cần xem gần như nhà 84 | Có chi tiết cơ khí, bề mặt cũ và ảnh đối chiếu nhiều góc. Kiểm tra hiệu năng trước khi đưa lên web |

### Ví dụ thực tế và giới hạn mã hiện nay

Trong repo Blender, `streets/ngo-82/facades.json` đã có hai căn mẫu. Đây là một mục hiện dùng, với kích thước ước lượng.

```json
{
  "06-L-02": {"height_m": 9.6, "gate": "folding", "metal": "536a72", "wall": "ead9c9", "status": "estimated"}
}
```

- `06-L-02` là đoạn 06, bên trái, căn thứ hai theo chiều dựng. Đây là mã lô kỹ thuật. Trong `tour.py`, nhà thường đọc `height_m`, `metal`, `wall` và `gate` (roller, panel, bars, folding). `status` ghi nguồn tin cậy cho người đọc. Mã lô không tồn tại hoặc đã dựng riêng có thể gây lỗi kiểm tra cuối file.
- Chiều rộng, độ lùi và bố cục từng tầng chưa điều khiển được bằng JSON này. Muốn thêm, sửa cả phần đọc và dựng hình trong `tour.py`, giữ giá trị mặc định cho các căn cũ và thử thay một căn trước. Nếu chỉ có repo web, có thể sửa khối nháp ở `city.js`. Tệp này chưa đọc `facades.json`.
- Nhà 84 dùng `house84.py` gọi `assets/folding_gate.py` với dữ liệu từ `84.json`. Cửa xếp hiện có 8 khoảng và ba dải tại 0,26 m, 1,08 m, 1,89 m. Muốn thử mắt cửa hẹp hơn, đổi riêng `gate.intervals` thành 10 trong bản thử, chạy `python3 build.py house`, so góc gần và góc xiên. Thay đổi này chỉ tác động cảnh nhà 84. Cửa folding của nhà thường có đường dựng riêng.
- Bộ xuất hiện lấy hình học và màu cơ bản, bỏ qua các đối tượng ngoài MESH và FONT. Trước khi ghép nhà 84, kiểm tra các đường cong, vật liệu và chi tiết có thể mất. So bản web với ảnh Cycles để quyết định phần nào cần chuyển thành lưới hoặc dùng bản đơn giản hơn.

## Kiểm thử và việc còn mở

Đã kiểm thử cục bộ trên Chromium (cả WebGL 2 và chế độ CPU qua tham số `?cpu=1`):
- **Sửa camera xuyên tường ở khúc cua hẹp (`walk.js`):** Bổ sung lưới không gian 2D (`collider`, `camClip`) kiểm tra tia từ nhân vật tới camera; đã xác nhận không còn xuyên tường tại cả 4 khúc cua hẹp trong Ngõ 82 (98 m, 139 m Góc nhà 49, 165 m, 230 m) ở cả WebGL 2 và CPU.
- **Sửa giao diện di động (`index.html`):** Sửa lỗi `header` đè lên `aside` ở màn hình dọc 376–480 px (cỡ iPhone 12–16), mở rộng nhẹ ô chọn chặng và thêm favicon SVG nội tuyến (hết lỗi 404 `/favicon.ico`). Đã kiểm tra không chồng lấn ở 390×844, 375×667 và 844×390.
- **Sửa chi tiết điều khiển (`walk.js`):** Dừng hoạt ảnh bước chân khi chạm hai đầu tuyến (0 m / cuối tuyến), giữ nguyên góc xoay camera khi kéo thanh `#seek`, hỗ trợ phím `W`/`S` khi bật Caps Lock và tránh nhảy camera khi chạm đa điểm. Thêm `?cpu=1` để ép chạy Canvas 2D khi kiểm thử.
- **Chưa kiểm thử:** Safari trên thiết bị thật (iPhone, MacBook) và đối chiếu trực quan 3 ảnh `.webp` nhà 84 trong hộp thoại trên trình duyệt thật (trên máy cục bộ các tệp `.webp` trả về HTTP 200).

Nếu được yêu cầu tiếp tục, nên kiểm tra theo thứ tự sau.

1. Trên Safari iPhone/MacBook thật, thử dọc và ngang, giữ rồi nhả nút, xoay camera trong lối hẹp, đổi tốc độ, mở ba ảnh nhà 84 và kiểm tra độ mượt khung hình.
2. Nếu ưu tiên độ chính xác tuyến ngoài ngõ, chuẩn hóa tim đường và cự ly trong `city.js` trước khi thay khối nhà. Nếu ưu tiên hình ảnh, thử ghép riêng nhà 84 hoặc dựng các căn đầu ngõ 82 theo mục *Dựng từng nhà Việt Nam theo ảnh*. Đây là đề xuất, chưa phải công việc đã duyệt.

Sau mỗi lần phát hành, cập nhật mốc commit, phần đã thử và các giới hạn còn lại trong tệp này.
