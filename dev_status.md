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
| **Nhà 84 (3D Cycles Bake)** | **Đã có bản 3D tương tác** | Bake ánh sáng/bóng đổ/vật liệu Cycles (`2048×2048`) từ `TranCung84.blend` qua `engine/bake_glb.py` → `nha84.glb` (`9,5 MB`) chạy bằng **Three.js** tại [nha84.html](nha84.html) (4 góc máy + nút *So ảnh Cycles* + xoay 360°) |
| Xuất Blender → web | **Đã tự động hóa** | `python3 build.py trancung --web-out ../Hanoi-Memory-Web` (lưới màu phẳng) và `engine/bake_glb.py` (Cycles bake → `.glb`) |

## Thay đổi mới nhất (`main`)

1. **Thử nghiệm Cycles Bake → `.glb` + Three.js cho Nhà 84 (`nha84.html`, `nha84.glb`, `engine/bake_glb.py`):**
   - Trong `Hanoi-Memory`: thêm `engine/bake_glb.py` tự động gộp hình học, tách kính phản chiếu riêng, Smart UV unwrap, bake `COMBINED` trong Blender Cycles (`2048×2048`, 32 samples, giữ nguyên tone mapping `AgX - Medium High Contrast`) và xuất `nha84.glb`.
   - Trong `Hanoi-Memory-Web`: thêm trang [nha84.html](nha84.html) dùng Three.js (`OrbitControls` + `GLTFLoader`) với 4 góc máy đối chiếu (`Mặt tiền`, `Góc xiên`, `Cận cảnh cửa xếp`, `Toàn cảnh`), nút **So ảnh Cycles** và nút **Nhà 84 (3D)** trên thanh đầu trang chính.
2. **Dựng lại phố Trần Cung chuẩn `tour.py` từ 15 ảnh Google Street View (Blender → web):**
   - Thu hẹp lòng đường về đúng thực tế **9,6 m** (+ vỉa hè 2,6 m mỗi bên), chữ 3D tiếng Việt (`FONT`) trên từng biển hiệu thật, cây phân cành lá tự nhiên, hàng cọ ĐH Điện Lực, bó dây điện võng, xe máy đỗ vỉa hè, sạp hoa quả; đóng gói tự động `trancung.json` + `trancung00..03` (**132.738 tam giác, 973 KB gzip**).
3. **Tối ưu Frustum Culling WebGL 2, sửa camera xuyên tường, mobile HUD & tách `GUIDE.md`:** Đã hoàn tất và merge ở PR #1–#4.

## Kết quả kiểm thử

- **Đã kiểm thử (Chromium cục bộ):**
  - `nha84.html` (`1280×800`): tải `nha84.glb` sạch, kiểm tra trực quan 3 góc máy (`Mặt tiền`, `Góc xiên`, `Cận cảnh cửa xếp`) và kéo xoay 360° mượt mà; thấy rõ cửa xếp, biển `84 TRẦN CUNG`, bồn nước xanh, cửa gỗ, rêu mốc và bóng đổ mềm.
  - Trang chính `index.html` ở `390×844`: cả 4 nút (`Ngõ 82`, `Tuyến nháp`, `Ảnh nhà 84`, `Nhà 84 (3D)`) gọn trong `header`, không chồng lấn `aside`.
- **Chưa kiểm thử:**
  - Safari trên iPhone/MacBook thật.

## Việc còn mở

1. Kiểm tra bản đã deploy trên Safari iPhone/MacBook thật (Ngõ 82 và đoạn phố Trần Cung mới trong Tuyến nháp).
2. Tiếp tục dựng các chặng tiếp theo (Nguyễn Phong Sắc, Tô Hiệu – Nghĩa Tân, Công viên Nghĩa Đô, Nguyễn Văn Huyên, Hoàng Quốc Việt) hoặc nâng cấp 10 căn đầu ngõ 82 theo [GUIDE.md](GUIDE.md) khi chủ dự án yêu cầu.
