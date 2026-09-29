# Picare PaxMoly Storefront

Frontend showcase và e-commerce cho PaxMoly Vietnam, xây dựng bằng React, TypeScript và Vite.

> [!IMPORTANT]
> Đây hiện là SPA frontend. Catalog đang dùng dữ liệu demo trong source và giỏ hàng lưu trên localStorage. Chưa có backend, tài khoản, đơn hàng hoặc thanh toán thật.

## Dành cho intern: bắt đầu trong 10 phút

### 1. Yêu cầu

- Git và quyền truy cập repository private.
- Node.js 24.x và npm 11.x.
- Khuyến nghị dùng NVM để đọc phiên bản trong file .nvmrc.
- VS Code cùng các extension được repository đề xuất.

Kiểm tra môi trường:

~~~bash
node --version
npm --version
git --version
~~~

### 2. Clone và chạy project

~~~bash
gh repo clone An2905/picare_paxmoly
cd picare_paxmoly
nvm install
nvm use
npm ci
npm run dev
~~~

Nếu không dùng GitHub CLI:

~~~bash
git clone https://github.com/An2905/picare_paxmoly.git
cd picare_paxmoly
nvm install
nvm use
npm ci
npm run dev
~~~

Mở http://localhost:5173. Nếu port 5173 đã được dùng:

~~~bash
npm run dev -- --port 5174
~~~

### 3. Kiểm tra trước khi nhận task

~~~bash
npm run typecheck
npm run lint
npm run build
~~~

Nếu cả ba lệnh đều thành công, môi trường đã sẵn sàng.

## Intern cần đọc trước khi code

1. Không làm trực tiếp trên nhánh main.
2. Không đưa password, token, file .env hoặc database dump lên Git.
3. Không gọi API trực tiếp trong component; dùng service trong src/apis và hook trong src/hooks/data.
4. Không sửa package-lock.json nếu task không thay đổi dependency.
5. Không dùng npm install chỉ để cài lại project; dùng npm ci.
6. Giữ component nhỏ, typed rõ ràng và tái sử dụng khi hợp lý.
7. Kiểm tra responsive, trạng thái loading/empty/error và keyboard accessibility khi sửa UI.
8. Hỏi mentor nếu scope hoặc acceptance criteria chưa rõ trước khi triển khai rộng.

## Quy trình làm task

### 1. Đồng bộ code

~~~bash
git checkout main
git pull origin main
npm ci
~~~

### 2. Tạo branch

~~~bash
git checkout -b feat/ten-task
~~~

Quy ước tên branch:

- feat/...: tính năng mới.
- fix/...: sửa lỗi.
- refactor/...: cải tổ code không đổi hành vi.
- docs/...: tài liệu.
- chore/...: cấu hình hoặc công việc kỹ thuật.

### 3. Chạy project và triển khai

~~~bash
npm run dev
~~~

Commit nhỏ, đúng phạm vi. Ví dụ:

~~~bash
git add .
git commit -m "feat: add product filter"
~~~

### 4. Kiểm tra trước khi push

~~~bash
npm run typecheck
npm run lint
npm run format:check
npm run build
~~~

### 5. Push và mở Pull Request

~~~bash
git push -u origin feat/ten-task
~~~

Trong Pull Request cần ghi:

- Task giải quyết vấn đề gì.
- Những phần đã thay đổi.
- Cách reviewer kiểm tra.
- Ảnh hoặc video cho thay đổi UI.
- Hạn chế hoặc phần chưa hoàn tất.

## Checklist Pull Request

- [ ] Chỉ chứa thay đổi liên quan đến task.
- [ ] Không có log debug, code chết hoặc comment tạm.
- [ ] Không có secret hay dữ liệu nhạy cảm.
- [ ] TypeScript không báo lỗi.
- [ ] ESLint và format check thành công.
- [ ] Production build thành công.
- [ ] Đã kiểm tra desktop và mobile nếu sửa UI.
- [ ] Đã kiểm tra route refresh và trang 404 nếu sửa routing.
- [ ] PR có mô tả và bằng chứng kiểm thử.

## Trạng thái sản phẩm

Đã có:

- Trang chủ showcase thương hiệu và sản phẩm.
- Cửa hàng với tìm kiếm và lọc Serum/Mask Pack.
- Trang chi tiết sản phẩm.
- Cart drawer hỗ trợ tăng, giảm, xóa và lưu trên trình duyệt.
- Responsive UI và route 404.

Chưa có:

- Backend API và database production.
- Đăng nhập hoặc phân quyền.
- Quản lý đơn hàng, tồn kho và khuyến mãi.
- Checkout, payment gateway và webhook.
- CMS quản trị.
- Bộ test unit, integration và E2E đầy đủ.

