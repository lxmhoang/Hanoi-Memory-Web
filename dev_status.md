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

## Kiểm thử và việc còn mở

Trên trang công khai đã thấy nhân vật trong ngõ bằng CPU, xác nhận Tự đi tăng quãng đường, chuyển đến Tô Hiệu ở 770 m và Hoàng Quốc Việt ở 2.582 m rồi trở về đầu ngõ. Chưa xác nhận WebGL 2 trên thiết bị thật hoặc Safari iPhone/MacBook.

Nếu được yêu cầu tiếp tục, nên kiểm tra theo thứ tự sau.

1. Trên Safari, thử dọc và ngang, giữ rồi nhả nút, xoay camera, đổi tốc độ, mở ba ảnh nhà 84. Xem có mất khung hình hoặc camera xuyên tường ở lối hẹp không.
2. Kéo thanh vị trí qua các khúc cua và hai đầu mỗi tuyến. Kiểm tra người, bản đồ và số mét đồng bộ. Kiểm tra cả WebGL 2 và CPU trước khi phát hành.
3. Nếu ưu tiên độ chính xác, chuẩn hóa tim đường và cự ly trước khi thay khối nhà. Nếu ưu tiên hình ảnh, thử ghép riêng nhà 84, kiểm tra hướng, tỉ lệ và loại mặt tiền cũ bị trùng. Đây là đề xuất, chưa phải công việc đã duyệt.

Sau mỗi lần phát hành, cập nhật mốc commit, phần đã thử và các giới hạn còn lại trong tệp này.
