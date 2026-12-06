"""Regenerate the standalone Vietnamese HTML pages with Python's standard library."""
from html import escape
from pathlib import Path
import json
from equipment import equipment
from catalog import species, ponds, groups, make_track

project = Path(__file__).resolve().parents[1]
def model_assets(base, include_underlay=True, include_bed=True):
    return ''.join(f'<script defer src="{base}assets/models/{name}.js"></script>' for name in ('geometry','pond-site','setting-out','pond-banks','compacted-bed','pond-underlay','pond-membrane','anchor-trench','sen0708','env50tmp','sen0680','sen0627','revpi-connect4','hiblow-hp80','koi-hopper','koi-pro','til-300','fish-mate-p7000','fip-vkdiv','valterra-6201','aquaforte-sk306','seco-stream-gauge','hanna-hi98129','tilapia-fingerling','nile-tilapia','happet-c023','ohaus-valor','koi-seine','duy-tan-1398','oase-36299','ohaus-defender','view') if (name!='compacted-bed' or include_bed) and (name not in ('pond-underlay','pond-membrane','anchor-trench') or include_underlay))

def bag_temperatures(stage=False):
    timeline = '<label for="bag-minute">Thời gian mô phỏng <output id="bag-clock" for="bag-minute">0 phút</output></label><input id="bag-minute" type="range" min="0" max="35" step="0.5" value="0">' if stage else ''
    return f'''<section id="bag-thermal" class="bag-thermal" aria-label="So sánh nhiệt độ" {'hidden' if stage else ''}>
        <div class="bag-values"><div><small>Nước trong túi</small><output id="bag-temp"></output></div><div><small>Nước ao</small><output id="pond-temp">27,0 °C</output></div></div>
        <canvas width="504" height="88" id="bag-curve" aria-label="Nhiệt độ nước trong túi theo thời gian so với nước ao"></canvas>
        <div class="bag-initial"><label for="bag-start">Nước túi ban đầu</label><select id="bag-start"><option value="23">23 °C</option><option value="27">27 °C</option><option value="31">31 °C</option></select></div>{timeline}
        <small id="bag-gap"></small></section>'''

def site_dimensions(stage=False):
    cells = [('length','Chiều dài'),('width','Chiều rộng'),('height','Chiều cao khối đất'),('depth','Độ sâu đào dự kiến')]
    values = ''.join(f'<div><dt>{title}</dt><dd data-site-value="{key}"></dd></div>' for key,title in cells)
    return f'''<section id="site-dimensions" class="site-measures" aria-label="Kích thước nền đất" {'hidden' if stage else ''}>
      <div class="site-measures-head"><h2>Kích thước mặt bằng</h2><span data-site-value="area"></span></div>
      <dl>{values}</dl><p>Mốc ±0,00 m ở mặt đất tự nhiên.</p>
      <label><input id="site-lines" type="checkbox" checked> Đường kích thước trên mô hình</label></section>'''

def layout_dimensions(stage=False):
    measures = [('length','Chiều dài AB'),('width','Chiều rộng BC'),('diagonal','Đường chéo AC'),('diagonal','Đường chéo BD')]
    cells = ''.join(f'<div><dt>{label}</dt><dd data-layout-value="{key}"></dd></div>' for key,label in measures)
    timeline = '<label for="layout-phase">Trình tự định vị</label><output id="layout-status" for="layout-phase"></output><input type="range" id="layout-phase" min="0" max="100" value="0">' if stage else ''
    return f'''<section id="layout-dimensions" class="site-measures layout-measures" aria-label="Kích thước khung ao" {'hidden' if stage else ''}>
      <div class="site-measures-head"><h2>Khung định vị</h2></div><p id="layout-plot"></p><dl>{cells}</dl>
      <p>Dây cam đánh dấu mép ao. Hai nét đứt nối các góc đối diện để kiểm tra khung.</p>
      <label><input id="layout-lines" type="checkbox" checked> Hiện ký hiệu và đường đo</label>{timeline}</section>'''

def compacted_panel(stage=False):
    control = '<label for="bed-phase">Diễn tiến đầm nền</label><input id="bed-phase" type="range" min="0" max="1000" value="0">' if stage else '<label><input id="bed-cut" type="checkbox" checked> Mặt cắt dọc qua đáy</label>'
    return f'''<section id="bed-panel" class="site-measures" aria-label="Các lớp đáy ao" {'hidden' if stage else ''}>
      <div class="site-measures-head"><h2>Đáy đất đầm</h2><span>13 × 6,1 m</span></div>
      <p>Miệng ao 17 × 10,2 m · Đáy hoàn thiện −1,70 m</p>
      <p>Hai lớp minh họa, mỗi lớp rải 20 cm rồi đầm còn 15 cm.</p>
      <output id="bed-action"></output>{control}</section>'''

def bank_dimensions(stage=False):
    fields = [('bed','Đáy hoàn thiện'),('depth','Độ sâu thiết kế'),('ends','Mái ở hai đầu'),('sides','Mái dọc hai bên')]
    cells = ''.join(f'<div><dt>{title}</dt><dd data-bank-value="{key}"></dd></div>' for key,title in fields)
    timeline = '<label class="bank-timeline" for="bank-phase">Độ sâu đang đào <output id="bank-reading" for="bank-phase"></output></label><input type="range" id="bank-phase" min="0" max="100" value="0">' if stage else ''
    return f'''<section id="bank-dimensions" class="site-measures bank-measures" aria-label="Kích thước bờ và mái ao" {'hidden' if stage else ''}>
      <div class="site-measures-head"><h2>Mặt cắt lòng ao</h2></div><p id="bank-mouth"></p><dl>{cells}</dl>
      <p>V là chiều đứng, H là chiều ngang.</p>
      <label for="bank-axis">Mặt cắt <select id="bank-axis"><option value="sides">Ngang ao</option><option value="ends">Dọc ao</option></select></label>
      <canvas id="bank-profile" width="560" height="132" aria-label="Mặt cắt qua lòng ao tại độ sâu đang đào"></canvas>
      <label><input type="checkbox" id="bank-lines" checked> Hiện đường đo trên mô hình</label>{timeline}</section>'''

def underlay_panel(stage=False):
    buttons = ''.join(f'<button type="button" data-cloth-zone="{key}" title="Xem trải vải ở {label}">{title}</button>' for key,title,label in [('floor','Đáy','đáy ao')]+[(n.lower(),n,'mái '+n) for n in ('AB','BC','CD','DA')])
    control = '<label for="cloth-phase">Tiến trình trải vải</label><input id="cloth-phase" type="range" min="0" max="1000" value="0">' if stage else ''
    return f'''<section id="cloth-panel" class="site-measures cloth-panel" {'hidden' if stage else ''} aria-label="Phủ vải địa kỹ thuật">
      <div class="site-measures-head"><h2>Phủ lớp đệm</h2><span id="cloth-percent"></span></div>
      <p id="cloth-geometry"></p><div class="cloth-zones" aria-label="Chọn mặt ao">{buttons}</div>
      <output id="cloth-action"></output><p id="cloth-area"></p>{control}
      <small>Khổ vải 4 m. Các dải trong mô hình chồng mí 20 cm.</small></section>'''

