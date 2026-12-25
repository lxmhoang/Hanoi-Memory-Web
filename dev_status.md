# Hanoi Memory · Tiến độ & Bàn giao phiên làm việc

Cập nhật ngày 26/12/2026.

- **[Mở bản đang chạy](https://lxmhoang.github.io/Hanoi-Memory-Web/)** · [Mã nguồn web](https://github.com/lxmhoang/Hanoi-Memory-Web) · [Mã nguồn Blender (riêng tư)](https://github.com/lxmhoang/Hanoi-Memory)
- **Kiến trúc, nguyên tắc dựng nhà, đóng gói web và lộ trình:** xem [GUIDE.md](GUIDE.md).

## Hiện trạng các hạng mục

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Ngõ 82 (tour 338 m) | Đang chạy | 704.840 tam giác (`ngo00..ngo07`), Frustum Culling 12×12 m giảm ~48,7% tam giác GPU trên iPhone dọc; hết xuyên tường tại 4 góc cua |
| **Phố Trần Cung (Ngõ 82 → ngã tư HQV)** | **Đã dựng LOD 2–3** | Dựng từ Google Street View bằng Blender (`Hanoi-Memory/streets/tran-cung/`), đóng gói tự động ra `trancung.json` + `trancung00` (**44.244 tam giác, 223 KB gzip**), ghép liền mạch vào đoạn đầu **Tuyến nháp** |
| Tuyến ngoài ngõ còn lại (Nguyễn Phong Sắc → 3 Trần Cung) | Tuyến nháp | Giữ nguyên khối hộp nháp trong `city.js`, nối liền mạch ngay sau ngã tư Hoàng Quốc Việt |
| Nhân vật & điều khiển | Đang chạy | Đi tới/ngược (`↑`/`↓`, `W`/`S`, nút cảm ứng), tự đi, 1×/2×/5×, xoay camera, giữ góc khi kéo `#seek`, chặn hoạt ảnh ở hai đầu tuyến |
| Giao diện di động | Đã sửa | Hết chồng lấn `header`/`aside` ở màn hình dọc 376–480 px (iPhone 12–16) |
| Nhà 84 | Có 3 ảnh render | Chưa ghép mô hình chi tiết vào cảnh đi bộ |
| Xuất Blender → web | **Đã tự động hóa** | `python3 build.py trancung --web-out ../Hanoi-Memory-Web` dùng `engine/pack_web.py` + `assets/street_kit.py` + `assets/CATALOG.md` |

## Thay đổi mới nhất (`main`)

1. **Dựng phố Trần Cung LOD 2–3 từ Google Street View (Blender → web):**
   - Trong `Hanoi-Memory`: xây thư viện cấu kiện dùng chung `assets/street_kit.py` + mục lục tiết kiệm token `assets/CATALOG.md`, bộ đóng gói tự động `engine/pack_web.py` (xuất manifest JSON + chunk gzip), và cảnh `streets/tran-cung/scene.py` + `facades.json` (41 lô nhà & điểm mốc hai bên phố: ĐH Điện Lực, #84 & miệng ngõ 82, Dolphin Mart, VinShop, Phan Long Laser, Pharmacity, Bếp Quen, Owen, Bingxue, KAFA Café 42, TPBank, A Light, Bia Hơi Hà Nội, In Ngọc Du, Gas Hồng Phát, Kim Dung, Bún Cá, Rạng Đông, cây xăng PVOIL + tòa nhà Vietcombank, góc Castrol Bike Point, vạch sang đường & đèn tín hiệu ngã tư).
   - Trong `Hanoi-Memory-Web`: thêm bộ nạp động `unpack()` theo manifest (`trancung.json` + `trancung00`), bỏ khối nháp chặng 1 trong `city.js` để ghép liền mạch phố Trần Cung vào **Tuyến nháp** (chạy chung Frustum Culling + chống xuyên tường).
2. **Tối ưu Frustum Culling WebGL 2 (`walk.js`):** Chia lưới tĩnh thành cụm `12×12 m` trong 1 VBO duy nhất, giảm ~48,7% tam giác GPU trên iPhone dọc.
3. **Sửa lỗi camera xuyên tường, mobile HUD & tách `GUIDE.md`:** Đã hoàn tất và merge ở PR #1 và PR #2.

## Kết quả kiểm thử

- **Đã kiểm thử (Chromium cục bộ, WebGL 2 và `?cpu=1`):**
  - Phố Trần Cung trong `Tuyến nháp` (`walk.js?v=5`, `city.js?v=3`): 0 lỗi console, tải `trancung.json`/`trancung00` sạch; kiểm tra trực quan tại `20 m` (ĐH Điện Lực / đầu ngõ 82), `90 m` (dãy cửa hàng / biển hiệu), `155 m` (KAFA / A Light / TPBank), `210 m` & `235 m` (PVOIL + tòa Vietcombank + Castrol + đèn tín hiệu & vạch sang đường), `290 m` (nối liền mạch sang Nguyễn Phong Sắc).
  - Chế độ CPU (`?cpu=1`) tại `235 m` phố Trần Cung hiển thị sạch, 0 lỗi.
- **Chưa kiểm thử:**
  - Safari trên iPhone/MacBook thật.

## Việc còn mở

1. Kiểm tra bản đã deploy trên Safari iPhone/MacBook thật (Ngõ 82 và đoạn phố Trần Cung mới trong Tuyến nháp).
2. Tiếp tục dựng các chặng tiếp theo (Nguyễn Phong Sắc, Tô Hiệu – Nghĩa Tân, Công viên Nghĩa Đô, Nguyễn Văn Huyên, Hoàng Quốc Việt) hoặc nâng cấp 10 căn đầu ngõ 82 theo [GUIDE.md](GUIDE.md) khi chủ dự án yêu cầu.
