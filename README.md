# AMPM Storefront

Giao diện AMPM Skincare sử dụng logo, hai banner và 10 ảnh sản phẩm chính thức AMPM trong source.

## Chạy trên máy

Yêu cầu Node.js 24 và npm 11.

```powershell
npm ci
npm run dev
```

Mở http://localhost:5177. Dev server dùng cổng 5177 với strictPort: nếu cổng đang bận, chương trình báo lỗi thay vì tự chuyển cổng. Để test trên điện thoại cùng Wi-Fi, chạy `npm run dev -- --host 0.0.0.0` rồi mở địa chỉ Network được in trong terminal.

## Dữ liệu và nhận diện

- `src/data/ampm-catalog.ts`: danh mục 10 sản phẩm, nhóm hoạt chất và nội dung mặc định.
- `src/data/ampm-product-content.ts`: nội dung được cung cấp cho 10 sản phẩm, không gồm sản phẩm ở cột F bị ẩn. Ảnh chỉ lấy từ `catalog`; `catalog_draft` không được dùng.
- `src/assets/brand`, `src/assets/collections`, `src/assets/products/catalog`: ảnh gốc do người dùng cung cấp.
- `src/ampm.css`: giao diện trắng, tím đậm cùng các màu hồng, cyan và lilac theo bao bì.
- `src/data/news.ts`: bài giới thiệu danh mục AMPM.
- `src/config/contact.ts`: thông tin liên hệ lấy từ biến môi trường.

Danh mục local đã có thành phần INCI, công dụng theo PCB, loại da phù hợp, hướng dẫn theo bao bì, lưu ý, bảo quản và nơi sản xuất. Quy cách kem EGF dùng 50 g/hũ theo ảnh bảng thông tin mới nhất; không dùng 50 ml từ tên cũ. Hạn sử dụng của từng lô không được dùng làm thông tin cố định.

Danh mục local chưa có SKU thương mại và bảng giá. Sản phẩm hiển thị **Giá đang cập nhật**, không cho thêm vào giỏ. Không tự điền giá, loại da, công dụng hay hướng dẫn sử dụng chưa được cung cấp. Khi CMS có giá hợp lệ, giá và thao tác mua được bật theo dữ liệu đó.

## Cấu hình CMS và tên miền

Tạo `.env.development.local` nếu cần kết nối CMS:

```dotenv
VITE_CMS_API_URL=http://localhost:4300
VITE_CMS_SITE_CODE=ampm
VITE_CMS_ADMIN_URL=http://localhost:5175
```

CMS cần có site mã ampm và nội dung đã xuất bản. Danh sách, chi tiết, sản phẩm liên quan và giỏ hàng dùng chung nguồn dữ liệu CMS. Chỉ khi không cấu hình API, giao diện mới dùng danh mục local. Nếu lần tải CMS đầu gặp lỗi, giao diện báo lỗi và cho thử lại; không thay sản phẩm bằng dữ liệu local. Nếu đã tải thành công rồi mất kết nối, giao diện giữ nội dung CMS đã tải và tiếp tục thử cập nhật. API trả thành công với danh mục rỗng vẫn được giữ nguyên.

Trong khung xem trước của CMS, storefront chờ và ưu tiên snapshot được CMS gửi sang, không gọi API nội dung công khai hoặc thay bằng catalog local. Các sản phẩm có trong snapshot được dùng thống nhất cho danh sách và chi tiết. Khả năng chỉnh bản nháp sản phẩm trong CMS là chức năng riêng của CMS; thay đổi này không bổ sung trình chỉnh sửa hoặc preview sản phẩm ở backend. Sản phẩm chưa có giá vẫn hiển thị **Giá đang cập nhật** và không cho thêm vào giỏ.

`.env.example` liệt kê biến công khai cho API, tên miền và liên hệ. Cập nhật `VITE_SITE_ORIGIN` bằng tên miền AMPM thật trước khi triển khai; khi chưa cấu hình, trang tin tức không xuất canonical hoặc sitemap với tên miền giả và được đặt noindex. Không đặt mật khẩu hoặc token bí mật vào biến `VITE_*`.

## Footer CMS và trang nội dung

