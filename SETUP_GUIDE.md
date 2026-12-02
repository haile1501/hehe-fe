# Hướng dẫn Cài đặt & Khởi chạy Hệ thống (BE, FE & Database)

Hệ thống **"Đấu Trường Nhi Khoa"** gồm 2 repository:
- **Backend (`hehehe`)**: NestJS + Mongoose (MongoDB) + Socket.IO (cổng mặc định `3000`)
- **Frontend (`hehe-fe`)**: React 19 + Vite + MUI v7 + Redux Toolkit + Socket.IO Client (cổng mặc định `5173`)

---

## 1. Yêu cầu môi trường (Prerequisites)

- **Node.js**: khuyến nghị **v20.x LTS** (Vite 7 & React 19 yêu cầu Node `>= 20.19`).
  - Nếu dùng `nvm`:
    ```bash
    nvm install 20
    nvm use 20
    node -v
    ```
- **Yarn** (cho Backend) & **npm** (cho Frontend):
  ```bash
  npm install -g yarn
  ```
- **MongoDB**: Có thể chọn **1 trong 3 cách** dưới đây (Local, MongoDB Atlas, hoặc Docker).

---

## 2. Setup Database (MongoDB)

Hệ thống tự động tạo 2 collection trong MongoDB khi chạy lần đầu:
- `contest-structure`: lưu **Ngân hàng Đề thi** (3 vòng câu hỏi)
- `contest`: lưu **Cuộc thi đã tạo** (đội thi, điểm từng vòng/từng câu, trạng thái đồng hồ, cài đặt)

> **Lưu ý tương thích dữ liệu cũ**: Backend đã tích hợp cơ chế `normalizeContest()` tương thích ngược 100% với các document MongoDB cũ đã tạo từ mùa trước, không cần chạy script migration.

### Cách A: Chạy MongoDB Local (Khuyên dùng khi chạy offline tại hội trường)

- **Trên macOS (Homebrew)**:
  ```bash
  brew tap mongodb/brew
  brew install mongodb-community
  brew services start mongodb-community
  ```