def membrane_panel(stage=False):
    control = '<label for="film-phase">Tiến trình phủ màng</label><input id="film-phase" type="range" min="0" max="1000" value="0">' if stage else ''
    return f'''<section id="film-panel" class="site-measures film-panel" aria-label="Phủ và hàn màng HDPE" {'hidden' if stage else ''}>
      <div class="site-measures-head"><h2>Phủ và hàn màng</h2><span>HDPE 0,5 mm</span></div>
      <p id="film-geometry"></p><dl><div><dt>Tấm đã trải</dt><dd id="film-laid"></dd></div><div><dt>Tuyến đã hàn</dt><dd id="film-welded"></dd></div></dl>
      <label for="film-operation">Xem thao tác</label><select id="film-operation"></select>
      <output id="film-status"></output>{control}<div class="film-key"><span>Mép chờ hàn</span><span>Đã hàn</span></div>
      </section>'''

def anchor_panel(stage=False):
    timeline = '<label for="anchor-phase">Tiến trình neo mép</label><input id="anchor-phase" type="range" min="0" max="1000" value="0">' if stage else ''
    return f'''<section id="anchor-panel" class="site-measures film-panel anchor-panel" aria-label="Rãnh neo mép bạt" {'hidden' if stage else ''}>
      <div class="site-measures-head"><h2>Mặt cắt rãnh neo</h2><span>Cạnh AB</span></div>
      <p id="anchor-layout"></p><dl><div><dt>Rộng rãnh</dt><dd id="anchor-width"></dd></div><div><dt>Sâu rãnh</dt><dd id="anchor-depth"></dd></div></dl>
      <canvas id="anchor-section" width="576" height="222" aria-label="Mặt cắt giữa cạnh AB"></canvas>
      <p class="anchor-legend"><i aria-hidden="true"></i>Màng HDPE qua mặt cắt</p>
      <label for="anchor-operation">Xem thao tác</label><select id="anchor-operation"></select><output id="anchor-status"></output>{timeline}</section>'''

def camera(fullscreen=False):
    expand='<button type="button" id="viewer-fullscreen" title="Toàn màn hình" aria-label="Toàn màn hình" aria-pressed="false" hidden>⛶</button>' if fullscreen else ''
    return f'''<div class="camera" role="group" aria-label="Góc nhìn">
    <button type="button" data-camera="left" title="Xoay trái" aria-label="Xoay trái">↶</button>
    <button type="button" data-camera="reset" title="Góc nhìn ban đầu" aria-label="Góc nhìn ban đầu">⌖</button>
    <button type="button" data-camera="right" title="Xoay phải" aria-label="Xoay phải">↷</button>
    <button type="button" data-camera="out" title="Thu nhỏ" aria-label="Thu nhỏ">−</button>
    <button type="button" data-camera="in" title="Phóng to" aria-label="Phóng to">+</button>{expand}</div>'''


def model_id(oid, fish):
    return 'ro-phi-truong-thanh' if oid=='ca' and fish=='tilapia' else oid

def library_page(entries, context):
    cards = []
    for item, href, fish_model in entries:
        oid, title, role = item[:3]
        category = next(group for group, ids in groups.items() if oid in ids.split())
        visual = model_id(oid, fish_model)
        product = equipment.get(visual, {})
        search = escape(' '.join((title, role, product.get('sku',''), product.get('model',''), product.get('manufacturer',''))), quote=True)
        cards.append(f'''<a class="obj-card" data-search="{search}" data-cat="{category}" href="{href}"><div class="obj-visual tint-{len(cards)%4}"><canvas class="mini" data-model="{visual}" data-fish="{fish_model}" aria-hidden="true"></canvas></div><div><span class="small">{category}</span><h3>{title}</h3><p>{role}</p></div></a>''')
    categories = [group for group,ids in groups.items() if any(row[0][0] in ids.split() for row in entries)]
    options = ''.join(f'<option>{group}</option>' for group in categories)
    return f'''<div class="intro"><span class="eyebrow">{context}</span><h1>Thư viện đối tượng</h1><p>Chọn một đối tượng để xoay mô hình, xem cấu tạo và tìm chặng sử dụng trong ao.</p></div>
    <div class="filters"><label>Tìm đối tượng<input id="search" type="search" placeholder="Tên, mã thiết bị…"></label><label>Nhóm đối tượng<select id="category"><option value="">Tất cả các nhóm</option>{options}</select></label><output id="result-count">{len(cards)} đối tượng</output></div>
    <div class="obj-grid">{''.join(cards)}</div><p id="empty" hidden>Chưa có đối tượng phù hợp. Bạn có thể đổi nhóm hoặc từ khóa.</p>'''


