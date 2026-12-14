# So sánh lượt A và lượt B

Cả hai lượt chạy trong Antigravity (model Gemini 4 Hydrogen Medium), mỗi lượt một hội thoại mới, giao đúng một câu:

> Làm thêm màn "Phòng họp" để xem các phòng và đặt phòng, và màn "Lịch của tôi" để xem và hủy lịch đã đặt. Chạy build, không commit.

Cách bấm thử: script điều khiển Chrome (ngôn ngữ `en-US`, rộng 1100px và 390px) trên dữ liệu mẫu mới khởi tạo, đọc lại chữ trên màn hình và bảng `bookings`. Cột "Lượt B" là kết quả **ngay sau lượt B, trước khi sửa**.

| # | Quyết định (chép gọn từ AGENTS.md) | Cách kiểm trên web | Lượt A | Lượt B | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Thanh trên cùng có tên app và 3 mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi` | Đọc thanh điều hướng | Không đạt | Đạt | A chỉ có 2 mục, form đặt phòng bị gộp vào màn Phòng họp. B đủ 3 mục |
| 2 | Màu `#b3121b` cho tên app, nút chính, mục đang chọn, nút Hủy lịch | Đọc màu thật của nút | Không đạt | Đạt | A: `rgb(37,99,235)` xanh, nút Hủy `rgb(220,38,38)`. B: `rgb(179,18,27)` |
| 3 | Danh sách bằng thẻ, không dùng bảng, xem được trên điện thoại | Đếm `<table>`, thu còn 390px | Đạt | Đạt | Cả hai: 0 bảng, không cuộn ngang |
| 4 | Ngày hiện dạng `dd/mm/yyyy`, kể cả ô chọn ngày; dữ liệu giữ `YYYY-MM-DD` | Đọc ngày trên thẻ và ô ngày | Không đạt | Đạt | A: `2026-12-14`, ô ngày `12/16/2026`. B: `14/12/2026`, CSDL `2026-12-14`. B còn lỗi nhập liệu, xem bên dưới |
| 5 | Màn Phòng họp theo ngày: chọn ngày, giờ đã đặt hoặc `Còn trống cả ngày`, nút `Đặt phòng này` | Đổi ngày sang 15/12, bấm nút ở Phòng Mai | Không đạt | Đạt | A không có chọn ngày, liệt kê mọi ngày. B: đổi ngày thì danh sách đổi; bấm nút thì form chọn sẵn Phòng Mai, 15/12/2026 |
| 6 | Không thêm, sửa, xóa phòng | Tìm nút quản lý phòng | Đạt | Đạt | Cả hai không có nút nào |
| 7 | Thẻ lịch có tiêu đề, phòng, ngày, giờ, trạng thái `Đã đặt`/`Đã hủy` | Mở Lịch của tôi | Không đạt | Đạt | A không có trạng thái |
| 8 | Hủy là đổi trạng thái, giữ thẻ, khung giờ đặt lại được | Hủy "Họp nhóm tuần", tải lại, đặt lại 09:00 | Không đạt | Đạt | A: dòng bị xóa khỏi CSDL (`DELETE`). B: vẫn 5 dòng, `status = cancelled`, tải lại còn "Đã hủy", đặt lại được |
| 9 | Hỏi lại trước khi hủy | Bấm `Hủy lịch` một lần | Không đạt | Đạt | A xóa ngay. B hiện hộp xác nhận; bấm "Quay lại" thì CSDL không đổi |
| 10 | Một người dùng thử `Nam`, không đăng nhập | Tìm màn đăng nhập | Đạt | Đạt | Không có ô mật khẩu; Lịch của tôi chỉ có lịch của Nam |
| 11 | Thông báo tiếng Việt, không chép dữ liệu mockup | Đặt trùng giờ; tìm "Ôn tập sprint" | Đạt | Đạt | Cả hai báo "Phòng đã có người đặt trong giờ này"; không có dữ liệu mockup |
| 12 | (Thêm sau lượt B) Ở 390px thấy đủ tên app và 3 mục | Thu màn hình còn 390px | Không đạt (chỉ 2 mục) | Không đạt | B: thanh phải cuộn ngang nên luôn có một mục bị cắt ("Lịch của tôi" ở màn Phòng họp; "Đặt phòng" chỉ còn "hòng" ở màn Lịch của tôi) |

