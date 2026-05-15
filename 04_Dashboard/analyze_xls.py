#!/usr/bin/env python3
"""
analyze_xls.py — C3I Dashboard Data Extractor
สน.ปทุมวัน | รันเมื่อได้รับ XLS ใหม่

Usage:
  python3 analyze_xls.py                           — ใช้ DEFAULT_FILES (auto-detect ทุกเดือน)
  python3 analyze_xls.py jan.xls feb.xls ...       — ระบุไฟล์เรียงตามเดือน (N ไฟล์)
  python3 analyze_xls.py jan.xls feb.xls mar.xls apr.xls may.xlsx

Output: js_constants_output.txt — JS constants พร้อม paste เข้า index.html
        ครอบคลุม: CD object, G0_*_MONTHLY, G1M, G2M, G0_G1_TYPES,
                  hourlyM, phaseM, g1tM, g2tM, MAP_ZONES, INCIDENT_POINTS
"""

import sys, csv, os, subprocess, json, re
from collections import defaultdict

# ─── File paths ───────────────────────────────────────────────────────────────
C3I_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                       '..', '05_ข้อมูล_C3I')
UPLOAD_DIR = '/sessions/hopeful-dreamy-volta/mnt/uploads'

# DEFAULT_FILES — เรียงตามเดือน ม.ค. → ปัจจุบัน
# เพิ่มเดือนใหม่ได้โดย append tuple (label, path) ลงที่นี่
DEFAULT_FILE_LIST = [
    ('ม.ค.',  'ม.ค.69.xlsx'),
    ('ก.พ.',  'ก.พ.69.xlsx'),
    ('มี.ค.', 'มี.ค.69.xlsx'),
    ('เม.ย.', 'เม.ย.69.xlsx'),
    ('พ.ค.',  '14 พ.ค.69.xls'),
]

# Month short-names สำหรับ const G0_JAN / G0_FEB / etc.
MONTH_NAMES_EN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
                  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

def resolve_default_files():
    """หา path จริงของแต่ละไฟล์ — ดูใน C3I_DIR ก่อน แล้ว fallback UPLOAD_DIR"""
    result = []
    for label, fname in DEFAULT_FILE_LIST:
        for d in [C3I_DIR, UPLOAD_DIR]:
            fp = os.path.join(d, fname)
            if os.path.exists(fp):
                result.append((label, fp))
                break
        else:
            result.append((label, os.path.join(C3I_DIR, fname)))  # will fail with clear error
    return result  # [(label, path), ...]

