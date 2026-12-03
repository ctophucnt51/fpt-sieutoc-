# Khắc Phục Nhanh Lỗi 403 Forbidden (LiteSpeed / OnePanel) Trên GoFPT.vn

## 1. Thông tin hạ tầng Hosting
- **Nhà cung cấp:** iNET OnePortal (`https://portal.inet.vn/list-service`)
- **Control Panel:** OnePanel 3.9.71 (CloudLinux 8.10 + LiteSpeed Web Server 6.3.5)
- **Thư mục web (Document Root):** `/home/smeshmmxhosting/public_html`
- **Ứng dụng Node.js:** `gofpt.store` (`app.js`, Node.js `20.20.0`, mode `production`)
- **Log Node.js:** `/home/smeshmmxhosting/logs/gofpt.store_nodejs.log`

---

## 2. Dấu hiệu nhận biết & Nguyên nhân
1. **Triệu chứng đặc trưng:**
   - Truy cập `https://gofpt.vn/` hoặc `https://gofpt.vn/tin-tuc/` (URL kết thúc bằng `/`) trả về trang **`403 Forbidden (Proudly powered by LiteSpeed Web Server)`**.
   - Trong khi đó, các URL **không** có dấu `/` ở cuối (ví dụ `/bang-gia`, `/api/site-config`) vẫn vào Next.js bình thường (`200 OK`).
2. **Nguyên nhân:**
   - Khi request đi qua reverse proxy port `443` của OnePanel, LiteSpeed bỏ qua bước chuyển tiếp sang CloudLinux Passenger (`lsnode_dispatch.js`) đối với URI `/` và `/*/`.
   - Ngoài ra, nếu người dùng bấm **Cập nhật (Save)** Node.js App trong OnePanel, hệ thống sẽ ghi đè lại file `/home/smeshmmxhosting/public_html/.htaccess` và làm mất rule sửa lỗi.

---

## 3. Cách xử lý nhanh (1–2 phút)

### Cách 1: Tự động qua Admin (`gofpt.vn/admin`)
- Nếu trang `/admin` vẫn truy cập được (vì không có `/` cuối), bấm **Đồng Bộ GitHub** hoặc **Giải phóng Processes** — hàm `ensurePassengerRootHtaccess()` trong `src/app/api/admin/sync/route.ts` sẽ tự động kiểm tra và chèn lại rule vào `.htaccess`.

### Cách 2: Sửa trực tiếp trong OnePanel → File Manager
1. Mở `/home/smeshmmxhosting/public_html/.htaccess`.
2. Giữ nguyên khối `DO NOT REMOVE. CLOUDLINUX PASSENGER CONFIGURATION` ở trên, thêm đoạn sau vào **cuối file**:
   ```apache
   # Fix LiteSpeed/Passenger 403 on root and trailing-slash URIs behind proxy
   RewriteEngine On
   RewriteRule ^(|.*/)$ /__passenger_dispatch__ [L]
   ```
3. Lưu lại và kiểm tra `https://gofpt.vn/` (phải trả về `HTTP 200`).

### Nếu kèm lỗi NPROC chạm trần 100 (`fork: retry: Resource temporarily unavailable`)
- Vào **OnePanel → Node.js App → Khởi động lại (Restart)** ứng dụng `gofpt.store`, hoặc bấm **Giải phóng Processes** trong `/admin`.
