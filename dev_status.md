# Hanoi Memory · Tiến độ & Bàn giao phiên làm việc

Cập nhật ngày 26/12/2026.

- **[Mở bản đang chạy](https://lxmhoang.github.io/Hanoi-Memory-Web/)** · [Mã nguồn web](https://github.com/lxmhoang/Hanoi-Memory-Web) · [Mã nguồn Blender (riêng tư)](https://github.com/lxmhoang/Hanoi-Memory)
- **Kiến trúc, nguyên tắc dựng nhà, đóng gói web và lộ trình:** xem [GUIDE.md](GUIDE.md).

## Hiện trạng các hạng mục

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Ngõ 82 (tour 338 m) | Đang chạy | 704.840 tam giác (`ngo00..ngo07`), nhiều nhà còn ước lệ; đã sửa lỗi camera xuyên tường tại 4 góc cua hẹp |
| Nhân vật & điều khiển | Đang chạy | Đi tới/ngược (`↑`/`↓`, `W`/`S`, nút cảm ứng), tự đi, 1×/2×/5×, xoay camera, thanh vị trí và danh sách chặng |
| Giao diện di động | Đã sửa | Hết lỗi `header` đè lên `aside` ở màn hình dọc 376–480 px (iPhone 12–16) |
| Nhà 84 | Có 3 ảnh render | Chưa ghép mô hình chi tiết vào cảnh đi bộ |
| Tuyến ngoài ngõ (3.365 m) | Tuyến nháp | Chia chặng trên `city.js`, dùng khối hộp sinh bằng mã |
| Hiển thị WebGL 2 / CPU | Đang chạy | WebGL 2 mặc định; ép chế độ CPU bằng `?cpu=1` để kiểm thử |
| Xuất Blender → web | Thủ công | Chưa tự động hóa; `walk.js` đang đọc cứng 8 tệp `ngo00..ngo07` |

## Thay đổi mới nhất (`main`)

1. **Tối ưu Frustum Culling WebGL 2 (`walk.js`):** Chia lưới tĩnh thành các cụm `12×12 m` (63 cụm cho Ngõ 82) trong một buffer GPU duy nhất và chỉ vẽ các cụm nằm trong góc nhìn + tầm sương mù (`95 m` trong ngõ, `145 m` tuyến ngoài). Giảm trung bình **48,7%** tam giác GPU phải vẽ trên iPhone dọc và **39,6%** trên màn hình máy tính (trên 80% ở Tuyến nháp).
2. **Chống camera xuyên tường (`walk.js`):** Thêm lưới không gian 2D (`collider`, `camClip`) kiểm tra tia từ nhân vật đến camera; hết xuyên tường tại cả 4 góc cua hẹp trong Ngõ 82 (`98 m`, `139 m Góc nhà 49`, `165 m`, `230 m`).
3. **Sửa giao diện mobile & favicon (`index.html`):** Điều chỉnh breakpoint `max-width: 480px` cho `header`/`aside`, mở rộng ô chọn chặng và thêm favicon SVG nội tuyến (hết lỗi `404 /favicon.ico`).
4. **Tinh chỉnh điều khiển (`walk.js`):** Dừng hoạt ảnh bước chân ở hai đầu tuyến, giữ nguyên góc xoay camera khi kéo thanh `#seek`, hỗ trợ `W`/`S` khi bật Caps Lock, chống nhảy camera khi chạm đa điểm, thêm tham số `?cpu=1`.
5. **Tổ chức lại tài liệu:** Tách toàn bộ kiến trúc, nguyên tắc dựng nhà 3 tầng, nguyên tắc tiết kiệm token, ngân sách LOD và lộ trình sang [GUIDE.md](GUIDE.md); rút gọn tệp này chỉ để ghi tiến độ bàn giao.

## Kết quả kiểm thử

- **Đã kiểm thử (Chromium cục bộ, WebGL 2 và `?cpu=1`):**
  - Frustum culling (`walk.js?v=4`) ở Ngõ 82 (`0 m`, `42 m`, `139 m`, `290 m`) và Tuyến nháp (`770 m`, `2582 m`): 0 lỗi console, không thiếu khối/mất mặt.
  - 4 góc cua hẹp Ngõ 82 (`98 m`, `139 m`, `165 m`, `230 m`): không xuyên tường.
  - Responsive `1280×800`, `390×844`, `375×667`, `844×390`: không chồng lấn HUD, nút *Ảnh nhà 84* không bị che.
  - Đã xác nhận trình duyệt tích hợp mở được **Google Street View** tại đầu Ngõ 82 Trần Cung (ảnh tháng 01/2026) và xoay 360° lấy góc ảnh không bị CAPTCHA.
- **Chưa kiểm thử:**
  - Safari trên thiết bị thật (iPhone, MacBook) và đối chiếu trực quan 3 ảnh `.webp` nhà 84 trong hộp thoại trên trình duyệt thật (trên máy cục bộ các tệp `.webp` trả về HTTP 200).

## Việc còn mở

1. Kiểm tra bản đã deploy trên Safari iPhone/MacBook thật (dọc/ngang, giữ nút, xoay camera trong lối hẹp, mở 3 ảnh nhà 84, độ mượt khung hình).
2. Chờ chủ dự án giao việc tiếp theo theo lộ trình trong [GUIDE.md](GUIDE.md) (ví dụ: tự động hóa xuất Blender → web + nâng schema `facades.json` + dựng thử 10 căn đầu ngõ 82 từ Street View).
