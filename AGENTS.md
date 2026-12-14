# Quy ước phát triển (AGENTS.md)

Các quyết định dưới đây được tổng hợp từ trao đổi của nhóm và thiết kế trong `docs/design/`, dùng để bổ sung những điểm code hiện tại chưa thể hiện và kiểm chứng trực tiếp trên giao diện web:

1. **Điều hướng 3 màn hình**: Thanh trên cùng hiển thị tên ứng dụng `Đặt phòng họp` và 3 mục điều hướng: `Đặt phòng`, `Phòng họp`, `Lịch của tôi`.
2. **Màu thương hiệu `#b3121b`**: Tên ứng dụng, các nút hành động chính (`Đặt phòng`, `Đặt phòng này`), nút `Hủy lịch` (chữ/viền) và mục điều hướng đang chọn (chữ và gạch chân) dùng màu đỏ `#b3121b`.
3. **Bố cục dạng thẻ, không dùng bảng**: Mọi danh sách (`Phòng họp`, `Lịch của tôi`) trình bày bằng thẻ (card) hiển thị tốt trên điện thoại, không dùng `<table>`.
4. **Hiển thị ngày dạng `dd/mm/yyyy`**: Ngày hiển thị cho người dùng trên giao diện (ví dụ `14/12/2026`) dùng định dạng `ngày/tháng/năm`, trong khi dữ liệu trao đổi với API/CSDL vẫn giữ `YYYY-MM-DD`. Ô chọn ngày cũng phải hiện `dd/mm/yyyy` dù trình duyệt đặt ngôn ngữ nào (không để trình duyệt tự hiện `mm/dd/yyyy`), chấp nhận nhập ngày/tháng thiếu số 0 (ví dụ `1/12/2026` hiểu là `01/12/2026`), và khi nhập ngày không hợp lệ (ví dụ `31/02/2027`) phải báo lỗi tiếng Việt rõ ràng và không cho đặt lịch hay âm thầm giữ ngày cũ mà không báo.
5. **Màn hình `Phòng họp` theo ngày**: Có bộ chọn ngày; mỗi thẻ phòng hiển thị tên phòng, sức chứa (`Sức chứa: X người`), các khung giờ đã đặt trong ngày (hoặc `Còn trống cả ngày` nếu chưa có lịch hoạt động) và nút `Đặt phòng này` để chuyển sang form `Đặt phòng` với phòng và ngày đã chọn sẵn.
6. **Không thêm, sửa, xóa phòng họp**: Phòng họp do hành chính quản lý; giao diện web không có chức năng tạo mới, chỉnh sửa hay xóa phòng.
7. **Màn hình `Lịch của tôi`**: Hiển thị các thẻ lịch đặt gồm tiêu đề cuộc họp, tên phòng, ngày (`dd/mm/yyyy`), khung giờ (`HH:MM–HH:MM`) và nhãn trạng thái (`Đã đặt` hoặc `Đã hủy`).
8. **Hủy lịch bằng đổi trạng thái**: Khi hủy lịch, hệ thống đổi trạng thái sang `Đã hủy` chứ không xóa bản ghi; thẻ `Đã hủy` vẫn giữ lại trên `Lịch của tôi` (không còn nút `Hủy lịch`) và khung giờ đó có thể được đặt lại.
9. **Xác nhận trước khi hủy**: Bấm nút `Hủy lịch` phải hiện bước hỏi xác nhận lại trước khi thực hiện hủy.
10. **Một người dùng thử `Nam`, chưa làm đăng nhập**: Không có màn hình hay thao tác đăng nhập; ứng dụng mặc định dùng tài khoản thử `Nam` cho việc đặt lịch và lọc danh sách `Lịch của tôi`.
11. **Thông báo tiếng Việt và dùng dữ liệu thật**: Mọi thông báo, nhãn và trạng thái hiển thị cho người dùng đều bằng tiếng Việt; dữ liệu hiển thị lấy từ API/CSDL, không chép dữ liệu mẫu từ ảnh mockup (ví dụ lịch `Ôn tập sprint`) vào ứng dụng.
12. **Thanh điều hướng đầy đủ ở chiều rộng 390px**: Trên màn hình hẹp (từ `390px` trở lên), thanh trên cùng phải hiển thị đầy đủ cả tên ứng dụng `Đặt phòng họp` và 3 mục điều hướng (`Đặt phòng`, `Phòng họp`, `Lịch của tôi`), không bị cắt chữ hay tràn ngang.