# ─── Precise Location Map (point-level) ────────────────────────────────────────
# (lat, lng, [keywords]) — เรียงจาก specific → general, first match wins
LOCATION_MAP = [
    # ── สยามแสควร์ / สยาม ──────────────────────────────────────────────────────
    (13.7454, 100.5325, ['สยามแสควร์ 2', 'สยามแสควร์2']),
    (13.7452, 100.5328, ['สยามแสควร์ 3', 'สยามแสควร์3']),
    (13.7456, 100.5320, ['สยามแสควร์']),
    # ── ซอยจุฬา (numbered) ─────────────────────────────────────────────────────
    (13.7405, 100.5240, ['จุฬาฯ 3', 'จุฬา 3']),
    (13.7408, 100.5255, ['จุฬาฯ 5', 'จุฬา 5']),
    (13.7410, 100.5262, ['จุฬาฯ 7', 'จุฬา 7']),
    (13.7411, 100.5265, ['จุฬาฯ 9', 'จุฬา 9']),
    (13.7413, 100.5270, ['จุฬาฯ 12', 'จุฬา 12']),
    (13.7414, 100.5272, ['จุฬาฯ 16', 'จุฬา 16']),
    (13.7415, 100.5275, ['จุฬาฯ 18', 'จุฬา 18']),
    (13.7416, 100.5278, ['จุฬาฯ 20', 'จุฬา 20']),
    (13.7417, 100.5280, ['จุฬาฯ 22', 'จุฬา 22']),
    (13.7419, 100.5288, ['จุฬาฯ 36', 'จุฬา 36']),
    (13.7420, 100.5295, ['จุฬาฯ 46', 'จุฬา 46']),
    (13.7421, 100.5300, ['จุฬาฯ 50', 'จุฬา 50']),
    (13.7410, 100.5255, ['จุฬาฯ', 'จุฬา', 'เกษมสันต์']),
    # ── พระราม 6 ซอย (numbered) ────────────────────────────────────────────────
    (13.7492, 100.5207, ['พระราม 6 ซอย 2', 'พระราม6 ซอย 2']),
    (13.7492, 100.5209, ['พระราม 6 ซอย 3', 'พระราม6 ซอย 3']),
    (13.7493, 100.5214, ['พระราม 6 ซอย 7', 'พระราม6 ซอย 7']),
    (13.7493, 100.5212, ['พระราม 6 ซอย 15', 'พระราม6 ซอย 15']),
    # ── รองเมือง ซอย (numbered) ────────────────────────────────────────────────
    (13.7487, 100.5200, ['รองเมือง 1', 'รองเมือง1']),
    (13.7488, 100.5204, ['รองเมือง 2', 'รองเมือง2']),
    (13.7488, 100.5206, ['รองเมือง 3', 'รองเมือง3']),
    (13.7488, 100.5208, ['รองเมือง 5', 'รองเมือง5']),
    # ── ถนนหลัก ────────────────────────────────────────────────────────────────
    (13.7413, 100.5393, ['ราชดำริ']),
    (13.7330, 100.5350, ['พระราม 4', 'พระราม4']),
    (13.7490, 100.5225, ['พระราม 6', 'พระราม6']),
    (13.7455, 100.5300, ['พระราม 1', 'พระราม1']),
    (13.7460, 100.5248, ['พญาไท']),
    (13.7455, 100.5295, ['อังรีดูนังค์']),
    (13.7478, 100.5185, ['บรรทัดทอง']),
    (13.7490, 100.5200, ['รองเมือง']),
    # ── ซอย / ตรอก ──────────────────────────────────────────────────────────────
    (13.7493, 100.5212, ['วัดบรมนิวาส', 'บรมนิวาส']),
    (13.7483, 100.5218, ['วัดสามง่าม', 'สามง่าม']),
    (13.7485, 100.5215, ['วัดดวงแข', 'ดวงแข']),
    (13.7480, 100.5205, ['สลักหิน']),
    (13.7485, 100.5222, ['สุนทรพิมล']),
    (13.7488, 100.5228, ['พระยาสิงหเสนี']),
    (13.7488, 100.5210, ['หมู่บ้านรองเมือง']),
    (13.7488, 100.5218, ['โรงปลาทู']),
    (13.7483, 100.5220, ['ศรีสง่า']),
    (13.7480, 100.5195, ['จรัสเมือง']),
    (13.7479, 100.5196, ['จารุเมือง', 'เจริญเมือง']),
    (13.7490, 100.5210, ['ทางพิเศษ', 'ศรีรัช']),
    (13.7490, 100.5210, ['ถนนหลวง']),
    (13.7483, 100.5220, ['ซอยฟูศักดิ์']),
    (13.7488, 100.5215, ['ซอยโรงปลาทู']),
    # ── สะพาน ───────────────────────────────────────────────────────────────────
    (13.7290, 100.5310, ['สะพานมิตรภาพ']),
]

# ─── Hotspot Zone Mapping (fallback) ──────────────────────────────────────────
ZONE_MAP = [
    ('ถ.ราชดำริ',          13.7413, 100.5393, ['ราชดำริ', 'พระราม 4', 'ลุมพินี']),
    ('แขวงรองเมือง',       13.7490, 100.5225, ['รองเมือง', 'พระราม 6', 'บรรทัดทอง',
                                                'จรัสเมือง', 'สลักหิน', 'สุนทรพิมล',
                                                'บรมนิวาส', 'ทางพิเศษ', 'หลวง']),
    ('แขวงวังใหม่',        13.7448, 100.5272, ['วังใหม่', 'จุฬา', 'พญาไท']),
    ('แขวงปทุมวัน',        13.7455, 100.5310, ['ปทุมวัน', 'พระราม 1', 'อังรีดูนังค์']),
]