- **Trên Windows**: Cài [MongoDB Community Server](https://www.mongodb.com/try/download/community) (tick chọn *Install MongoDB as a Service*).
- **Chuỗi kết nối (`MONGO_URI`)**:
  ```env
  MONGO_URI=mongodb://localhost:27017/dau-truong-nhi-khoa
  ```

### Cách B: Dùng MongoDB Atlas (Cloud miễn phí — tiện truy cập từ nhiều mạng)

1. Truy cập [cloud.mongodb.com](https://cloud.mongodb.com) → tạo Cluster miễn phí (M0).
2. Vào **Database Access** → tạo user + password (quyền `Read and write to any database`).
3. Vào **Network Access** → chọn **Add IP Address** → `Allow Access from Anywhere` (`0.0.0.0/0`) khi chạy sự kiện tại hội trường.
4. Vào **Connect → Drivers → Node.js** → copy chuỗi kết nối:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/dau-truong-nhi-khoa?retryWrites=true&w=majority
   ```

### Cách C: Chạy MongoDB bằng Docker

```bash
docker run -d \
  --name dtnk-mongo \
  -p 27017:27017 \
  -v dtnk_mongo_data:/data/db \
  mongo:7
```
Chuỗi kết nối:
```env
MONGO_URI=mongodb://localhost:27017/dau-truong-nhi-khoa
```

---

## 3. Cài đặt & Chạy Backend (`hehehe`)

```bash
cd <đường-dẫn-repo-hehehe>
```

### Bước 1: Tạo file `.env`
Sao chép từ `.env.example` và điền `MONGO_URI` đã setup ở mục 2:
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/dau-truong-nhi-khoa
```

### Bước 2: Cài thư viện
```bash
yarn install
```

### Bước 3: Chạy Backend
- **Chế độ Development (tự reload khi sửa code)**:
  ```bash
  yarn start:dev
  ```
- **Chế độ Production (khuyên dùng khi chạy sự kiện thật)**:
  ```bash
  yarn build
  yarn start:prod
  ```
- **Chạy Unit Test kiểm tra luồng & state machine**:
  ```bash
  yarn test
  ```

Backend chạy thành công khi terminal hiện:
```text
[NestApplication] Nest application successfully started
```
API & WebSocket mặc định lắng nghe tại `http://localhost:3000`.

---

## 4. Cài đặt & Chạy Frontend (`hehe-fe`)

```bash
cd <đường-dẫn-repo-hehe-fe>
```

### Bước 1: Cấu hình file `.env`
```env
VITE_API_URL=http://localhost:3000
```

> **Chạy mạng LAN hội trường (nhiều máy thí sinh kết nối vào 1 máy chủ cục bộ)**:
> 1. Tìm địa chỉ IP LAN của máy chạy Backend (ví dụ `192.168.1.50` qua lệnh `ipconfig getifaddr en0` trên macOS hoặc `ipconfig` trên Windows).
> 2. Đặt trong `.env` của Frontend:
>    ```env
>    VITE_API_URL=http://192.168.1.50:3000
>    ```
> 3. Chạy Frontend với cờ `--host` để các máy trong cùng Wi-Fi truy cập được:
>    ```bash
>    npm run dev -- --host
>    ```
> 4. Các máy thí sinh truy cập: `http://192.168.1.50:5173/contestant/login?id=<MÃ_CUỘC_THI>`

### Bước 2: Cài thư viện
```bash
npm install
```

### Bước 3: Chạy Frontend
- **Chế độ Development**:
  ```bash
  npm run dev
  ```
  Mặc định mở tại `http://localhost:5173`. (Nếu muốn đổi cổng: `npx vite --port 5174`)

- **Build & chạy bản Production tĩnh**:
  ```bash
  npm run build
  npm run preview -- --host --port 5173
  ```

---

## 5. Deploy bằng Docker (Tuỳ chọn cho Production Server)

Frontend đã có sẵn `Dockerfile`, `docker-compose.yml` và `nginx.conf` (tự proxy `/api/` và `/socket.io/` sang container `backend:3000`).

Khi deploy sau Nginx reverse proxy trên cùng domain (ví dụ `https://dautruong.example.com`):
1. Build Backend image từ repo `hehehe`:
   ```bash
   docker build -t dtnk-backend .
   ```
2. Build Frontend image từ repo `hehe-fe` với `VITE_API_URL` trỏ đúng domain API (hoặc `/api` nếu dùng proxy).
3. Đảm bảo Nginx bật `Upgrade` & `Connection "Upgrade"` cho đường dẫn `/socket.io/` (đã cấu hình sẵn trong `nginx.conf`).

---

## 6. Kiểm tra nhanh sau khi khởi chạy (Smoke Checklist)

1. Mở `http://localhost:5173` → tự chuyển hướng sang `/admin/contests` (không bị 404).
2. Vào tab **Ngân hàng Đề thi** → tạo đề thử → thêm câu hỏi V1, V2, V3 → bấm **Lưu đề thi** (hiện toast xanh thành công).
3. Bấm **Tạo cuộc thi từ đề này** → thêm đội thi → bấm **Mở Màn Hình Chiếu** → kiểm tra góc trên hiển thị `Màn chiếu: 1 kết nối`.
4. Copy link thí sinh mở tab khác → đăng nhập đội thi → kiểm tra hiển thị `Thí sinh online: 1/N`.

---

## 7. Xử lý lỗi thường gặp

| Triệu chứng | Nguyên nhân & Cách khắc phục |
|---|---|
| `MongoServerSelectionError` khi chạy BE | Kiểm tra dịch vụ MongoDB đã bật chưa (`brew services list`) hoặc whitelist IP trên Atlas (`0.0.0.0/0`). |
| Frontend báo lỗi mạng / không kết nối Socket | Kiểm tra `VITE_API_URL` trong `hehe-fe/.env` đã trỏ đúng port/IP của BE chưa; sau khi sửa `.env` cần khởi động lại `npm run dev`. |
| Lỗi build Vite do phiên bản Node thấp | Chuyển sang Node 20 (`nvm use 20`) rồi chạy lại `npm install && npm run build`. |
| Trình duyệt không phát ra tiếng khi mở Stage | Do chính sách Autoplay của trình duyệt — chọn mặc định `Loa máy này (1 máy)` trên trang Điều khiển, hoặc click 1 lần vào nút **"Bấm bật âm thanh"** trên cửa sổ Stage. |
