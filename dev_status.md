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
| **30 m đầu Trần Cung (3D Cycles Bake)** | **Đã dựng & deploy** | Dựng từ 12 ảnh Google Street View nhiều góc (`Hanoi-Memory/streets/tran-cung/segment30m.py`), bake **2 atlas Cycles `2048×2048`** + tách riêng biển chữ 3D nét căng + kính phản chiếu → `trancung30m.glb` (**5,3 MB**) chạy bằng Three.js tại [trancung30m.html](trancung30m.html) kèm nhân vật góc nhìn thứ ba |
| **Nhà 84 (3D Cycles Bake)** | **Đã có bản 3D tương tác** | Bake ánh sáng/bóng đổ/vật liệu Cycles (`2048×2048`) từ `TranCung84.blend` qua `engine/bake_glb.py` → `nha84.glb` (`9,5 MB`) chạy bằng **Three.js** tại [nha84.html](nha84.html) (4 góc máy + nút *So ảnh Cycles* + xoay 360°) |
| Xuất Blender → web | **Đã tự động hóa** | `segment30m.py` / `bake_glb.py` (Cycles bake → `.glb`) và `build.py trancung --web-out ...` (lưới màu phẳng) |

## Thay đổi mới nhất (`main`)

1. **Tinh chỉnh sát ảnh thật cho cụm `70 Phòng Khám Chuyên Khoa Mắt` & `68 Buns Hair` + thêm nhân vật góc nhìn thứ ba (`trancung30m.html`, `trancung30m.glb`, `segment30m.py`):**
   - Giảm nhiễu đá hoa cương trên tường/biển hiệu, làm mỏng biển hiệu (`6 cm`), phóng to chữ kín bề ngang biển `70 PHÒNG KHÁM CHUYÊN KHOA MẮT` (đủ logo `70`, bác sĩ, giấy phép, giờ khám, 2 chao đèn cổ ngỗng), thêm **cột sắt mảnh hơi nghiêng** và **sạp hoa tươi đầy màu sắc** trước cửa cuốn.
   - Sửa chuẩn **`68 Buns Hair`** kèm **biểu tượng kéo bạc 3D ở giữa**, cửa kính khung nhôm trắng sáng, dãy cờ đỏ nhỏ dưới mép biển, cột viền xanh bên phải; dời cột bê tông sang ranh giới nhà 68/66 và làm dày bó dây điện trên cao.
   - Bổ sung lại **nhân vật đội mũ đỏ, đeo ba lô** (vung tay chân khi đi tới/quay đầu khi đi ngược) vào `trancung30m.html`.
2. **30 m đầu Trần Cung Cycles Bake, Nhà 84 3D Cycles Bake, Frustum Culling & sửa lỗi giao diện:** Đã hoàn tất và merge ở PR #1–#7.

## Kết quả kiểm thử

- **Đã kiểm thử (Chromium cục bộ):**
  - `trancung30m.html` (`1280×800`, `trancung30m.glb?v=2`, `5,3 MB`): 0 lỗi console; đối chiếu trực diện 2 căn `70 Phòng Khám Chuyên Khoa Mắt` (sạp hoa tươi, cột sắt mảnh, chữ rõ đủ dòng) và `68 Buns Hair` (cây kéo 3D, cửa nhôm kính trắng, cờ dây đỏ) cùng nhân vật đi bộ góc nhìn thứ ba mượt mà.
- **Chưa kiểm thử:**
  - Safari trên iPhone/MacBook thật.

## Việc còn mở

1. Kiểm tra bản đã deploy trên Safari iPhone/MacBook thật (Ngõ 82 và đoạn phố Trần Cung mới trong Tuyến nháp).
2. Tiếp tục dựng các chặng tiếp theo (Nguyễn Phong Sắc, Tô Hiệu – Nghĩa Tân, Công viên Nghĩa Đô, Nguyễn Văn Huyên, Hoàng Quốc Việt) hoặc nâng cấp 10 căn đầu ngõ 82 theo [GUIDE.md](GUIDE.md) khi chủ dự án yêu cầu.
