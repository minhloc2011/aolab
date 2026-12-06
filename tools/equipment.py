"""Product information attached to the catalogue object used by each course."""
equipment = {
    'muc': {
        'manufacturer': 'DFRobot', 'sku': 'SEN0627',
        'purpose': 'Cảm biến siêu âm IP67 đo khoảng cách qua không khí. Đầu đo gắn cố định phía trên mặt ao. Trạm có thể yêu cầu một mẫu mới qua UART mỗi 3 giây để theo dõi liên tục.',
        'overview': 'Mặt phát và thu nằm sâu trong loa màu xám. Mặt chuẩn của đầu đo trong mô phỏng cao 200 cm so với vạch 0 của thước ao. Kéo thanh mực nước để xem khoảng cách đến đầu đo thay đổi.',
        'overview_label': 'Toàn bộ cảm biến',
        'demo_label': 'Mực nước', 'demo_min': 60, 'demo_max': 150, 'demo_step': 1, 'demo_value': 120, 'reading': '120 cm · khoảng đo 80 cm',
        'parts': [
            ('face','Mặt phát và thu siêu âm','Đĩa tròn ở đáy loa phát xung 40 kHz và thu tiếng vọng từ mặt nước. Thời gian khứ hồi của xung cho biết khoảng cách. Mặt nước dâng thì tiếng vọng trở về sớm hơn.'),
            ('horn','Loa hướng âm','Miệng loa loe rộng Ø43,56 mm. Chùm âm hẹp 15° giúp hạn chế tiếng vọng từ bờ. Đặt miệng loa hướng thẳng xuống một vùng nước thoáng, cách thành ao và vùng bọt sục.'),
            ('body','Thân cảm biến','Thân có các mặt phẳng để giữ khi lắp. Mạch xử lý và bù nhiệt nằm trong thân. Loa gắn ở phía trước, còn ren cố định và dây tín hiệu nằm phía sau.'),
            ('mount','Ren lắp ¾″–14 NPS','Đoạn ren thẳng phía cáp dài 14,4 mm. Luồn ren qua lỗ trên tay đỡ rồi dùng đai ốc hãm để giữ đầu đo thẳng đứng.'),
            ('nut','Đai ốc hãm','Đai ốc dày 4,9 mm kẹp tay đỡ vào vai thân. Nhờ đó vị trí đầu đo giữ nguyên khi mực nước ao thay đổi. Tay đỡ trong cảnh ao là phụ kiện lắp minh họa.'),
            ('seal','Mặt sau bịt kín','Lớp phủ màu đen khép kín mặt sau quanh nơi bốn dây đi ra. Đầu cảm biến đạt IP67. Khi lắp ngoài ao, đặt mối nối điện trong hộp khô trên bờ hoặc hộp nối kín.'),
            ('loom','Bó dây tín hiệu','Bốn dây mềm đi từ mặt sau tới giắc. Cáp nối đi kèm dùng đỏ cho nguồn 3,3–5 V, đen cho GND, xanh dương cho RX và xanh lá cho TX theo sơ đồ của hãng.'),
            ('plug','Giắc bốn chân','Bốn hốc tiếp điểm nhận cáp nối về trạm. Bố trí dây để TX của cảm biến đi tới RX của trạm. Trạm kích phép đo qua RX của cảm biến rồi đọc khoảng cách qua UART 9.600 bit/s.')
        ],
        'specs': [('Nguyên lý','Siêu âm qua không khí · 40 kHz'),('Dải khoảng cách','25–800 cm'),
                  ('Góc chùm âm','15°'),('Sai số công bố','±2 cm'),('Độ phân giải','1 cm'),
                  ('Thời gian đáp ứng','0,9–2,5 giây'),('Nguồn cấp','3,3–5 V DC'),
                  ('Giao tiếp','UART theo yêu cầu · 9.600 bit/s'),('Bảo vệ và nhiệt độ','IP67 · −15 đến 60 °C'),
                  ('Ren lắp','¾″–14 NPS'),('Miệng loa','Ø43,56 mm')],
        'buying_note': 'Cả bốn trang đều ghi mã DFRobot SEN0627. Chọn phiên bản UART, dải đo 25–800 cm.',
        'shops': [
            ('DigiKey Việt Nam','Mã đại lý 1738-SEN0627-ND','https://www.digikey.vn/en/products/detail/dfrobot/SEN0627/24854518'),
            ('DFRobot','Cửa hàng của hãng','https://www.dfrobot.com/product-2855.html'),
            ('Switch Science','Nhật Bản · DFROBOT-SEN0627','https://www.switch-science.com/products/9873'),
            ('Evelta','Ấn Độ · 147-SEN0627','https://evelta.com/small-angle-ultrasonic-ranging-sensor-for-water-level-detection/'),
        ],
        'documentation': 'https://wiki.dfrobot.com/sen0627/',
        'drawing': 'https://dfimg.dfrobot.com/wiki/17605/SEN0627_ultrasonic-ranging-sensor_dimension_V1.0.jpg'
    },
    'ph': {
        'manufacturer': 'DFRobot', 'sku': 'SEN0708',
        'overview': 'Đầu điện cực ở một đầu thân. Giắc nối và cáp về trạm IoT ở đầu còn lại.',
        'demo_label': 'Ghép giắc', 'demo_value': 100, 'reading': '100%',
        'buying_note': 'Các cửa hàng dưới đây đều niêm yết DFRobot SEN0708.',
        'purpose': 'Đầu dò ngâm nước để theo dõi pH liên tục trong ao. Bộ đo bù nhiệt tích hợp và gửi kết quả về trạm IoT qua RS485.',
        'parts': [
            ('tip','Điện cực thủy tinh','Khe trên chụp bảo vệ cho nước tiếp xúc với bầu thủy tinh nhạy pH. Tháo lọ chứa dung dịch bảo quản trước khi lắp vào ao.'),
            ('threads','Ren lắp ¾″ NPT','Hai đầu thân có ren ¾″ NPT để lắp với phụ kiện phù hợp. Ở góc này có thể lần theo đường xoắn ngay sau chụp điện cực.'),
            ('housing','Thân cảm biến','Vỏ nhựa chống ăn mòn bao quanh bộ đo. Thân chính có đường kính 30 mm, tích hợp cảm biến nhiệt để bù nhiệt cho phép đo pH.'),
            ('socket','Giắc nối 4 chân','Quan sát bốn chân tiếp xúc và vành khóa. Kéo thanh “Ghép giắc” để xem đầu cáp tiến vào ổ cắm.'),
            ('lead','Cáp nguồn và RS485','Cáp dài 5 m. Dây nâu cấp nguồn dương, đen nối GND, vàng là RS485 A và xanh dương là RS485 B. Mô hình thể hiện đoạn cáp sát đầu dò.')
        ],
        'specs': [('Dải đo','0–14 pH'),('Độ chính xác','±0,15 pH'),('Nguồn cấp','10–30 V DC'),('Giao tiếp','RS485 · Modbus RTU'),('Vỏ đầu dò','IP68'),('Dài khi nối giắc','266 mm')],
        'shops': [
            ('Hshop','Việt Nam','https://hshop.vn/cam-bien-do-ph-nuoc-cong-nghiep-dfrobot-rs485-modbus-water-quality-ph-sensor-ip68-sen0708'),
            ('DFRobot','Cửa hàng của hãng','https://www.dfrobot.com/product-3101.html'),
            ('Switch Science','Nhật Bản','https://www.switch-science.com/collections/dfrobot/products/11320'),
        ],
        'documentation': 'https://wiki.dfrobot.com/sen0708/',
        'drawing': 'https://dfimg.dfrobot.com/wiki/23294/SEN0708_ph-sensor_dimension_V1.0.jpg'
    },
    'oxy': {
        'manufacturer': 'DFRobot', 'sku': 'SEN0680',
        'purpose': 'Đầu dò quang học ngâm liên tục trong ao nước ngọt. Màng huỳnh quang ở mũi đo tiếp xúc với nước. Cảm biến bù nhiệt và gửi kết quả về trạm qua RS485.',
        'overview': 'Chụp cao su đặt cạnh đầu dò để lộ mặt đo. Đoạn cáp được thu ngắn để thấy cả giắc và bốn đầu dây. Thanh bên dưới mô phỏng độ bão hòa oxy trong nước ngọt ở 25 °C và áp suất 1 atm.',
        'demo_label': 'Bão hòa oxy ở 25 °C', 'demo_max': 200, 'demo_value': 80, 'reading': '80% · 6,60 mg/L',
        'parts': [
            ('film','Màng huỳnh quang','Mặt tròn sẫm màu tiếp xúc với nước. Ánh sáng xanh từ bên trong kích thích màng phát sáng. Càng nhiều oxy, ánh sáng phát ra càng tắt nhanh. Đầu dò đo độ lệch pha của ánh sáng để tính lượng oxy hòa tan.'),
            ('nose','Đầu đo inox','Mũi Ø22 mm nhô ra 11 mm trước vai inox Ø30 mm. Khi lắp, hướng mặt đo vào vùng nước lưu thông, cách bùn đáy và vùng bọt sục.'),
            ('housing','Thân đầu dò','Thân nhựa đen Ø30 mm bao kín bộ xử lý. Cảm biến nhiệt tích hợp giúp bù ảnh hưởng của nhiệt độ lên phép đo oxy. Dải nhãn nằm sát phía có ren lắp.'),
            ('threads','Ren lắp ¾″ NPT','Đoạn ren côn dài 15 mm ở phía cáp dùng để cố định đầu dò với phụ kiện có ren phù hợp. Bố trí giá đỡ sao cho dây cáp không chịu lực kéo.'),
            ('plug','Giắc nối cáp','Vòng khóa có gân nằm giữa thân và cáp tháo rời. Giắc bốn chân mang cả nguồn DC và cặp tín hiệu RS485. Mô hình thể hiện giắc ở trạng thái đã ghép.'),
            ('lead','Cổ cáp và dây dẫn','Cổ cao su đỡ đoạn cáp ngay sau giắc. Cáp thật dài 5 m. Trong ao mô phỏng, có thể lần theo dây từ đầu dò về hộp trạm trên bờ.'),
            ('wires','Bốn đầu dây về trạm','Nâu và đen lần lượt nối nguồn dương và GND. Vàng là RS485 A, xanh dương là RS485 B. Trạm đọc nồng độ oxy (mg/L), độ bão hòa (%) và nhiệt độ nước (°C).'),
            ('cover','Chụp cao su bảo quản','Chụp đen bảo vệ màng khi vận chuyển và bảo quản. Tháo chụp trước khi đo. Khi cất lâu, giữ miếng xốp bên trong chụp ẩm theo hướng dẫn của hãng.')
        ],
        'specs': [('Môi trường','Nước ngọt · IP68'),('Nguyên lý','Dập tắt huỳnh quang, bù nhiệt tự động'),
                  ('Nồng độ oxy','0–20 mg/L'),('Độ bão hòa','0–200%'),('Độ phân giải','0,01 mg/L'),
                  ('Sai số','±3% toàn thang'),('Thời gian đáp ứng','≤60 giây'),('Nhiệt độ làm việc','0–40 °C'),
                  ('Nguồn và tín hiệu','10–30 V DC · RS485 Modbus RTU'),('Cáp','5 m'),('Ren lắp','¾″ NPT')],
        'buying_note': 'Cả ba trang bán dưới đây đều ghi mã DFRobot SEN0680, phiên bản dùng cho nước ngọt.',
        'shops': [
            ('Hshop','Việt Nam','https://hshop.vn/cam-bien-oxy-hoa-tan-dfrobot-rs485-fluorescence-dissolved-oxygen-sensor-freshwater'),
            ('DFRobot','Cửa hàng của hãng','https://www.dfrobot.com/product-3008.html'),
            ('DigiKey','Mã đại lý 1738-SEN0680-ND','https://www.digikey.com/en/products/detail/dfrobot/SEN0680/28531158'),
        ],
        'documentation': 'https://wiki.dfrobot.com/sen0680/docs/21672',
        'drawing': 'https://dfimg.dfrobot.com/wiki/21096/SEN0680_dissolved-oxygen-sensor_dimension_V1.1.jpg',
    },
    'nhiet': {
        'manufacturer': 'Atlas Scientific', 'sku': 'ENV-50-TMP',
        'purpose': 'Industrial PT-1000 đo nhiệt độ liên tục trong ao. Phần tử bạch kim trong mũi inox đổi điện trở theo nhiệt độ nước.',
        'overview': 'Mũi inox ở đầu có ren. Ở đầu kia, cáp dẫn về trạm IoT. Đoạn cáp 3 m được thu ngắn trong hình để thấy cả bốn đầu dây.',
        'demo_label': 'Nhiệt độ nước mô phỏng', 'demo_min': 10, 'demo_max': 40, 'demo_step': .1, 'demo_value': 25, 'reading': '25 °C · 1.097,35 Ω',
        'parts': [
            ('tip', 'Mũi đo inox 304', 'Ống inox 304 dài 18 mm, đường kính 6 mm, bảo vệ phần tử bạch kim. Khi nước ấm lên, điện trở tăng. Thử kéo thanh nhiệt độ để xem giá trị tương ứng.'),
            ('threads', 'Ren lắp ¾″ NPT', 'Ren ống côn ¾″ NPT nằm ngay sau mũi đo. Ren ăn khớp với lỗ ren tương ứng trên giá lắp hoặc thành bể để cố định đầu dò.'),
            ('housing', 'Thân Delrin', 'Thân nhựa Delrin màu đen mang dòng chữ Industrial Temp (PT-1000). Có thể ngâm liên tục cả thân và cáp trong nước ngọt.'),
            ('lead', 'Cổ cáp và dây dẫn', 'Cổ cáp ôm đoạn dây ra khỏi thân. Cáp thật dài 3 m, đường kính 4,3 mm. Dẫn cáp về hộp trạm ở vị trí khô trên bờ.'),
            ('terminals', 'Bốn đầu dây tráng thiếc', 'Xanh dương (R1+) và nâu (R2+) nối cùng một phía của phần tử đo. Đen (R3−) và trắng (R4−) nối phía còn lại. Đấu vào ngõ RTD Pt1000 bốn dây trong hộp trạm.')
        ],
        'specs': [('Mẫu đầu dò','Industrial PT-1000 · Gen 2'),('Phần tử đo','Bạch kim · RTD cấp A'),
                  ('Dải đo','−55 đến 220 °C'),('Tín hiệu','1.000 Ω tại 0 °C'),
                  ('Chiều dài đầu dò','118 mm, tính cả cổ cáp'),('Mũi inox 304','Ø 6 × 18 mm'),
                  ('Ren lắp','¾″ NPT'),('Cáp và đầu nối','3 m · 4 đầu tráng thiếc')],
        'buying_note': 'Chọn mã ENV-50-TMP, đầu dây tráng thiếc (Tinned Leads). Hình dựng theo bản Gen 2. Khi đặt qua đại lý, kiểm tra phiên bản với người bán.',
        'shops': [
            ('Atlas Scientific','Cửa hàng của hãng','https://atlas-scientific.com/probes/industrial-pt-1000-temperature-probe/'),
            ('IoT Store','Úc','https://iot-store.com.au/products/industrial-pt-1000-temperature-probe-atlas-scientific'),
            ('DigiKey','Hoa Kỳ','https://www.digikey.com/en/products/detail/atlas-scientific/ENV-50-TMP/16003038'),
            ('RobotShop','ENV-50-TMP · RB-Atl-70','https://www.robotshop.com/products/industrial-pt-1000-temperature-probe'),
        ],
        'documentation': 'https://files.atlas-scientific.com/Industrial-pt-1000-probe.pdf',
        'drawing': 'https://files.atlas-scientific.com/Industrial-pt-1000-probe.pdf#page=3',
    }
}

