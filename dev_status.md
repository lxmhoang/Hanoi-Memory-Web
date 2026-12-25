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
| **30 m đầu Trần Cung (3D Cycles Bake)** | **Đã dựng & deploy** | Dựng từ 12 ảnh Google Street View nhiều góc (`Hanoi-Memory/streets/tran-cung/segment30m.py`), bake **2 atlas Cycles `2048×2048`** + tách riêng 22 biển chữ 3D nét căng + kính phản chiếu → `trancung30m.glb` (**4,4 MB**) chạy bằng Three.js tại [trancung30m.html](trancung30m.html) |
| **Nhà 84 (3D Cycles Bake)** | **Đã có bản 3D tương tác** | Bake ánh sáng/bóng đổ/vật liệu Cycles (`2048×2048`) từ `TranCung84.blend` qua `engine/bake_glb.py` → `nha84.glb` (`9,5 MB`) chạy bằng **Three.js** tại [nha84.html](nha84.html) (4 góc máy + nút *So ảnh Cycles* + xoay 360°) |
| Xuất Blender → web | **Đã tự động hóa** | `segment30m.py` / `bake_glb.py` (Cycles bake → `.glb`) và `build.py trancung --web-out ...` (lưới màu phẳng) |

## Thay đổi mới nhất (`main`)

1. **30 m đầu phố Trần Cung theo hướng Cycles Bake → `.glb` + Three.js (`trancung30m.html`, `trancung30m.glb`, `streets/tran-cung/segment30m.py`):**
   - Thu thập 12 ảnh Google Street View nhiều góc (chính diện + góc xiên trái/phải + hướng dọc phố) cho đúng 30 m đầu Trần Cung.
   - Dựng chi tiết hai bên phố bằng vật liệu Cycles PBR (vôi cũ ẩm mốc, vỉa hè gạch đỏ, nhựa đường cũ, tôn rêu, cửa xếp, cột điện + dây võng, cây phân cành, hàng cọ, xe máy, ô trà đá):
     - **Bờ Đông:** `NHẬT MOTOR (72)`, nhà 1 tầng `OI CÔNG`, `70 PHÒNG KHÁM CHUYÊN KHOA MẮT`, `68 Bim's Hair`, `66 Shell sửa xe`, `VÀNG BẠC NGỌC CHIẾN` (cửa xếp), `64 GIÀY VIỆT` & `viettel`.
     - **Bờ Tây:** cổng khu ĐH Điện Lực + **Trạm Biến Áp** & 2 tủ điện đế gạch đỏ, hàng rào tôn xanh, **Viện KHCN Xây Dựng (IBST)** + hàng cọ + cột sọc đỏ-trắng `PHỐ TRẦN CUNG` + quán trà đá ô xanh & ghế nhựa.
   - Bake 2 atlas `2048×2048` (`AgX - Medium High Contrast`) + giữ riêng 22 biển chữ 3D tiếng Việt nét căng (không bị nhòe texture) + nền trời mù sáng Hà Nội → `trancung30m.glb` (`4,4 MB`).
   - Thêm trang [trancung30m.html](trancung30m.html) (đi bộ 0–30 m bằng `↑`/`↓`, `W`/`S`, tự đi, thanh kéo, 4 góc máy cài sẵn + xoay 360°) và nút **Trần Cung 30m (3D)** trên trang chính.
2. **Nhà 84 3D Cycles Bake (`nha84.html`, `nha84.glb`, `engine/bake_glb.py`):** Đã merge ở PR #5.
3. **Phố Trần Cung toàn tuyến bản màu phẳng, Frustum Culling, sửa camera xuyên tường & mobile HUD:** Đã merge ở PR #1–#4.

## Kết quả kiểm thử

- **Đã kiểm thử (Chromium cục bộ):**
  - `trancung30m.html` (`1280×800`): 0 lỗi console, tải `trancung30m.glb` (`4,4 MB`) sạch; kiểm tra trực quan cả 4 góc máy (`Nhật Motor`, `70 Mắt / 68 Hair`, `64 Giày Việt / Viettel`, `Viện KHCN XD`), chữ 3D sắc nét đúng chiều, bóng đổ mềm và nút `Tự đi` hoạt động mượt.
- **Chưa kiểm thử:**
  - Safari trên iPhone/MacBook thật.

## Việc còn mở

1. Kiểm tra bản đã deploy trên Safari iPhone/MacBook thật (Ngõ 82 và đoạn phố Trần Cung mới trong Tuyến nháp).
2. Tiếp tục dựng các chặng tiếp theo (Nguyễn Phong Sắc, Tô Hiệu – Nghĩa Tân, Công viên Nghĩa Đô, Nguyễn Văn Huyên, Hoàng Quốc Việt) hoặc nâng cấp 10 căn đầu ngõ 82 theo [GUIDE.md](GUIDE.md) khi chủ dự án yêu cầu.
