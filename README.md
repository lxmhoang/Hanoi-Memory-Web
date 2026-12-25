# Hà Nội · Dạo phố 3D

[Đi dạo](https://lxmhoang.github.io/Hanoi-Memory-Web/) · [Hướng dẫn & kiến trúc (GUIDE.md)](GUIDE.md) · [Tiến độ bàn giao (dev_status.md)](dev_status.md)

WebGL 2 hoặc Canvas 2D (`?cpu=1`), DecompressionStream, không cần cài thư viện. Chạy thử bằng `python3 -m http.server 8000 --bind 127.0.0.1`. GitHub Pages phục vụ trực tiếp nhánh `main`.

- Ngõ 82 dùng mô hình tour Blender, đường camera trong `path.json`. Tám phần `ngo00`…`ngo07` ghép thành một luồng gzip. Mỗi tam giác có 9 số int16 delta theo từng trục (200 đơn vị/m) và 3 byte màu RGB ở cuối luồng.
- Ảnh nhà 84 là các bản render riêng.
- Tuyến ngoài ngõ là sơ đồ 3D ước lệ theo các chặng đi bộ trong `city.js`. Không dùng để chỉ đường.