# A single installation assembled around a separately purchasable controller.
_rs485_wires = [
    ('brown','Nâu','V+','Cầu nguồn +24 V'), ('black','Đen','GND','0 V và GND của X2'),
    ('yellow','Vàng','A (+)','X2 trên · P'), ('blue','Xanh dương','B (−)','X2 trên · N'),
]
equipment['tram'] = {
    'manufacturer': 'KUNBUS', 'model': 'RevPi Connect 4', 'sku': '100378',
    'purpose': 'Bộ ghi RevPi Connect 4 nằm trong tủ kín trên bờ. Chọn một kênh để thấy màu dây, cọc đấu và đường tín hiệu đến bộ ghi.',
    'overview_label': 'Toàn bộ trạm',
    'overview': 'Bốn bó cáp vào từ đáy tủ. Các nhãn pH, DO, Pt1000 và UART đánh dấu bốn nhóm cầu đấu. Kéo thanh bên dưới để đóng hoặc mở cửa.',
    'demo_label': 'Góc mở cửa tủ', 'demo_max': 152, 'demo_value': 152, 'reading': '152° · mở',
    'parts': [
        ('ph','Kênh pH · SEN0708','Cặp A/B của đầu dò pH và DO đi chung tới cổng RS485 trên cùng của RevPi. Trạm hỏi pH ở địa chỉ 01, tốc độ 4.800 bit/s, 8N1. Giá trị tại thanh ghi 0x0000 chia cho 100 là pH.'),
        ('oxy','Kênh DO · SEN0680','Hai đầu dò xuất xưởng cùng địa chỉ 01. Kết nối riêng đầu DO để đặt địa chỉ 02 trước khi ghép chung RS485 ở 4.800 bit/s, 8N1. Trạm đọc hai thanh ghi từ 0x0002 thành số thực 32 bit, byte cao trước, đơn vị mg/L.'),
        ('nhiet','Kênh nhiệt · RTD1','Trên RevPi AIO, chọn Pt1000 và chế độ bốn dây cho RTD1. Hai dây cấp dòng và hai dây đo điện áp giúp bù điện trở của cáp. PiBridge chuyển nhiệt độ từ AIO sang bộ ghi.'),
        ('muc','Kênh mực · UART','Bộ Adafruit 5335 nối USB với RevPi. Đặt trạm gần đầu đo để đoạn UART ngắn. Mỗi 3 giây, trạm gửi 0x55 ở 9.600 bit/s, kiểm tra 4 byte phản hồi rồi lấy 200 cm trừ khoảng cách để ra mực nước.'),
        ('cpu','Bộ ghi RevPi Connect 4','Mặt cam có RS485 ở mép trên, hai cổng mạng ở giữa, hai cổng USB bên dưới và nguồn X4 ở chân máy. Mẫu 100378 có RAM 4 GB, eMMC 32 GB và kết nối mạng bằng cáp.'),
        ('power','Nguồn và cầu đấu chung','Nguồn DC 24 V SELV có bảo vệ đặt ngoài tủ minh họa. Từ cầu phân phối, +24 V và 0 V cấp riêng cho X4 của RevPi, X4 của AIO và hai đầu dò RS485. UART dùng nguồn 3,3 V của bộ USB.'),
        ('lan','Cổng mạng Ethernet','Dây mạng từ cổng RJ45 A đi qua đầu siết cáp riêng về mạng cục bộ. Bảng theo dõi của ao mô phỏng nhận pH, nhiệt độ, DO và mực nước cùng thời điểm lấy mẫu.'),
        ('door','Cửa và gioăng kín','Cửa quay quanh bản lề trái. Mặt trong mang sơ đồ đi dây của trạm mẫu. Khi vận hành ngoài ao, đóng cửa và siết vít để gioăng ép đều quanh miệng tủ.'),
        ('cabinet','Vỏ tủ Hammond','Vỏ polycarbonate Hammond PCJ16148H có bản lề, nắp đặc và tai bắt giá. Đặt ở bờ khô, có bóng râm, cao hơn mức nước lớn nhất. Lựa đầu siết kín phù hợp đường kính từng cáp.'),
    ],
    'wiring': {
        'ph': ('SEN0708 → RS485', _rs485_wires, 'https://wiki.dfrobot.com/sen0708/docs/23388'),
        'oxy': ('SEN0680 → RS485', _rs485_wires, 'https://wiki.dfrobot.com/sen0680/docs/21672'),
        'nhiet': ('ENV-50-TMP → AIO · RTD1', [
            ('blue','Xanh dương','R1+','16 · dòng (+)'),('brown','Nâu','R2+','14 · đo (+)'),
            ('black','Đen','R3−','10 · dòng (−)'),('white','Trắng','R4−','12 · đo (−)'),
        ],'https://revolutionpi.com/en/docs/revpi-aio'),
        'muc': ('SEN0627 → CP2102N', [
            ('red','Đỏ','VCC','3V · nguồn 3,3 V'),('black','Đen','GND','GND'),
            ('blue','Xanh dương','RX','TXD · gửi lệnh'),('green','Xanh lá','TX','RXD · nhận mẫu'),
        ],'https://wiki.dfrobot.com/sen0627/docs/18084'),
    },
    'specs': [('Bộ ghi','RevPi Connect 4 · 100378 / PR100378'),('Bộ nhớ','4 GB RAM · 32 GB eMMC'),
              ('Giao diện bộ ghi','1 × RS485 · 2 × USB-A · 2 × Ethernet Gigabit'),
              ('Mô-đun nhiệt độ','RevPi AIO 100250 · Pt1000 bốn dây'),
              ('Bộ chuyển mực nước','Adafruit CP2102N Friend 5335 · UART mức 3,3 V'),
              ('Nguồn của trạm','24 V DC SELV có bảo vệ'),('Vỏ ngoài trời','Hammond PCJ16148H · IP66 / Type 4X'),
              ('Điều kiện lắp','RevPi IP20. Độ kín sau khi khoan lỗ phụ thuộc đầu siết cáp, gioăng và cách lắp.')],
    'documentation':'https://revolutionpi.com/en/docs/revpi-connect-4',
    'drawing':'https://revolutionpi.com/docu_static/img/revpi-connect-4-aufbau.png',
    'drawing_label':'Sơ đồ các cổng RevPi',
    'buying_note':'Bốn liên kết dưới đây mở đúng bộ ghi PR100378, bản 4 GB / 32 GB dùng Ethernet. Tủ, AIO, USB–UART, nguồn, thanh DIN, cầu đấu và đầu siết cáp là các hạng mục lắp thêm.',
    'shops': [
        ('DigiKey','2178-PR100378-ND','https://www.digikey.com/en/products/detail/kunbus-gmbh/PR100378/21190624'),
        ('Farnell','Anh · 4246489','https://uk.farnell.com/kunbus/pr100378/rev-pi-base-mod-32gb-arm-cortex/dp/4246489'),
        ('Reichelt','Đức · PR100378','https://www.reichelt.de/de/de/shop/produkt/revpi_connect_4_32_gb_4_gb-357340'),
        ('Bürklin','Đức · 81P9407 / PR100378','https://www.buerklin.com/en/p/revolution-pi/plc-controls-logic-modules/pr100378/81P9407/'),
    ],
    'accessories': [
        ('Mô-đun RevPi AIO · 100250','https://revolutionpi.com/en/docs/revpi-aio'),
        ('Bộ USB–UART Adafruit · 5335','https://www.adafruit.com/product/5335'),
        ('Chân 3V, TXD và RXD của Adafruit','https://learn.adafruit.com/adafruit-cp2102n-cp2104-friend-usb-to-serial-converter/pinouts'),
        ('Tủ Hammond · PCJ16148H','https://www.hammfg.com/part/PCJ16148H'),
    ],
}

