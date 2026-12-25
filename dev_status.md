# Hanoi Memory · Tiến độ & Bàn giao phiên làm việc

Cập nhật ngày 26/12/2026.

- **[Mở bản đang chạy](https://lxmhoang.github.io/Hanoi-Memory-Web/)** · [Mã nguồn web](https://github.com/lxmhoang/Hanoi-Memory-Web) · [Mã nguồn Blender (riêng tư)](https://github.com/lxmhoang/Hanoi-Memory)
- **Kiến trúc, nguyên tắc dựng nhà, đóng gói web và lộ trình:** xem [GUIDE.md](GUIDE.md).

## Hiện trạng các hạng mục

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Ngõ 82 (tour 338 m) | Đang chạy | 704.840 tam giác (`ngo00..ngo07`), Frustum Culling 12×12 m giảm ~48,7% tam giác GPU trên iPhone dọc; hết xuyên tường tại 4 góc cua |
| **Phố Trần Cung (Ngõ 82 → ngã tư HQV)** | **Đã dựng LOD 2–3 chuẩn `tour.py`** | Dựng từ 15 ảnh Google Street View bằng Blender (`Hanoi-Memory/streets/tran-cung/`), lòng đường 9,6 m thực tế, chữ 3D tiếng Việt trên biển hiệu, cây phân cành lá tự nhiên, hàng cọ ĐH Điện Lực, dây điện võng, xe máy đỗ vỉa hè, sạp hoa quả; đóng gói tự động `trancung.json` + `trancung00..03` (**132.738 tam giác, 973 KB gzip**), ghép liền mạch vào đầu **Tuyến nháp** |
| Tuyến ngoài ngõ còn lại (Nguyễn Phong Sắc → 3 Trần Cung) | Tuyến nháp | Giữ nguyên khối hộp nháp trong `city.js`, nối liền mạch ngay sau ngã tư Hoàng Quốc Việt |
| Nhân vật & điều khiển | Đang chạy | Đi tới/ngược (`↑`/`↓`, `W`/`S`, nút cảm ứng), tự đi, 1×/2×/5×, xoay camera, giữ góc khi kéo `#seek`, chặn hoạt ảnh ở hai đầu tuyến |
| Giao diện di động | Đã sửa | Hết chồng lấn `header`/`aside` ở màn hình dọc 376–480 px (iPhone 12–16) |
| Nhà 84 | Có 3 ảnh render | Chưa ghép mô hình chi tiết vào cảnh đi bộ |
| Xuất Blender → web | **Đã tự động hóa** | `python3 build.py trancung --web-out ../Hanoi-Memory-Web` dùng `engine/pack_web.py` + `assets/street_kit.py` + `assets/CATALOG.md` |

## Thay đổi mới nhất (`main`)

1. **Dựng lại phố Trần Cung chuẩn `tour.py` từ 15 ảnh Google Street View (Blender → web):**
   - Thu hẹp lòng đường về đúng thực tế **9,6 m** (+ vỉa hè 2,6 m mỗi bên), bỏ cây hộp vuông bằng cây phân cành lá tự nhiên & hàng cọ ĐH Điện Lực, thêm dây điện đen võng trên cột bê tông, xe máy đỗ vỉa hè, cờ đỏ, tường cũ loang, ô trà đá & sạp hoa quả.
   - Bổ sung **chữ 3D tiếng Việt (`FONT`)** trên từng biển hiệu thật dọc hai bên phố: `84 TRẦN CUNG`, `ĐẠI HỌC ĐIỆN LỰC`, `CƠM NGON`, `DOLPHIN MART`, `TẠP HÓA ĐỒNG CỎ XANH / VinShop`, `PHAN LONG LASER`, `NHÀ THUỐC Pharmacity`, `BẾP QUEN`, `OWEN • VNXK`, `BINGXUE`, `KAFA Café`, `TPBank`, `ĐÌNH HIỆU • A LIGHT`, `BIA HƠI HÀ NỘI`, `IN NGỌC DU`, `GAS HỒNG PHÁT`, `PHILIPS • NGỌC HOA`, `ĐỨC HUY`, `VÀNG BẠC KIM DUNG`, `NGUYỄN HUỆ`, `BÚN CÁ - BÁNH ĐA CÁ`, `RẠNG ĐÔNG`, `PVOIL`, `Vietcombank`, `TẠP HÓA • TRÀ ĐÁ`, `TRUNG TÂM XỔ SỐ TỰ CHỌN`, `THIÊN PHÚ`, `Castrol Bike Point`.
   - Đóng gói tự động ra `trancung.json` + 4 tệp `trancung00..03` (**132.738 tam giác, 973 KB gzip**), nạp động trong `walk.js?v=6`.
2. **Tối ưu Frustum Culling WebGL 2 (`walk.js`):** Chia lưới tĩnh thành cụm `12×12 m` trong 1 VBO duy nhất, giảm ~48,7% tam giác GPU trên iPhone dọc.
3. **Sửa lỗi camera xuyên tường, mobile HUD & tách `GUIDE.md`:** Đã hoàn tất và merge ở PR #1 và PR #2.

## Kết quả kiểm thử

- **Đã kiểm thử (Chromium cục bộ, WebGL 2):**
  - Phố Trần Cung bản nâng cấp (`walk.js?v=6`, `trancung.json?v=2`): 0 lỗi console; kiểm tra trực quan tại `22 m` (ĐH Điện Lực & đầu ngõ 82), `70 m` (Pharmacity / Bếp Quen / Phan Long Laser), `120 m` (KAFA Café / TPBank / Đình Hiệu), `215 m` hướng thẳng & xoay phải 35° (PVOIL / Vietcombank / Rạng Đông / Xổ Số / Thiên Phú / Castrol Bike Point). Đã sửa xong lỗi nghiêng mái hiên, tăng độ dày tán lá và làm sâu mặt tiền cửa hàng mở.
- **Chưa kiểm thử:**
  - Safari trên iPhone/MacBook thật.

## Việc còn mở

1. Kiểm tra bản đã deploy trên Safari iPhone/MacBook thật (Ngõ 82 và đoạn phố Trần Cung mới trong Tuyến nháp).
2. Tiếp tục dựng các chặng tiếp theo (Nguyễn Phong Sắc, Tô Hiệu – Nghĩa Tân, Công viên Nghĩa Đô, Nguyễn Văn Huyên, Hoàng Quốc Việt) hoặc nâng cấp 10 căn đầu ngõ 82 theo [GUIDE.md](GUIDE.md) khi chủ dự án yêu cầu.
