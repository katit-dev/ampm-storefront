# Deploy AMPM qua VPS gate

Repository: `katit-dev/ampm-storefront`. Image: `ghcr.io/katit-dev/picare-ampm-client`, Nginx port 80. Workflow build chạy khi push nhánh `production` hoặc được kích hoạt thủ công. Chỉ triển khai sau khi quản trị VPS xác nhận mapping AMPM và duyệt digest; gửi repo, commit SHA và image@digest cho quản trị viên.

Bốn Actions secrets phục vụ deploy là `SERVER_HOST`, `SERVER_USER`, `SERVER_SSH_KEY`, `SERVER_KNOWN_HOSTS`. Gate phải nhận đúng image AMPM, service và domain riêng của AMPM. Không dùng mapping deploy PaxMoly cho repository này.

`.env.production` chỉ chứa cấu hình công khai được Vite biên dịch vào bundle:

```dotenv
VITE_CMS_API_URL=https://cmssv.picare.vn
VITE_CMS_SITE_CODE=ampm
VITE_CMS_ADMIN_URL=https://cms.picare.vn
VITE_SITE_ORIGIN=https://ampmcos.vn
```

Domain `ampmcos.vn` được đối chiếu với site `ampm` trong CMS. Cập nhật các biến `VITE_CONTACT_*` bằng thông tin liên hệ đã xác nhận trước khi xuất bản. Không đưa DB/S3/API key bí mật vào frontend.

Build kiểm tra đúng site code và ba URL production trước khi biên dịch. Container có healthcheck qua `GET /health` (JSON HTTP 200); endpoint này kiểm tra Nginx đang phục vụ, độc lập với dữ liệu CMS.

`compose.production.yaml` là mẫu service tĩnh riêng cho quản trị VPS đăng ký vào gate. Đặt `AMPM_IMAGE` bằng image@digest đã duyệt, nối đúng network reverse proxy hiện có (mẫu dùng `web_network`), rồi cấu hình domain `ampmcos.vn`/`www.ampmcos.vn` và TLS tại reverse proxy. Không cần PostgreSQL/Redis riêng cho container storefront. Các SSH secret của workflow deploy phải được quản trị viên cấu hình trong repository AMPM.

CMS Client cần có `ampm` trong `VITE_STOREFRONT_PREVIEW_URLS`, trỏ tới origin AMPM tương ứng. Nếu đổi env frontend, phải build và triển khai image mới. Với local trên máy này, AMPM dùng `http://localhost:5179`; catalog local có 10 sản phẩm để xem giao diện.

Để chạy bằng dữ liệu CMS, xuất bản sản phẩm, SKU, giá và các phần nội dung cho site `ampm`. API trả danh mục rỗng thành công sẽ được hiển thị đúng là rỗng, không thay bằng catalog local. Newsletter cần trang chính sách đã xuất bản và liên kết footer hợp lệ. Chat AI cần key riêng `OPENAI_API_KEY_AMPM` và bật AI cho AMPM trên CMS Server; UI chat không đồng nghĩa AI đã được cấu hình.

Kiểm tra trước khi bàn giao:

```powershell
npm run typecheck
npm run lint
node --test tests/*.test.mjs
npm run build
```

Sau deploy, kiểm tra `/`, `/cua-hang`, một sản phẩm đã xuất bản, footer/trang chính sách, banner, điều kiện Flash Sale và preview CMS. Checkout hiện là giao diện xem trước, chưa có API tạo đơn hoặc thu tiền.

Chủ DB sẽ tự seed AMPM sau khi đưa cấu trúc lên. Đợt chuẩn bị production này không tự tạo SKU, giá hoặc xuất bản sản phẩm/chính sách. Nếu dữ liệu seed chưa có giá, chủ DB cần thống nhất chế độ catalog và cấu hình `CMS_CATALOG_ONLY_SITE_CODES` trên server trước khi xuất bản sản phẩm đó.