Nút checkout hiện chỉ là placeholder, không tạo đơn hàng thật.

## Tech stack

| Thành phần | Công nghệ | Vai trò |
| --- | --- | --- |
| UI | React 19 | Component và client rendering |
| Ngôn ngữ | TypeScript 5.9 | Type safety |
| Build | Vite 7 | Dev server và production bundle |
| Routing | React Router 7 | Route và trang 404 |
| Server state | TanStack React Query 5 | Query và cache catalog |
| Client state | Jotai 2 | Cart drawer và giỏ hàng |
| Persistence | atomWithStorage | Lưu cart vào localStorage |
| CSS | Tailwind CSS 4 + custom CSS | Layout và design system |
| Motion | Framer Motion 12 | Animation có reduced-motion |
| Icons | React Icons 5 | Icon giao diện |

## Cấu trúc source

~~~text
src/
├── apis/                 # Service layer; hiện đọc mock catalog
├── assets/               # Logo và ảnh sản phẩm
├── components/           # Component dùng lại và layout
├── config/               # URL constants và route metadata
├── data/                 # Catalog demo
├── hooks/data/           # React Query hooks
├── pages/                # Home, Shop, Product Detail, 404
├── stores/               # Jotai atoms và localStorage
├── types/                # Product/cart contracts
├── App.tsx               # Route tree
├── main.tsx              # Root providers
└── index.css             # Tokens, components và responsive UI
~~~

Luồng dữ liệu chính:

~~~text
Page/Component
    ↓
React Query hook
    ↓
Product service
    ↓
Catalog demo

Cart UI → Jotai atoms → localStorage
~~~

Khi có backend, ưu tiên giữ contract trong src/types và hook trong src/hooks/data; thay implementation trong src/apis thay vì gọi HTTP trực tiếp từ component.

## Scripts

| Lệnh | Công dụng |
| --- | --- |
| npm run dev | Chạy Vite dev server |
| npm run build | Type-check và tạo production bundle |
| npm run typecheck | Kiểm tra TypeScript |
| npm run lint | Kiểm tra ESLint |
| npm run format | Format các file được cấu hình |
| npm run format:check | Kiểm tra format, không sửa file |
| npm run preview | Preview production bundle |

## Environment và bảo mật

Frontend hiện không bắt buộc biến môi trường. Khi thêm API có thể dùng:

~~~env
VITE_API_BASE_URL=https://api.example.com
~~~

Lưu ý:

- Mọi biến bắt đầu bằng VITE_ có thể xuất hiện trong browser bundle.
- Không đặt database password, Redis password, private API key hoặc GitHub token trong VITE_*.
- Chỉ commit .env.example; không commit .env hoặc .env.local.
- Không copy Personal Access Token vào source, README hoặc ảnh chụp màn hình.

## Docker frontend

~~~bash
docker compose up --build web
~~~

Mở http://localhost:8080.

~~~bash
docker compose logs -f web
docker compose down
~~~

PostgreSQL và Redis trong compose dành cho backend tương lai; frontend không kết nối trực tiếp đến hai dịch vụ này.

## Troubleshooting

### npm ci báo sai Node version

~~~bash
nvm install
nvm use
rm -rf node_modules
npm ci
~~~

### Port 5173 đang được dùng

~~~bash
npm run dev -- --port 5174
~~~

### Import chạy trên Windows nhưng lỗi trên macOS/Linux

Kiểm tra đúng chữ hoa/thường của tên file và đường dẫn import. Hệ thống file trên Linux phân biệt hoa thường.

### Refresh route trong Docker bị 404

Đảm bảo container sử dụng nginx.conf trong repository và có SPA fallback về index.html.

### Dependency bị lỗi nhưng không muốn đổi lockfile

~~~bash
rm -rf node_modules
npm ci
~~~

Không xóa package-lock.json trừ khi task yêu cầu cập nhật dependency tree.

## Tài liệu thiết kế

- Brand guideline: BRAND GUIDELINE PAXMOLY.pdf.
- Ảnh runtime đã tối ưu nằm trong src/assets.
- Website production: https://paxmoly-storefront.vercel.app

## Khi cần trợ giúp

Trước khi hỏi mentor, gửi kèm:

- Task hoặc acceptance criteria liên quan.
- Lệnh vừa chạy.
- Toàn bộ error message có liên quan, đã xóa secret nếu có.
- Hành vi mong đợi và hành vi thực tế.
- Các bước đã thử.

Thông tin đầy đủ giúp mentor tái hiện và xử lý vấn đề nhanh hơn.
