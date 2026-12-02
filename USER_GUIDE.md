# Hướng dẫn Vận hành & Sử dụng Nền tảng "Đấu Trường Nhi Khoa"

Tài liệu dành cho **Ban Tổ Chức (BTC)**, **Kỹ thuật viên điều phối**, **MC** và **Các đội thí sinh**.

---

## 1. Tổng quan Mô hình Vận hành 1 Máy Duy Nhất

Phiên bản mới đã gộp toàn bộ **Điều khiển chương trình + Xem trước màn chiếu/thí sinh + Phát hiệu ứng âm thanh** về **1 laptop duy nhất** cắm ra máy chiếu / màn LED sân khấu:

```text
[1 Laptop Kỹ thuật duy nhất]
 ├── Màn hình Laptop (Chính)  ──► Trang Điều khiển (/admin/contests/control)
 │                                • Xem trước trực tiếp màn chiếu & màn hình từng đội
 │                                • Điều khiển luồng 3 vòng, đồng hồ, Ngôi sao V2 từ xa
 │                                • Phát hiệu ứng âm thanh (cắm jack loa / HDMI)
 │
 └── Màn hình Máy chiếu (Phụ) ──► Cửa sổ Trình chiếu (/stage?id=...)
                                  • Toàn màn hình (phím F), tự ẩn con trỏ chuột sau 1.8s
                                  • Không bao giờ lộ giao diện Admin hay con trỏ chuột!
```

### Checklist 4 bước chuẩn bị máy chiếu chuyên nghiệp trước giờ G
1. **Cắm dây HDMI/VGA** → chọn chế độ **Extend Display (Mở rộng màn hình)** (*tuyệt đối không chọn Duplicate/Mirror*).
2. **Bật chế độ Không làm phiền (Do Not Disturb / Focus)** trên macOS/Windows để chặn 100% thông báo hệ thống (Zalo, Messenger, email...) hiện đè lên màn chiếu.
3. Trên trang Điều khiển Admin, bấm nút **"Mở Màn Hình Chiếu"** → kéo cửa sổ trình duyệt mới sang màn chiếu phụ → nhấn phím **`F`** (hoặc nút *Toàn màn hình*). Sau 1.8 giây không di chuột, con trỏ và thanh công cụ sẽ **tự biến mất hoàn toàn**.
4. Ở thanh **Âm thanh** dưới khung Live Preview, để mặc định **`Loa máy này (1 máy)`** và thử bấm 1 nút âm thanh (VD: `Đúng` / `Hồi hộp`) để kiểm tra loa hội trường. *(Nếu sân khấu vẫn dùng máy thứ 2 riêng để chiếu và cắm loa, chọn `Loa Màn chiếu (2 máy)` rồi bấm 1 lần vào "Bấm bật âm thanh" ở cửa sổ Stage).*

---

## 2. Tạo Đề thi & Khởi tạo Cuộc thi

### Bước 1: Soạn Ngân hàng Đề thi
1. Truy cập `/admin/contests` → chọn tab **Ngân hàng Đề thi** → bấm **"Tạo đề thi mới"**.
2. Nhập tên đề (có thể sửa trực tiếp tiêu đề đề thi ngay trên trang soạn câu hỏi).
3. Soạn câu hỏi cho 3 vòng:
   - **Vòng 1 (Trắc nghiệm tốc độ)**: Nhập nội dung câu hỏi, tải ảnh (tuỳ chọn), cài **Thời gian (giây)** mặc định `30s`, nhập các phương án A/B/C/D (có thể thêm/xoá phương án), tick Radio chọn đáp án đúng, và nhập **Giải thích đáp án** *(hiển thị khi công bố đáp án hoặc giải đáp khiếu nại)*.
   - **Vòng 2 (Chọn Ngôi sao)**: Thêm từng câu hỏi Ngôi sao, cài thời gian gợi ý (mặc định `60s`), tải ảnh (tuỳ chọn), nhập **Đáp án / Gợi ý chấm điểm** cho BGK.
   - **Vòng 3 (Chung kết đối kháng)**: Thêm các câu hỏi tình huống lâm sàng/bài báo dài, cài **Thời gian đếm ngược** (mặc định `15s`), tải ảnh (tuỳ chọn) và nhập **Đáp án chính thức**.
   - Dùng nút mũi tên `↑ / ↓` để đổi thứ tự câu hỏi.
