# Flowiri Hub

Tài liệu theo từng space (kiểu GitBook) + blog tuỳ biến, soạn thảo bằng TinaCMS, lưu trên GitHub, build bằng Astro.

```
Người viết ──/admin──▶ TinaCloud ──commit──▶ GitHub (private) ──build──▶ Cloudflare Workers (public site)
```

- **Nội dung** = file `.mdx` trong repo. Mỗi lần bấm Save trong CMS là một commit.
- **Docs** (`src/content/docs/<space>/`): mỗi space có sidebar riêng, giao diện Starlight.
- **Blog** (`src/content/blog/`): layout tự viết, sửa thoải mái.
- **Internal** (`content/internal/`): chỉ sửa trong CMS và lưu trên Git, **không bao giờ build ra web**.

## Cấu trúc

| Đường dẫn | Vai trò |
| --- | --- |
| `tina/config.ts` | Collections và các field trong CMS |
| `tina/templates.ts` | Các khối chèn vào bài: Biểu đồ, Nhúng, Hình vẽ |
| `tina/fields/` | Trình vẽ Excalidraw nhúng trong CMS |
| `src/spaces.ts` | Danh sách space public (tên, icon, mô tả) |
| `src/components/` | `Chart`, `Embed`, `Drawing`: hiển thị các khối trên website; `PostCard`, `TagNav`: thẻ bài viết và bộ lọc thẻ của blog |
| `src/layouts/`, `src/pages/`, `src/styles/site.css` | Trang chủ và blog (tuỳ biến tự do). Màu sắc, font, khoảng cách là biến CSS ở đầu `site.css`; font chữ khai báo ở `fonts` trong `astro.config.mjs` |
| `src/content.config.ts` | Schema nội dung phía Astro (giữ khớp với `tina/config.ts`) |
| `public/uploads/` | Ảnh và hình vẽ tải lên từ CMS |

## Chạy trên máy

Cần Node 22 trở lên.

```sh
npm install
npm run dev
```

- Website: http://localhost:4321
- CMS: http://localhost:4321/admin/index.html (chế độ local, không cần đăng nhập, lưu thẳng vào file)

`npm run dev` tạo/cập nhật `tina/tina-lock.json`. File này **phải được commit**, TinaCloud dùng nó để index nội dung.

## Soạn thảo

Trong trình soạn thảo rich-text:

- **Bảng**, heading, danh sách, ảnh, link: thanh công cụ.
- **Sơ đồ Mermaid**: chèn code block, chọn ngôn ngữ `mermaid` (có nút Preview).
- Menu **Embed** trên thanh công cụ để chèn khối (bấm vào khối để sửa nội dung):
  - **Biểu đồ (từ bảng số liệu)**: dán bảng từ Google Sheets/Excel hoặc CSV. Dòng đầu là tên cột, cột đầu là nhãn. Biểu đồ được vẽ lúc build (SVG tĩnh, không tốn JavaScript).
  - **Nhúng**: dán link embed/"publish to web" của Grafana, Looker Studio, Google Sheets, Datawrapper, Figma, Power BI…
  - **Hình vẽ (Excalidraw)**: bấm "Vẽ mới" → vẽ toàn màn hình → "Lưu hình vẽ". File `.excalidraw.svg` được lưu vào `public/uploads/drawings/` và vẫn mở lại để sửa được (cả trên excalidraw.com). Giao diện Excalidraw hiện là tiếng Anh (bản dịch tiếng Việt của Excalidraw chưa đủ để bật).

Bài có **Bản nháp** = bật sẽ không xuất hiện trên website production.

## Thêm space public mới

1. Tạo `src/content/docs/<slug>/index.mdx` (hoặc tạo trong CMS: Docs → New Folder `<slug>` → tạo trang `index`).
2. Thêm một mục vào `src/spaces.ts`.

## Deploy

### 1. GitHub (private)

Chạy `npm run dev` một lần để có `tina/tina-lock.json`, rồi:

```sh
git add -A
git commit -m "Initial commit"
git branch -M main
git remote add origin git@github.com:<org>/<repo>.git
git push -u origin main
```

### 2. TinaCloud

1. Đăng nhập https://app.tina.io → **Create Project** → chọn repo vừa push (cấp quyền GitHub App cho repo private).
2. Trong project: copy **Client ID**, vào tab **Tokens** tạo **Read Only Token**.
3. Ở **Configuration → Site URLs**, thêm domain website (ví dụ `https://flowiri-hub.<tài-khoản>.workers.dev`) và `http://localhost:4321`.
4. Mời người viết ở tab **Collaborators** (gói Free: 2 người).

### 3. Cloudflare Workers

Workers & Pages → Create → Worker → Import a repository → chọn repo. Worker chỉ phục vụ file tĩnh trong `dist/`, cấu hình ở `wrangler.jsonc`.

| Mục | Giá trị |
| --- | --- |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Settings → Build → **Build variables and secrets** | `TINA_CLIENT_ID`, `TINA_TOKEN` (giá trị từ bước 2) |

Biến TinaCloud phải nằm ở *Build variables and secrets*; mục *Variables & Secrets* bên ngoài chỉ dành cho lúc chạy, lệnh build không đọc được.

Node version lấy từ `.nvmrc`. Mỗi commit (kể cả từ CMS) sẽ tự build lại site; CMS ở `https://<domain>/admin`.

Cloudflare Pages hoặc Netlify cũng dùng được: build command `npm run build`, output `dist`, cùng 2 biến môi trường.

## Lưu ý

- Thêm/sửa field: sửa cả `tina/config.ts` và `src/content.config.ts`, chạy `npm run dev`, commit `tina/tina-lock.json`.
- Hình vẽ vừa lưu có thể mở lại ngay trong cùng phiên. Nếu tải lại trang CMS trước khi website deploy xong, cần đợi deploy xong mới sửa tiếp được (file trên CDN của TinaCloud không cho đọc chéo domain).
- Mỗi lần lưu hình vẽ tạo một file mới; file cũ vẫn nằm trong Media Manager và có thể xoá ở đó.
- Muốn sửa trực quan (live preview) thay vì form: xem [Visual Editing Setup (Astro)](https://tina.io/docs/contextual-editing/astro/) — cần thêm SSR adapter.
