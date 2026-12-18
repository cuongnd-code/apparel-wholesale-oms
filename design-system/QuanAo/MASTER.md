# QuanAo - Design System (MASTER)

Nguồn chuẩn cho giao diện. Đã chốt với chủ dự án ngày 2026-12-15 (xem `design-demo/demo.html`).
Tra cứu từ skill ui-ux-pro-max: phong cách Minimalism & Swiss, font Be Vietnam Pro (hỗ trợ tiếng Việt).

## Nguyên tắc
- Giao diện là khung **trung tính** để ảnh sản phẩm nổi bật (bán đủ loại hàng nam/nữ/trẻ em, không dùng tông giới tính).
- **Mobile-first**: khách sỉ chủ yếu xem bằng điện thoại. Admin ưu tiên máy tính nhưng vẫn dùng được trên điện thoại.
- Vùng chạm tối thiểu **44x44px**. Khoảng cách giữa các vùng chạm tối thiểu 8px.
- Độ tương phản chữ tối thiểu 4.5:1. Không bỏ viền focus. Nút chỉ có icon phải có `aria-label`.

## Màu (khai báo trong `frontend/src/index.css`, khối `@theme`)
| Vai trò | Màu | Token |
|---|---|---|
| Chủ đạo / sidebar | `#0F172A` | `navy` |
| Nhấn / liên kết / tab đang chọn | `#0284C7` | `sky-brand` |
| Nút hành động chính ở Shop (Thêm, Gửi đơn) | `#059669` | `emerald-brand` |
| Cảnh báo / sắp hết hàng | `#D97706` | `amber-brand` |
| Nền trang | `#F8FAFC` | `slate-50` |
| Viền | `#E2E8F0` | `slate-200` |
| Lỗi | `#DC2626` | `red-600` |

## Chữ
- Be Vietnam Pro (400, 500, 600, 700). Số liệu dùng `tabular-nums`.
- Cỡ chữ thân >= 14px trên Admin, >= 16px cho ô nhập (tránh iOS tự phóng to).

## Khu Shop (/shop)
- Lưới ảnh: 2 cột trên điện thoại, 3-4 cột trên máy tính. Thẻ: ảnh 3:4, tên, mã, giá sỉ, nhãn Hàng xưởng / Còn hàng / Sắp hết.
- Chi tiết mẫu: bảng **Màu x Size**, ô nhập số lượng >= 44px. Ô hết hàng bị làm xám.
- **Thanh giỏ hàng cố định ở đáy** (tổng số lượng, tổng tiền, nút Gửi đơn).
- Tuyệt đối không hiển thị giá vốn.

## Khu Admin (/admin)
- Máy tính: sidebar navy cố định bên trái.
- Điện thoại (< 1024px): sidebar thu thành menu trượt, mở bằng nút trên thanh đầu trang.
- Bảng dữ liệu: trên điện thoại chuyển thành danh sách thẻ, không để cuộn ngang.
- Form: nhãn luôn hiển thị, lỗi hiện gần ô nhập.

## Tránh
- Dùng emoji làm icon (dùng lucide-react).
- Màu hồng/tím mang tông giới tính cho khung chung.
- Bố cục chỉ dùng hover (điện thoại không có hover).