# Hướng dẫn Cài đặt & Khởi chạy Hệ thống "Đấu Trường Nhi Khoa" (Full-stack: DB + BE + FE)

Tài liệu gộp đầy đủ hướng dẫn cài đặt **Database (MongoDB)**, **Backend (`hehehe`)** và **Frontend (`hehe-fe`)** trong cùng một nơi.

> Xem thêm tài liệu hướng dẫn vận hành sân khấu cho BTC / MC / Thí sinh tại: [`USER_GUIDE.md`](./USER_GUIDE.md)

---

## 1. Link Repo & Clone nhanh

Hệ thống gồm 2 repository:
- **Backend (`hehehe`)**: https://github.com/haile1501/hehehe — NestJS + Mongoose (MongoDB) + Socket.IO (cổng mặc định `3000`)
- **Frontend (`hehe-fe`)**: https://github.com/haile1501/hehe-fe — React 19 + Vite + MUI v7 + Redux Toolkit + Socket.IO Client (cổng mặc định `5173`)

### Lệnh clone cả 2 repo
**HTTPS:**
```bash
git clone https://github.com/haile1501/hehehe.git
git clone https://github.com/haile1501/hehe-fe.git
```

**SSH:**
```bash
git clone git@github.com:haile1501/hehehe.git
git clone git@github.com:haile1501/hehe-fe.git
```

### Công cụ cần cài đặt
- **Node.js v20.x LTS** *(Vite 7 & React 19 yêu cầu Node `>= 20.19`)*:
  ```bash
  nvm install 20
  nvm use 20
  node -v
  ```
- **Yarn** (dùng cho Backend) & **npm** (đi kèm Node, dùng cho Frontend):
  ```bash
  npm install -g yarn
  ```
- **MongoDB**: Chọn 1 trong 3 cách ở Mục 2 bên dưới.

---

## 2. Setup Database (MongoDB)

Hệ thống tự động khởi tạo 2 collection khi chạy:
- `contest-structure`: Lưu **Ngân hàng Đề thi** (câu hỏi 3 vòng)
- `contest`: Lưu **Cuộc thi đã tạo** (đội thi, bảng điểm từng vòng/từng câu, đồng hồ đồng bộ, cài đặt sân khấu)

> **Tương thích dữ liệu cũ**: Backend có sẵn `normalizeContest()`, tự động đọc mượt các document MongoDB từ phiên bản cũ mà không cần migration.

### Cách A: MongoDB Local (Khuyên dùng khi tổ chức offline tại hội trường — ổn định nhất)
- **macOS (Homebrew)**:
  ```bash
  brew tap mongodb/brew
  brew install mongodb-community
  brew services start mongodb-community
  ```