LOC_LABEL_MAP = [
    # ซอยจุฬา numbered
    ('จุฬาฯ 50','ซ.จุฬา 50'), ('จุฬาฯ 46','ซ.จุฬา 46'), ('จุฬาฯ 36','ซ.จุฬา 36'),
    ('จุฬาฯ 22','ซ.จุฬา 22'), ('จุฬาฯ 20','ซ.จุฬา 20'), ('จุฬาฯ 18','ซ.จุฬา 18'),
    ('จุฬาฯ 16','ซ.จุฬา 16'), ('จุฬาฯ 12','ซ.จุฬา 12'), ('จุฬาฯ 9','ซ.จุฬา 9'),
    ('จุฬาฯ 7','ซ.จุฬา 7'),   ('จุฬาฯ 5','ซ.จุฬา 5'),   ('จุฬาฯ 3','ซ.จุฬา 3'),
    ('จุฬา 50','ซ.จุฬา 50'), ('จุฬา 46','ซ.จุฬา 46'), ('จุฬา 36','ซ.จุฬา 36'),
    ('จุฬา 22','ซ.จุฬา 22'), ('จุฬา 16','ซ.จุฬา 16'), ('จุฬา 12','ซ.จุฬา 12'),
    # พระราม 6 ซอย
    ('พระราม 6 ซอย 15','ร.6 ซ.15'), ('พระราม 6 ซอย 7','ร.6 ซ.7'),
    ('พระราม 6 ซอย 3','ร.6 ซ.3'),   ('พระราม 6 ซอย 2','ร.6 ซ.2'),
    # รองเมือง ซอย
    ('รองเมือง 5','รองเมือง ซ.5'), ('รองเมือง 3','รองเมือง ซ.3'),
    ('รองเมือง 2','รองเมือง ซ.2'), ('รองเมือง 1','รองเมือง ซ.1'),
    # สยามแสควร์
    ('สยามแสควร์ 3','สยามแสควร์ ซ.3'), ('สยามแสควร์ 2','สยามแสควร์ ซ.2'),
    ('สยามแสควร์','ถ.สยามแสควร์'),
    # ถนนหลัก
    ('ราชดำริ','ถ.ราชดำริ'), ('พระราม 4','ถ.พระราม 4'),
    ('พระราม 6','ถ.พระราม 6'), ('พระราม 1','ถ.พระราม 1'),
    ('พญาไท','ถ.พญาไท'), ('อังรีดูนังค์','ถ.อังรีดูนังค์'),
    ('บรรทัดทอง','ถ.บรรทัดทอง'), ('รองเมือง','ถ.รองเมือง'),
    # ซอยอื่นๆ
    ('วัดบรมนิวาส','ซ.วัดบรมนิวาส'), ('วัดสามง่าม','ซ.วัดสามง่าม'),
    ('วัดดวงแข','ซ.วัดดวงแข'), ('สลักหิน','ตรอกสลักหิน'),
    ('สุนทรพิมล','ซ.สุนทรพิมล'), ('พระยาสิงหเสนี','ซ.พระยาสิงหเสนี'),
    ('หมู่บ้านรองเมือง','ซ.หมู่บ้านรองเมือง'),
    ('จรัสเมือง','ถ.จรัสเมือง'), ('จารุเมือง','ถ.จารุเมือง'),
    ('เจริญเมือง','ถ.เจริญเมือง'), ('ทางพิเศษ','ทางพิเศษศรีรัช'),
    ('ถนนหลวง','ถ.หลวง'), ('จุฬาฯ','ซ.จุฬา'), ('จุฬา','ซ.จุฬา'),
    # แขวง (fallback)
    ('ปทุมวัน','แขวงปทุมวัน'), ('รองเมือง','แขวงรองเมือง'),
    ('วังใหม่','แขวงวังใหม่'),
]

def loc_label(address):
    """แปลง raw address → ชื่อสั้นสำหรับแสดงบน chart"""
    for kw, label in LOC_LABEL_MAP:
        if kw in address:
            return label
    return 'อื่นๆ'

def map_precise(address):
    """แปลง raw address → (lat, lng) point-level หรือ None"""
    for lat, lng, keywords in LOCATION_MAP:
        for kw in keywords:
            if kw in address:
                return lat, lng
    return None, None

def map_zone(address):
    """แปลง raw address → (zone_name, lat, lng) zone-level fallback"""
    for name, lat, lng, keywords in ZONE_MAP:
        for kw in keywords:
            if kw in address:
                return name, lat, lng
    return None, None, None

# ─── Convert XLS → CSV ────────────────────────────────────────────────────────
def to_csv(xls_path):
    if xls_path.endswith('.csv'):
        return xls_path  # ไม่ต้อง convert
    subprocess.run(
        ['libreoffice', '--headless', '--convert-to', 'csv', '--outdir', '/tmp', xls_path],
        capture_output=True
    )
    base = os.path.basename(xls_path)
    if base.endswith('.xlsx'):
        base = base[:-5] + '.csv'
    elif base.endswith('.xls'):
        base = base[:-4] + '.csv'
    else:
        base = base.rsplit('.', 1)[0] + '.csv'
    return f'/tmp/{base}'

# ─── D-number exceptions — ล็อคโดย Sakchai เป็นรายเหตุ ─────────────────────────
# เหตุที่ type-code บ่งบอก G1 แต่ข้อเท็จจริงในพื้นที่ยืนยันว่าเป็น G0
# format: 'D-number': ('classification', 'code', 'reason')
D_EXCEPTIONS = {
    'D690507104426218': ('g0', '931', 'ชายนั่งรอรถประจำทาง — ยืนยัน G0 โดย Sakchai 15/05/2026'),
}