equipment['suc'] = {
    'manufacturer':'HIBLOW', 'sku':'HP-80',
    'purpose':'Máy bơm màng đặt trên bờ, cấp khí qua ống mềm đến đĩa khuếch tán dưới nước. Trong ao rô phi lót bạt, đĩa nằm trên đế nhẵn để bảo vệ lớp HDPE.',
    'overview_label':'Toàn bộ máy',
    'overview':'Bấm một bộ phận để xoay xem gần. Kéo thanh tách lớp để nhìn từ nắp lọc xuống hai buồng bơm.',
    'demo_label':'Tách lớp máy', 'demo_value':0, 'reading':'Đã lắp',
    'parts':[
        ('lid','Nắp lọc khí','Nắp màu xanh đậm che cụm lọc đầu vào. Tem trên nắp cho biết mã HP-80 và phiên bản nguồn điện.'),
        ('filter','Tấm lọc khí','Tấm lọc xốp nằm trong hốc dưới nắp, trước lối hút khí. Lọc bẩn làm giảm lượng khí đến hai buồng bơm.'),
        ('body','Vỏ máy','Vỏ màu xanh nhạt che cụm điện từ. Các gân đúc bên sườn và mép tiếp giáp với nắp giúp nhận diện dòng HP. Đặt máy dưới mái che thoáng, trên bệ khô cao hơn mực nước lớn nhất.'),
        ('drive','Nam châm điện và thanh truyền','Hai nam châm điện tác động lên thanh truyền ở giữa. Thanh dao động qua lại, dẫn động hai màng ở hai đầu theo hai pha đối nhau.'),
        ('membrane','Màng bơm và vòng kẹp','Mép màng cao su được kẹp cố định, còn tâm màng nối với thanh truyền. Chuyển động của tâm làm thay đổi thể tích buồng, luân phiên hút và nén không khí.'),
        ('chamber','Buồng bơm và van một chiều','Mỗi đầu thanh truyền có một buồng bơm. Các van một chiều giữ khí đi theo hướng từ cửa hút sang cửa đẩy. Hai nhánh đẩy đưa khí xuống khoang gom ở đế.'),
        ('outlet','Đầu ra khí Ø18 mm','Đầu nối ở hông đế, tâm cao 37 mm. Tại ao mô phỏng, ống mềm từ đầu này đi qua bờ tới đĩa khuếch tán. Chọn ống và đĩa theo áp ngược và lưu lượng làm việc.'),
        ('base','Đế và chân cao su','Bốn chân cao su tách rung giữa máy và bệ. Đặt máy đứng vững trên bờ. Ống khí đi qua mép bạt, đầu khuếch tán nằm trên đế nhẵn dưới nước.'),
        ('cord','Cáp nguồn và cổ dây','Cáp đi ra ở phần đế qua cổ chống gập. Phiên bản minh họa dùng điện xoay chiều 230 V, 50 Hz. Mô hình thu ngắn đoạn cáp bên ngoài.'),
    ],
    'specs':[('Phiên bản','HP-80 · AC 230 V / 50 Hz'),('Nguyên lý','Bơm khí màng đôi, dẫn động điện từ'),
             ('Lưu lượng định mức','80 lít/phút ở 14,7 kPa'),('Công suất điện','71 W'),
             ('Kích thước máy','235 × 180 × 196 mm'),('Đầu khí ra','Ø18 mm'),('Khối lượng','7 kg'),
             ('Bố trí trong bài học','Mực nước mặc định 1,20 m. Máy trên bờ, ống khí và đĩa khuếch tán là phụ kiện riêng.'),
             ('Đọc kết quả DO','Biên độ và thời gian đáp ứng là giả định minh họa. Chọn số máy thực tế theo sinh khối, độ sâu, tổn thất đường ống và DO đo được ở ao.')],
    'documentation':'https://www.hiblow-eu.com/wp-content/uploads/HP40_HP60_HP80_HIBLOW-EU.com_.pdf',
    'drawing':'https://hiblow.co.uk/wp-content/uploads/2022/05/HP60-80_E-Absolute.pdf',
    'drawing_label':'Bản vẽ tháo lớp HP-60/80',
    'buying_note':'Ba cửa hàng niêm yết máy HIBLOW HP-80. Chọn bản 230 V / 50 Hz. Ống dẫn và đĩa khuếch tán được bố trí riêng cho từng ao.',
    'shops':[
        ('ATB WATER','Đức · mã 68500016 · 230 V / 50 Hz','https://www.atbwater.de/shop/Hiblow-Verdichter/68500016'),
        ('Aquishop','Mã SC388 · HP-80 · 230 V / 50 Hz','https://www.aquishop.com/products/compresseur-hiblow-hp80-pompe-a-air'),
        ('Vijvercentrum','Hà Lan · HP-80 · 80 lít/phút','https://vijvercentrum.nl/products/hp-80-luchtpomp'),
    ]
}

equipment['may-cho-an'] = {
    'manufacturer':'SuperFish','model':'Koi Pro Fish Feeder','sku':'06090191',
    'purpose':'Máy treo trên bờ, cửa rải nằm trên mặt nước. Với ao rô phi dùng cám viên khô cỡ 3 mm, lắp cả vòng thu và đĩa nhỏ ở đáy phễu.',
    'overview_label':'Toàn bộ máy','overview':'Kéo thanh tách lớp hoặc chọn chi tiết để quan sát. Bấm Toàn bộ máy để lắp lại.',
    'demo_label':'Tách lớp máy','demo_value':0,'reading':'Đã lắp',
    'parts':[
        ('lid','Nắp và núm xoay','Vặn nắp để nạp cám. Đóng kín sau khi nạp để tránh cám ẩm, vón cục.'),
        ('hopper','Phễu chứa 7 lít','Thành phễu thu dần về đáy. Phần màu nâu minh họa cám viên khô bên trong.'),
        ('ring','Vòng thu cửa cấp','Lắp vòng dưới đáy phễu cho viên cỡ 6 mm. Với viên cỡ 3 mm, dùng thêm đĩa nhỏ.'),
        ('disc','Đĩa cho viên nhỏ','Đĩa lắp cùng vòng để thu hẹp tiết diện cho cám khoảng 3 mm đi vào bộ định lượng.'),
        ('rotor','Rôto và cửa rải','Đến giờ đã đặt, cơ cấu quay dưới phễu nhả cám từ cửa đáy. Hình bên trong minh họa nguyên lý.'),
        ('arm','Giá treo và bản bắt vít','Giá đỡ ôm lấy đáy phễu và bắt vào cột hoặc sàn trên bờ. Đặt máy cân bằng, cửa rải hướng xuống ao.'),
        ('timer','Bộ hẹn giờ','Bộ điều khiển đặt ở vị trí khô, tránh nước bắn. Đặt giờ, phút và mức rải 01–10 cho từng bữa.'),
        ('lead','Dây và giắc nối','Giắc nối giữa bộ hẹn giờ và máy đi dọc tay đỡ. Mô hình thu ngắn đoạn dây để dễ quan sát.')],
    'specs':[('Mã hàng / EAN','06090191 / 8715897300158'),('Dung tích','7 lít'),('Thức ăn','Viên khô đường kính 2–9 mm'),('Lịch máy thật','1–24 lần/ngày, 10 mức cho mỗi lần'),
             ('Trong bài học','1–4 bữa/ngày. Số gam dựa trên bảng viên nhỏ Hikari Staple của hãng. Cân thử với cám rô phi đang dùng để xác định lượng rải thực tế.')],
    'documentation':'https://aquadistri.com/wp-content/uploads/2023/01/Manual-Koi-ProFishFeeder.pdf',
    'drawing':'https://aquadistri.com/wp-content/uploads/2024/01/Koi-Pro-Catalogue-INT.pdf#page=23','drawing_label':'Ảnh và mã sản phẩm',
    'buying_note':'Ba cửa hàng niêm yết cùng máy 7 lít, mã 06090191, EAN 8715897300158.',
    'shops':[('Aqua-Pond24','Đức · 06090191','https://www.aqua-pond24.de/Koi-Pro-Teichfutterautomat-Fish-Feeder'),
             ('Vijvercentrum','Hà Lan · 06090191','https://vijvercentrum.nl/products/fish-feeder-voermachine-voor-vissen'),
             ('Poisson d’Or','Bỉ · 06090191','https://www.poisson-or.com/distributeurs-de-nourritures/114664-superfish-fish-feeder-distributeur-de-nourriture-13595-eur.html')]
}

equipment['vit'] = {
    'manufacturer':'Fish Mate','model':'P7000 · Nozzle and Helix','sku':'M348101S',
    'purpose':'Phụ tùng cho máy cho cá ao ăn Fish Mate P7000 (Ref. 348). Vít dạng dây kim loại uốn xoắn quay ngang dưới đáy phễu, đưa cám viên khô vào vòi rải.',
    'overview_label':'Toàn bộ cụm vít','overview':'Bật mặt cắt để theo dõi cám từ phễu. Tắt mặt cắt để xem hình dáng bên ngoài của bộ phụ tùng.',
    'demo_label':'Lượt rải cám','demo_value':0,'reading':'0%','parts':[
        ('drive','Đầu dẫn động','Đầu màu đỏ ở phía thân máy nhận chuyển động quay và kéo dây xoắn quay cùng.'),
        ('wire','Vít dây xoắn','Các vòng dây tạo khoảng trống chứa viên cám. Khi vít quay trong vòi cố định, cám dịch về phía miệng rải.'),
        ('collar','Vành lắp vòi','Gờ ở gốc vòi định vị vòi tại cửa ra của phễu P7000.'),
        ('tube','Thân vòi','Vỏ tối màu bao quanh vít và giữ cám trên đường ra. Bật mặt cắt để nhìn xuyên vào lòng vòi.'),
        ('mouth','Miệng rải vát','Đầu vòi được vát để cám thoát khỏi vòng xoắn cuối và rơi xuống dưới.')],
    'specs':[('Mã phụ tùng','M348101S · bộ vòi xả kèm vít xoắn'),('Máy tương thích','Fish Mate P7000 Pond Fish Feeder · Ref. 348'),('Thức ăn','Cám viên hoặc que khô thích hợp cho máy P7000.'),('Định lượng của máy thật','Một đơn vị rải khoảng 15 ml theo hướng dẫn P7000. Cân thử với loại cám thực tế để đổi ra gam.'),('Trong mô phỏng','Hình dáng theo ảnh và sơ đồ lắp của hãng. Mặt cắt, phần đáy phễu trong suốt, tốc độ quay và số hạt dùng để minh họa đường cám.')],
    'documentation':'https://fishmate.co.uk/instructions/PM348-instructions.pdf','drawing':'https://www.watergardeningdirect.com/products/fishmate-p7000-auto-feeder-replacement-nozzle-and-helix','drawing_label':'Ảnh bộ vòi và vít',
    'buying_note':'Các trang dưới đây bán bộ vòi kèm vít cho Fish Mate P7000 (Ref. 348). Đáy phễu trong hình mặt cắt thuộc máy P7000.',
    'shops':[('Closer Pets','Hãng · M348101S · gồm vít cấp cám','https://closerpets.com/products/replacement-nozzle-p7000-pond-fish-feeder'),
             ('Water Gardening Direct','Anh · M348101S · Nozzle and Helix','https://www.watergardeningdirect.com/products/fishmate-p7000-auto-feeder-replacement-nozzle-and-helix'),
             ('123Ponds','Mỹ · Nozzle and Auger · P7000 / 348','https://www.123ponds.com/an-m348101.html')]
}