4. Bấm **"Lưu đề thi"** (màu xanh) để lưu toàn bộ lên hệ thống.

### Bước 2: Khởi tạo Cuộc thi & Đội thi
1. Ngay trên trang Đề thi, bấm **"Tạo cuộc thi từ đề này"** → đặt tên cuộc thi → hệ thống tự lưu đề và mở thẳng **Bảng Điều Khiển**.
2. Trong mục **Chuẩn bị đội thi**, bấm **"Thêm đội thi"** cho từng đội: nhập **Tên đội**, **Mật khẩu**, chọn **Màu đại diện** (dùng để tô màu nổi bật trên BXH).
3. Bấm **"Lưu danh sách đội lên hệ thống"**.
4. Bấm nút **"Copy Link Thí sinh"** ở thanh trên cùng (hoặc nút copy bên cạnh từng đội để lấy sẵn Link + Tên đội + Mật khẩu) gửi cho các đội đăng nhập.
   - *Lưu ý*: Kể cả sau khi cuộc thi đã bắt đầu, bạn vẫn có thể bấm nút **"Đội thi (N)"** trên thanh tiêu đề để sửa mật khẩu/màu hoặc thêm đội khẩn cấp mà không mất điểm số.

> **Mẹo duyệt thử (Rehearsal)**: Ở tab **Cuộc thi đã tạo**, bấm biểu tượng **Nhân bản** trên card cuộc thi để tạo 1 bản sao y hệt (giữ nguyên toàn bộ câu hỏi & đội) chạy duyệt trước sự kiện mà không ảnh hưởng phòng thi thật!

---

## 3. Hướng dẫn cho Thí sinh (và Chế độ Viewer)

1. Mở link thí sinh nhận được từ BTC: `/contestant/login?id=<MÃ_CUỘC_THI>` *(mã cuộc thi đã tự điền sẵn)*.
2. Nhập **Tên đội** và **Mật khẩu** → bấm **"Vào phòng thi"**.
   - *(Tuỳ chọn — nếu dùng máy phụ để chiếu màn hình theo cách cũ: nhập tên đội là `viewer`, không cần mật khẩu).*
3. Khi thấy chữ **"Trực tuyến"** (màu xanh) ở góc dưới phải là đã kết nối thành công; màn hình Admin sẽ tự tăng bộ đếm `Thí sinh online`.
4. **An toàn khi lỡ bấm tải lại trang (F5)**: Phiên đăng nhập, đáp án đã chốt và đồng hồ đếm ngược đều được tự động giữ lại và đồng bộ chính xác với máy chủ — không bị văng ra trang đăng nhập.

---

## 4. Điều phối chi tiết từng Vòng thi

### Bảng Phím tắt nhanh (trên cửa sổ Điều khiển)
| Phím | Tác dụng |
|---|---|
| `→` (Mũi tên phải) | Chuyển sang **Bước tiếp theo** |
| `←` (Mũi tên trái) | **Quay lại** bước trước |
| `Space` (Phím cách) | **Bắt đầu / Tạm dừng / Tiếp tục** đồng hồ đếm ngược |
| `F` *(trên cửa sổ Stage)* | Bật / Tắt **Toàn màn hình** |

---

### Vòng 1: Trắc nghiệm Tốc độ (3 bước mỗi câu)
**Luồng**: `1. Chiếu câu hỏi` → `2. Chiếu đáp án` → `3. Chiếu BXH`

1. Bấm **"BẮT ĐẦU CUỘC THI"** để mở Câu 1.
2. **Đồng hồ & Tự động hoá** (có thể bật/tắt 2 công tắc ngay trong khung *Đồng hồ đồng bộ*):
   - **Tự đếm giờ khi mở câu hỏi (BẬT mặc định)**: Mở câu là đồng hồ chạy ngay. Nếu muốn MC đọc hết đề rồi mới cho thí sinh bấm chọn, hãy **TẮT** công tắc này → thí sinh sẽ thấy thông báo *"Chờ MC bắt đầu tính giờ"* cho đến khi bạn bấm `Space` / **Bắt đầu đếm**.
   - **Tự chốt & mở đáp án khi hết giờ / đủ đội (BẬT mặc định)**: Ngay khi đồng hồ về `0` hoặc tất cả đội đều đã chọn đáp án, máy chủ tự động khoá trả lời, phát âm thanh, tính điểm tốc độ (**Nhanh nhất +20, Nhì +15, Ba +10, từ Thứ 4 trở đi +5**) và chuyển sang màn hình **Đáp án**.