# ─── Auto-detect column positions from header row ──────────────────────────────
def detect_cols(hdr):
    """Return dict of col_name → index from header row.
    หา index ของ column สำคัญจาก header แบบ fuzzy match"""
    def find(keywords):
        for kw in keywords:
            for i, h in enumerate(hdr):
                if h and kw in h.replace('\n', ''):
                    return i
        return None
    # กลุ่ม column — exact match เพื่อไม่ให้ชน กลุ่มสั่งการ
    group_col = next((i for i, h in enumerate(hdr) if h and h.strip() == 'กลุ่ม'), None)
    return {
        'type':   find(['ประเภทเหตุ']),
        'loc':    find(['สถานที่เกิดเหตุ']),
        'time':   find(['เวลารับแจ้ง', 'เวลา']),
        'result': find(['ผลการปฏิบัติ', 'ผลการปฎิบัติ']),
        'remark': find(['หมายเหตุ']),
        'group':  group_col,
        'dnum':   find(['หมายเลขเหตุ']),
    }

# ─── Classify row ─────────────────────────────────────────────────────────────
def classify(r, cols):
    c_type   = cols.get('type')   or 3
    c_result = cols.get('result') or 11
    c_remark = cols.get('remark')
    c_dnum   = cols.get('dnum')   if cols.get('dnum') is not None else 1

    if c_type >= len(r) or c_result >= len(r): return None, None
    result  = r[c_result].strip()
    remark  = r[c_remark].strip() if c_remark and c_remark < len(r) else ''
    type_f  = r[c_type].strip()
    code    = type_f.split(' ')[0] if type_f else ''
    d       = code[0] if code else ''

    # D-number exceptions — override ก่อน type-code rules ทั้งหมด
    dnum = r[c_dnum].strip() if c_dnum < len(r) else ''
    if dnum in D_EXCEPTIONS:
        cls, exc_code, _ = D_EXCEPTIONS[dnum]
        return cls, exc_code

    if result in ('ยกเลิกเหตุ', 'เหตุซ้ำซ้อน', 'เป็นเหตุเข้าใจผิด'):
        return 'cancel', code
    # Type-code override rules (locked by Sakchai 15/05/2026)
    # 931 บุคคลเร่ร่อน = G1 always (รายงานแยกโดยบรรยาย)
    # 451 บุคคลวิกลจริตอาละวาด = G1 always
    if code in ('931', '451'):
        return 'g1', code
    # กลุ่ม column — ใช้เป็น primary classifier ถ้ามีและมีค่า
    c_group = cols.get('group')
    if c_group is not None and c_group < len(r):
        grp = r[c_group].strip().upper()
        if grp == 'G1': return 'g1', code
        if grp == 'G2': return 'g2', code
        if grp == 'G0': return 'g0', code
    if result == 'ไม่พบเหตุ':
        return 'g0', code
    if d in ('2', '6', '9'): return 'g1', code
    if d in ('1', '3', '4', '5'): return 'g2', code
    return None, code