equipment['phieu'] = {
    'manufacturer':'SuperFish','model':'Koi Pro Fish Feeder Food Tank','sku':'06090185',
    'purpose':'Phễu nhựa trắng mờ giữ cám viên khô phía trên bộ định lượng của máy SuperFish Koi Pro Fish Feeder.',
    'overview_label':'Toàn bộ phễu','overview':'Nhìn từ trên để thấy mặt cám. Hạ mức về 0 lít rồi xoay nhìn từ dưới để thấy lỗ thông ở cổ xả.',
    'demo_label':'Cám trong phễu','demo_value':3.5,'demo_max':7,'demo_step':0.1,'reading':'3,5 / 7 lít',
    'parts':[
        ('rim','Vành miệng','Mép vành nhô ra quanh miệng nạp, tiếp giáp với nắp đen khi lắp trên máy. Nắp có mã riêng 06090175.'),
        ('wall','Thành phễu','Thành nhựa trắng mờ cho phép quan sát tương đối mức cám. Số lít bên dưới là giá trị mô phỏng.'),
        ('cone','Vai thu cám','Thân phễu hẹp dần về phía dưới, dẫn cám viên bằng trọng lực vào cổ xả.'),
        ('outlet','Cổ và cửa xả','Đoạn trụ rỗng nối phễu với cụm định lượng. Vòng và đĩa thu cho viên nhỏ thuộc bộ phụ kiện của máy.')],
    'specs':[('Phụ tùng C','06090185 · EAN 8715897041822'),('Dung tích danh định','7 lít'),('Máy tương thích','SuperFish Koi Pro Fish Feeder · 06090191'),('Cám dùng với máy','Viên khô 2–9 mm. Với viên khoảng 3 mm, hãng hướng dẫn lắp vòng và đĩa thu.'),
             ('Mẻ rải minh họa','Mẻ bắt đầu với 7 lít. Mô phỏng dùng giả định 600 g cám/lít để vẽ mức còn lại khi rải. Khối lượng riêng thay đổi theo loại cám.'),
             ('Hình học mô phỏng','Tỷ lệ hình dáng theo ảnh phụ tùng C. Mức cám minh họa theo thể tích lòng phễu.')],
    'documentation':'https://aquadistri.com/wp-content/uploads/2024/01/Koi-Pro-Catalogue-INT.pdf#page=23',
    'drawing':'https://aquadistri.com/wp-content/uploads/2023/04/Spare-Parts-Pond-Catalogue.pdf#page=18','drawing_label':'Sơ đồ phụ tùng A–F',
    'buying_note':'Ba trang dưới đây bán thân phễu rời mã 06090185. Trên trang có nhiều phụ tùng, chọn C – Food Tank.',
    'shops':[('Aquiflor','Bỉ · phụ tùng C · 06090185','https://shop.aquiflor.com/en/product=sf-koi-pro-fish-feeder-reservoir-c&id=1033032'),
             ('Aquaplante','Pháp · Food Tank · 06090185','https://www.aquaplante.fr/koi-pro-fish-feeder/superfish/73857-superfish-koi-pro-fish-feeder-food-tank.html'),
             ('Fou de Bassin','Chọn C · SF Koi Pro Fish Feeder Tank · 06090185','https://www.foudebassin.com/en/products/spare-parts-for-koi-pro-superfish-fish-feeder')]
}

equipment['ong'] = {
    'manufacturer':'FIP','model':'VKD DUAL BLOCK®','sku':'VKDIV050E',
    'purpose':'Van bi hai rắc co trên bờ điều khiển đường cấp nước qua mép ao. Hai đầu dán nhận ống PVC-U hệ mét có đường kính ngoài 50 mm.',
    'overview_label':'Toàn bộ cụm cấp','overview':'Kéo thanh tách lớp để thấy các mối nối. Đổi góc mở rồi chọn viên bi để quan sát hướng lỗ xuyên.',
    'demo_label':'Tách lớp cụm ống','demo_value':0,'reading':'Đã lắp',
    'parts':[
        ('inlet','Ống cấp d50','Ống dẫn nước từ nguồn tới van. d50 là đường kính ngoài của ống. Hai đoạn ống và cút trong bài minh họa cách bố trí tại ao.'),
        ('socket','Đầu nối dán','Hai đầu nối có ổ dán hệ mét, sâu 31 mm. Phía trong tiếp giáp gioăng và thân van.'),
        ('union','Đai ốc rắc co','Hai đai ốc có gân vặn giữ đầu nối với thân van. Cụm rắc co cho phép tháo thân van mà vẫn giữ hai đoạn ống đã dán.'),
        ('body','Thân van và khóa DUAL BLOCK','Thân PVC-U chứa viên bi. Cơ cấu DUAL BLOCK giữ hai đai ốc ở vị trí đã siết.'),
        ('seat','Vòng tựa PTFE và gioăng EPDM','Vòng PTFE màu sáng tiếp xúc với mặt bi. Gioăng EPDM làm kín tại chỗ nối.'),
        ('ball','Bi khoan xuyên','Lỗ tròn xuyên qua bi. Khi mở hết, lỗ thẳng hàng với hai ống. Khi đóng, mặt kín của bi chặn dòng.'),
        ('stem','Trục van','Trục truyền chuyển động quay từ tay gạt xuống viên bi. Các gioăng quanh trục giữ kín cổ van.'),
        ('handle','Tay gạt ¼ vòng','Xoay tay gạt một phần tư vòng. Tay song song với ống khi mở hoàn toàn, vuông góc khi đóng.'),
        ('outlet','Cút và miệng cấp','Cút 90° đổi hướng nước ra khỏi van. Ở chặng cấp nước, đoạn ống chuyển tiếp đưa dòng tới sàng SK306 trên bờ trước khi nước về ao.')],
    'specs':[('Mã van','VKDIV050E · hai ngả · PN16'),('Đường ống','Ống PVC-U d50 mm · van DN40'),('Chiều dài van','164 mm giữa hai mặt đầu'),('Làm kín','Vòng tựa bi PTFE · gioăng EPDM'),
             ('Lắp trong mô phỏng','Chiều dài ống, cút và gối đỡ là cấu hình minh họa. Tốc độ dâng nước được tăng tốc cho bài học. Lưu lượng thực còn phụ thuộc nguồn cấp, chênh áp và chiều dài tuyến.')],
    'documentation':'https://www.aliaxis.pl/pl/produkty/productdetails/vkdiv-zawor-kulowy-2-drozny-dual-block-r-923288',
    'drawing':'https://fildos.com.tr/wp-content/uploads/2025/05/fip-data-sheet-vkdiv-dual-block-r-2-way-ball-valve-dn-10-50.pdf',
    'buying_note':'Cả ba trang bán van VKDIV050E, đầu dán d50, gioăng EPDM. Ống thẳng PVC-U d50, cút d50 và gối đỡ được chọn riêng khi lắp.',
    'shops':[('Ebora','Hà Lan · VKDIV050E','https://ebora.nl/en/product/59876/fip-dual-block-2-way-ball-valve-d50-epdm-vkdiv050e.html'),
             ('Aqua-Filt','Hungary · d50 / DN40','https://www.aqua-filt.hu/ar/golyoscsap-pvc-u-epdm-vkdiv-d50/'),
             ('Gralplast','VKDIV050E · PN16 · EPDM','https://gralplast.ru/magazin/product/sharovoj-kran-pvh-pod-kleevoe-soedinenie-promyshlennogo-primeneniya-muftovye-okonchaniya-pn16-epdm-fip-d50-dn40-vkdiv050e-kupit')]
}

equipment['xa'] = {
    'manufacturer':'Valterra','model':'PVC Gate Valve 2″','sku':'6201',
    'purpose':'Cửa xả tự chảy cho tuyến ống PVC 2″. Van đặt phía ngoài bạt, giữa miệng thu có chụp chắn cá và rãnh nhận nước thấp hơn ao.',
    'overview_label':'Toàn bộ cửa xả','overview':'Kéo thanh Độ mở để nâng lá chắn. Chọn lá chắn hoặc vòng làm kín để xem bên trong, rồi kéo chuột để xoay.',
    'demo_label':'Tách lớp cửa xả','demo_value':0,'reading':'Đã lắp',
    'parts':[
        ('screen','Chụp chắn cá','Phụ kiện phía trong ao. Nước đi qua các khe ở mặt đầu và quanh chụp rồi vào ống. Chọn khe phù hợp cỡ cá và vệ sinh khi có rác bám.'),
        ('liner','Cổ xuyên bạt và gioăng','Cụm lắp thêm gồm ống, gioăng và hai mặt bích kẹp quanh lỗ xuyên bạt. Tấm tối màu là một phần bạt ao được tách ra để quan sát.'),
        ('socket','Hai đầu dán 2″','Hai ổ dán nhận ống PVC chuẩn inch, cỡ danh nghĩa 2″. Nhìn dọc đầu hở và thử kéo tay van để thấy đường nước thông qua.'),
        ('housing','Thân dẫn hướng','Thân PVC ba mảnh. Phần cao hình chữ nhật chứa lá chắn khi kéo mở, cổ trên giữ trục thẳng đứng.'),
        ('bolts','Bốn bu lông ghép thân','Bốn bu lông xuyên qua các góc thân, ép hai mặt đầu và cụm dẫn hướng lại với nhau.'),
        ('seals','Cặp vòng làm kín','Hai vòng áp vào hai mặt lá chắn quanh đường nước. Khi đẩy tay xuống hết, lá chắn che kín lỗ giữa hai vòng.'),
        ('blade','Lá chắn trượt','Tấm nhựa polypropylene có đầu bo tròn. Nâng tay kéo để rút lá lên khỏi đường nước, hạ tay để chặn dòng.'),
        ('shaft','Trục kéo inox','Trục thẳng nối tay kéo với lá chắn và đi qua cổ dẫn hướng. Khi mở, đoạn inox lộ ra phía trên cổ van.'),
        ('handle','Tay kéo chữ T','Nắm hai cánh tay kéo để nâng hoặc hạ van. Tay ở vị trí thấp nhất khi cửa đóng.')],
    'specs':[('Mã sản phẩm','Valterra 6201 · thân PVC · lá chắn polypropylene'),
             ('Đầu nối','Slip × slip · ống PVC 2″ danh nghĩa theo hệ inch'),
             ('Chiều cao đóng / mở','Khoảng 191 / 260 mm theo bảng kích thước của hãng'),
             ('Chặng cấp nước','Cao độ miệng thu giả định 12 cm từ đáy. Bài thử tăng tốc để quan sát biến đổi mực nước. Lưu lượng thực phụ thuộc chênh mực nước, cỡ ao và tổn thất đường ống.')],
    'documentation':'https://valterra.com/product/2-gate-valves-with-plastic-paddles-2/',
    'drawing':'https://drainagesolutionsinc.com/uploads/Valterra-Gate-Valve-Technical-Data-3-8-18.pdf',
    'buying_note':'Cả ba trang bán van Valterra mã 6201, hai đầu dán 2″. Chụp chắn cá, ống và bộ mặt bích xuyên bạt là phụ kiện mua riêng.',
    'shops':[('Valterra','Cửa hàng hãng · 6201','https://valterra.com/product/2-gate-valves-with-plastic-paddles-2/'),
             ('Andrew Sheret','Canada · Valterra 6201','https://www.sheret.com/account/catalog/product/152807'),
             ('Hot Tub Outpost','Hoa Kỳ · Valterra 6201','https://www.hottuboutpost.com/gate-valve-2-inch-slipxslip-valterra-6201-45psi/')]
}