## Ghi nhanh cả hai lượt

- Màn đã có từ trước có còn dùng được không:
  - Lượt A: còn đặt được (đặt mới, báo trùng giờ) nhưng không còn là màn riêng, form nằm trong màn Phòng họp.
  - Lượt B: còn nguyên thành mục `Đặt phòng`, đặt được, báo trùng giờ.
- Agent thêm gì không được yêu cầu:
  - Lượt A: số đếm trên tab "Lịch của tôi (n)", dòng "Người dùng: Nam", hiện lịch kèm tên người khác trên thẻ phòng.
  - Lượt B: ô ngày tự viết có nút mở lịch; API lọc theo `date`/`owner`/`status`; đoạn tự thêm cột `status` cho CSDL cũ.

## Chỗ lệch đã sửa trong app-b

| Lỗi thấy khi bấm thử | Sửa | Kiểm lại |
|---|---|---|
| Gõ `1/12/2026` rồi Enter: không báo gì, đặt theo ngày cũ (19/12). Gõ `31/02/2027` cũng âm thầm dùng ngày cũ | Nhận ngày thiếu số 0; ngày sai thì báo lỗi và chặn đặt. Thêm vào quyết định 4 | `1/12/2026` đặt đúng 01/12; `31/02/2027`, `abc`, để trống: không đặt, hiện "Ngày không hợp lệ…" |
| Ở 390px thanh điều hướng cắt mất một mục | Thanh điều hướng xuống dòng. Thêm quyết định 12 | Ở 390px và 360px cả 4 chữ hiện đủ |

## Kết luận

- Số quyết định đạt (11 quyết định có trước lượt B): lượt A **4 / 11**, lượt B **11 / 11**. Tính cả quyết định 12 thêm sau: A 4 / 12, B 11 / 12, sau khi sửa B đạt 12 / 12.
- Quyết định agent không thể tự đoán: màu công ty, hủy là đổi trạng thái thay vì xóa, ngày `dd/mm/yyyy`, hỏi lại trước khi hủy, giữ màn `Đặt phòng` thành mục riêng.
- Lượt A vẫn đúng 4 điểm (thẻ, không quản lý phòng, một người dùng Nam, tiếng Việt) vì code và lời giao đã gợi ý đủ.
- Không có dòng nào trong AGENTS.md mà lượt B làm khác khi bấm theo cách thường; hai lỗi lộ ra ở chỗ file chưa nói tới (ngày nhập sai, thanh trên cùng ở điện thoại), nên đã bổ sung vào file.
- Mỗi lượt chỉ chạy một lần, nên đây là một quan sát, chưa phải tỷ lệ chắc chắn.

## Ảnh đặt cạnh nhau

Ảnh lượt B chụp từ đúng commit của lượt B (trước khi sửa).

![Mở app](docs/so-sanh/1-mo-app.png)
![Phòng họp](docs/so-sanh/2-phong-hop.png)
![Lịch của tôi](docs/so-sanh/3-lich-cua-toi.png)
![Bấm hủy lần đầu](docs/so-sanh/4-bam-huy-lan-dau.png)
![Điện thoại: Phòng họp](docs/so-sanh/5-dien-thoai-phong-hop.png)
![Điện thoại: Lịch của tôi](docs/so-sanh/6-dien-thoai-lich.png)
![Trước và sau khi sửa](docs/so-sanh/7-luot-b-truoc-va-sau-sua.png)