3. Trong lúc các đội đang trả lời, bảng **Theo dõi Vòng 1** bên phải hiển thị realtime đội nào đã chọn đáp án nào và mất bao nhiêu giây.
4. Bấm **"CHIẾU BẢNG XẾP HẠNG"** để lên BXH sau mỗi câu (hiển thị cả điểm cộng riêng của câu vừa rồi và tổng điểm).

---

### Vòng 2: Chọn Ngôi sao Hy vọng (3 bước)
**Luồng**: `1. Phân bổ câu hỏi` → `2. Bảng Ngôi sao & Chấm điểm` → `3. BXH Vòng 2 & Chọn Top 2`

1. **Bước 1 — Phân bổ câu hỏi**: Chọn từng Ngôi sao cho từng đội (hoặc bấm **"Chia ngẫu nhiên"**) → bấm **"Lưu phân bổ câu hỏi"**.
2. **Bước 2 — Mở Bảng Ngôi sao**:
   - Bấm **"MỞ BẢNG NGÔI SAO VÒNG 2"**. Màn chiếu hiển thị lưới các Ngôi sao; màn hình từng đội tự động hiện đúng câu hỏi của đội mình.
   - **Điều khiển Ngôi sao từ xa**: Ngay trên máy Admin, bấm nút **`Sao 1` / `Sao 2` / ...** để mở câu hỏi Ngôi sao đó lên máy chiếu (kèm hiệu ứng âm thanh, không cần di chuột sang máy chiếu!).
   - Có thể bấm **Bắt đầu đếm** trên đồng hồ đồng bộ nếu phần thi có giới hạn thời gian trả lời, và gạt công tắc **"Chiếu đáp án"** để hiện gợi ý đáp án lên màn chiếu khi cần.
   - Xong phần của đội đó, bấm **"Đóng sao #X"** → màn chiếu quay lại lưới Ngôi sao và tự đánh dấu tick xanh hoàn thành cho ngôi sao vừa thi.
   - Nhập điểm riêng của Vòng 2 cho từng đội ở bảng **Nhập điểm Vòng 2** bên dưới → bấm **"Lưu điểm V2"** (tự cộng vào tổng điểm, giữ nguyên màu đội).
3. **Bước 3 — BXH Vòng 2 & Chốt Top 2 vào Chung kết**:
   - Bấm **"CHIẾU BẢNG XẾP HẠNG"** để lên Bục vinh quang Vòng 2.
   - Hệ thống tự động chọn sẵn **Top 2 đội điểm cao nhất** vào Vòng 3. Nếu có trường hợp đồng điểm hoặc cần thay đổi, tick chọn lại 2 đội ở khung **Chọn 2 đội vào Chung kết** → bấm **"Xác nhận 2 đội vào Vòng 3"**.

---

### Vòng 3: Chung kết Đối kháng — Đúng quy trình 4 bước mỗi câu
**Luồng chuẩn theo yêu cầu BTC**:
`1. Chiếu câu hỏi` → `2. Chiếu đáp án` → `3. Nhập điểm (2 đội)` → `4. Chiếu BXH Vòng 3 (CHỈ 2 ĐỘI)`

1. **Bước 1 — Chiếu câu hỏi**: Màn chiếu hiện bài báo/tình huống lâm sàng bên trái, đồng hồ sẵn sàng (mặc định 15s theo đề) bên phải. Đáp án chính thức hiển thị bí mật ở ô màu xanh trên máy Admin để MC theo dõi trước. Khi MC đọc xong, bấm **`Space`** hoặc **"Bắt đầu đếm (15s)"**.
2. **Bước 2 — Chiếu đáp án**: Bấm **"CHIẾU ĐÁP ÁN"** → đáp án chính thức bật lên đẹp mắt trên màn chiếu kèm âm thanh công bố.
3. **Bước 3 — Nhập điểm (2 đội)**: Bấm **"NHẬP ĐIỂM (2 ĐỘI)"**:
   - Màn chiếu vẫn giữ gọn Câu hỏi + Đáp án + dải thông báo *"Ban Giám Khảo đang tổng hợp điểm..."*.
   - Máy Admin hiện khung chấm điểm **riêng cho 2 đội Chung kết** với các nút bấm nhanh `0đ`, `+10đ`, `+20đ`, `+30đ`, `+50đ` (hoặc gõ số bất kỳ).
   - Bấm nút xanh **"Lưu điểm & Chiếu BXH Vòng 3"** để vừa lưu điểm vừa chuyển thẳng sang Bước 4 chỉ bằng 1 click!