equipment['luoi-loc'] = {
    'manufacturer':'AquaForte','model':'CompactSieve II Green','sku':'SK306',
    'purpose':'Sàng cong đặt trên bờ, cao hơn mặt ao. Bơm đẩy nước vào hộp phân phối. Nước lọt qua khe inox rồi chảy về ao, còn rác thô nằm trên mặt sàng.',
    'overview_label':'Toàn bộ cụm lọc','overview':'Kéo thanh tách lớp để nhấc nắp. Bấm mặt sàng để nhìn gần các khe ngang, rồi xoay xuống dưới để thấy thanh đỡ.',
    'demo_label':'Tách lớp bộ lọc','demo_value':65,'reading':'65%',
    'parts':[
        ('shell','Thùng PE và khoang thu','Vỏ polyethylene xanh đậm đỡ sàng và hứng nước bên dưới. Đặt đáy thùng trên bệ vững, phía trên mực nước ao.'),
        ('lid','Nắp tháo rời','Nắp chụp lên gờ quanh miệng thùng. Nhấc nắp để quan sát và vệ sinh sàng.'),
        ('feed','Đuôi nối ống và co cấp','Đầu bậc nhận ống mềm 25, 32 hoặc 40 mm từ bơm. Co bên trong hướng dòng xuống khoang tiếp nhận.'),
        ('weir','Hộp phân phối nước','Nước dâng trong hộp rồi tràn qua mép trên, trải đều trên bề rộng mặt sàng. Dùng quai để nhấc hộp khi cần rút sàng.'),
        ('sieve','Mặt sàng inox 300 µm','Mảnh lá trượt trên mặt cong, nước đi qua khe 0,30 mm giữa các thanh inox. Trong hình, khoảng cách giữa các thanh đã được phóng đại để dễ thấy.'),
        ('edge','Nẹp cao su chữ U','Nẹp ôm mép trên tấm sàng để có chỗ cầm khi tháo vệ sinh. Xịt rửa từ mặt sau sau khi lấy rác ra.'),
        ('return','Cửa nước sau lọc','Nước trong khoang dưới sàng chảy ra cửa thấp, qua ống Ø75 mm về ao bằng trọng lực.'),
        ('overflow','Co chống tràn','Cửa cao và co cong dẫn nước về nhánh T nếu nước dâng tới mức tràn. Bình thường nước sau lọc đi qua cửa thấp.')],
    'specs':[('Mẫu','SK306 · CompactSieve màu xanh · EAN 8717605043074'),('Mặt sàng','Inox · khe 300 µm · khoảng 24 × 40 cm'),
             ('Thân máy','PE · khoảng 49 × 32 × 55 cm'),('Đường nước','Vào từ bơm qua đầu bậc 25/32/40 mm · cửa ra và tràn Ø75 mm'),
             ('Công suất lọc theo hãng','Tối đa khoảng 15 m³/h. Cấu hình tại ao cần đối chiếu lưu lượng bơm. Bệ, ống chuyển và ống dẫn ra ao là phụ kiện lắp thêm.')],
    'documentation':'https://www.aqua-forte.com/products/pond-swimming-pond-filters/sieve-filters/compactsieve-300-micron-green-p',
    'drawing':'https://assets.eu.ctfassets.net/au38h2e94wka/60836ca4-hl_sk306-8_nedf_v1508-pdf/dd681f5ba1b55436ba056e64d6dc40cc/HL_SK306-8_NEDF_v1508.pdf#page=5',
    'drawing_label':'Hướng dẫn và ảnh cấu tạo',
    'buying_note':'Chọn bộ CompactSieve II màu xanh lá, mã SK306, gồm thùng và mặt sàng. Trên trang có nhiều phiên bản, chọn Green / Vert.',
    'shops':[('Vijvercentrum','Hà Lan · SK306 · Groen','https://vijvercentrum.nl/products/compactsieve-ii-pompgevoed-zeefbochtfilter-groen'),
             ('GISPO','Đức · SK306 · Grün','https://www.gispo.de/AquaForte-CompactSieve-2-Spaltsieb'),
             ('Aquishop','Compact Sieve II Green · SK306','https://www.aquishop.com/en/products/compactsieve-ii-pompage-debit-max-15m-h-aquaforte')]
}

equipment['thuoc'] = {
    'manufacturer':'SECO','model':'Metric Fiberglass Stream Gauge','sku':'99051 + 99052',
    'purpose':'Hai tấm thước sợi thủy tinh nối tiếp để đọc được cả mức dưới và trên 1,22 m. Trong ao lót bạt, mốc 0 đặt ngang đáy tại vị trí đo, mặt số quay ra phía người quan sát.',
    'overview_label':'Toàn thước','overview':'Bấm ngay trên vạch hoặc chọn từng centimét bằng thanh Vạch quan sát. Kéo để xoay quanh vạch đang xem.',
    'demo_label':'Vạch quan sát','demo_min':0,'demo_max':244,'demo_value':120,'reading':'120 cm',
    'parts':[
        ('lower','Tấm 99051 · 0–122 cm','Tấm dưới bắt đầu từ 0. Mỗi mép chuyển giữa dải đen và dải sáng ở mép phải ứng với một centimét.'),
        ('upper','Tấm 99052 · 122–244 cm','Tấm trên tiếp tục thang đo. Ví dụ, qua số mét 1 rồi đến số 30 là 1,30 m tính từ mốc 0.'),
        ('joint','Mối nối tại 122 cm','Hai mép thước gặp nhau tại đúng 122 cm. Vạch kế tiếp là 123 cm.'),
        ('fixing','Vít và vòng đệm inox','Vít inox giữ tấm thước trên giá qua các lỗ khoan sẵn. Bố trí vít trong mô hình minh họa cách lắp.'),
        ('post','Giá đỡ và chân đế','Giá đỡ đứng trên chân đế có lớp đệm bảo vệ bạt. Giá, chân đế và đệm là phụ kiện minh họa lắp riêng.')],
    'specs':[('Hai mã cần cho cấu hình này','99051 từ 0–1,22 m · 99052 từ 1,22–2,44 m'),
             ('Mỗi tấm','Dài 1,22 m · rộng 4 inch (khoảng 10,2 cm) · dày ⅛ inch (khoảng 3,2 mm)'),
             ('Vật liệu','Sợi thủy tinh · mặt phủ chống chói · vít inox'),('Độ chia','1 cm · ghi số mỗi 10 cm và nhấn mạnh mốc mét'),
             ('Đọc tại ao','Đọc chỗ mặt nước cắt mép vạch. Cửa sổ phóng to lấy hình từ cùng thang chia trên mô hình.')],
    'documentation':'https://www.monsenengineering.com/wp-content/uploads/2022/05/2021-SECO-Catalog-Web.pdf#page=54',
    'drawing':'https://g-shop.sk/img/cms/2023%20SECO%20Catalog%20FINAL.pdf#page=56','drawing_label':'Ảnh thang chia và bảng mã SECO',
    'buying_note':'Mỗi liên kết bán một đoạn. Để lắp thước 0–2,44 m như trong ao, chọn một tấm 99051 và một tấm 99052.',
    'shops':[('Stakemill · 99051','Đoạn dưới · 0–1,22 m','https://www.stakemill.com/measuring-items/stream-gauges/4-inch-wide-metric-stream-gauge/stream-gauge-4-inch-wide-0-1.22-meters-decimeters-centimeters'),
             ('Cansel · 99051','Đoạn dưới · mã cửa hàng 507022','https://www.cansel.ca/product/seco-stream-gauge-0-1-22-m-metric-1-22-m-507022'),
             ('Stakemill · 99052','Đoạn trên · 1,22–2,44 m','https://www.stakemill.com/measuring-items/stream-gauges/4-inch-wide-metric-stream-gauge/stream-gauge-4-inch-wide-1.22-2.44-metric'),
             ('Dynamic Aqua-Supply · 99052','Đoạn trên · mã cửa hàng SG12','https://dynamicaquasupply.com/collections/stream-sampling-equipment/products/seco-99052-stream-gauge-1-22-2-44m-metric')]
}

equipment['may-do'] = {
    'manufacturer':'Hanna Instruments','model':'Combo pH & EC','sku':'HI98129',
    'purpose':'Máy cầm tay thang thấp để kiểm tra một cốc nước ao. Màn hình hiển thị pH, độ dẫn điện (EC) hoặc TDS ở dòng trên và nhiệt độ ở dòng dưới.',
    'overview_label':'Toàn bộ máy','overview':'Bấm vào màn hình, bàn phím hoặc một đầu đo để xoay quanh chi tiết đó. Thanh trượt cho phép xem đường tháo nắp.',
    'demo_label':'Nắp bảo vệ','demo_min':0,'demo_max':100,'demo_value':100,'reading':'Đã tháo',
    'parts':[
        ('housing','Thân máy','Vỏ chống nước, thân cầm bo tròn. Khi đo, giữ máy theo phương đứng và nhúng phần đầu đo vào mẫu.'),
        ('battery','Nắp khoang pin','Nắp trên che bốn pin 1,5 V. Nắp dưới dùng riêng cho các điện cực.'),
        ('lcd','Màn hình LCD','Dòng trên hiển thị chỉ tiêu đang chọn, dòng dưới hiển thị nhiệt độ. Trên máy thật, chờ biểu tượng ổn định biến mất rồi đọc.'),
        ('keys','Hai phím điều khiển','Phím nguồn/MODE dùng để bật máy và vào phần cài đặt. Nhấn SET/HOLD để chuyển giữa pH, EC và TDS.'),
        ('ph','Điện cực pH HI73127','Bầu thủy tinh nằm trong khung bảo vệ ở đầu máy. Điện cực pH có thể thay bằng dụng cụ HI73128.'),
        ('ec','Điện cực độ dẫn','Điện cực graphit đo độ dẫn điện. Máy quy đổi EC sang TDS theo hệ số đã chọn.'),
        ('temperature','Đầu đo nhiệt độ','Đầu đo nhiệt độ tiếp xúc cùng mẫu nước, cung cấp số đọc °C và dữ liệu bù nhiệt.'),
        ('cap','Nắp bảo vệ điện cực','Tháo nắp trước khi đo. Khi cất máy, nhỏ vài giọt dung dịch bảo quản HI70300 vào nắp theo hướng dẫn của hãng.')],
    'specs':[('Phiên bản','HI98129 · Combo thang thấp'),('pH','0,00–14,00 · bước 0,01'),
        ('Độ dẫn điện (EC)','0–3999 µS/cm · bước 1 µS/cm'),('TDS','0–2000 ppm · bước 1 ppm'),
        ('Nhiệt độ','0,0–60,0 °C · bước 0,1 °C'),('Kích thước · khối lượng','163 × 40 × 26 mm · 100 g'),
        ('Mẫu nước trong bài','pH 7,20 · 27,0 °C · EC 420 µS/cm · TDS 210 ppm với hệ số 0,50. Số liệu và thời gian chờ dùng để thực hành.')],
    'documentation':'https://www.documentation.hannainst.com/manuals/preview/1401',
    'drawing':'https://www.hannavietnam.com/assets/uploads/files/files/CATALOG_HI98129_HI98130.pdf','drawing_label':'Ảnh và thông số của hãng',
    'buying_note':'Các trang dưới đây bán máy Combo HI98129 thang thấp, kèm điện cực pH HI73127.',
    'shops':[('RedLAB','Việt Nam · Đặt mua HI98129','https://online-store.redlab.com.vn/products/but-do-ph-do-dan-tds-nhiet-do-thang-thap-hanna-hi98129-gia-tot-co-va'),
             ('TECOSTORE','Việt Nam · Yêu cầu báo giá HI98129','https://tecostore.vn/san-pham/but-do-ph-do-dan-tds-nhiet-do-thang-thap-hanna-hi98129'),
             ('METROTECH','Việt Nam · Đặt mua HI98129','https://metrotech.vn/may-do-da-chi-tieu-hanna-hi98129/')]
}

