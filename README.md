# DUY QUANG BANK – AI SMART BANKING CITY 3D

Hệ thống mô phỏng **Thành phố Ngân hàng Thông minh 3D phong cách Dubai** với tổ hợp **DUY QUANG BANK 1 sàn duy nhất rộng lớn (4 phân khu chức năng, 34 phòng ban)** ở trung tâm bản đồ, Ban Lãnh đạo, 30 nhân sự AI, hệ thống họp & họp khẩn cấp có giọng nói AI tiếng Việt, giao nhiệm vụ 3D, báo cáo tự động (PDF/Excel), tính lương 3D, dịch vụ xe sang VIP, mô phỏng khách hàng 3D và khu giải trí biểu diễn nghệ thuật.

## Kiến trúc công nghệ
- **Frontend 3D & UI**: React 18, Vite, Three.js, React Three Fiber (`@react-three/fiber`, `@react-three/drei`), Recharts, Lucide Icons.
- **Backend & Database**: Express.js, SQLite (`sql.js`, lưu trực tiếp tại `data/duyquangbank.sqlite`).
- **Xuất báo cáo**: PDF tiếng Việt chuẩn (`html2canvas` + `jspdf`), Excel `.xlsx` (`xlsx`).
- **Âm thanh & Giọng nói**: Web Speech API tiếng Việt (`vi-VN`) kèm phụ đề đồng bộ + Web Audio API nhạc sân khấu & còi báo động khẩn cấp.

## Hướng dẫn chạy hệ thống

### Cách 1: Chạy nhanh bằng file `start.bat` (Khuyên dùng trên Windows)
1. Nhấn đúp vào file `start.bat` trong thư mục dự án.
2. Trình duyệt sẽ tự động mở tại địa chỉ: `http://localhost:3001` (sử dụng bản build production đã tối ưu).

### Cách 2: Chạy bằng dòng lệnh (Development Mode)
Mở PowerShell trong thư mục dự án:
```powershell
# Nếu chưa thêm Node.js vào PATH hệ thống:
$env:PATH = "$env:LOCALAPPDATA\Programs\node-v22.12.0-win-x64;" + $env:PATH

# Chạy song song Backend (port 3001) và Vite Dev Server (port 5173):
npm run dev
```
Sau đó mở trình duyệt tại `http://localhost:5173`.

### Cách 3: Build & Chạy Production
```powershell
$env:PATH = "$env:LOCALAPPDATA\Programs\node-v22.12.0-win-x64;" + $env:PATH
npm run build
npm start
```
Mở trình duyệt tại `http://localhost:3001`.