Footer đọc các nhóm và liên kết từ `content.footerGroups` của API trang chủ. Khi không có nhóm nào có liên kết, website dùng lại hai nhóm AMPM mặc định: Khám phá và Cùng AMPM. Logo, giới thiệu, thông tin liên hệ và bản quyền vẫn thuộc nhận diện AMPM. Thông tin liên hệ nằm cùng cột thương hiệu để không mất khi thay các nhóm liên kết CMS.

Để có trang chính sách thực tế, CMS cần có site `ampm`, trang nội dung với slug hợp lệ và trạng thái **published**, nhóm footer đang bật cùng liên kết đang bật trỏ tới trang đó. Tạo trang không tự thêm liên kết footer. API trang là `GET /api/public/v1/sites/ampm/pages/:slug`. Website phân biệt trang không tồn tại (404) với lỗi server/kết nối (có nút Thử lại). Khi chưa cấu hình API, trang hiển thị thông báo đang được cập nhật, không tạo nội dung chính sách giả.

Cơ chế lấy lại footer dùng chung chu kỳ 30 giây và cập nhật khi quay lại tab của useCmsContent. Các nhóm rỗng được xem là chưa cấu hình và dùng nhóm mặc định. Preview bản nháp cho nhóm footer/trang nội dung chưa được bổ sung ở CMS Admin trong đợt này.

Kiểm thử frontend bằng `node --test tests/footer-pages.test.mjs`. Bộ test dùng dữ liệu giả lập và không ghi database CMS. Vẫn cần nghiệm thu tích hợp bằng CMS có dữ liệu AMPM đã xuất bản.

## Chức năng

- Trang chủ theo thứ tự Capitano: banner gốc → 4 cam kết/hỗ trợ → Flash Sale → sản phẩm nổi bật → chọn theo nhu cầu → dòng sản phẩm nổi bật → banner phụ thuần ảnh → newsletter. Dữ liệu các section local nằm trong `ampm-catalog.ts`; CMS có thể cung cấp các trường tương ứng. Dòng Ceramide được chọn làm dòng nổi bật mặc định.
- Cửa hàng có tìm kiếm, lọc danh mục và nhóm hoạt chất.
- Trang chi tiết với ảnh, thông tin hiện có, tab hoạt chất và gợi ý liên quan.
- Menu điện thoại, popup giữ ảnh và hỗ trợ chat qua API khi được cấu hình.
- Giỏ hàng local dùng khóa `ampm_cart`; checkout hiện là giao diện xem trước, chưa tạo đơn hay thu tiền.
- Flash Sale đọc chiến dịch CMS hoặc demo development được bật riêng; newsletter có cấu hình AMPM mặc định để xem giao diện local.

## Kiểm tra và build

```powershell
npm run typecheck
npm run lint
node --test tests/*.test.mjs
npm run build
npm run preview
```

Build tạo SPA cùng HTML tĩnh cho trang tin tức. Workflow Docker dùng tên image `picare-ampm-client` và chạy khi push nhánh production hoặc được kích hoạt thủ công. Việc chạy build local không triển khai website.

`compose.yaml` là hạ tầng mẫu được kế thừa; giao diện AMPM không kết nối trực tiếp PostgreSQL hoặc Redis. Kiểm tra tên service, volume và cổng trước khi dùng cùng các project khác.


## Kiểm thử Flash Sale AMPM

Flash Sale CMS cập nhật theo mốc bắt đầu/kết thúc đã nhận và tính lại khi quay về tab. Nút Xem ưu đãi trong popup đóng thông báo, về Trang chủ và cuộn đến section đúng chiến dịch. Nút trong section mặc định mở /cua-hang?flashSale=<id>; flashSale=1 xem tất cả ưu đãi đang chạy. Nút trong section vẫn ưu tiên đường dẫn tùy chỉnh từ CMS. Hàng sản phẩm cho phép cuộn, vuốt và dùng bàn phím; không giới hạn 5 sản phẩm.

Demo chỉ có trong development khi VITE_CMS_API_URL trống, VITE_LOCAL_FLASH_SALE=1 và không ở CMS preview. Sửa .env.development.local rồi khởi động lại dev server để đổi chế độ. Cấu hình /cms-api hiện có sẽ tắt demo và tiếp tục dùng CMS.

Nút Chạy demo Flash Sale 5 phút nằm tại trang chủ và cửa hàng. Demo không tự chạy. Thời điểm và mã phiên được giữ trong sessionStorage riêng AMPM; refresh cùng tab không đặt lại đồng hồ hoặc popup đã xem. Chạy lại demo tạo phiên mới. Phiên hết hạn vẫn được giữ để refresh không tái tạo chiến dịch.