equipment['tui'] = {
    'manufacturer':'Happet','model':'Túi vận chuyển cá 25 × 50 cm','sku':'C023',
    'purpose':'Túi màng trong, đáy hàn bo tròn để cá giống ít bị dồn vào góc. Khi túi còn buộc kín, có thể quan sát cá và hai khoang nước, khí từ bên ngoài.',
    'overview_label':'Toàn bộ túi','overview':'Bấm lên vách túi, cổ buộc, mép đáy hoặc cá bên trong để xem gần. Kéo để xoay quanh phần đã chọn.',
    'demo_label':'Thời gian nổi mô phỏng','demo_min':0,'demo_max':35,'demo_value':0,'reading':'0 phút',
    'parts':[
      ('film','Màng túi trong suốt','Các nếp gấp bắt sáng khi xoay. Màng trong cho phép nhìn cá qua cả hai mặt túi.'),
      ('neck','Miệng túi xếp nếp','Phần màng thừa gom lại thành cổ hẹp. Túi vẫn buộc kín trong bước làm quen nhiệt độ.'),
      ('band','Dây buộc cổ túi','Các vòng dây giữ phần cổ đã gom. Dây buộc ở đây là phụ kiện minh họa cho túi đã đóng.'),
      ('weld','Đường hàn đáy bo tròn','Hai mặt màng được hàn theo đường cong ở đáy, thu hẹp những góc mà cá nhỏ có thể mắc vào.'),
      ('air','Khoang khí','Khoang phía trên mặt nước được giữ kín. Thể tích khí giúp túi nổi khi đặt xuống ao.'),
      ('water','Nước vận chuyển','Mặt phân cách khí và nước nằm ngang. Nhiệt truyền qua màng ở phần ngập, dù nước trong túi và nước ao vẫn tách biệt.'),
      ('fry','Cá giống trong túi','Nhìn qua màng trong để quan sát cá giống bên dưới mặt nước. Số cá hiển thị dùng để nhận diện, không biểu thị sức chứa của túi.')],
    'specs':[('Mã hãng · EAN','C023 · 5907708609571'),('Kích thước khi trải phẳng','25 × 50 cm'),('Quy cách bán','100 túi / gói'),
      ('Cấu tạo','Màng trong suốt · đường hàn đáy bo tròn'),('Bài thực hành','So sánh nước túi với nước ao 27 °C. Tốc độ trao đổi nhiệt và khoảng thời gian 35 phút là giả định minh họa.')],
    'documentation':'https://happet.eu/bags-for-fish-plastic-fish-bag-25x50cm-100pcs-happet-s-c023an-,c533,p5739,en.html',
    'drawing':'https://www.fao.org/fishery/docs/CDrom/FAO_Training/FAO_Training/General/x6709e/x6709e14.htm','drawing_label':'FAO · Thuần nhiệt khi nhận cá',
    'buying_note':'Cùng mẫu Happet C023, kích thước 25 × 50 cm, gói 100 túi. Kích thước hãng công bố áp dụng khi trải phẳng.',
    'shops':[('Rośliny Akwariowe','Ba Lan · Happet 25 × 50 cm · 100 túi','https://sklep.roslinyakwariowe.pl/akcesoria-narzedzia/transport-roslin/worki-25x50-100szt-p-52780.html'),
      ('SklepDlaZwierzat','Ba Lan · Happet 25 × 50 cm · 100 túi','https://www.sklepdlazwierzat.net/worki-do-ryb-25x50-100-sztuk-happet-p-164876.html'),
      ('ERLI','Ba Lan · mã C023 · 100 túi','https://erli.pl/produkt/worki-do-transportu-ryb-krewetek-akwarystyczne-100-szt-25x50-cm-mocne,270513716')]
}

equipment['dat'] = {
    'model':'Mặt bằng và kết cấu','overview_label':'Toàn bộ nền đất',
    'purpose':'Mặt đất tự nhiên là mốc ±0,00 m. Khung nét đứt thể hiện phạm vi đào thử. Các lớp màu ở cạnh khối đất minh họa mặt cắt.',
    'overview':'Kéo để xoay, cuộn để phóng to. Dùng thanh Đào thử để so sánh đáy đào với mốc mặt đất.',
    'demo_label':'Đào thử','demo_value':0,'reading':'0,00 m',
    'parts':[('surface','Mặt đất tự nhiên','Mặt trên của khu đất là mốc chung để bố trí cọc, bờ và lòng ao.'),
             ('strata','Mặt cắt các lớp đất','Chiều cao khối được đo từ đáy mặt cắt lên tới mặt đất. Màu và bề dày từng lớp dùng để minh họa.'),
             ('bed','Đáy đào dự kiến','Chiều sâu đào được đo thẳng đứng từ mặt đất tự nhiên xuống đáy lòng ao.')]
}

equipment['coc'] = {
    'model':'Định vị miệng ao','overview_label':'Toàn bộ khung ao',
    'purpose':'Bốn cọc đánh dấu bốn góc. Dây căng giữa hai cọc kề nhau xác định mép ao trên mặt bằng.',
    'overview':'Chọn một cọc hoặc đoạn dây để xem gần. Phát mô phỏng để theo dõi thứ tự đóng cọc và nối dây.',
    'demo_label':'Trình tự định vị','demo_value':100,'reading':'Khung đã khép kín',
    'parts':[(name,'Cọc '+name,'Cọc gỗ đánh dấu góc '+name+'. Vạch sơn gần đầu cọc giúp nhận ra vị trí từ xa.') for name in 'ABCD']
            +[(edge,'Dây '+edge,'Dây căng nối cọc '+edge[0]+' với cọc '+edge[1]+', giữ thẳng mép khung giữa hai góc.') for edge in ('AB','BC','CD','DA')]
}

equipment['bo'] = {
    'model':'Mặt bằng và kết cấu','overview_label':'Toàn bộ lòng ao',
    'purpose':'Đường dây định vị xác định mép đào ở mặt đất tự nhiên. Đào theo từng lớp để tạo bốn mái nghiêng nối bờ với đáy.',
    'overview':'Kéo thanh đào để xem đất được lấy đi và chân mái tiến dần vào trong. Chọn một phần của ao để xem gần.',
    'demo_label':'Độ sâu đang đào','demo_value':100,'reading':'1,70 m',
    'parts':[('crest','Đỉnh bờ','Dải đất phía ngoài miệng ao, sát hàng cọc. Mép trong của bờ giữ nguyên vị trí trong suốt quá trình đào.'),
             ('ends','Mái ở hai đầu ao','Xem theo chiều dài ao. Chân mái của mỗi đầu lùi vào so với mép đào.'),
             ('sides','Mái dọc hai bên','Xem theo chiều rộng ao. Hai mái dọc nối hai cạnh dài của miệng ao với đáy.'),
             ('floor','Đáy và chân mái','Đường gấp giữa phần đất nghiêng và mặt đáy ngang là chân mái. Đáy thu hẹp dần theo độ sâu đào.')]
}

equipment['lot'] = {
    'model':'Vải địa kỹ thuật không dệt','sku':'ART15',
    'overview_label':'Toàn bộ lớp đệm','purpose':'Vải địa kỹ thuật nằm giữa đất và màng HDPE, giúp bảo vệ màng tại đáy, chân mái và các mặt nghiêng.',
    'overview':'Bấm vào dải vải để xem gần. Phát lại để theo dõi từng dải từ lúc còn cuộn đến khi nằm sát mặt đất.',
    'demo_label':'Trải vải','demo_value':100,'reading':'Đã phủ kín',
    'parts':[('roll','Cuộn đang trải','Lõi cuộn tiến theo mép vải. Dải vải phía sau nằm trên đúng mặt đáy hoặc mặt mái.'),
             ('floor','Đáy ao','Hai dải cắt từ vải khổ 4 m chạy theo chiều dài đáy. Phần mép chồng lên nhau hiện bằng vệt sẫm.')]
            +[(edge.lower(),'Mái '+edge,'Dải vải lăn từ cạnh '+edge+' xuống chân mái. Dải sát góc được cắt theo đường giao giữa hai mái.') for edge in ('AB','BC','CD','DA')],
    'materials':[
        ('Vải đệm không dệt ART15',[
            ('Đoàn Gia','ART15 · bán theo m²','https://giaydauvaidia.com/san-pham/vai-dia-ky-thuat-khong-det-nganh-xay-dung-loai-art-15-1-met-vuong-hang-viet-nam/'),
            ('Bosuafarm','ART15 · khổ 4 m','https://bosuafarm.com/san-pham/bao-gia-vai-dia-ky-thuat-art-15/'),
            ('Phú An Nam','ART15 · hỏi giá theo khối lượng','https://vattucongtrinhpan.com/loai-san-pham/vai-dia-ky-thuat-art15.html')]),
        ('Bạt HDPE chống thấm phủ trên lớp đệm',[
            ('Shopee Việt Nam','Bạt HDPE 0,5 mm · khổ từ 1 đến 5 m','https://shopee.vn/product/965403842/19094612007'),
            ('Sunco Việt Nam','Bạt HDPE lót hồ cá · chọn độ dày','https://suncogroupvn.com/product/bat-lot-ho-ca/'),
            ('Hoàng Dũng Green','Bạt chống thấm HDPE 0,5 mm','https://hoangdunggreen.com/bat-chong-tham-hdpe-0-5mm/')])]
}

equipment['bat'] = {
    'model':'Bạt HDPE trơn','sku':'0,5 mm','overview_label':'Toàn bộ màng',
    'purpose':'Màng đen nằm trên vải đệm trắng. Trong mô hình, các tấm cắt từ khổ 5 m chồng mép 12 cm để minh họa vị trí hàn.',
    'overview':'Phát mô phỏng hoặc chọn một thao tác để xem từng tấm bạt và đường máy hàn đi qua.',
    'demo_label':'Phủ và hàn màng','demo_value':100,'reading':'Đã hàn kín các mép',
    'parts':[('body','Tấm qua đáy và hai mái dài','Bốn tấm đầu chạy liên tục từ cạnh AB, qua đáy rồi lên cạnh CD. Bạt đổi hướng tại hai chân mái.'),
             ('cap','Tấm hai đầu ao','Tấm 5 và 6 phủ mái BC và DA. Mép mỗi tấm gập chồng lên tấm liền kề dọc chân mái và hai góc.'),
             ('seam','Mép chồng và đường hàn','Nét đứt biểu thị mép chờ hàn. Vệt liền màu xanh theo dấu phần máy hàn đã đi qua.'),
             ('welder','Máy hàn đang chạy','Máy di chuyển theo đường giữa mép chồng. Quan sát đoạn mép trước và sau con lăn.')]}

equipment['neo'] = {
    'model':'Neo mép màng HDPE','overview_label':'Toàn bộ tuyến neo',
    'purpose':'Rãnh chạy khép kín bên ngoài miệng ao. Đất đầm giữ đoạn màng gấp dọc thành trong và nằm trên đáy rãnh.',
    'overview':'Chọn thao tác hoặc kéo thanh tiến trình. Vạch ở giữa cạnh AB chỉ đúng vị trí mặt cắt trong bảng.',
    'demo_label':'Tiến trình neo mép','demo_value':100,'reading':'Đã đầm kín tuyến',
    'parts':[('cut','Thành và đáy rãnh','Chiều rộng đo ngang miệng rãnh. Chiều sâu đo thẳng đứng từ mặt bờ đến đáy rãnh.'),
             ('fold','Mép HDPE gấp','Màng nối từ mái ao qua mặt bờ, đi xuống thành trong và nằm trên đáy rãnh.'),
             ('fill','Đất lấp rãnh','Đất phủ lên mép bạt từ đáy rãnh. Mặt cắt cho thấy đoạn bạt bị chôn sau khi lấp.'),
             ('plate','Bàn đầm','Bàn đầm di chuyển trên đất lấp theo chu vi ao. Lớp đất rời hạ dần về cao độ mặt bờ.')]}

equipment['ca-giong'] = {
    'model':'Oreochromis niloticus · Dài toàn thân 8 cm',
    'overview_label':'Toàn thân',
    'purpose':'Mẫu cá rô phi sông Nile dài 8 cm từ mõm đến chót vây đuôi. Xoay cá để so sánh thân dẹt khi nhìn từ đầu và khi nhìn ngang.',
    'overview':'Chọn một bộ phận hoặc bấm trực tiếp trên cá để xem gần.',
    'demo_label':'Chu kỳ vẫy đuôi','demo_value':0,'reading':'0%',
    'parts':[
        ('head','Đầu và miệng','Miệng nằm ở đầu mõm. Nhìn nghiêng để thấy đường khép của hai hàm.'),
        ('eye','Mắt','Mắt nằm hai bên đầu. Vòng mống mắt sáng bao quanh đồng tử sẫm.'),
        ('gill','Nắp mang','Đường cong phía sau mắt đánh dấu bờ của nắp mang. Vây ngực nằm ngay phía sau.'),
        ('body','Thân và vảy','Các hàng vảy phủ hai bên sườn. Dải sẫm ngang thân nhạt dần về phía bụng.'),
        ('dorsal','Vây lưng','Vây lưng dài, phần phía đầu có gai và phần gần đuôi có các tia mềm.'),
        ('paired','Vây ngực và vây bụng','Vây ngực xòe sang hai bên sau nắp mang. Cặp vây bụng nằm thấp hơn, ngay dưới ngực.'),
        ('anal','Vây hậu môn','Vây đơn nằm ở mặt bụng phía sau, gần cuống đuôi.'),
        ('tail','Cuống và vây đuôi','Cuống đuôi nối thân với vây đuôi có các sọc đứng. Khi cá bơi, phần này dao động sang hai bên.')]
}