# ─── Parse one month's CSV ────────────────────────────────────────────────────
def parse_month(csv_path):
    with open(csv_path, encoding='utf-8', errors='replace') as f:
        rows = list(csv.reader(f))

    hdr_idx = next((i for i, r in enumerate(rows) if r and r[0].strip() == 'ลำดับ'), None)
    if hdr_idx is None:
        raise ValueError(f'No header row found in {csv_path}')

    cols = detect_cols(rows[hdr_idx])
    c_time = cols.get('time') or 9
    c_loc  = cols.get('loc')  or 5

    data = rows[hdr_idx + 1:]

    hourly  = [0] * 24
    g1t     = defaultdict(int)
    g2t     = defaultdict(int)
    hotspot = defaultdict(int)
    g0_g1_types = defaultdict(int)
    g0_g2_types = defaultdict(int)
    incident_points = []  # [(lat, lng)] per incident
    loc_count = defaultdict(int)  # location label → count

    counts = {'g1': 0, 'g2': 0, 'g0': 0, 'g0_g1': 0, 'g0_g2': 0, 'cancel': 0}
    g0s    = {'g1_none': 0, 'g1_real': 0, 'g2_none': 0, 'g2_real': 0}

    for r in data:
        if not r or not r[0].strip().isdigit(): continue
        cls, code = classify(r, cols)
        if cls is None: continue

        # time — use detected column
        time_str = r[c_time].strip() if c_time < len(r) else ''
        try:
            h = int(time_str.split(':')[0])
            if 0 <= h < 24:
                hourly[h] += 1
        except: pass

        # location — use detected column
        loc = r[c_loc].strip() if c_loc < len(r) else ''
        if loc:
            label = loc_label(loc)
            loc_count[label] += 1
            plat, plng = map_precise(loc)
            if plat:
                incident_points.append((plat, plng))
                zone_name, _, _ = map_zone(loc)
                hotspot[zone_name or 'อื่นๆ'] += 1
            else:
                zone_name, zlat, zlng = map_zone(loc)
                if zone_name:
                    hotspot[zone_name] += 1
                    incident_points.append((zlat, zlng))
                else:
                    hotspot['อื่นๆ'] += 1
                    incident_points.append((13.7455, 100.5310))

        c_type_col = cols.get('type') or 3
        type_f = r[c_type_col].strip() if c_type_col < len(r) else ''

        if cls == 'g1':
            counts['g1'] += 1
            g1t[type_f] += 1
        elif cls == 'g2':
            counts['g2'] += 1
            g2t[type_f] += 1
        elif cls == 'g0':
            counts['g0'] += 1
            code_d = code[0] if code else ''
            c_remark = cols.get('remark')
            remark = r[c_remark].strip() if c_remark and c_remark < len(r) else ''
            is_real = 'แยกย้าย' in remark
            if code_d in ('2', '6', '9'):
                counts['g0_g1'] += 1
                if is_real: g0s['g1_real'] += 1
                else: g0s['g1_none'] += 1
                g0_g1_types[type_f] += 1
            else:
                counts['g0_g2'] += 1
                if is_real: g0s['g2_real'] += 1
                else: g0s['g2_none'] += 1
                g0_g2_types[type_f] += 1
        elif cls == 'cancel':
            counts['cancel'] += 1

    total = counts['g1'] + counts['g2'] + counts['g0'] + counts['cancel']

    # CD.monthly.g1/g2 = ALL G1/G2 coded (found + G0 + cancel by type)
    # Compute from g1t/g2t totals
    cd_g1 = sum(g1t.values()) + counts['g0_g1']
    cd_g2 = sum(g2t.values()) + counts['g0_g2']

    return {
        'total': total,
        'incident_points': incident_points,
        'loc_count': dict(loc_count),
        'g1_found': counts['g1'],
        'g2_found': counts['g2'],
        'g0': counts['g0'],
        'g0_g1': counts['g0_g1'],
        'g0_g2': counts['g0_g2'],
        'g0s': g0s,
        'cancel': counts['cancel'],
        'cd_g1': cd_g1,
        'cd_g2': cd_g2,
        'hourly': hourly,
        'g1t': dict(g1t),
        'g2t': dict(g2t),
        'hotspot': dict(hotspot),
        'g0_g1_types': dict(g0_g1_types),
        'g0_g2_types': dict(g0_g2_types),
    }

# ─── Aggregate top types ───────────────────────────────────────────────────────
def top_types(monthly_list, key, n=8):
    agg = defaultdict(int)
    for m in monthly_list:
        for k, v in m[key].items():
            agg[k] += v
    return sorted(agg.items(), key=lambda x: -x[1])[:n]

# ─── Phase counts from hourly ──────────────────────────────────────────────────
def phase_counts(h):
    ph1 = sum(h[8:12])
    ph5 = h[0]+h[1]+h[2]
    ov_c = h[2]+h[3]
    ph2 = sum(h[12:17])
    ov_a = h[15]+h[16]
    ph3 = sum(h[15:22])
    ov_b = h[21]+h[22]
    ph4 = h[21]+h[22]+h[23]
    return [ph1, ph5, ov_c, ph2, ov_a, ph3, ov_b, ph4]

