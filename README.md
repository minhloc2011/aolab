# AoLab

Mở [index.html](index.html) để chọn loài, chọn kiểu ao và bắt đầu một vụ nuôi. Menu [Thư viện đối tượng](thu-vien.html) mở danh mục chung của các lộ trình, có thể tìm theo tên hoặc mã sản phẩm. Các trang HTML, JavaScript và mô hình Canvas đều nằm trong thư mục này. Để xem qua HTTP, chạy `python3 -m http.server 8765 --bind 127.0.0.1` từ thư mục dự án.

## Cấu trúc

| Thành phần | Nguồn | Vai trò |
| --- | --- | --- |
| Loài và kiểu ao | `tools/catalog.py` | Mỗi loài khai báo các kiểu ao có bài học, hình thái và thông số mẫu. Mỗi kiểu ao có một công đoạn xây dựng riêng. |
| Bài học và đối tượng | `tools/content.py` | Mỗi thao tác tham chiếu một mã đối tượng. Vai trò, cấu tạo và điểm quan sát được dùng chung ở các trang liên quan. |
| Sinh trang | `tools/build.py` | Tạo trang loài, lộ trình, chặng và đối tượng từ danh mục. Thư viện của một lộ trình chỉ chứa những đối tượng thực sự xuất hiện trong lộ trình đó. |
| Cảnh và hoạt ảnh | `assets/scene.js` | Dựng cảnh tổng thể và mô hình rời bằng cùng các hàm vẽ đối tượng, với góc chiếu có thể xoay. |
| Trạng thái vụ nuôi | `assets/app.js` | Lưu riêng từng cặp loài–kiểu ao, gồm số cá, mực nước, kết nối IoT, lịch rải và cám theo ngày. |

## Thêm nội dung

1. Để thêm loài, khai báo hồ sơ trong `species`, chọn các mã trong `ponds`, cung cấp hình thái và giả định của kịch bản. Nếu loài có hình thể mới, bổ sung cách vẽ trong hàm `fish`.
2. Để thêm kiểu ao, khai báo mô tả trong `ponds`, trình tự xây dựng trong `construction` và hình học tương ứng trong hàm `draw`. Gắn mã kiểu ao vào những loài có kịch bản đó.
3. Để thêm thiết bị, khai báo mã, tên, vai trò, cấu tạo, thao tác, điểm quan sát và nhóm. Gắn mã vào bước sử dụng, thêm mô hình rời và vị trí của thiết bị trong cảnh ao.
4. Chạy `python3 -B tools/build.py` để sinh lại các trang. Trang vào của từng kịch bản nằm tại `vu/<mã-loài>-<mã-kiểu-ao>/index.html`.

## Thiết bị theo sản phẩm thực

Trang đối tượng hiển thị mô hình trên toàn bộ cửa sổ. Các panel ở góc phải chứa cấu tạo, liên kết đến chặng sử dụng, thông số và nơi mua nếu có. Trình xem thiết bị dùng WebGL để xoay và chọn bộ phận. Trình vẽ Canvas hỗ trợ máy thiếu WebGL và cảnh lắp đặt trong ao.

Đầu dò pH dùng chung mô hình DFRobot SEN0708 trong thẻ thư viện, trang đối tượng và cảnh lắp đặt ở ao. Hình học và các điểm lấy nét nằm trong `assets/models/sen0708.js`. Trang đối tượng cho phép tách giắc để xem chân tiếp xúc. Cảnh ao dùng giắc đã nối và dẫn cáp về trạm.

Đầu dò nhiệt độ dùng mô hình Atlas Scientific ENV-50-TMP Gen 2 trong `assets/models/env50tmp.js`. Trong thư viện, người xem có thể xoay từng bộ phận và thay đổi nhiệt độ mẫu để đọc điện trở Pt1000. Chặng lắp IoT dùng cùng thân dò, với cáp đi từ ao đến ngõ đo RTD trên bờ.

Đầu dò oxy hòa tan dùng mẫu nước ngọt DFRobot SEN0680 trong `assets/models/sen0680.js`. Chụp cao su nằm cạnh màng đo trong thư viện. Thanh bão hòa minh họa nồng độ oxy ở 25 °C và 1 atm. Chặng lắp IoT dùng cùng đầu dò với mặt đo ngập nước và cáp RS485 dẫn về trạm.

Cảm biến mực nước DFRobot SEN0627 trong `assets/models/sen0627.js` đo qua không khí. Mặt chuẩn của đầu đo ở cao độ 200 cm trên thước ao. Thư viện và chặng lắp IoT dùng chung mốc này để tính khoảng cách đến mặt nước. Tay đỡ và hộp nối ngoài ao là phụ kiện minh họa.

`tools/equipment.py` lưu hãng, mã sản phẩm, thông số, bộ phận, bản vẽ và các nơi mua theo mã đối tượng. Khi bổ sung một thiết bị, chọn theo công việc trong ao, đối chiếu mã hãng và gắn ít nhất ba trang sản phẩm trong hoặc ngoài Việt Nam. Giá và tồn kho xem tại cửa hàng.

## Dữ liệu mô phỏng

Ngày 0 bắt đầu khi thả giống. Tăng số ngày để mô phỏng nhanh theo lịch đang đặt hoặc phát lịch một ngày để xem từng bữa. Lượng cám đã ghi cho các ngày trước được giữ khi đổi khẩu phần. Sinh khối bằng sinh khối giống cộng lượng cám tích lũy chia cho hệ số chuyển đổi của kịch bản. Mô hình giả định đàn sống 100%. Số đo pH, nhiệt độ, oxy và mực nước là dữ liệu mô phỏng.