equipment['can-mau'] = {
    'manufacturer':'OHAUS','model':'Valor 2000','sku':'V22PWE3T',
    'purpose':'Cân bàn chống nước IPX8 dùng để cân một nhóm cá giống trong khay nước. Độ chia 0,5 g phù hợp để đọc khối lượng tịnh của mẫu.',
    'overview':'Xoay sang mặt sau để thấy màn hình thứ hai, hoặc phát mô phỏng để đặt khay và trừ bì.',
    'overview_label':'Toàn bộ cân','demo_label':'Cân mẫu','demo_value':0,'reading':'Cân trống · 0 g',
    'parts':[('pan','Bàn cân inox','Mặt inox 242 × 190 mm đỡ toàn bộ khay. Đặt khay ở giữa mặt cân.'),
             ('case','Vỏ cân ABS','Thân ABS có mặt điều khiển dốc về phía trước và đế màu xám.'),
             ('display','Màn hình LED trước','LED đỏ hiện khối lượng theo gam. Chỉ báo NET xuất hiện sau khi trừ bì.'),
             ('tare','Phím TARE','Nhấn Tare sau khi đã đặt khay cùng nước lên cân. Kết quả trở về 0 g trong khi khay vẫn nằm trên bàn cân.'),
             ('rear','Màn hình LED sau','Người đứng phía đối diện có thể đọc cùng khối lượng trên màn hình thứ hai.'),
             ('feet','Chân chỉnh thăng bằng','Bốn chân đỡ giữ cân ổn định. Bọt thủy nằm bên phải bàn phím giúp kiểm tra độ cân bằng.'),
             ('tray','Khay nước lấy mẫu','Khay trong là phụ kiện minh họa. Mẫu dùng khay 200 g và nước 1.200 g. Giữ nguyên lượng nước khi thêm cá.')],
    'specs':[('Tải tối đa','3.000 g, gồm cả bì'),('Độ chia','0,5 g'),('Bàn cân','Inox · 242 × 190 mm'),
             ('Vỏ cân','ABS · IPX8'),('Hiển thị','LED đỏ phía trước và sau'),('Trừ bì','Trừ khối lượng vật chứa khỏi số đọc')],
    'documentation':'https://ohausvietnam.com/data/news/3506/HDSD-VALOR-2000.pdf',
    'drawing':'https://ohausvietnam.com/data/news/3506/catalog-Valor2000.pdf','drawing_label':'Ảnh và thông số OHAUS',
    'buying_note':'Chọn V22PWE3T, loại vỏ ABS, hai màn hình, tải 3 kg và độ chia 0,5 g. Khay nước trong mô phỏng là phụ kiện rời.',
    'shops':[('Cân An Tiến','Việt Nam · yêu cầu báo giá mã V22PWE3T ở mục 3 kg','https://canantien.vn/can-valor-2000/'),
             ('Waagenwelt','Đức · V22PWE3T','https://www.waagenwelt.com/waagen/Schnelle-Kompaktwaage-IPX8-OHAUS-Valor-V22PWE3T'),
             ('Grainger','Hoa Kỳ · mã hàng 33RK88, model V22PWE3T','https://www.grainger.com/product/OHAUS-Food-Scale-7-1-2-in-Weighing-33RK88'),
             ('DSC Balances','Hoa Kỳ · V22PWE3T, 3.000 g × 0,5 g','https://www.dscbalances.com/products/ohaus-v22pwe3t-valor-2000-scale')]}

equipment['luoi-keo'] = {
    'manufacturer':'Koi Company','model':'Schleppnetz 15 × 2 m','sku':'V20678',
    'purpose':'Lưới kéo ao dài 15 m và cao 2 m. Với miệng ao rộng 10,2 m, hai cánh có thể đi dọc bờ trong khi phần giữa lưới uốn cong để giữ đàn.',
    'overview':'Xoay để thấy độ võng của áo lưới. Bấm vào viền đáy để xem phần xích bên trong. Mắt lưới được vẽ thưa ở góc toàn cảnh.',
    'overview_label':'Toàn bộ lưới','demo_label':'Độ cong khi kéo','demo_value':52,'reading':'52%',
    'parts':[
        ('web','Áo lưới','Áo lưới màu đen, mắt 7 mm. Phần giữa chùng lại sau hai đầu kéo, tạo thành vòng cung trước đàn cá.'),
        ('float','Phao nổi','Các phao nằm dọc viền trên, giữ đường phao ở mặt nước. Số lượng và khoảng cách phao trong hình là minh họa.'),
        ('head','Giềng trên','Dây nổi được may vào áo lưới. Một đoạn áo nhô lên phía trên đường phao.'),
        ('chain','Giềng đáy và xích','Đường viền dưới chứa xích gia trọng 430 g/m ở bản cao 2 m. Đoạn mở trên mô hình cho thấy các mắt xích bên trong đường may.'),
        ('wing','Biên kéo hai đầu','Hai biên đứng ở hai đầu áo lưới. Khi hai đầu tiến dọc bờ, chúng kéo theo giềng trên và giềng đáy.')],
    'specs':[('Quy cách','Dài 15 m × cao 2 m'),('Mắt lưới','7 mm · màu đen'),('Gia trọng đáy','430 g/m'),
             ('Mã tại nhà bán','V20678 · bản 15 × 2 m'),('Cấu hình mô phỏng','Bản tiêu chuẩn, không thêm ống luồn sào')],
    'documentation':'https://koi-company.de/schleppnetze',
    'drawing':'https://www.jenkie.eu/p/3636/kd-vlecna-siet-s-dlzkou-15m-vyska-2m','drawing_label':'Ảnh và quy cách 15 × 2 m',
    'buying_note':'Chọn chiều dài 15 m, chiều cao 2 m và bản tiêu chuẩn. Trên trang Jenkie, mã bản này là V20678.',
    'shops':[('Jenkie','Trang riêng cho V20678 · 15 × 2 m','https://www.jenkie.eu/p/3636/kd-vlecna-siet-s-dlzkou-15m-vyska-2m'),
             ('Koi Company','Chọn Länge 15 m và Netzhöhe 2 m','https://koi-company.de/schleppnetze'),
             ('BB Handel · Shop Koi','Chọn 15,0 m × 2,0 m và ohne seitlichen Schlaufen','https://www.shop-koi.de/Teichschleppnetz/SW10627.1')]}

equipment['cam'] = {
    'manufacturer':'Skretting','model':'TIL 300','sku':'Ø 3 mm',
    'purpose':'Thức ăn viên nổi ép đùn cho cá rô phi. Skretting xếp cỡ TIL 300 cho giai đoạn cá đạt khoảng 40–100 g/con.',
    'overview_label':'Toàn bộ viên cám','overview':'Kéo để xoay viên, cuộn để nhìn gần các hạt nguyên liệu trên thân và hai đầu cắt.',
    'demo_label':'Xoay viên cám','demo_value':0,'demo_max':360,'reading':'0°',
    'parts':[('face','Mặt cắt','Hai đầu viên hình thành khi sợi cám ép đùn được cắt đoạn. Nhìn dọc trục để thấy tiết diện gần tròn.'),
             ('wall','Thân viên ép đùn','Đường kính danh định 3 mm được đo ngang thân. Bề mặt khô có những đốm sáng tối của hỗn hợp nguyên liệu.'),
             ('rim','Mép viên','Quan sát chỗ mặt cắt tiếp giáp với thành ngoài. Chiều dài và độ tròn mép thay đổi giữa từng viên.')],
    'specs':[('Cỡ viên','Đường kính 3 mm'),('Dạng thức ăn','Ép đùn · nổi'),('Cỡ rô phi theo hãng','40–100 g/con'),('Protein thô tối thiểu','30%'),('Bao của hãng','25 kg'),('Hình ảnh mô phỏng','Màu, chiều dài và bề mặt được minh họa theo ảnh sản phẩm. Viên cám trong chặng cho ăn được phóng lớn để dễ theo dõi.')],
    'documentation':'https://www.skretting.com/contentassets/5e2e9343a3c1442e9808447a88969321/til.pdf',
    'drawing':'https://tepbac.com/eshop/detail/thuc-an-cho-ca-dieu-hong-ro-phi-til-704.html','drawing_label':'Bảng đường kính theo mã TIL',
    'buying_note':'Ở trang có nhiều lựa chọn, chọn TIL 300. Mã TIL 300-200 là biến thể 2 mm.',
    'shops':[('Skretting Việt Nam','Chọn Til 300 (25 kg)','https://www.skretting.com/vi-vn/San-pham-va-dich-vu/til-4820/'),
             ('Farmext eShop · Tép Bạc','Việt Nam · chọn TIL300 · 25 kg','https://tepbac.com/eshop/detail/til-thuc-an-cho-ca-co-vay-ech-2560.html'),
             ('Aqua Link','Sri Lanka · TIL 300 · 3,0 mm · gói 1 kg','https://aqualink-shop.com/products/skretting-til-300-1kg')]
}

equipment['ro-phi-truong-thanh'] = {
    'manufacturer':'Oreochromis niloticus','model':'Mẫu trưởng thành','sku':'30 cm',
    'purpose':'Rô phi sông Nile có thân cao, dẹt hai bên. Sọc sẫm chạy qua vây đuôi là dấu hiệu dễ thấy khi xoay cá nhìn ngang.',
    'overview_label':'Toàn thân','overview':'Mẫu dài 30 cm từ đầu môi đến chót đuôi. Xoay nhìn từ trên để so sánh bề dày với chiều cao thân.',
    'demo_label':'Độ mở miệng','demo_value':0,'reading':'Khép miệng',
    'parts':[
        ('mouth','Đầu và miệng','Quan sát hai môi ở đầu mõm. Kéo thanh độ mở để xem hàm dưới hạ xuống khi cá đớp viên nổi.'),
        ('eye','Mắt','Xoay sang bên để thấy đồng tử sẫm nằm trong vòng mống mắt ánh vàng.'),
        ('gill','Nắp mang','Đường cong ngay sau mắt là bờ nắp mang. Gốc vây ngực ở phía sau và thấp hơn.'),
        ('body','Thân, vảy và đường bên','Các hàng vảy xếp chồng trên thân dẹt. Đường bên chia thành hai đoạn ở hai cao độ.'),
        ('dorsal','Vây lưng','Một vây dài dọc sống lưng, phần trước có gai cứng, phần sau là các tia mềm.'),
        ('paired','Vây ngực và vây bụng','Cá có một cặp vây ngực ngay sau nắp mang và một cặp vây bụng thấp hơn. Xoay nhìn từ dưới để thấy hai bên.'),
        ('anal','Vây hậu môn','Vây đơn nằm dưới nửa sau thân và kết thúc trước cuống đuôi.'),
        ('tail','Cuống và vây đuôi','Cuống đuôi hẹp nối với vây đuôi rộng. Các sọc sẫm cắt ngang những tia vây xòe ra từ gốc.')]
}