- **Windows**: Tải [MongoDB Community Server](https://www.mongodb.com/try/download/community) (tick *Install MongoDB as a Service*).
- **Chuỗi kết nối**:
  ```env
  MONGO_URI=mongodb://localhost:27017/dau-truong-nhi-khoa
  ```

### Cách B: MongoDB bằng Docker (Nhanh gọn, sạch máy)
```bash
docker run -d \
  --name dtnk-mongo \
  -p 27017:27017 \
  -v dtnk_mongo_data:/data/db \
  mongo:7
```
- **Chuỗi kết nối**:
  ```env
  MONGO_URI=mongodb://localhost:27017/dau-truong-nhi-khoa
  ```

### Cách C: MongoDB Atlas (Cloud miễn phí)
1. Vào [cloud.mongodb.com](https://cloud.mongodb.com) → tạo Cluster miễn phí (M0).
2. Vào **Database Access** → tạo tài khoản DB (quyền `Read and write to any database`).
3. Vào **Network Access** → **Add IP Address** → chọn `Allow Access from Anywhere` (`0.0.0.0/0`).
4. Vào **Connect → Drivers → Node.js** → lấy chuỗi kết nối:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/dau-truong-nhi-khoa?retryWrites=true&w=majority
   ```

---

## 3. Clone & Cấu hình Backend (`hehehe`)

```bash
git clone https://github.com/haile1501/hehehe.git
cd hehehe
```

### Bước 1: Tạo file `.env`
Tạo file `.env` tại thư mục gốc repo `hehehe`:
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/dau-truong-nhi-khoa
```
*(Thay `MONGO_URI` tương ứng nếu dùng MongoDB Atlas ở Cách C).*

### Bước 2: Cài thư viện & Chạy Backend
```bash
yarn install

# Chạy chế độ Dev (tự reload khi sửa code):
yarn start:dev

# Hoặc build & chạy chế độ Production (khuyên dùng khi chạy sự kiện thật):
yarn build
yarn start:prod

# Chạy Unit Test kiểm tra state machine, timer & tính điểm:
yarn test
```

Khi terminal báo `[NestApplication] Nest application successfully started`, Backend đã sẵn sàng tại `http://localhost:3000`.

---

## 4. Clone & Cấu hình Frontend (`hehe-fe`)

Mở một terminal mới:
```bash
git clone https://github.com/haile1501/hehe-fe.git
cd hehe-fe
```

### Bước 1: Tạo file `.env`
```env
VITE_API_URL=http://localhost:3000
```

### Bước 2: Cài thư viện & Chạy Frontend
```bash
npm install

# Chạy chế độ Dev:
npm run dev

# Hoặc build & chạy bản Production tĩnh:
npm run build
npm run preview -- --host --port 5173
```

Mở trình duyệt vào `http://localhost:5173` (hệ thống tự chuyển sang `/admin/contests`).

---

## 5. Chạy Mạng LAN Hội trường (Nhiều máy thí sinh cùng kết nối)

Khi dùng **1 laptop chủ** chạy cả MongoDB + BE + FE cho các đội thí sinh dùng laptop/tablet trong cùng mạng Wi-Fi:

1. **Lấy địa chỉ IP LAN của máy chủ**:
   - macOS: `ipconfig getifaddr en0`
   - Windows: `ipconfig` (dòng *IPv4 Address*, ví dụ `192.168.1.50`)
2. **Sửa `hehe-fe/.env`**:
   ```env
   VITE_API_URL=http://192.168.1.50:3000
   ```
3. **Khởi chạy BE & FE mở lắng nghe LAN**:
   - Terminal 1 (Backend): `yarn build && yarn start:prod` *(mặc định lắng nghe `0.0.0.0:3000`)*
   - Terminal 2 (Frontend): `npm run dev -- --host` *(hoặc `npm run build && npm run preview -- --host --port 5173`)*
4. **Đường dẫn sử dụng**:
   - Máy kỹ thuật (Admin): `http://localhost:5173/admin/contests`
   - Máy chiếu phụ (mở từ nút *Mở Màn Hình Chiếu*): `http://localhost:5173/stage?id=<MÃ_CUỘC_THI>`
   - Máy các đội thí sinh: `http://192.168.1.50:5173/contestant/login?id=<MÃ_CUỘC_THI>`

---

## 6. Deploy Production với Docker & Nginx (Tuỳ chọn)

Repo `hehe-fe` đã có sẵn `Dockerfile`, `docker-compose.yml` và `nginx.conf` (tự proxy `/api/` và `/socket.io/` sang container `backend:3000`).
- Build Backend: `docker build -t dtnk-backend .` (trong `hehehe`)
- Build Frontend: `docker build -t dtnk-frontend .` (trong `hehe-fe`, đặt `VITE_API_URL` trỏ đúng domain API)
- Đảm bảo Nginx giữ header `Upgrade` & `Connection "Upgrade"` cho `/socket.io/` (đã cấu hình sẵn trong `nginx.conf`).

---

## 7. Tổng hợp API & Socket.IO chính

### REST API (`/contest` & `/contest-structure`)
- **Đề thi (`/contest-structure`)**: `GET /`, `POST /`, `GET /:id`, `POST /:id`, `DELETE /:id`
- **Cuộc thi (`/contest/admin`)**:
  - `GET /`, `POST /`, `GET /:id`, `DELETE /:id`
  - `POST /:id/clone` — Nhân bản cuộc thi (giữ nguyên câu hỏi & đội để duyệt thử)
  - `POST /:id/teams` — Cập nhật danh sách đội (giữ nguyên điểm/màu)
  - `POST /:id/navigate` — Điều hướng 2 chiều & nhảy tự do (`next | prev | jump`)
  - `POST /:id/reset` — Reset 3 cấp độ (`all | round | question`)
  - `POST /:id/timer` — Đồng hồ đồng bộ (`start | pause | resume | reset | add`)
  - `POST /:id/round1-score-override` — Điều chỉnh điểm khiếu nại Vòng 1
  - `POST /:id/round2-star` — Điều khiển mở/đóng Ngôi sao Vòng 2 từ xa
  - `POST /:id/round2-scores` — Lưu điểm riêng Vòng 2
  - `POST /:id/round3-finalists` — Chọn 2 đội vào Chung kết Vòng 3
  - `POST /:id/round3-scores` — Nhập điểm từng câu Vòng 3 & chuyển sang BXH 2 đội
  - `POST /:id/settings` — Cài đặt `autoStartTimer`, `autoRevealOnTimeout`, `round3ScoreMode`, `stageOverlay`
- **Thí sinh (`/contest/contestant`)**: `POST /login`, `POST /submit`

### Socket.IO (Room-scoped theo `contestId`)
- **Server → Room**: `contest-updated` (`{ contest, serverNow, cue }`), `presence-updated` (`{ admins, stages, teams }`), `play-sound`
- **Client → Server**: `submit`, `next`, `prev`, `jump`, `timer-control`, `round2-star`, `update-settings`, `reset-contest`, `play-sound-admin`

---

## 8. Kiểm tra nhanh & Xử lý lỗi thường gặp

### Smoke Checklist sau khi bật server
1. Vào `http://localhost:5173` → tự chuyển hướng sang `/admin/contests`.
2. Tạo 1 đề thi thử (V1, V2, V3) → bấm **Lưu đề thi** → **Tạo cuộc thi từ đề này**.
3. Thêm đội thi → bấm **Mở Màn Hình Chiếu** → góc trên báo `Màn chiếu: 1 kết nối`.
4. Copy link thí sinh mở tab khác → đăng nhập đội thi → góc trên báo `Thí sinh online: 1/N`.

### Lỗi thường gặp
| Lỗi | Cách khắc phục |
|---|---|
| `MongoServerSelectionError` | Bật dịch vụ MongoDB local (`brew services start mongodb-community`) hoặc whitelist IP `0.0.0.0/0` trên MongoDB Atlas. |
| FE không kết nối được BE / Socket | Kiểm tra `VITE_API_URL` trong `hehe-fe/.env` đúng IP/port BE chưa; sửa `.env` xong cần restart `npm run dev`. |
| Lỗi build Vite do Node cũ | Chạy `nvm use 20` rồi `npm install && npm run build`. |
| Không nghe tiếng trên trình duyệt | Chọn `Loa máy này (1 máy)` dưới khung Live Preview trên trang Điều khiển, hoặc click nút **"Bấm bật âm thanh"** 1 lần trên cửa sổ Stage. |
