"""Danh mục mở rộng. Một hồ sơ loài chọn các kiểu ao tương thích theo mã."""
from copy import deepcopy
from content import objects as common_objects, stages as common_stages

species = {
 'ro-phi':dict(name='Cá rô phi',latin='Oreochromis niloticus',model='tilapia',ponds=['lot-bat','ao-dat'],desc='Khám phá cách cùng một đàn cá có thể đi qua hai quy trình xây ao khác nhau.',anatomy='Thân dẹt bên, vây lưng dài và các dải sẫm trên thân.',stock=400,seed=25,ration=1.5,fcr=1.5),
 'ca-chep':dict(name='Cá chép',latin='Cyprinus carpio',model='carp',ponds=['ao-dat'],desc='Theo đàn cá kiếm ăn gần đáy trong một ao có bờ và nền đất đầm.',anatomy='Thân dày, vảy lớn, miệng hướng xuống và có râu ngắn.',stock=250,seed=30,ration=1,fcr=1.8),
 'ca-tre':dict(name='Cá trê Phi',latin='Clarias gariepinus',model='catfish',ponds=['be-xay'],desc='Xem cách bố trí một bể xây có thành đứng, đường thoát đáy và trạm theo dõi nước.',anatomy='Thân dài, đầu bẹt, nhiều râu quanh miệng và vây lưng kéo dài.',stock=300,seed=20,ration=1.25,fcr=1.6)
}
ponds = {
 'lot-bat':dict(name='Ao lót bạt',material='Màng HDPE trên nền đệm',desc='Đào tạo mái, đặt lớp bảo vệ, phủ màng chống thấm và neo mép bạt quanh bờ.',icon='bat'),
 'ao-dat':dict(name='Ao đất',material='Đất đầm giữ nước',desc='Tạo lòng ao, đầm nền và hoàn thiện cống xuyên bờ. Quan sát mặt đất giữ nước trực tiếp.',icon='day-dam'),
 'be-xay':dict(name='Bể bê tông',material='Đáy và thành bể xây',desc='Chuẩn bị nền chịu lực, dựng thành đứng và kiểm tra khả năng giữ nước trước khi cấp đầy.',icon='thanh-be')
}
extra_objects = [
 ('ca-giong','Cá rô phi giống','Cá giống dài 8 cm từ mõm đến chót đuôi.','Thân dẹt bên, vây lưng dài và đuôi có sọc đứng.','Cá rời túi qua miệng túi đã hạ xuống nước.','Đếm cá khi chót đuôi đã qua miệng túi.'),
 ('day-dam','Đáy đất đầm','Tạo lớp nền liền khối trong lòng ao đất.','Các lớp đất được làm phẳng, đầm và nối với chân mái.','Xem mặt cắt nền và hai lớp đất đầm đến cao độ hoàn thiện.','Điểm chuyển từ mái xuống đáy cần liên tục để giữ nước.'),
 ('cong-bo','Cống xuyên bờ','Cho phép dẫn nước qua thân bờ theo tuyến xác định.','Ống xuyên bờ, vùng đất đầm bao quanh và cửa kiểm soát.','Theo dòng qua ống và quan sát tiếp giáp giữa ống và đất.','Vùng tiếp giáp là vị trí cần theo dõi khi thử giữ nước.'),
 ('nen-be','Bản đáy bể','Phân bố tải và tạo mặt đáy chứa nước.','Nền đỡ, lớp bản đáy và vị trí thu nước.','Quan sát từng lớp nền và bản đáy xuất hiện.','Miệng thu cần nằm tại vị trí nước có thể tập trung.'),
 ('thanh-be','Thành bể','Tạo biên đứng của bể nuôi.','Bốn mặt thành, góc nối và mép bể.','Dựng dần thành quanh bản đáy để tạo thể tích chứa.','Quan sát vị trí thành tiếp giáp với bản đáy.'),
 ('kin-nuoc','Mặt trong bể','Tạo bề mặt hoàn thiện và cho phép thử khả năng giữ nước.','Mặt đáy, mặt thành và vị trí ống xuyên.','Cho nước vào bể mẫu để quan sát đường mặt nước so với thành.','Theo dõi vết thấm và mực nước tại mốc cố định khi kiểm tra bể.')
]
# Each system supplies the stage that transforms the same starting plot.
construction = {
    'lot-bat': common_stages[1],
    'ao-dat': ('Đào và đầm ao đất','xay-ao-dat','Xây ao','Tạo lòng ao giữ nước bằng nền và bờ đất đầm.','Mặt bằng đã định vị.','Đáy, mái và cống xuyên bờ hoàn chỉnh.',[
            ('bo','Tạo bờ và mái','Hạ đáy và tạo mái nghiêng quanh ao.'),
            ('day-dam','Đầm nền đáy','Hạ nền để chừa chỗ đắp, rải rồi đầm từng lớp theo dải. Theo dõi mặt đất lún sau trống đầm và mép đáy nối liền với chân mái.'),
            ('cong-bo','Hoàn thiện cống bờ','Đặt đường cống và đầm kín vùng tiếp giáp với thân bờ.')]),
    'be-xay': ('Xây đáy và thành bể','xay-be','Xây bể','Từ nền đất tạo một bể có bản đáy và thành đứng.','Mặt bằng đã định vị.','Bể xây hoàn chỉnh và sẵn sàng kiểm tra nước.',[
            ('nen-be','Tạo bản đáy','Bản đáy hình thành trên nền đã chuẩn bị, chừa vị trí thu nước.'),
            ('thanh-be','Dựng thành bể','Quan sát thành đứng xuất hiện dọc bốn cạnh của bản đáy.'),
            ('kin-nuoc','Kiểm tra mặt trong','Hoàn thiện mặt trong và thử giữ nước trước khi cấp đầy.')]),
}