4. **Bước 4 — Chiếu BXH Vòng 3 (Đối kháng VS)**:
   - Màn chiếu chỉ hiển thị **2 đội Chung kết đối đầu (VS)**, không hiển thị các đội đã bị loại ở V1–V2.
   - Bạn có thể chuyển nhanh giữa 2 chế độ hiển thị ngay trên máy Admin: **`Điểm V3 riêng (từ 0)`** *(mặc định)* hoặc **`Cộng dồn từ V1–V2`**.

---

### Tổng kết Cuối chương trình (`BXH Chung cuộc`)
Sau khi kết thúc câu cuối của Vòng 3, bấm **"CHIẾU BXH TỔNG KẾT"**:
- Màn chiếu phát nhạc chiến thắng, hiển thị **Top 3 Quán quân / Á quân / Hạng ba** cùng **Bảng tổng kết đầy đủ tất cả các đội** (gồm cả các đội đã dừng ở V1–V2) với cột điểm chi tiết `Vòng 1 | Vòng 2 | Vòng 3 | Tổng điểm`.

---

## 5. Xử lý Tình huống Khẩn cấp & Khiếu nại trên Sân khấu

| Tình huống thực tế | Thao tác xử lý nhanh trong 1–2 click |
|---|---|
| **Thí sinh khiếu nại câu hỏi cũ** | Vào khung **Điều hướng tự do & Xem lại câu hỏi** (góc dưới trái) → chọn Vòng → bấm trực tiếp vào số câu (`C1`, `C2`...) hoặc dùng nút **Quay lại**. Câu V1 đã thi sẽ tự mở ở **CHẾ ĐỘ XEM LẠI** (hiển thị đáp án đúng + giải thích, không xoá bài làm cũ, không cộng trùng điểm). Nếu BTC quyết định sửa điểm cho 1 đội, bấm biểu tượng **bút chì** cạnh điểm đội đó ở bảng Theo dõi Vòng 1. |
| **Mạng/máy lỗi giữa chừng 1 câu, cần cho thi lại câu đó** | Bấm **"Thi lại câu này"** (hoặc menu **Thi lại / Reset → Thi lại câu hiện tại**). Chỉ riêng đáp án và điểm câu đang mở bị xoá để thi lại sạch sẽ, mọi câu khác giữ nguyên. |
| **Muốn chạy lại từ đầu cả vòng hoặc cả chương trình** | Bấm **Thi lại / Reset → Thi lại Vòng X** hoặc **Reset toàn bộ cuộc thi**. Toàn bộ câu hỏi và danh sách đội được giữ nguyên, không bao giờ phải nhập lại đề! |
| **Cần tạm che màn chiếu (MC giao lưu / xử lý sự cố)** | Dưới khung Live Preview, bấm **"Màn chờ"** (hiện màn hình chờ logo Đấu Trường Nhi Khoa) hoặc **"Tắt đen"** (màn đen hoàn toàn). Xong xuôi bấm **"Trực tiếp"** để chiếu lại ngay. |
| **Muốn xem chính xác màn hình của 1 đội đang thấy gì** | Trên thanh tiêu đề khung Live Preview, đổi dropdown từ `Màn hình Sân khấu (Stage)` sang `Màn hình Đội: <Tên đội>` để kiểm tra tức thì mà không cần đi xuống bàn thí sinh. |
| **Cần tạo không khí sân khấu** | Bấm trực tiếp các nút **Soundboard**: `Đúng`, `Sai`, `Hồi hộp` (trống dồn), `Vỗ tay`, `Hết giờ`, `Chiến thắng`. |