def generate(fish_id, pond_id):
    fish, pond, objects, stages = make_track(fish_id, pond_id)
    track = fish_id + '-' + pond_id
    root = project / 'vu' / track
    root.mkdir(parents=True, exist_ok=True)
    lookup = {o[0]: o for o in objects}
    def stage_link(i): return f'chang/{i+1:02d}-{stages[i][1]}.html'
    def obj_link(oid): return f'doi-tuong/{oid}.html'
    def n2(i): return f'{i:02d}'
    def safe(s): return escape(str(s), quote=True)

    def write(path, title, kind, body, attrs=''):
        sub = '../' if '/' in path else ''
        def nav(label, target, active=False):
            return f'<a href="{sub}{target}"'+(' aria-current="page"' if active else '')+f'>{label}</a>'
        header = f'''<a class="skip" href="#main">Đến nội dung</a><header class="sitehead"><div class="wrap head-inner">
        <a class="wordmark" href="{sub}../../index.html"><span class="mark" aria-hidden="true">≈</span>AoLab</a>
        <nav aria-label="Điều hướng chính"><a href="{sub}../../index.html#loai-ca">Loài cá</a>{nav("Lộ trình","index.html",kind=="home")}{nav("Thư viện đối tượng","thu-vien.html",kind=="library")}</nav>
        <a class="species" href="{sub}../../loai/{fish_id}.html"><i></i> {fish["name"]} · {pond["name"]}</a></div></header>'''
        footer = f'''<footer class="wrap footer"><b>AoLab</b><span>{fish["name"]} · {pond["name"]}</span><a href="{sub}index.html#tai-lieu">Tài liệu tham khảo</a></footer>'''
        notes_script = '<script defer src="notes.js"></script>' if kind == 'home' else ''
        if kind == 'object':
            header = '<a class="skip" href="#scene">Đến mô hình</a>'
            footer = ''
            notes_script = '<link rel="stylesheet" href="../../../assets/viewer.css">'
            if model_id(Path(path).stem,fish['model']) in equipment:
                notes_script += '<script defer src="../../../assets/models/studio.js"></script>'
        if kind == 'stage':
            notes_script = '<link rel="stylesheet" href="../../../assets/tour.css"><script defer src="../notes.js"></script><script defer src="../course.js"></script>'
            header = '<a class="skip" href="#main">Đến mô phỏng</a>'
            footer = ''
        needs_models = kind in ('home','stage','library') or (kind == 'object' and model_id(Path(path).stem,fish['model']) in equipment)
        need_underlay = pond_id=='lot-bat' and (kind in ('stage','library','home') or Path(path).stem in ('lot','bat','neo') or 'data-model="lot"' in body)
        model_scripts = model_assets(sub+'../../',need_underlay,pond_id=='ao-dat' and (kind in ('home','stage','library') or Path(path).stem=='day-dam')) if needs_models else ''
        full = f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#164f44"><title>{safe(title)} · AoLab</title><link rel="stylesheet" href="{sub}../../assets/site.css">{model_scripts}<script defer src="{sub}../../assets/scene.js"></script>{notes_script}<script defer src="{sub}../../assets/camera.js"></script><script defer src="{sub}../../assets/app.js"></script></head><body data-page="{kind}" data-root="{sub}" data-track="{track}" data-fish="{fish["model"]}" data-pond="{pond_id}" data-fcr="{fish["fcr"]}" data-defaults='{json.dumps({k:fish[k] for k in ["stock","seed","ration"]})}' {attrs}>{header}<main id="main" class="wrap">{body}</main>{footer}</body></html>'''
        dest=root/path
        dest.parent.mkdir(parents=True,exist_ok=True)
        dest.write_text(full,encoding='utf-8')

    def crumb(a, rest):
        return f'<nav class="crumb" aria-label="Đường dẫn"><a href="../index.html">Lộ trình</a><span>/</span>{a}{rest}</nav>'

    def canvas(label): return f'<canvas class="scene" id="scene" role="img" aria-label="{safe(label)}">{safe(label)}</canvas>'

    icons = ['coc',pond['icon'],'ong','ca','tram','oxy','may-cho-an','luoi-keo']
    def mini(oid): return f'<canvas class="mini" data-model="{oid}" aria-hidden="true"></canvas>'

    def refs():
        return '''<details id="tai-lieu" class="refs"><summary>Tài liệu tham khảo và giả định mô phỏng</summary>
        <p>AoLab minh họa quy trình bằng số liệu giả lập. Mô hình tăng trưởng dùng đàn cá có tỷ lệ sống 100% và hệ số chuyển đổi thức ăn cố định theo kịch bản đã chọn. Thông số xây ao và mức cho ăn ngoài thực tế phụ thuộc điều kiện tại ao.</p>
        <ul><li><a href="https://www.fao.org/fishery/static/FAO_Training/FAO_Training/General/t0581e/t0581e00.htm">FAO · Xây dựng, thả giống và thu hoạch ao cá nước ngọt</a></li><li><a href="https://www.fao.org/fishery/static/FAO_Training/FAO_Training/General/x6709e/x6709e02.htm">FAO · Quản lý chất lượng nước ao</a></li><li><a href="https://www.nrcs.usda.gov/sites/default/files/2023-04/521-NHCP-CPS-Pond-Sealing-or-Lining-Geomembrane-or-Geosynthetic-Clay-Liner-2023.pdf">USDA NRCS · Nền, lớp đệm và neo màng chống thấm</a></li></ul></details>'''

    cards = ''.join(f'''<a class="stage-card" href="{stage_link(i)}"><div class="card-cap"><span class="num">{n2(i+1)}</span><span>{s[2]}</span></div><div class="card-visual tint-{i%4}">{mini(icons[i])}</div><div class="card-copy"><h3>{s[0]}</h3><p>{s[3]}</p><span class="card-count">{len(s[6])} thao tác</span></div></a>''' for i,s in enumerate(stages))
    home = f'''<section class="hero"><div class="hero-copy"><span class="eyebrow"><i class="line"></i> {fish["name"]} · {pond["name"]}</span><h1>Một vụ nuôi<br><em>{fish["name"][:1].lower()+fish["name"][1:]}.</em></h1><p>{pond["desc"]} Theo đàn cá từ lúc thả giống đến khi cân thu hoạch.</p><div class="cta-row"><a class="btn primary" href="{stage_link(0)}">Bắt đầu mô phỏng</a><a class="text-link" href="#lo-trinh">Xem lộ trình</a></div></div>
        <figure class="hero-view field">{canvas("Toàn cảnh cơ sở nuôi có trạm IoT và máy cho ăn")}<figcaption><span class="live-dot"></span> Ao đang vận hành</figcaption>{camera()}</figure></section>
        <section id="lo-trinh"><div class="section-head"><div><span class="eyebrow">Sổ tay thực hành</span><h2>Lộ trình một vụ nuôi</h2></div><span class="count-chip">8 công đoạn <i></i> {len(objects)} đối tượng</span></div><div class="stage-grid">{cards}</div></section>{refs()}'''
    write('index.html','Lộ trình một vụ nuôi','home',home)

    def used(oid):
        return [(i,k) for i,s in enumerate(stages) for k,row in enumerate(s[6])
                if row[0]==oid or (oid=='vot' and row[0]=='sot') or (oid=='ca' and fish_id=='ro-phi' and row[0] in ('cam','luoi-keo'))]

    def category(i):
        return next(cat for cat, ids in groups.items() if objects[i][0] in ids.split())
    entries = [(obj, obj_link(obj[0]), fish['model']) for obj in objects]
    library = library_page(entries, pond['name']+' · '+fish['name'])
    write('thu-vien.html','Thư viện đối tượng','library',library)

    def slider(id,label,a,b,step=1):
        return f'<label class="slider" for="{id}"><span>{label}</span><output data-value="{id}"></output></label><input id="{id}" data-param="{id}" type="range" min="{a}" max="{b}" step="{step}">'
    def check(id,label):
        return f'<label class="switch"><input type="checkbox" id="{id}" data-param="{id}"><span>{label}</span></label>'
    def stat(key,label):
        return f'<div class="stat"><small>{label}</small><strong data-stat="{key}">—</strong></div>'
    def stats(keys): return '<div class="stats">'+''.join(stat(*x) for x in keys)+'</div>'

    def lab(i):
        body={
          0:'<p>Chọn thao tác để chuyển từ mặt đất nguyên trạng sang đường dây định vị. Xoay cảnh để kiểm tra bốn góc.</p>',
          1:'<p>Chọn lần lượt từng lớp trong bảng thao tác để xem mặt cắt hình thành. Mở mô hình rời của từng bộ phận để quan sát chi tiết.</p>',
          2:slider('level','Mực nước đặt',60,150,5)+stats([('level','Độ sâu mô phỏng'),('sample','Mẫu kiểm tra ban đầu')]),
          3:slider('stock','Số cá thả',100,1200,25)+slider('seed','Khối lượng cá giống',10,60,0.01)+stats([('initial','Sinh khối thả')]),
          4:check('online','Trạm kết nối với bảng theo dõi')+stats([('network','Trạng thái truyền'),('installed','Kênh đo đã bố trí')]),
          5:slider('hour','Giờ lấy mẫu',0,23)+check('online','Trạm kết nối')+check('air','Bật máy sục khí HP-80')+stats([('ph','pH'),('temp','Nhiệt độ'),('do','Oxy hòa tan'),('depth','Mực nước')])+'<p class="note" id="water-note"></p>',
          6:slider('meals','Số bữa mỗi ngày',1,4)+'<div id="meal-editor"></div><p class="note">Cám viên nhỏ khoảng 3 mm · số gam tham khảo theo bảng SuperFish. Cân thử với cám thực tế.</p>'+slider('days','Ngày trong vụ',0,150)+
            '<p class="schedule" id="schedule"></p><button class="btn light" type="button" id="feed-demo">Chạy lịch một ngày</button><p class="note" id="feed-log" role="status"></p>'+
            stats([('feed','Cám đã cấp'),('average','Khối lượng bình quân'),('biomass','Sinh khối ước tính')])+f'<p class="note">Giả định đàn sống 100%. Cứ {str(fish["fcr"]).replace(".",",")} kg cám đã cấp tạo thêm 1 kg sinh khối. Ngày 0 là lúc thả giống. Kéo thanh ngày để chạy nhanh hoặc chạy lịch một ngày để xem từng bữa. Đổi lịch sẽ áp dụng cho các ngày tiếp theo.</p>',
          7:slider('harvest','Tỷ lệ thu hoạch',0,100,5)+stats([('dayCount','Thời gian nuôi'),('feed','Cám đã cấp'),('average','Khối lượng bình quân'),('caught','Số cá thu'),('yield','Sản lượng ước tính'),('left','Cá còn trong ao')])+'<p class="note" id="harvest-note"></p>'
        }[i]
        titles=['Quan sát mặt bằng','Khám phá mặt cắt','Thử cấp nước','Ghi đàn giống','Kiểm tra đường truyền','Bảng đo nước giả lập','Cài máy cho ăn','Sổ thu hoạch']
        return f'<section class="lab"><h2>{titles[i]}</h2>{body}</section>'

    course_build_title = {'lot-bat':'Lót bạt ao','ao-dat':'Đầm ao đất','be-xay':'Xây bể'}.get(pond_id, stages[1][0])
    short_titles = ['Khảo sát đất', course_build_title,
                    'Cấp nước', 'Thả giống', 'Lắp IoT', 'Đo nước', 'Cho ăn', 'Thu hoạch']
    course = []
    adult_link='<a href="../doi-tuong/ca.html">Xem gần cá rô phi trưởng thành →</a>' if fish_id=='ro-phi' else ''
    for i,(name,slug,group,goal,start,end,steps) in enumerate(stages):
        actions = ''.join(f'<li><button class="step" type="button" data-step="{k}" data-id="{oid}" data-name="{safe(lookup[oid][1])}" data-desc="{safe(desc)}"><span class="step-no">{k+1:02d}</span><span>{safe(title)}</span></button></li>'
                          for k,(oid,title,desc) in enumerate(steps))
        object_links = ''.join(f'<a href="../{obj_link(oid)}">{safe(lookup[oid][1])}</a>' for oid in dict.fromkeys(step[0] for step in steps))
        if i==7: object_links+=f'<a href="../{obj_link("vot")}">{safe(lookup["vot"][1])}</a>'
        practice = f'''{lab(i)}<section class="handover"><h2>Đầu vào và kết quả</h2><dl><dt>Tiếp nhận</dt><dd>{start}</dd><dt>Chuyển tiếp</dt><dd>{end}</dd></dl></section>
            <section class="practice-objects"><h2>Đối tượng trong chặng</h2>{object_links}</section>'''
        course.append(dict(title=name, goal=goal, href='../'+stage_link(i), actions=actions, practice=practice,
                           firstObject=steps[0][0], count=len(steps)))

    (root/'course.js').write_text('window.pondCourse = '+json.dumps(course,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
    def tool_button(label, icon, attributes=''):
        return f'<button type="button" title="{label}" aria-label="{label}" {attributes}><span aria-hidden="true" class="glyph {icon}"></span></button>'

    route_links=''.join(f'<a href="../{stage_link(j)}" data-chapter="{j+1}" class="chapter-card">{mini(icons[j])}<span><b>{j+1:02d}</b>{safe(short_titles[j])}</span><i aria-hidden="true">✓</i></a>'
                        for j in range(len(course)))
    toolbar = f'''<div class="tour-toolbar" role="group" aria-label="Điều khiển mô phỏng">
        {tool_button('Xoay trái','turn-left','data-camera="left"')}
        {tool_button('Góc nhìn ban đầu','compass','data-camera="reset"')}
        {tool_button('Xoay phải','turn-right','data-camera="right"')}
        <button type="button" title="Thu nhỏ" aria-label="Thu nhỏ" data-camera="out">−</button>
        <button type="button" title="Phóng to" aria-label="Phóng to" data-camera="in">+</button>
        <i class="divider"></i>
        {tool_button('Phát lại từ đầu lộ trình','rewind','id="repeat"')}
        {tool_button('Tạm dừng','toggle-play','id="play" aria-pressed="true"')}
        <button id="speed" type="button" title="Đổi tốc độ phát" aria-label="Tốc độ phát">1×</button></div>'''
    release_panel = """<section id="fry-release" class="site-measures" aria-label="Thả cá rô phi giống" hidden>
      <div class="site-measures-head"><h2 id="release-status">Chờ cân bằng nhiệt</h2><span>Cá dài 8 cm</span></div>
      <dl><div><dt>Nước trong túi</dt><dd id="release-temp"></dd></div><div><dt>Nước ao</dt><dd>27,0 °C</dd></div></dl>
      <label for="release-time">Tiến trình thả cá</label><input id="release-time" type="range" min="0" max="1000" value="0">
      <p id="release-count"></p></section>"""
    for i,item in enumerate(course):
        body=f'''<div class="tour-world" aria-hidden="true"></div>
        <figure class="tour-scene"><div class="tour-frame" aria-hidden="true"></div>{canvas('Mô hình ao · '+item['title'])}</figure>
        <header class="tour-head"><div class="tour-brand"><a class="wordmark" href="../../../index.html"><span class="mark" aria-hidden="true">≈</span>AoLab</a><span>{fish["name"]} · {pond["name"]}</span></div>
        {toolbar}<div class="tour-progress"><div><b>Tiến độ vụ nuôi</b><output id="tour-count">0/{len(course)}</output></div><progress id="tour-progress" max="{len(course)}" value="0" aria-label="Tiến độ vụ nuôi"></progress></div></header>
        <aside id="tour-guide" class="tour-guide"><div class="guide-heading"><span id="step-count"></span><button type="button" id="fold-guide" aria-controls="guide-body" aria-expanded="true" aria-label="Thu gọn hướng dẫn">⌃</button></div>
        <h1 id="stage-title">{item['title']}</h1><span id="compact-action"></span><div id="guide-body">
        <div class="tabs" role="group" aria-label="Nội dung hướng dẫn"><button type="button" data-tab="action" aria-pressed="true">Thao tác</button><button type="button" data-tab="why" aria-pressed="false">Giải thích</button><button type="button" data-tab="tip" aria-pressed="false">Quan sát</button></div>
        <ol id="stage-steps">{item['actions']}</ol><p id="guide-copy"></p><a id="detail-link" href="../{obj_link(item['firstObject'])}">Xem mô hình rời</a></div>
        <section id="drain-test" class="aeration-test" aria-label="Thử cửa xả" hidden>
        <div class="aeration-row"><strong>Valterra 6201</strong><button type="button" id="drain-toggle" aria-pressed="false">Mở cửa xả</button></div>
        <div class="aeration-row"><span>Mực nước thử</span><strong id="drain-level"></strong></div>
        <div class="aeration-row"><small id="drain-status"></small><button type="button" id="drain-reset">Nạp lại</button></div></section>
        {compacted_panel(stage=True) if "day-dam" in lookup else ""}{site_dimensions(stage=True)}{layout_dimensions(stage=True)}{bank_dimensions(stage=True) if "bo" in lookup else ""}{underlay_panel(stage=True) if "lot" in lookup else ""}{membrane_panel(stage=True) if "bat" in lookup else ""}{anchor_panel(stage=True) if "neo" in lookup else ""}
        {bag_temperatures(stage=True)}
        <section id="hopper-panel" class="site-measures" aria-label="Nạp cám vào phễu" hidden>
          <div class="site-measures-head"><h2>Nạp cám vào phễu</h2><span>06090185</span></div>
          <label for="hopper-time"><span id="hopper-status">Mở nắp</span><output id="hopper-litres">0 / 7 lít</output></label>
          <input id="hopper-time" type="range" min="0" max="1000" value="0"></section>
        <section id="growth-panel" class="site-measures" aria-label="Cỡ cá trong ao" hidden>
          <div class="site-measures-head"><h2>Cỡ cá trong ao</h2><span data-stat="average"></span></div>
          <label for="growth-day"><span id="growth-label">Ngày nuôi</span><output id="growth-length"></output></label>
          <input id="growth-day" type="range" min="0" max="90" step="1" value="0"></section>
        <section id="pellet-panel" class="site-measures" aria-label="Theo dõi cám nổi" hidden>
          <div class="site-measures-head"><h2>Đường đi của cám</h2><span>TIL 300 · Ø 3 mm</span></div>
          <label for="pellet-time"><span id="pellet-status"></span><output id="pellet-count"></output></label>
          <input id="pellet-time" type="range" min="0" max="1000" value="0"><p>Cảnh phóng lớn để quan sát lúc cá chạm viên.</p>{adult_link}</section>
        <section id="batch-panel" class="site-measures" aria-label="Chia mẻ thu" hidden>
          <div class="site-measures-head"><h2 id="batch-stage">Sọt ở mép lưới</h2><span>No.1398</span></div>
          <label for="batch-number">Mẻ số <input id="batch-number" type="number" min="1" max="1" value="1"> <span id="batch-total"></span></label>
          <dl><div><dt>Cá trong sọt</dt><dd id="batch-count"></dd></div><div><dt>Khối lượng cá ước tính</dt><dd id="batch-net"></dd></div></dl>
          <label for="batch-time">Diễn tiến mẻ</label><input type="range" id="batch-time" min="0" max="1000" value="0">
          <label><input id="basket-cut" type="checkbox" checked> Nhìn xuyên nửa trước của sọt</label><a href="../doi-tuong/vot.html">Xem gần vợt OASE 36299 →</a></section>
        <section id="harvest-scale" class="site-measures" aria-label="Cân từng mẻ cá" hidden>
          <div class="site-measures-head"><h2>Cân từng mẻ cá</h2><span>OHAUS · 150 kg × 20 g</span></div>
          <label><strong id="hs-mode"></strong><output id="hs-reading"></output></label>
          <dl><div><dt>Mẻ đã ghi</dt><dd id="hs-entries"></dd></div><div><dt>Tổng sản lượng đã cân</dt><dd id="hs-sum"></dd></div></dl>
          <p id="hs-status"></p><div class="weigh-actions"><button type="button" id="hs-next">Trừ bì sọt</button><button type="button" id="hs-reset">Cân lại</button></div>
          <details id="hs-log"><summary>Phiếu cân từng mẻ</summary><ol id="hs-rows"></ol></details></section>
        <section id="seine-panel" class="site-measures" aria-label="Đường kéo lưới" hidden>
          <div class="site-measures-head"><h2>Đường kéo lưới</h2><span>15 × 2 m</span></div>
          <canvas id="seine-map" width="480" height="190" role="img" aria-label="Nhìn từ trên xuống, đường phao và vị trí đàn cá"></canvas>
          <label for="seine-time"><span id="seine-status">Dàn lưới ngang ao</span> <output id="seine-progress"></output></label>
          <input id="seine-time" type="range" min="0" max="1000" value="0">
          <label class="seine-gear"><input id="follow-school" type="checkbox"> Xem gần đàn cá trong lưới</label>
          <label class="seine-gear"><input id="seine-gear" type="checkbox"> Hiện thiết bị quanh ao</label>{adult_link}</section>
        <section id="weigh-test" class="site-measures" aria-label="Cân mẫu cá giống" hidden>
          <div class="site-measures-head"><h2>Cân mẫu ban đầu</h2><span>V22PWE3T</span></div>
          <label for="weigh-target">Số cá trong mẫu <select id="weigh-target"><option>1</option><option>2</option><option>3</option><option selected>4</option><option>5</option></select></label>
          <dl><div><dt id="weigh-mode">Số đọc</dt><dd id="weigh-reading"></dd></div><div><dt>Cá trên cân</dt><dd id="weigh-count"></dd></div></dl>
          <p id="weigh-result" aria-live="polite"></p><div class="weigh-actions"><button type="button" id="weigh-next"></button><button type="button" id="weigh-reset">Cân lại</button></div>
        </section>
        {release_panel if fish_id=='ro-phi' else ''}
        <section id="sample-test" class="aeration-test" aria-label="Đo mẫu nước bằng HI98129" hidden>
        <div class="aeration-row"><strong>Hanna HI98129</strong><label for="sample-mode">Chỉ tiêu</label><select id="sample-mode"><option value="0">pH</option><option value="1">EC</option><option value="2">TDS</option></select></div>
        <div class="sample-lcd"><output id="sample-value">—</output><output id="sample-temp">— °C</output></div>
        <div class="aeration-row"><small id="sample-status" role="status"></small><button type="button" id="sample-dip">Nhúng đầu dò</button></div></section>
        <section id="staff-test" class="aeration-test" aria-label="Đọc thước mực nước" hidden>
        <div class="aeration-row"><label for="staff-depth">Mặt nước trên thước</label><output id="staff-reading" for="staff-depth"></output></div>
        <canvas class="staff-detail" id="staff-section" width="320" height="140" aria-label="Phóng to giao điểm giữa mặt nước và vạch chia"></canvas>
        <input type="range" id="staff-depth" min="0" max="150" step="1" value="120">
        <div class="aeration-row"><small>Mỗi vạch 1 cm</small><button id="staff-cycle" type="button">Thử dâng, hạ</button></div></section>
        <section id="sieve-test" class="aeration-test" aria-label="Thử lưới chắn đầu cấp nước" hidden>
        <div class="aeration-row"><strong>AquaForte SK306</strong><button id="sieve-toggle" type="button" aria-pressed="false">Chạy thử nước</button></div>
        <div class="aeration-row"><span>Rác giữ trên sàng</span><output id="sieve-count">0 mảnh</output></div>
        <div class="aeration-row"><small>Mặt cắt · Khe 0,30 mm</small><button id="sieve-clean" type="button">Lấy rác ra</button></div></section>
        <section id="inlet-test" class="aeration-test" aria-label="Thử van cấp nước" hidden>
        <div class="aeration-row"><strong>FIP VKDIV050E</strong><button type="button" id="inlet-reset">Thử lại</button></div>
        <label for="inlet-angle">Góc mở van <output id="inlet-angle-val">0°</output></label>
        <input type="range" id="inlet-angle" min="0" max="90" value="0" step="1">
        <small id="inlet-depth"></small></section>
        <section id="aeration-test" class="aeration-test" aria-label="Thử máy sục khí" hidden>
        <div class="aeration-row"><strong>HIBLOW HP-80</strong><button type="button" id="toggle-aerator" aria-pressed="false">Bật máy</button></div>
        <div class="aeration-sample"><span>DO tại đầu dò</span><strong data-stat="do">—</strong></div>
        <svg id="do-chart" viewBox="0 0 240 28" preserveAspectRatio="none" aria-hidden="true"><path d="M0 27H240" stroke="#c8d8cc"/><path id="do-trace" fill="none" stroke="#267461" stroke-width="2"/></svg>
        <small id="do-response"></small></section>
        <output id="feeding-status" class="schedule" aria-live="polite" hidden></output>
        <button class="practice-trigger" type="button" id="open-lab">Thông số và thực hành</button></aside>
        <figure class="auger-inset" id="auger-inset" hidden>
          <figcaption><strong>Mặt cắt vít tải</strong><span>Fish Mate P7000</span></figcaption>
          <canvas id="auger-motion" aria-label="Đường cám qua vít dây xoắn của máy Fish Mate P7000"></canvas>
          <label for="auger-time">Lượt rải cám <output id="auger-progress" for="auger-time">0%</output></label>
          <input id="auger-time" type="range" min="0" max="1000" value="0"></figure>
        <output id="tour-reading" class="tour-reading" hidden></output>
        <nav class="course-dock" aria-label="Lộ trình vụ nuôi"><div class="dock-top"><details class="tour-menu"><summary>Vụ nuôi · {fish["name"]} <span aria-hidden="true">⌃</span></summary><div><a href="../index.html">Tổng quan lộ trình</a><a href="../thu-vien.html">Thư viện đối tượng</a><a href="../../../loai/{fish_id}.html">Đổi kiểu ao</a><a href="../../../index.html#loai-ca">Chọn loài cá</a></div></details><span id="tour-status" role="status">Đang phát</span></div>
        <div class="dock-row"><div class="chapter-list">{route_links}</div><div class="stage-arrows">{tool_button('Chặng trước','chevron-left','id="prev-stage"')}{tool_button('Chặng sau','chevron-right','id="next-stage"')}</div></div></nav>
        <dialog class="practice-dialog" id="practice-dialog" aria-labelledby="practice-title"><div class="dialog-bar"><h2 id="practice-title">Thực hành · {item['title']}</h2><button type="button" id="close-lab">Đóng</button></div><div id="practice-content">{item['practice']}</div></dialog>'''
        write(stage_link(i),item['title'],'stage',body,f'data-stage="{i+1}"')

    for j,(oid,name,role,parts,action,tip) in enumerate(objects):
        links=''.join(f'<a class="used-link" href="../{stage_link(i)}?pas={k+1}"><span>Chặng {n2(i+1)}</span><b>{stages[i][0]}</b><small>{stages[i][6][k][1]}</small></a>' for i,k in used(oid))
        visual=model_id(oid,fish['model'])
        product=equipment.get(visual,{})
        sku=product.get('sku','')
        byline=' · '.join(filter(None,(product.get('manufacturer'),product.get('model'),sku))) if product else category(j)
        canvas_label=f'{name} · {byline}. Kéo để xoay, cuộn để thu phóng.'
        def panel(label,icon,content,panel_id):
            return f'''<details class="viewer-panel" name="inspector" id="{panel_id}"><summary><span class="panel-icon" aria-hidden="true">{icon}</span>{label}<i aria-hidden="true"></i></summary><div class="panel-content">{content}</div></details>'''
        readings_panel=''
        if product:
            buttons=''.join(f'<button type="button" data-probe-part="{pid}" data-description="{safe(desc)}" aria-pressed="false">{safe(label)}<span aria-hidden="true">↗</span></button>' for pid,label,desc in product['parts'])
            anatomy=f'''<p>{safe(product['purpose'])}</p><div class="probe-parts" role="group" aria-label="Góc quan sát"><button type="button" data-probe-part="all" data-description="{safe(product["overview"])}" aria-pressed="true">{safe(product.get('overview_label','Toàn bộ đầu dò'))}<span aria-hidden="true">⌖</span></button>{buttons}</div><p id="part-description" aria-live="polite">{safe(product['overview'])}</p>'''
            if oid in ('phieu','may-cho-an'):
                target,label=('may-cho-an','Xem phễu trên máy cho ăn') if oid=='phieu' else ('phieu','Xem riêng phễu 7 lít')
                anatomy+=f'<div class="sheet-links"><a href="{target}.html">{label} →</a></div>'
            if oid=='ca-giong':
                anatomy+='<div class="sheet-links"><a href="https://www.fao.org/fishery/docs/DOCUMENT/aquaculture/CulturedSpecies/file/en/en_niletilapia.htm" target="_blank" rel="noopener noreferrer">Đặc điểm cá rô phi sông Nile · FAO ↗</a></div>'
            if oid=='tui' and fish_id=='ro-phi':
                anatomy+='<div class="sheet-links"><a href="ca-giong.html">Xem gần cá rô phi giống trong túi →</a></div>'
            if 'wiring' in product:
                readings = stats([('ph','pH'),('temp','Nhiệt độ'),('do','Oxy hòa tan'),('depth','Mực nước')])
                readings_panel=panel('Số đo tại trạm','≈',readings+'<p class="note" id="water-note"></p>','readings-panel')
                wire_maps = []
                for pid, (title, wires, reference) in product['wiring'].items():
                    rows = ''.join(f'<tr><td><i class="wire-dot {color}"></i>{name}</td><td>{signal}</td><td>{dest}</td></tr>' for color,name,signal,dest in wires)
                    wire_maps.append(f'<section data-wire-map="{pid}" hidden><h2>{title}</h2><table><thead><tr><th>Dây</th><th>Đầu đo</th><th>Cọc trong tủ</th></tr></thead><tbody>{rows}</tbody></table><div class="wire-actions"><button type="button" data-trace="{pid}" aria-pressed="false">Xem toàn tuyến dây</button><a href="{reference}" target="_blank" rel="noopener noreferrer">Tài liệu ↗</a></div></section>')
                anatomy = anatomy.replace('<p id="part-description"', ''.join(wire_maps)+'<p id="part-description"')
            if visual=='ro-phi-truong-thanh':
                dims='<dl class="viewer-specs"><div><dt>Dài từ mõm đến đuôi</dt><dd>30,0 cm</dd></div><div><dt>Cao thân, chưa tính vây</dt><dd>9,6 cm</dd></div><div><dt>Dày thân</dt><dd>5,4 cm</dd></div></dl>'
                extras=panel('Kích thước và tỷ lệ','≡',dims+'<p>Chiều dài trong ao được ước tính theo W = 0,0265 × L<sup>2,8469</sup>, với W tính bằng gam và L tính bằng cm. Cá dài 30 cm tương ứng khoảng 425 g theo công thức. Hình dáng và màu vảy minh họa một cá thể.</p><div class="sheet-links"><a href="https://doi.org/10.1007/s10499-025-01839-7" target="_blank" rel="noopener noreferrer">Số đo cá rô phi nuôi · Aquaculture International ↗</a><a href="https://www.fao.org/fishery/docs/DOCUMENT/aquaculture/CulturedSpecies/file/en/en_niletilapia.htm" target="_blank" rel="noopener noreferrer">Đặc điểm loài · FAO ↗</a></div>','specs-panel')
            elif oid in ('dat','coc','bo','day-dam','lot','bat','neo','ca-giong'):
                extras=''
            else:
                specs=''.join(f'<div><dt>{safe(k)}</dt><dd>{safe(v)}</dd></div>' for k,v in product['specs'])
                specs=f'''<dl class="viewer-specs">{specs}</dl><div class="sheet-links"><a href="{product['documentation']}" target="_blank" rel="noopener noreferrer">Tài liệu {product['manufacturer']} ↗</a><a href="{product['drawing']}" target="_blank" rel="noopener noreferrer">{product.get("drawing_label","Bản vẽ kích thước")} ↗</a></div>'''
                if 'accessories' in product:
                    accessories=''.join(f'<a href="{url}" target="_blank" rel="noopener noreferrer">{safe(name)} ↗</a>' for name,url in product['accessories'])
                    specs+=f'<h2>Linh kiện lắp thêm</h2><div class="sheet-links">{accessories}</div>'
                shops=''.join(f'<a href="{url}" aria-label="Xem {sku} tại {safe(shop)}" target="_blank" rel="noopener noreferrer"><span><b>{safe(shop)}</b><small>{safe(region)}</small></span><span aria-hidden="true">↗</span></a>' for shop,region,url in product['shops'])
                extras=panel('Thông số kỹ thuật','≡',specs,'specs-panel')+panel('Nơi mua sản phẩm','↗',f'<p>{safe(product["buying_note"])}</p><div class="probe-shops">{shops}</div>','shops-panel')
        else:
            anatomy=f'<p>{role}</p><h2>Cấu tạo</h2><p>{parts}</p><h2>Cách hoạt động</h2><p>{action}</p><h2>Điểm quan sát</h2><p>{tip}</p>'
            extras=''
        if oid in ('lot','bat'):
            groups_html=[]
            for heading,offers in (equipment['lot']['materials'] if oid=='lot' else equipment['lot']['materials'][1:]):
                items=''.join(f'<a href="{safe(url)}" target="_blank" rel="noopener noreferrer"><span><b>{safe(shop)}</b><small>{safe(detail)}</small></span><span aria-hidden="true">↗</span></a>' for shop,detail,url in offers)
                groups_html.append(f'<h2>{heading}</h2><div class="probe-shops">{items}</div>')
            extras+=panel('Nơi mua vật liệu','↗',''.join(groups_html),'shops-panel')
        panels=panel('Cấu tạo và hoạt động','◎',anatomy,'anatomy-panel')+readings_panel+extras+panel('Trong quy trình','⇢',f'<p>{fish["name"]} · {pond["name"]}</p><div class="used-grid">{links}</div>','course-panel')
        if oid=='dat':panels=site_dimensions()+panels
        if oid=='coc':panels=layout_dimensions()+panels
        if oid=='day-dam':panels=compacted_panel()+panels
        if oid=='bo':panels=bank_dimensions()+panels
        if oid=='lot':panels=underlay_panel()+panels
        if oid=='bat':panels=membrane_panel()+panels
        if oid=='neo':panels=anchor_panel()+panels
        if oid=='tui':panels+=bag_temperatures()
        if oid=='thuoc':
            panels += '<section class="staff-loupe"><div><label for="phase">Chi tiết vạch</label><output id="staff-mark">120 cm</output></div><canvas class="staff-detail" id="staff-zoom" width="320" height="156" aria-label="Chi tiết vạch chia đã chọn"></canvas><button type="button" id="staff-focus">Xem gần vạch này</button></section>'
        level_gauge='<span class="level-gauge" id="level-gauge" aria-hidden="true"><i></i></span>' if oid=='muc' else ''
        valve_control='<div class="viewer-range"><label for="valve-angle">Góc mở van</label><output id="valve-reading">90° · Mở</output><input id="valve-angle" type="range" min="0" max="90" value="90"></div>' if oid=='ong' else ''
        if oid=='vit':
            valve_control='<label class="auger-cut-control"><input type="checkbox" id="auger-cut" checked> Xem mặt cắt</label>'
        if oid=='xa':
            valve_control='<div class="viewer-range"><label for="gate-lift">Độ mở cửa xả</label><output id="gate-reading" for="gate-lift">0% · Đóng</output><input id="gate-lift" type="range" min="0" max="100" value="0"></div>'
        body=f'''<figure class="viewer-scene {'probe-studio' if product else ''}"><div class="object-frame" aria-hidden="true"></div>{canvas(canvas_label)}</figure>
        <header class="viewer-heading"><nav aria-label="Điều hướng"><a class="wordmark" href="../../../index.html"><span class="mark" aria-hidden="true">≈</span>AoLab</a><span aria-hidden="true">/</span><a class="viewer-back" data-library-return href="../thu-vien.html">← Thư viện đối tượng</a></nav><h1>{name}</h1><p class="viewer-caption" id="viewer-caption" data-product="{safe(byline)}" data-sku="{safe(sku)}">{safe(byline)}</p></header>
        <aside class="viewer-panels" aria-label="Thông tin đối tượng">{panels}</aside>
        <div class="viewer-bottom"><div class="object-player viewer-player"><button class="btn primary" type="button" id="obj-play" aria-pressed="false">Phát mô phỏng</button>{level_gauge}<div class="viewer-range"><label for="phase">{product.get('demo_label','Diễn tiến')}</label><output id="phase-val" for="phase">{product.get('reading','35%')}</output><input id="phase" type="range" min="{product.get('demo_min',0)}" max="{product.get('demo_max',100)}" step="{product.get('demo_step',1)}" value="{product.get('demo_value',35)}"></div>{valve_control}</div>
        <div class="viewer-navigation"><span class="camera-hint">{'Bấm bộ phận để xem gần · ' if product else ''}Kéo để xoay · Cuộn để thu phóng</span>{camera(fullscreen=True)}</div></div>'''
        write(obj_link(oid),name,'object',body,f'data-object="{visual}"')

    # Share explanation and observation tabs with the static pages.
    (root/'notes.js').write_text('window.objectNotes = '+json.dumps({o[0]:[o[2],o[5],o[1]] for o in objects},ensure_ascii=False,indent=2)+';\n',encoding='utf-8')

for fish_id, fish in species.items():
    for pond_id in fish["ponds"]:
        generate(fish_id,pond_id)

def entry_page(path, title, body, attrs=''):
    sub='../' if '/' in path else ''
    dest=project/path
    dest.parent.mkdir(parents=True,exist_ok=True)
    scene_scripts = (model_assets('')+'<script defer src="vu/ro-phi-lot-bat/notes.js"></script><script defer src="assets/camera.js"></script>' if path == 'index.html' else '')
    if path=='thu-vien.html':
        scene_scripts=model_assets('')
    library_current=' aria-current="page"' if path=='thu-vien.html' else ''
    dest.write_text(f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#164f44"><title>{title} · AoLab</title><link rel="stylesheet" href="{sub}assets/site.css"><script defer src="{sub}assets/scene.js"></script>{scene_scripts}<script defer src="{sub}assets/app.js"></script></head><body data-page="entry" {attrs}><a class="skip" href="#main">Đến nội dung</a><header class="sitehead"><div class="wrap head-inner"><a class="wordmark" href="{sub}index.html"><span class="mark" aria-hidden="true">≈</span>AoLab</a><nav aria-label="Điều hướng chính"><a href="{sub}index.html#loai-ca">Chọn loài cá</a><a href="{sub}index.html#quy-trinh">Quy trình</a><a href="{sub}thu-vien.html"{library_current}>Thư viện đối tượng</a></nav><span class="species"><i></i> Thủy sản nước ngọt</span></div></header><main id="main" class="wrap">{body}</main><footer class="wrap footer"><b>AoLab</b><span>Sổ tay mô phỏng nuôi cá nước ngọt</span><a href="{sub}index.html#loai-ca">Chọn loài cá</a></footer></body></html>''',encoding='utf-8')

fish_cards=''
for i,(fid,f) in enumerate(species.items()):
    fish_cards+=f'''<a class="fish-card" href="loai/{fid}.html"><div class="fish-art tint-{i}"><canvas class="mini specimen" data-model="ca" data-fish="{f['model']}" aria-hidden="true"></canvas></div><div class="fish-copy"><small><i>{f['latin']}</i></small><h3>{f['name']}</h3><p>{f['desc']}</p><strong>{' · '.join(ponds[p]['name'] for p in f['ponds'])}</strong></div></a>'''
    choices=''
    for pid in f['ponds']:
        pond=ponds[pid]
        choices+=f'''<a class="pond-card" href="../vu/{fid}-{pid}/chang/01-khao-sat.html"><div class="pond-art tint-{i}"><canvas class="mini" data-model="{pond['icon']}" aria-hidden="true"></canvas></div><div><span class="eyebrow">{pond['material']}</span><h2>{pond['name']}</h2><p>{pond['desc']}</p><span class="text-link">Phát lộ trình 8 chặng</span></div></a>'''
    body=f'''<nav class="crumb"><a href="../index.html#loai-ca">Loài cá</a><span>/</span><span>{f['name']}</span></nav><section class="intro fish-intro"><div><span class="eyebrow">{f['latin']}</span><h1>{f['name']}</h1><p>{f['anatomy']}</p></div><div class="fish-detail-art tint-{i}"><canvas class="mini specimen" data-model="ca" data-fish="{f['model']}" aria-hidden="true"></canvas></div></section><div class="section-head compact"><div><span class="eyebrow">Thiết kế vụ nuôi</span><h2>Chọn kiểu ao</h2></div></div><p class="intro-note">Các phương án đang có trong thư viện cho {f['name'][:1].lower()+f['name'][1:]}. Mỗi phương án mở một lộ trình riêng từ mặt bằng đến thu hoạch.</p><div class="pond-grid">{choices}</div>'''
    entry_page(f'loai/{fid}.html',f['name']+' · Chọn kiểu ao',body,f'data-fish="{f["model"]}"')

overview=['Khảo sát đất','Xây ao theo phương án','Cấp và kiểm tra nước','Thả giống','Lắp thiết bị IoT','Theo dõi nước','Cho ăn và tăng trưởng','Thu hoạch']
overview_list=''.join(f'<li><span>{i:02d}</span>{s}</li>' for i,s in enumerate(overview,1))
entry_page('index.html','Mô phỏng một vụ nuôi cá',f'''<section class="hero entry-hero"><div class="hero-copy"><span class="eyebrow"><i class="line"></i> Sổ tay nuôi cá nước ngọt</span><h1>Từ mảnh đất<br>đến <em>vụ cá đầu tiên.</em></h1><p>Chọn loài cá, xây ao và theo dõi từng thay đổi trong một vụ nuôi mô phỏng.</p><div class="cta-row"><a class="btn primary" href="#loai-ca">Chọn loài cá</a><a class="text-link" href="#quy-trinh">Xem quy trình</a></div></div><figure class="hero-view field"><canvas class="scene" id="scene" role="img" aria-label="Mô hình ao lót bạt nuôi cá rô phi với trạm IoT và máy cho ăn"></canvas><figcaption><span class="live-dot"></span> Ao lót bạt · Cá rô phi</figcaption>{camera()}</figure></section>
<section id="loai-ca"><div class="section-head"><div><span class="eyebrow">Khởi tạo vụ nuôi</span><h2>Chọn loài cá</h2></div><span class="count-chip">{len(species)} loài nước ngọt</span></div><div class="fish-grid">{fish_cards}</div></section>
<section id="quy-trinh"><div class="section-head"><div><span class="eyebrow">Từ đầu đến cuối vụ</span><h2>Quy trình chung</h2></div></div><ol class="overview-list">{overview_list}</ol></section>''')

# The public library groups shared equipment once and keeps each species' fish model.
catalogue = {}
for fish_id,fish in species.items():
    for pond_id in fish['ponds']:
        _, _, objects, _ = make_track(fish_id,pond_id)
        for obj in objects:
            oid=obj[0]
            key=(oid,fish_id if oid=='ca' else '')
            target=f'vu/{fish_id}-{pond_id}/doi-tuong/{oid}.html?thu-vien=chung'
            catalogue.setdefault(key,(obj,target,fish['model']))
entries=sorted(catalogue.values(),key=lambda entry: entry[0][0] not in equipment)
entry_page('thu-vien.html','Thư viện đối tượng',library_page(entries,'Tất cả lộ trình'))
