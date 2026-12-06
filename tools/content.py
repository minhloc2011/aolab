"""Nội dung tiếng Việt dùng chung cho lộ trình, bài học và mô hình rời."""

# Mã, tên, vai trò, cấu tạo, thao tác minh họa, dấu hiệu cần quan sát
objects = [
("dat", "Nền đất", "Nâng đỡ toàn bộ lòng ao và lớp chống thấm.", "Đất mặt, nền đầm và mặt cắt địa tầng.", "Quan sát từng lớp đất trên mặt cắt rồi chọn phần nền sẽ tạo lòng ao.", "Một viên đá nhô lên có thể tạo điểm tì lên bạt khi ao đầy nước."),
("coc", "Cọc và dây định vị", "Đưa đường biên của ao từ bản vẽ ra mặt đất.", "Bốn cọc góc, vạch cao trình và dây căng.", "Cắm từng cọc rồi nối dây quanh phạm vi đào.", "Dây định vị tạo thành một đường bao khép kín. Chừa không gian ngoài mép để đi lại."),
("bo", "Bờ và mái ao", "Tạo hình lòng chứa và lối tiếp cận quanh ao.", "Đỉnh bờ, mái nghiêng, chân mái và đáy ao.", "Hạ đáy dần để thấy mái nối từ đỉnh bờ xuống đáy.", "Mái liên tục, nền đều và có khoảng cách từ mặt nước lên đỉnh bờ."),
("lot", "Lớp đệm bảo vệ bạt", "Tạo lớp đệm giữa nền đất và màng chống thấm.", "Tấm vải địa kỹ thuật mềm phủ qua đáy và mái.", "Trải lớp đệm theo mặt nền đã chuẩn bị.", "Nhìn mặt cắt để thấy lớp đệm nằm dưới màng HDPE."),
("bat", "Màng chống thấm HDPE", "Giữ nước trong lòng ao bằng một màng liên tục.", "Các tấm màng, đường nối và phần mép chờ neo.", "Phủ màng từ đáy lên mái và quan sát vị trí tiếp giáp giữa các tấm.", "Mép bạt phải đủ để đi vào rãnh neo. Kiểm tra đường nối trước khi che hoặc cấp nước."),
("neo", "Rãnh neo mép bạt", "Giữ mép màng tại đỉnh bờ.", "Rãnh trên đỉnh bờ, đoạn bạt gập vào rãnh và đất lấp.", "Theo dõi mép màng đi xuống rãnh rồi được giữ bởi phần đất lấp.", "Lần theo đường bạt từ phía lòng ao tới đoạn nằm trong rãnh."),
("ong", "Ống cấp và van", "Van bi FIP VKDIV050E và ống PVC-U d50 đưa nước qua bờ ao.", "Thân ống, cút chuyển hướng, van và đầu xả.", "Mở van để theo dòng từ ống cấp qua sàng chắn rác rồi về ao.", "Đường cấp có thể khóa độc lập khi mực nước đã đạt mức đặt."),
("luoi-loc", "Lưới chắn đầu cấp nước", "Sàng cong AquaForte SK306 giữ rác thô trước khi nước bơm chảy vào ao.", "Thùng PE, hộp phân phối, sàng inox, cửa ra và co chống tràn.", "Nước xuyên qua các khe sàng, mảnh lá trượt xuống và nằm lại ở đầu thấp.", "Theo dõi nước ở phía dưới và rác ở phía trên mặt sàng."),
("xa", "Cửa thoát nước", "Van kéo Valterra 6201 điều khiển đường xả tự chảy ở phía thấp của ao.", "Miệng thu, đường ống và van xả.", "Mở đường thoát để thấy nước rời khỏi miệng thu.", "Phân biệt tuyến thoát và tuyến cấp khi lần theo đường nước."),
("thuoc", "Thước mực nước", "Thước SECO 99051 và 99052 cho phép đọc trực tiếp độ sâu theo từng centimét.", "Thân thước, vạch chia và mốc gắn cố định.", "Đổi mực nước và đọc giao điểm giữa mặt nước với vạch thước.", "Đọc cùng một mốc để so sánh giữa các lần quan sát."),
("may-do", "Máy đo chất lượng nước cầm tay", "Hanna HI98129 đo pH, độ dẫn điện và nhiệt độ của một mẫu nước ao; TDS được quy đổi từ độ dẫn điện.", "Thân máy, LCD, phím điều khiển, nắp và cụm điện cực.", "Đưa đầu đo vào mẫu nước rồi đọc kết quả sau khi tín hiệu ổn định.", "Ghi đại lượng, đơn vị và thời điểm lấy mẫu cùng kết quả."),
("tui", "Túi vận chuyển cá giống", "Túi trong Happet C023 (25 × 50 cm) để quan sát cá giống trong khi vận chuyển và làm quen nhiệt độ nước ao.", "Túi chứa nước, khoang khí và miệng buộc.", "Đặt túi nổi tại ao và quan sát giai đoạn trước khi chuyển cá.", "Theo dõi cá trong túi và so sánh điều kiện nước trước khi thả."),
("ca", "Cá rô phi", "Là đàn vật nuôi đi xuyên suốt từ thả giống tới thu hoạch.", "Thân dẹt bên, vây lưng dài, vây ngực và đuôi.", "Quan sát nhịp vẫy đuôi, sau đó xem đàn cá tản ra trong nước.", "Số hình cá đại diện cho đàn. Quy mô đàn thực tế của mô hình hiển thị ở bảng số liệu."),
("can-mau", "Cân mẫu cá giống", "Cân nhóm cá trong khay nước bằng OHAUS Valor 2000 V22PWE3T để tính khối lượng trung bình mỗi con.", "Khay chứa, cảm biến khối lượng và màn hình cân.", "Trừ bì khay, đặt mẫu lên cân rồi lấy khối lượng mẫu chia cho số cá.", "Ghi cả số con và khối lượng tịnh để so sánh các lần cân."),
("ph", "Đầu dò pH", "Theo dõi tính axit hoặc kiềm của nước.", "Điện cực thủy tinh nằm trong chụp bảo vệ có khe. Thân đầu dò SEN0708 có hai đoạn ren lắp và giắc cáp bốn chân.", "Đặt đầu điện cực trong nước. Bộ đo tích hợp bù nhiệt và gửi giá trị pH về trạm qua RS485 theo giao thức Modbus RTU.", "pH không có đơn vị. Đối chiếu kết quả với phép đo kiểm tra khi thấy số liệu bất thường."),
("nhiet", "Đầu dò nhiệt độ", "Đo nhiệt độ nước ao liên tục bằng đầu dò Atlas Scientific PT-1000.", "Vỏ bảo vệ, phần tử đo nhiệt và dây tín hiệu.", "Đặt đầu cảm biến trong nước và quan sát tín hiệu thay đổi theo thời điểm.", "Ghi nhiệt độ bằng °C cùng với giờ đo."),
("oxy", "Đầu dò oxy hòa tan (DO)", "DFRobot SEN0680 đo oxy liên tục trong ao nước ngọt bằng màng huỳnh quang.", "Màng đo ở mũi inox, thân kín nước, giắc và cáp RS485 về trạm.", "Tháo chụp cao su, đặt mặt đo ngập nước rồi đọc nồng độ oxy từ trạm.", "Nồng độ oxy tính bằng mg/L. Chọn vị trí cách bùn đáy và vùng bọt sục để theo dõi nước nơi cá sống."),
("muc", "Cảm biến mực nước", "DFRobot SEN0627 theo dõi mực nước ao bằng siêu âm không tiếp xúc.", "Đĩa phát–thu nằm trong loa hướng âm. Ren và đai ốc kẹp thân vào tay đỡ trên bờ.", "Đầu đo phát xung xuống nước và thu tiếng vọng. Trạm lấy cao độ đầu đo trừ khoảng cách đo được để tính mực nước.", "Trong ao minh họa, đầu đo ở mốc 200 cm. Nếu khoảng cách tới mặt nước là 80 cm, thước ao sẽ chỉ 120 cm."),
("tram", "Trạm IoT", "KUNBUS RevPi Connect 4 thu bốn kênh đo trong tủ kín trên bờ ao.", "Tủ Hammond, bộ ghi RevPi, mô-đun RTD, bộ USB–UART và bốn nhóm cầu đấu.", "Kết nối các đầu đo rồi so sánh trạng thái có mạng và mất kết nối.", "Mẫu chỉ đến bảng theo dõi khi trạm kết nối. Dấu thời gian giúp nhận biết mẫu cũ."),
("suc", "Máy sục khí", "Máy màng HIBLOW HP-80 trên bờ cấp khí cho đĩa khuếch tán trong ao.", "Nắp lọc, thân vỏ, nam châm điện, hai màng bơm, buồng khí và đầu ra.", "Khí đi từ máy qua ống mềm đến đĩa đặt trên đế nhẵn bảo vệ đáy ao.", "Bọt xuất hiện khi máy chạy. Theo dõi DO ở đầu dò đặt cách vùng bọt để thấy nước đáp ứng dần."),
("may-cho-an","Máy cho ăn tự động","SuperFish Koi Pro Fish Feeder treo trên bờ, rải cám khô qua cửa đáy.","Phễu 7 lít, nắp xoay, bộ thu cửa cấp, rôto, giá treo và bộ hẹn giờ.","Cài giờ và mức rải từng bữa rồi theo dõi cám từ cửa máy xuống ao.","Cân thử lượng rải thực tế khi đổi loại cám."),
("phieu", "Phễu chứa cám", "Phễu rời SuperFish 06090185 chứa 7 lít cám cho máy Koi Pro Fish Feeder.", "Vành miệng, thành nhựa trắng mờ, vai thu và cổ xả.", "Nạp thức ăn và nhìn viên cám dồn dần về cổ phễu.", "Kiểm tra lượng tồn trước khi lên lịch cho ăn."),
("vit", "Vít tải định lượng", "Bộ vít và vòi Fish Mate P7000 (M348101S) chuyển cám viên khô từ phễu đến miệng rải.", "Đầu dẫn động, vít dây xoắn, vành lắp, thân vòi và miệng vát.", "Quan sát viên cám rơi vào khe vít, tiến dọc vòi rồi rơi xuống.", "Khối lượng mỗi lần chạy cần được cân để hiệu chỉnh trong vận hành thực tế."),
("cam", "Cám viên", "Skretting TIL 300 · cám nổi ép đùn Ø 3 mm cho cá rô phi.", "Thân viên, mặt cắt và mép viên.", "Theo viên cám qua vít, rơi xuống ao và nổi đến khi cá đớp.", "Mẫu 3 mm dành cho rô phi khoảng 40–100 g/con theo bảng của hãng."),
("luoi-keo", "Lưới kéo thu hoạch", "Lưới kéo Koi Company 15 × 2 m gom đàn cá về đầu ao để chuyển sang sọt.", "Áo lưới đen mắt 7 mm, giềng phao, giềng đáy có xích và hai biên kéo.", "Kéo hai đầu để thu hẹp vùng nước chứa đàn cá.", "Quan sát khoảng cách giữa đàn cá và mép lưới khi lưới di chuyển."),
("vot", "Vợt vớt cá thu hoạch", "Vợt tròn OASE 36299 chuyển từng con cá từ lưới kéo sang sọt thu hoạch.", "Vành tròn, túi lưới, cổ nối, cán nhôm ống lồng, vòng khóa và tay nắm.", "Luồn vợt dưới cá, nhấc khỏi nước rồi nghiêng vành trên sọt.", "Quan sát cá nằm trong túi và trượt qua vành vào sọt Duy Tân 1398."),
("sot", "Sọt thu hoạch cá", "Sọt quai lớn Duy Tân No.1398 chứa từng mẻ cá và thoát nước trước khi cân.", "Thân sọt thoát nước, vành cứng và hai tay cầm.", "Chuyển cá đã gom vào sọt rồi đưa mẻ tới cân.", "Tách khối lượng sọt khỏi khối lượng cá khi ghi sản lượng."),
("can-thu", "Cân thu hoạch", "Ghi khối lượng thực thu của mẻ cá.", "Bàn cân, thân cân và màn hình hiển thị.", "Đặt mẻ cá lên cân đã trừ bì và đối chiếu với sinh khối của vụ.", "Cộng các số đọc khối lượng tịnh của từng mẻ, kể cả mẻ cuối ít cá.")
]