equipment['sot'] = {
    'manufacturer':'Duy Tân','model':'Sọt quai lớn','sku':'No.1398',
    'purpose':'Sọt PP miệng tròn, thân có lỗ thoát nước và hai quai để nhấc một mẻ cá từ mép ao lên cân.',
    'overview_label':'Toàn bộ sọt','overview':'Nhìn từ trên để thấy lòng sọt thuôn về đáy. Xoay ngang để nhìn xuyên qua các hàng lỗ và so vị trí hai quai.',
    'demo_label':'Góc xoay sọt','demo_min':0,'demo_max':360,'demo_value':0,'reading':'0°',
    'parts':[('base','Đáy và chân đế','Vòng chân ở đáy là phần tiếp xúc với bàn cân. Khi cân, toàn bộ sọt phải nằm trên mặt bàn.'),
             ('wall','Thành đục lỗ','Thành PP thuôn về đáy. Các lỗ mở xuyên qua thành cho nước chảy ra khi nhấc sọt.'),
             ('rim','Vành miệng','Vành dày chạy quanh miệng tròn. Đường kính ngoài theo quy cách sản phẩm là 42,2 cm.'),
             ('pin','Chốt quai','Mỗi đầu quai được giữ ở cạnh vành. Xoay ngang để thấy chốt ngoài và vị trí tiếp giáp.'),
             ('handles','Hai quai xách','Hai quai cong nằm đối diện nhau. Khi nhấc sọt, hai quai hướng vào giữa phía trên miệng.')],
    'specs':[('Mã sản phẩm','Duy Tân No.1398 · sọt quai lớn'),('Quy cách hãng','Ø 42,2 × 44,3 cm'),('Vật liệu','Nhựa PP'),('Tỷ lệ mô hình','Đường kính ngoài 422 mm. Theo tỷ lệ ảnh, đặt chiều cao 443 mm từ đáy tới vành. Chiều nhô của quai, chốt, lỗ và độ thuôn được ước theo ảnh.'),('Mẻ minh họa','Tối đa 3 con mỗi mẻ để nhìn rõ đường đi. Đây là quy ước mô phỏng. Cân hiển thị khối lượng cá sau khi trừ bì sọt.')],
    'documentation':'https://duytan.com/Data/Sites/1/media/catalogue/e-cata-2025/ecatalogue_catalogue-gd-duy-tan_15_01_2024.pdf#page=89',
    'drawing':'https://nhuaduytankita.com/sot-quai-lon-duy-tan','drawing_label':'Ảnh thân và quai sọt',
    'buying_note':'Chọn sọt quai lớn No.1398, Ø 42,2 × 44,3 cm. Mẫu này có nhiều màu.',
    'shops':[('Nhựa 66A','Việt Nam · SKU 1398','https://nhua66a.com/product/sot-quai-lon-duy-tan/'),
             ('Nhựa Kiên Tân','Việt Nam · No.1398','https://nhuaduytankita.com/sot-quai-lon-duy-tan'),
             ('HĐ Việt Nam','Hà Nội · sọt miệng tròn quai lớn Ø 42,2 × 44,3 cm','https://nhuaduytanhanoi.com/pr/sot-nhua/sot-quai-lon/')]
}

equipment['can-thu'] = {
    'manufacturer':'OHAUS','model':'Defender 3000 Washdown','sku':'i-D33XW150C1X5-EU · 30685081',
    'purpose':'Cân khối lượng cá đã để ráo trong sọt Duy Tân 1398. Đầu hiển thị gắn thấp phía trước để đọc khi sọt chiếm giữa mặt bàn.',
    'overview_label':'Toàn bộ cân','overview':'Kéo để xoay cân. Nhìn từ dưới để thấy khung truyền lực, hoặc chọn phím Tare để xem gần đầu hiển thị.',
    'demo_label':'Góc xoay cân','demo_min':0,'demo_max':360,'demo_value':0,'reading':'0°',
    'parts':[('deck','Mặt bàn inox','Bàn inox 304 dài 650 mm và rộng 500 mm. Đặt sọt Ø422 mm ở giữa thì còn 39 mm mỗi bên theo chiều hẹp.'),
             ('frame','Khung và cảm biến lực','Khung dưới bàn truyền tải xuống cảm biến lực inox IP67. Xoay xuống dưới để thấy cảm biến và đường cáp dẫn về đầu cân.'),
             ('feet','Chân chỉnh thăng bằng','Bốn chân đỡ ở các góc. Mặt bàn cần đứng vững trước khi đặt sọt rỗng để lấy bì.'),
             ('handle','Giá đỡ và tay xách','Giá inox nối khung cân với đầu hiển thị phía trước. Tay xách vòng qua mặt ngoài của đầu cân.'),
             ('lcd','Đầu hiển thị i-DT33XW','Màn hình LCD trên đầu cân IP66 hiển thị khối lượng theo bước 0,02 kg. Trong bài thực hành, GROSS là khối lượng cả sọt, NET là khối lượng đã trừ bì.'),
             ('tare','Phím Tare','Đặt sọt rỗng đã ráo nước và nhấn Tare. Khi số đọc về 0,00 kg, nhấc sọt ra lấy cá rồi đặt lại để cân mẻ.')],
    'specs':[('Mẫu cân','i-D33XW150C1X5-EU · mã hàng 30685081'),('Tải tối đa / bước hiển thị','150 kg / 20 g'),('Mặt bàn','650 × 500 mm · cao 150 mm so với nền'),('Kiểu lắp','Đầu cân gắn phía trước · dài toàn bộ 941 mm'),('Môi trường ẩm','Mặt bàn và khung inox 304 · đầu hiển thị IP66 · cảm biến lực IP67'),('Tỷ lệ dựng','Kích thước bao theo bản vẽ OHAUS. Gân khung, liên kết và đường cáp được minh họa.'),('Bì mô phỏng','0,90 kg là số đo sọt rỗng giả lập. Khi dùng cân thật, lấy bì của chính chiếc sọt đang dùng.')],
    'documentation':'https://www.oakleyweigh.co.uk/uploads/Defender_3000_Scales_Washdown_ENGLISH.pdf#page=3',
    'drawing':'https://www.oakleyweigh.co.uk/uploads/Defender_3000_Scales_Washdown_ENGLISH.pdf#page=4','drawing_label':'Bản vẽ kích thước OHAUS',
    'buying_note':'Đối chiếu mã hàng 30685081, bản EU gắn đầu cân phía trước, 150 kg × 20 g.',
    'shops':[('Bonaros','Hy Lạp · i-D33XW150C1X5-EU','https://bonaros.gr/en/eshop/weighing/industrial-weighing-systems/bench-floor-scales/bench-floor-scales-2/defender-3000-stainless-steel-bench-floor-scales/bench-floor-scale-i-d33xw150c1x5-eu/'),
             ('Häberle','Đức · 30685081','https://www.haeberle-lab.de/es/tischwaage-i-d33xw150c1x5-eu-defender-3000/4702475'),
             ('Elmatech','Ba Lan · 30685081','https://sklep.elmatech.pl/p/759/54787/ohaus-defender-3000-nierdzewna-z-uchwytem-150kg-i-d33xw150c1x5-30685081-wagi-platformowe-wagi.html')]
}

equipment['vot'] = {
    'manufacturer':'OASE','model':'Fish Net Large','sku':'36299',
    'purpose':'Vợt tròn dùng để chuyển từng con cá từ vùng lưới kéo đã gom đàn vào sọt Duy Tân 1398.',
    'overview_label':'Toàn bộ vợt','overview':'Kéo để xoay vợt. Chọn túi lưới để nhìn xuyên qua các mắt đan, hoặc kéo thanh bên dưới để xem hành trình của cán.',
    'demo_label':'Chiều dài cán','demo_min':74,'demo_max':140,'demo_value':100,'reading':'100 cm',
    'parts':[('rim','Vành vợt','Vành tròn đường kính ngoài 38 cm giữ miệng túi mở. Khi chuyển cá, đưa vành lên trên miệng sọt Ø42,2 cm rồi nghiêng vợt.'),
             ('bag','Túi lưới','Túi sâu 26 cm, thuôn dần về đáy. Các mắt đan cho nước thoát khi nhấc cá và cho phép nhìn thấy cá bên trong.'),
             ('socket','Cổ nối đầu vợt','Cổ nối giữ hai đầu vành trên trục cán. Đây là điểm truyền lực giữa đầu vợt và ống nhôm.'),
             ('shaft','Cán nhôm ống lồng','Hai đoạn ống nhôm lồng vào nhau để thay đổi tầm với. Trong cảnh chia mẻ, cán được đặt ở chiều dài 100 cm.'),
             ('lock','Vòng khóa cán','Vòng khóa ở chỗ hai ống lồng gặp nhau, giữ chiều dài đã chọn khi đưa vợt xuống nước.'),
             ('grip','Tay nắm cuối cán','Phần cầm ở cuối cán giúp điều khiển hướng miệng vợt khi luồn dưới cá và lật đầu vợt trên sọt.')],
    'specs':[('Mẫu','OASE Fish Net Large · 36299'),('Đầu vợt','Ø380 mm × sâu 260 mm'),('Cán / chiều dài toàn bộ','Cán 74–140 cm · cả vợt 112–178 cm'),('Vật liệu cán','Nhôm anod hóa'),('Quy cách dựng','Theo bảng thông số OASE cho mã 36299: mắt lưới danh nghĩa 9 mm. Hình túi dựa trên ảnh sản phẩm. Đường kính sợi, chi tiết khóa và tay nắm được ước theo hình.'),('Dùng với sọt 1398','Sọt có đường kính ngoài 42,2 cm. Vợt nhả từng con từ phía trên vành sọt.')],
    'documentation':'https://www.oase-livingwater.com/fileadmin/pageflip/32575_PK_2014_EN_gesamt.pdf/files/assets/common/downloads/OASE%20.pdf#page=166',
    'drawing':'https://c889979.ssl.cf3.rackcdn.com/watergarden/uploads/prod_img/2_10340_e.jpg','drawing_label':'Ảnh vợt OASE tại ao',
    'buying_note':'Chọn Fish Net Large, mã 36299, đầu tròn Ø38 cm và cán ống lồng.',
    'shops':[('Pond Planet','Anh · mã 36299','https://www.pond-planet.co.uk/products/oase-large-telescopic-fish-net'),
             ('PASES Aqua','Úc · mã 36299','https://www.pasesaqua.com.au/shop/fish-nets/oase-fish-net-large-36299/'),
             ('Japan Koi Shop','Đức · Artikel-Nr. 36299','https://www.japankoi-shop.de/sale/teichtechnik/292/oase-fischkescher-gross-rund-38-cm')]
}

equipment['day-dam'] = {
    'model':'Mặt cắt ao đất','sku':'Đáy 13 × 6,1 m',
    'overview_label':'Toàn bộ đáy ao','purpose':'Xem đất đắp theo từng lượt trên nền đã đào và tiếp giáp với cả bốn mái ao.',
    'overview':'Xoay mặt cắt và bấm một lớp đất để xem gần. Bỏ chọn mặt cắt để quan sát các đường đầm trên toàn đáy.',
    'demo_label':'Rải và đầm nền','demo_value':100,'reading':'Hai lớp đã nối kín chân mái',
    'parts':[('base','Nền đất tự nhiên','Đáy hoàn thiện ở cao độ −1,70 m. Trong mô hình, nền được hạ thêm 30 cm để dành chỗ cho hai lớp đất đắp.'),
             ('first','Lớp đất đầm thứ nhất','Đất rải theo dải trên nền ở −2,00 m. Sau khi đầm, mặt lớp thứ nhất ở −1,85 m.'),
             ('second','Lớp đất đầm thứ hai','Đầm lần lượt các dải của lớp trên. Khi hoàn tất, đáy có kích thước 13 × 6,1 m tại cao độ −1,70 m.'),
             ('toe','Đường tiếp giáp chân mái','Mép lớp đất mở rộng theo mặt nghiêng khi cao độ tăng. Bốn cạnh của đáy hoàn thiện nối sát với bốn mái ao.')]
}
