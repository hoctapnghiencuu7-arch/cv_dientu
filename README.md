# Portfolio & CV Điện Tử — Nguyễn Nhật Bảo Lâm (Bao Lam)

Website CV điện tử cá nhân (Single-Page Portfolio) được thiết kế theo phong cách **Modern Professional Developer Portfolio** với hai ngôn ngữ **Tiếng Việt / English**, hỗ trợ responsive trên desktop, tablet, mobile và tương thích tốt với **GitHub Pages** cũng như nhúng vào **Google Sites**.

## Thông tin chính

- **Họ và tên:** Nguyễn Nhật Bảo Lâm (Bao Lam)
- **Học vấn:** Sinh viên năm 2, Khoa Công nghệ thông tin, Đại học Lạc Hồng
- **Khu vực:** Đồng Nai, Việt Nam
- **Mục tiêu:** Tìm kiếm cơ hội thực tập CNTT
- **Kỹ năng:** Python, Tkinter, WordPress, PHP, MySQL
- **Ngoại ngữ:** Tiếng Anh cơ bản

## Cấu trúc thư mục

```text
.
├── index.html
├── README.md
├── css/
│   ├── style.css
│   └── responsive.css
├── js/
│   ├── config.js          # Cấu hình Email, GitHub, URL độc lập
│   ├── translations.js    # Dữ liệu song ngữ VI / EN & thông tin 3 dự án
│   └── main.js            # Điều hướng, observer, modal chi tiết, đa ngôn ngữ
└── assets/
    ├── images/
    │   ├── portrait.jpg
    │   ├── game-code.png
    │   ├── web-home.jpg
    │   ├── web-catalog.jpg
    │   └── web-product.jpg
    └── videos/
        ├── iot-adaptive-lighting.mp4
        └── treasure-hunt-demo.mp4
```

## Cấu hình thông tin liên hệ (`js/config.js`)

Mở tệp `js/config.js` và điền các giá trị thực tế khi sẵn sàng:

```js
window.PORTFOLIO_CONFIG = {
  email: "your-email@example.com",
  githubUrl: "https://github.com/your-username",
  standaloneUrl: "https://your-username.github.io/your-repo/"
};
```

- Khi `email` hoặc `githubUrl` còn để trống (`""`), giao diện tự động hiển thị trạng thái chờ cấu hình mà không tạo nút giả hay liên kết hỏng.
- Khi điền `email`, website tự động kích hoạt nút gửi mail (`mailto:`) và nút sao chép địa chỉ email.
- Khi điền `standaloneUrl` (hoặc khi website đang được mở trong `<iframe>` như Google Sites), nút **Mở bản độc lập** sẽ xuất hiện trên header và footer.

## Hướng dẫn chạy kiểm thử tại máy (Local)

Vì website sử dụng HTML/CSS/JS thuần, bạn có thể chạy nhanh bằng Python tích hợp sẵn hoặc VS Code Live Server:

### Cách 1: Dùng Python

Mở PowerShell hoặc Terminal tại thư mục dự án (`D:\viết cv`), chạy:

```bash
python -m http.server 8000
```

Sau đó mở trình duyệt tại địa chỉ: `http://localhost:8000`

### Cách 2: Dùng VS Code Live Server

1. Mở thư mục dự án bằng Visual Studio Code.
2. Cài extension **Live Server** (Ritwick Dey).
3. Nhấn chuột phải vào `index.html` → chọn **Open with Live Server**.

## Hướng dẫn triển khai lên GitHub Pages

1. Tạo một repository mới trên GitHub (ví dụ: `bao-lam-portfolio` hoặc `<username>.github.io`).
2. Đưa toàn bộ mã nguồn (`index.html`, `css/`, `js/`, `assets/`, `README.md`) lên nhánh `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio website"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```
3. Trên GitHub repository, vào **Settings → Pages**.
4. Tại mục **Build and deployment → Source**, chọn **Deploy from a branch**.
5. Chọn nhánh `main` và thư mục `/ (root)`, rồi nhấn **Save**.
6. Chờ khoảng 1–2 phút, GitHub Pages sẽ cấp đường dẫn công khai dạng:
   `https://<username>.github.io/<repo>/`
7. (Khuyến nghị) Cập nhật đường dẫn vừa nhận vào `standaloneUrl` trong `js/config.js` và push lại nếu muốn nhúng vào Google Sites.

## Hướng dẫn nhúng vào Google Sites

1. Triển khai website lên GitHub Pages để có URL HTTPS công khai.
2. Mở Google Sites → chọn **Insert (Chèn) → Embed (Nhúng) → By URL (Theo URL)**.
3. Dán URL GitHub Pages của bạn và chọn hiển thị toàn trang (**Whole page**).
4. Kéo giãn khung nhúng theo chiều ngang tối đa của trang Google Sites.
5. Khi chạy trong khung `<iframe>` của Google Sites, nút **Mở bản độc lập** sẽ tự động hiển thị để người xem có thể mở CV toàn màn hình ở tab mới.