def make_track(fish_id, pond_id):
    fish, pond = species[fish_id], ponds[pond_id]
    s = deepcopy(common_stages)
    s[1] = deepcopy(construction[pond_id])
    water_stage = list(s[2])
    water_stage[4] = s[1][5]
    water_stage[6][2] = ('ong', 'Mở đường cấp', 'Kéo thanh góc mở để cấp nước, đưa về 0° để giữ nguyên mực nước. Bài mô phỏng khóa van khi đạt mức đặt.')
    s[2] = tuple(water_stage)
    if fish_id=='ro-phi':
        s[6][6][4]=('ca','Ước tính tăng trưởng','Kéo thanh ngày để so cỡ cá với thước 5 cm. Chiều dài được ước tính từ khối lượng bình quân của đàn trong vụ.')
        s[3][6][2]=('ca-giong','Thả và đếm đàn','Khi nhiệt độ túi và ao cân bằng, mở và nghiêng túi. Quan sát từng con bơi qua miệng túi rồi tản ra ao.')
    used_ids={step[0] for stage in s for step in stage[6]}
    items=[]
    for oid,name,role,parts,action,tip in common_objects+extra_objects:
        if oid not in used_ids and oid not in ("phieu","vit","cam","vot"):continue
        if oid=='ca':name=fish['name'];parts=fish['anatomy']
        if oid=='ca' and fish_id=='ro-phi':
            name='Cá rô phi trưởng thành'
            role='Mẫu rô phi sông Nile dài 30 cm. Xem miệng, nắp mang, vảy và các vây.'
            action='Theo cá đớp viên nổi, so chiều dài theo khối lượng rồi quan sát đàn thu hẹp trước lưới.'
            tip='Chiều dài trong ao được ước tính từ khối lượng bình quân của đàn.'
        if oid=='dat' and pond_id!='lot-bat':role='Nâng đỡ toàn bộ công trình nuôi.';tip='So sánh cao độ mặt bằng với điểm cấp và thoát nước.'
        if oid=='coc' and pond_id=='be-xay':action='Đặt cọc và nối dây để đánh dấu phạm vi xây bể.'
        items.append((oid,name,role,parts,action,tip))
    return fish,pond,items,s

groups = {
 'Mặt bằng và kết cấu':'dat coc bo lot bat neo day-dam cong-bo nen-be thanh-be kin-nuoc',
 'Hệ thống nước':'ong luoi-loc xa thuoc may-do',
 'Cá và lấy mẫu':'tui ca-giong ca can-mau',
 'Thiết bị IoT':'ph nhiet oxy muc tram suc',
 'Cho ăn':'may-cho-an phieu vit cam',
 'Thu hoạch':'luoi-keo vot sot can-thu'
}