# Tên, slug, nhóm, mục tiêu, đầu vào, đầu ra, danh sách (đối tượng, thao tác, thay đổi).
stages = [
("Khảo sát mảnh đất","khao-sat","Chuẩn bị","Đọc mặt bằng và xác định phạm vi ao trước khi đào.","Mảnh đất trống và nguồn nước dự kiến.","Đường bao ao và vị trí cấp, thoát đã định hình.",[
("dat","Đọc địa hình","Đọc chiều dài và chiều rộng khu đất, rồi so sánh chiều cao khối đất với độ sâu đào dự kiến tính từ mốc ±0,00 m."),
("coc","Căng dây định vị","Đóng lần lượt bốn cọc A, B, C, D. Căng dây quanh bốn cạnh rồi đối chiếu hai đường chéo AC và BD.")]),
("Tạo lòng và lót bạt","lot-bat","Xây ao","Dựng từng lớp của một ao lót bạt, từ nền đầm đến mép neo.","Mặt bằng đã định vị.","Lòng ao chống thấm, bạt được giữ quanh mép.",[
("bo","Đào lòng, tạo mái","Đáy hạ xuống trong đường bao. Mái nghiêng nối đáy với lối đi trên bờ."),
("lot","Trải lớp đệm","Trải hai dải dọc đáy rồi lần lượt lăn vải xuống bốn mái. Quan sát mép chồng và phần vải cắt theo góc ao."),
("bat","Phủ màng HDPE","Trải từng tấm lên vải đệm. Khi đáy và bốn mái đã kín, theo dõi máy hàn chạy dọc từng mép chồng."),
("neo","Cố định mép bạt","Đào rãnh quanh bờ, đưa mép HDPE xuống đáy rãnh, rồi lấp đất và đầm chặt theo tuyến.")]),
("Cấp và kiểm tra nước","cap-nuoc","Xây ao","Theo đường nước vào, qua lòng ao và ra cửa thoát.","Lòng ao và mép bạt đã hoàn thiện.","Ao có nước đã đo kiểm trước khi tiếp nhận cá.",[
("xa","Thử cửa xả","Mở cửa để hạ mực nước thử. Đóng lại để giữ nước trước khi chuyển sang tuyến cấp."),
("luoi-loc","Đặt lưới chắn","Cho nước thử qua sàng. Theo dõi mảnh lá nằm lại phía trên và nước chảy qua cửa thấp về ao."),
("ong","Mở đường cấp","Mở van và quan sát mặt nước dâng trên mái bạt."),
("thuoc","Đọc mực nước","Kéo thanh mực nước để quan sát đường nước dâng, hạ trên thước. Đọc số tại mép nước rồi đối chiếu với ô phóng to."),
("may-do","Kiểm tra mẫu nước","Nhúng cụm điện cực vào cốc mẫu, chờ số ổn định rồi chọn pH, EC hoặc TDS. Nhiệt độ nằm ở dòng dưới.")]),
("Thả cá giống","tha-giong","Nuôi cá","Đưa đàn giống vào ao và ghi nhận sinh khối ban đầu.","Ao có nước đã kiểm tra và đàn cá giống.","Số lượng thả và khối lượng giống được chuyển sang sổ vụ nuôi.",[
("tui","Làm quen nước ao","Giữ túi kín nổi trên ao. So sánh nhiệt độ trong túi với nước ao khi thời gian trôi qua."),
("can-mau","Cân mẫu ban đầu","Đặt khay nước lên cân, trừ bì rồi thêm từng con. Chia khối lượng tịnh cho số cá đã cân để lấy mốc đầu vụ."),
("ca","Thả và đếm đàn","Chuyển cá vào ao, theo dõi đàn tản ra và ghi số con thả.")]),
("Lắp trạm IoT","lap-iot","Thiết bị","Đặt từng đầu đo và nối chúng về một trạm ghi dữ liệu.","Ao đang nuôi và vị trí lắp trạm trên bờ.","Bốn kênh đo kết nối với trạm ghi.",[
("ph","Đặt điện cực pH","Treo đầu điện cực trong vùng nước đại diện và kiểm tra tín hiệu pH."),
("nhiet","Đặt đầu đo nhiệt","Đặt mũi inox PT-1000 ngập nước. Dẫn cáp về ngõ đo RTD bốn dây trong hộp trạm khô trên bờ."),
("oxy","Đặt đầu dò DO","Tháo chụp cao su của SEN0680, đặt màng đo ngập nước, cách bùn đáy và vùng bọt sục. Dẫn cáp RS485 về trạm trên bờ."),
("muc","Gắn đầu đo mực nước","Kẹp SEN0627 vào tay đỡ ở mốc 200 cm, hướng loa thẳng xuống mặt nước. Giữ vùng chùm âm thoáng và đưa dây UART về trạm trên bờ."),
("tram","Kết nối bộ ghi","Lắp tủ RevPi trên bờ. Nối pH và DO vào RS485, Pt1000 vào RevPi AIO, mực nước vào USB–UART. Mở Trạm IoT để xem cận cảnh từng cọc đấu.")]),
("Theo dõi chất lượng nước","theo-doi","Vận hành","Đọc bốn kênh đo và xem tác động của sục khí trên kịch bản một ngày.","Các đầu đo và trạm IoT đã lắp.","Bảng số đo có thời điểm, đơn vị và trạng thái đường truyền.",[
("tram","Nhận gói dữ liệu","Chọn giờ lấy mẫu để xem pH, nhiệt độ, DO và mực nước trên cùng một bảng."),
("oxy","Đọc mẫu oxy","Đọc nồng độ oxy (mg/L) từ đầu dò SEN0680. So sánh mẫu gần sáng với mẫu ban ngày."),
("suc","Thử sục khí","Bật hoặc tắt HP-80, theo ống từ máy trên bờ đến đĩa dưới nước và quan sát DO thay đổi dần tại đầu dò.")]),
("Cho ăn và tăng trưởng","cho-an","Vận hành","Cài lịch cho máy rải và theo dõi thức ăn tích lũy qua nhiều ngày.","Đàn cá có số lượng và khối lượng giống đã ghi.","Tổng lượng cám và sinh khối ước tính cuối kỳ.",[
("phieu","Lắp máy và nạp cám","Treo máy cân bằng trên bờ, cửa rải hướng xuống ao. Mở nắp, nạp cám viên vào phễu 7 lít rồi đậy lại trước khi cài lịch."),
("may-cho-an","Cài lịch và khẩu phần","Mở phần thực hành để đặt giờ, phút và mức rải cho từng bữa."),
("vit","Rải theo lịch","Quan sát máy SuperFish rải cám trên ao. Khung mặt cắt bên cạnh minh họa một cơ cấu khác của Fish Mate P7000: vít quay đẩy cám từ đáy phễu ra đầu vòi."),
("cam","Theo viên cám","Quan sát ba viên TIL 300 đi qua mặt cắt vít Fish Mate P7000, rơi xuống ao và nổi đến khi cá đớp. Kéo thanh thời gian để xem chậm từng viên."),
("ca","Ước tính tăng trưởng","Theo dõi khối lượng trung bình và sinh khối tính từ cám tích lũy.")]),
("Thu hoạch và cân cá","thu-hoach","Thu hoạch","Gom đàn, cân sản lượng và đối chiếu với sổ vụ nuôi.","Đàn cá cuối kỳ và lịch sử thức ăn của vụ.","Số cá thu, sản lượng và số cá còn lại trong ao.",[
("luoi-keo","Gom đàn bằng lưới","Dàn lưới ngang ao và hạ giềng đáy. Kéo hai cánh dọc hai bờ để dồn đàn về đầu ao trước khi chuyển sang sọt."),
("sot","Chia mẻ thu","Theo vợt chuyển từng con từ lưới vào sọt, nhấc sọt cho ráo rồi đưa đến bàn cân. Chọn số mẻ để xem cả mẻ cuối."),
("can-thu","Cân và tổng kết","Đặt sọt rỗng lên cân, nhấn Tare rồi cân lần lượt từng mẻ. Ghi số đọc NET vào phiếu để cộng tổng sản lượng.")])
]