src/data/local-flash-sale.ts tạo bản dữ liệu riêng với 8 sản phẩm và giá minh họa, không sửa catalog gốc. Hết hạn thì trả về giá thường minh họa; tắt demo thì dùng giá catalog/CMS. Giỏ hàng chỉ lưu mã sản phẩm và số lượng. Build production loại nút và dữ liệu demo, kể cả khi VITE_LOCAL_FLASH_SALE=1.


## Chat và newsletter AMPM

Trên production, chat hiện khi VITE_CMS_API_URL có giá trị và không ở CMS preview. Trong development, có thể mở khung chat ngay cả khi đang xem catalog local; khi chưa kết nối API, khung chat ghi rõ chưa thể gửi tin nhắn và khóa ô nhập. Ví dụ development kết nối CMS: VITE_CMS_API_URL=/cms-api, VITE_CMS_SITE_CODE=ampm; Vite proxy chuyển Public API về localhost:4300. Khởi động lại dev server sau khi đổi env.

Chat GET/POST /api/public/v1/sites/ampm/chat/messages, dùng Bearer token tạo bằng crypto.getRandomValues. Phiên lưu ở localStorage với khóa cms-chat:ampm:session; chỉ token được lưu trong trình duyệt, lịch sử được tải từ CMS. Giữ phiên cần cùng trình duyệt và origin (khác cổng/IP là origin khác). Cuộc trò chuyện mới đổi token, không xóa hội thoại cũ trong CMS. API khách trả 100 tin gần nhất; CMS có nút tải lịch sử cũ hơn.

Khi AI hoạt động, khách có thể chọn Gặp nhân viên. Khi AI tắt, tin được gửi trực tiếp vào hộp thư nhân viên. CMS /cms/chat hiển thị hội thoại thật và nhân viên có thể trả lời sau khi tắt AI trong hội thoại. AI trả lời tự động còn cần AI_CHAT_ENABLED=true, bật AI cho website AMPM và cấu hình nhà cung cấp/model ở backend. Không đặt khóa AI trong biến VITE_*.

Newsletter cần cấu hình newsletter đang bật trong CMS và liên kết Chính sách bảo mật trong footer CMS. Với liên kết kiểu trang, trang phải được xuất bản để Public API trả về. Catalog local có nội dung newsletter để kiểm tra giao diện. Khi chưa cấu hình API, vẫn nhập được email và tích đồng ý; bấm đăng ký sẽ báo chưa kết nối hệ thống nhận tin và không gửi request. Khi chưa có policy, hiển thị thông báo đang cập nhật và không tạo liên kết giả; nếu đã cấu hình API thì phải có liên kết chính sách mới gửi đăng ký. Checkbox mặc định chưa tích; gửi {email, privacyConsent:true}; trong lúc gửi khóa form. Thành công xóa email và bỏ tích; lỗi giữ dữ liệu để thử lại. CMS Server lưu thời điểm đồng ý phía server.

Triển khai backend: chạy npm run db:add-newsletter-consent trong Picare-CMS-Server trước khi chạy API mới. Database chưa có bảng chat còn cần scripts/20261109-add-customer-chat.sql. Cập nhật đồng thời CMS Client để quản lý hội thoại và xem trạng thái đồng ý. Build frontend không tự cập nhật database hoặc triển khai server.

Kiểm thử: node --test tests/chat-newsletter.test.mjs; kiểm thử toàn bộ bằng node --test tests/*.test.mjs. Các test kiểm tra phiên/retry/handoff, UUID khi HTTP LAN thiếu randomUUID, cô lập site và payload newsletter. Kiểm thử với CMS thật cần cấu hình API/database và xuất bản dữ liệu AMPM.

Nếu chưa có schema chat, chạy file `scripts/20261109-add-customer-chat.sql` của CMS Server trên database CMS trước khi kiểm tra; sau đó khởi động lại CMS Server để dùng code mới. Không cần VITE_CHAT_API_URL riêng: chat dùng chung VITE_CMS_API_URL và VITE_CMS_SITE_CODE. AI riêng AMPM còn cần `OPENAI_API_KEY_AMPM` trên CMS Server.