# ─── MAIN ─────────────────────────────────────────────────────────────────────
def main():
    # Build file list: positional args OR defaults
    if len(sys.argv) > 1:
        # ผู้ใช้ระบุไฟล์เอง — ใช้ label จาก DEFAULT_FILE_LIST ตามลำดับ
        default_labels = [lbl for lbl, _ in DEFAULT_FILE_LIST]
        n_args = len(sys.argv) - 1
        file_list = []
        for i, fp in enumerate(sys.argv[1:]):
            label = default_labels[i] if i < len(default_labels) else f'เดือน{i+1}'
            file_list.append((label, fp))
    else:
        file_list = resolve_default_files()

    MONTH_KEYS = [lbl for lbl, _ in file_list]
    n = len(MONTH_KEYS)

    months = {}
    for mk, fp in file_list:
        if not os.path.exists(fp):
            print(f'ERROR: file not found: {fp}')
            sys.exit(1)
        csv_p = to_csv(fp)
        if not os.path.exists(csv_p):
            print(f'ERROR: csv conversion failed for {fp}')
            sys.exit(1)
        months[mk] = parse_month(csv_p)
        print(f'{mk}: total={months[mk]["total"]} g1={months[mk]["g1_found"]} g2={months[mk]["g2_found"]} g0={months[mk]["g0"]} cancel={months[mk]["cancel"]}')

    M = [months[k] for k in MONTH_KEYS]

    # ── Aggregate ──────────────────────────────────────────────────────────────
    grand_total  = sum(m['total'] for m in M)
    all_hourly   = [sum(m['hourly'][h] for m in M) for h in range(24)]
    g1t_all      = top_types(M, 'g1t')
    g2t_all      = top_types(M, 'g2t')
    g0g1t_all    = top_types(M, 'g0_g1_types', n=8)

    # hotspot aggregate (top 5 locations)
    hot_agg = defaultdict(int)
    for m in M:
        for k, v in m['hotspot'].items():
            hot_agg[k] += v
    top_hot = sorted(hot_agg.items(), key=lambda x: -x[1])[:5]

    # G0_ALL
    g0all = {
        'total': grand_total,
        'g1': sum(m['g1_found'] for m in M),
        'g2': sum(m['g2_found'] for m in M),
        'g0': sum(m['g0'] for m in M),
        'g0_g1': sum(m['g0_g1'] for m in M),
        'g0_g2': sum(m['g0_g2'] for m in M),
        'g0s': {
            'g1_none': sum(m['g0s']['g1_none'] for m in M),
            'g1_real': sum(m['g0s']['g1_real'] for m in M),
            'g2_none': sum(m['g0s']['g2_none'] for m in M),
            'g2_real': sum(m['g0s']['g2_real'] for m in M),
        },
        'cancel': sum(m['cancel'] for m in M),
    }

    # ── Build JS output ────────────────────────────────────────────────────────
    out = []
    out.append(f'// === AUTO-GENERATED by analyze_xls.py ({n} months) ===')
    out.append(f'// Grand total: {grand_total} incidents')
    out.append(f'// Months: {", ".join(MONTH_KEYS)}')
    out.append('')

    # CD object
    g1_arr  = [m['cd_g1'] for m in M]
    g2_arr  = [m['cd_g2'] for m in M]
    tot_arr = [m['total'] for m in M]

    def fmt_arr(a): return '['+','.join(str(x) for x in a)+']'
    def fmt_str_arr(a): return '["'+'","'.join(a)+'"]'

    hourlyM_lines = []
    for i, mk in enumerate(MONTH_KEYS):
        hourlyM_lines.append(f'    "{mk}":{fmt_arr(M[i]["hourly"])}')

    phaseM_lines = []
    for i, mk in enumerate(MONTH_KEYS):
        ph = phase_counts(M[i]['hourly'])
        phaseM_lines.append(f'    "{mk}":{fmt_arr(ph)}')

    g1tM_lines = []
    for name, _ in g1t_all:
        arr = [M[i]['g1t'].get(name, 0) for i in range(n)]
        g1tM_lines.append(f'    "{name}":{fmt_arr(arr)}')

    g2tM_lines = []
    for name, _ in g2t_all:
        arr = [M[i]['g2t'].get(name, 0) for i in range(n)]
        g2tM_lines.append(f'    "{name}":{fmt_arr(arr)}')

    hot_js = '{' + ','.join(f'"{k}":{v}' for k,v in top_hot) + '}'

    # MAP_ZONES — coordinates for each zone (เรียงตาม ZONE_MAP)
    map_zones_entries = []
    for name, lat, lng, _ in ZONE_MAP:
        cnt = hot_agg.get(name, 0)
        map_zones_entries.append(f'  {{name:"{name}",lat:{lat},lng:{lng},count:{cnt}}}')
    map_zones_js = 'const MAP_ZONES=[\n' + ',\n'.join(map_zones_entries) + '\n];'

    # MAP_ZONES_MONTHLY — รายเดือน
    mzm_lines = []
    for i, mk in enumerate(MONTH_KEYS):
        entries = []
        for name, lat, lng, _ in ZONE_MAP:
            cnt = M[i]['hotspot'].get(name, 0)
            entries.append(f'{{name:"{name}",lat:{lat},lng:{lng},count:{cnt}}}')
        mzm_lines.append(f'  "{mk}":[' + ','.join(entries) + ']')
    map_zones_monthly_js = 'const MAP_ZONES_MONTHLY={\n' + ',\n'.join(mzm_lines) + '\n};'

    lbl_js = fmt_str_arr(MONTH_KEYS)
    out.append('const CD={')
    out.append(f'  monthly:{{labels:{lbl_js},g1:{fmt_arr(g1_arr)},g2:{fmt_arr(g2_arr)},total:{fmt_arr(tot_arr)}}},')
    out.append(f'  hourly:{fmt_arr(all_hourly)},')

    ph_all = phase_counts(all_hourly)
    out.append(f'  phase:{fmt_arr(ph_all)},')

    out.append(f'  g1t:[' + ','.join(f'["{nm}",{v}]' for nm,v in g1t_all) + '],')
    out.append(f'  g2t:[' + ','.join(f'["{nm}",{v}]' for nm,v in g2t_all) + '],')
    out.append(f'  hotspots:{hot_js},')
    out.append('  g1tM:{')
    out.append(',\n'.join(g1tM_lines))
    out.append('  },')
    out.append('  g2tM:{')
    out.append(',\n'.join(g2tM_lines))
    out.append('  },')
    out.append('  phaseM:{')
    out.append(',\n'.join(phaseM_lines))
    out.append('  },')
    out.append('  hourlyM:{')
    out.append(',\n'.join(hourlyM_lines))
    out.append('  }')
    out.append('};')
    out.append('')
    out.append(map_zones_js)
    out.append('')
    out.append(map_zones_monthly_js)
    out.append('')

    # HOTSPOT_LOC_MONTHLY — top 10 locations รายเดือน + รวม
    hlm_lines = []
    for i, mk in enumerate(MONTH_KEYS):
        top = sorted(M[i]['loc_count'].items(), key=lambda x: -x[1])[:10]
        arr = '[' + ','.join(f'["{nm}",{v}]' for nm,v in top) + ']'
        hlm_lines.append(f'  "{mk}":{arr}')
    # รวม
    agg_loc = defaultdict(int)
    for m in M:
        for k, v in m['loc_count'].items():
            agg_loc[k] += v
    top_all = sorted(agg_loc.items(), key=lambda x: -x[1])[:10]
    arr_all = '[' + ','.join(f'["{nm}",{v}]' for nm,v in top_all) + ']'
    hlm_lines.append(f'  "รวม":{arr_all}')
    out.append('const HOTSPOT_LOC_MONTHLY={\n' + ',\n'.join(hlm_lines) + '\n};')
    out.append('')

    # INCIDENT_POINTS_MONTHLY — precise lat/lng per incident รายเดือน
    ipm_lines = []
    for i, mk in enumerate(MONTH_KEYS):
        pts_str = ','.join(f'[{lat},{lng}]' for lat, lng in M[i]['incident_points'])
        ipm_lines.append(f'  "{mk}":[{pts_str}]')
    out.append('const INCIDENT_POINTS_MONTHLY={\n' + ',\n'.join(ipm_lines) + '\n};')
    all_pts = [pt for m in M for pt in m['incident_points']]
    all_pts_str = ','.join(f'[{lat},{lng}]' for lat, lng in all_pts)
    out.append(f'const INCIDENT_POINTS=[{all_pts_str}];')
    out.append('')

    # G0 per-month constants
    for i, mk in enumerate(MONTH_KEYS):
        m = M[i]
        gs = m['g0s']
        mn = MONTH_NAMES_EN[i] if i < len(MONTH_NAMES_EN) else f'M{i+1}'
        out.append(f'const G0_{mn}={{total:{m["total"]},g1:{m["g1_found"]},g2:{m["g2_found"]},g0:{m["g0"]},g0_g1:{m["g0_g1"]},g0_g2:{m["g0_g2"]},g0s:{{g1_none:{gs["g1_none"]},g1_real:{gs["g1_real"]},g2_none:{gs["g2_none"]},g2_real:{gs["g2_real"]}}},cancel:{m["cancel"]}}};')

    out.append(f'const G0_MONTHLY={fmt_arr([M[i]["g0"] for i in range(n)])};')
    out.append(f'const G0_G1_MONTHLY={fmt_arr([M[i]["g0_g1"] for i in range(n)])};')
    out.append(f'const G0_G2_MONTHLY={fmt_arr([M[i]["g0_g2"] for i in range(n)])};')
    out.append(f'const CANCEL_MONTHLY={fmt_arr([M[i]["cancel"] for i in range(n)])};')
    out.append(f'const G1M={fmt_arr([M[i]["g1_found"] for i in range(n)])};')
    out.append(f'const G2M={fmt_arr([M[i]["g2_found"] for i in range(n)])};')
    out.append('')

    # G0_G1_TYPES — 1 entry per month + รวม (index = n)
    out.append('const G0_G1_TYPES=[')
    for i, mk in enumerate(MONTH_KEYS):
        types_sorted = sorted(M[i]['g0_g1_types'].items(), key=lambda x: -x[1])
        arr_str = '[' + ','.join(f'["{nm}",{v}]' for nm,v in types_sorted) + ']'
        out.append(f'  {arr_str},  // {mk}')
    # รวม (index n)
    agg_types = sorted(g0g1t_all, key=lambda x: -x[1])
    arr_str = '[' + ','.join(f'["{nm}",{v}]' for nm,v in agg_types) + ']'
    out.append(f'  {arr_str}  // รวม {n} เดือน')
    out.append('];')
    out.append('')

    # G0_ALL
    gs = g0all['g0s']
    out.append(f'const G0_ALL={{total:{g0all["total"]},g1:{g0all["g1"]},g2:{g0all["g2"]},g0:{g0all["g0"]},g0_g1:{g0all["g0_g1"]},g0_g2:{g0all["g0_g2"]},')
    out.append(f'  g0s:{{g1_none:{gs["g1_none"]},g1_real:{gs["g1_real"]},g2_none:{gs["g2_none"]},g2_real:{gs["g2_real"]}}},cancel:{g0all["cancel"]}}};')
    out.append('')

    # KPI/text updates
    g1_total = g0all['g1']
    g2_total = g0all['g2']
    g0g1_total = g0all['g0_g1']
    g0g2_total = g0all['g0_g2']
    cancel_total = g0all['cancel']
    out.append('// --- KPI / static text updates ---')
    out.append(f'// เหตุทั้งหมด KPI: {grand_total}')
    out.append(f'// donut initial data: [{g1_total},{g0g1_total},{g2_total},{g0g2_total},{cancel_total}]  sum={g1_total+g0g1_total+g2_total+g0g2_total+cancel_total}')
    out.append(f'// hourly total (setHourlyFilter): {grand_total}')
    out.append(f'// footer/flag text: {grand_total} เหตุ')
    out.append(f'// initMonthCharts labels: {lbl_js}')
    out.append(f'// G0_G1_TYPES รวม index: {n}  (G0_G1_TYPES[idx===null?{n}:idx])')
    out.append('')

    # ── Verification ───────────────────────────────────────────────────────────
    out.append('// === VERIFICATION ===')
    errors = []

    # 1. monthly totals
    for i, mk in enumerate(MONTH_KEYS):
        m = M[i]
        check = m['g1_found'] + m['g2_found'] + m['g0'] + m['cancel']
        if check != m['total']:
            errors.append(f'{mk}: g1+g2+g0+cancel={check} ≠ total={m["total"]}')
        else:
            out.append(f'// {mk}: g1+g2+g0+cancel={check} = total ✓')

    # 2. hourlyM sums
    for i, mk in enumerate(MONTH_KEYS):
        s = sum(M[i]['hourly'])
        if s != M[i]['total']:
            errors.append(f'{mk}: hourlyM sum={s} ≠ total={M[i]["total"]}')
        else:
            out.append(f'// {mk}: hourlyM sum={s} ✓')

    # 3. g1tM col sums vs cd_g1 (warn only — g1tM = pure g1, cd_g1 = g1+g0_g1)
    for i, mk in enumerate(MONTH_KEYS):
        s = sum(M[i]['g1t'].values())
        if s != M[i]['cd_g1']:
            out.append(f'// {mk}: g1tM col sum={s}, cd_g1={M[i]["cd_g1"]} (diff={M[i]["cd_g1"]-s} = g0_g1 — ปกติ ไม่ใช่ error)')
        else:
            out.append(f'// {mk}: g1tM col sum={s} = cd_g1 ✓')

    # 4. g2tM col sums vs cd_g2 (warn only — g2tM = pure g2, cd_g2 = g2+g0_g2)
    for i, mk in enumerate(MONTH_KEYS):
        s = sum(M[i]['g2t'].values())
        if s != M[i]['cd_g2']:
            out.append(f'// {mk}: g2tM col sum={s}, cd_g2={M[i]["cd_g2"]} (diff={M[i]["cd_g2"]-s} = g0_g2 — ปกติ ไม่ใช่ error)')
        else:
            out.append(f'// {mk}: g2tM col sum={s} = cd_g2 ✓')

    # 5. G0_G1_TYPES sums
    for i, mk in enumerate(MONTH_KEYS):
        s = sum(M[i]['g0_g1_types'].values())
        if s != M[i]['g0_g1']:
            errors.append(f'{mk}: G0_G1_TYPES sum={s} ≠ g0_g1={M[i]["g0_g1"]}')
        else:
            out.append(f'// {mk}: G0_G1_TYPES sum={s} = g0_g1 ✓')

    # 6. G0_ALL
    if sum(m['total'] for m in M) != g0all['total']:
        errors.append(f'G0_ALL.total mismatch')
    else:
        out.append(f'// G0_ALL.total={g0all["total"]} = sum of {n} months ✓')

    out.a