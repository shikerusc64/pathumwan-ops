#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
patch_dashboard.py — อัพเดท index.html อัตโนมัติจาก js_constants_output.txt

Usage:
    cd "Pathumwan Ops plan"
    python3 04_Dashboard/patch_dashboard.py            # patch + sync mirror
    python3 04_Dashboard/patch_dashboard.py --dry-run  # preview ไม่เขียนไฟล์
    python3 04_Dashboard/patch_dashboard.py --skip-text # constants only

Pre-requisite: รัน analyze_xls.py ก่อนเพื่อสร้าง js_constants_output.txt ที่มี ✅

Workflow:
    1. อ่าน js_constants_output.txt (output ของ analyze_xls.py)
    2. Replace constants ใน index.html ด้วย bracket-counting algorithm
    3. Patch mechanical static values (chart headers, filter buttons, donut defaults)
    4. รายงาน narrative sections ที่ต้องแก้ด้วยมือ
    5. Sync mirror (04_Dashboard/index.html)
"""

import re
import sys
import json
from pathlib import Path

# ===== PATHS =====
BASE   = Path(__file__).resolve().parent.parent
HTML_P = BASE / "index.html"
MIRROR = BASE / "04_Dashboard" / "index.html"
JSOUT  = BASE / "04_Dashboard" / "js_constants_output.txt"

DRY       = '--dry-run'  in sys.argv
SKIP_TEXT = '--skip-text' in sys.argv

# Constants to replace every run
ALWAYS = [
    'CD',
    'MAP_ZONES',
    'MAP_ZONES_MONTHLY',
    'HOTSPOT_LOC_MONTHLY',
    'INCIDENT_POINTS_MONTHLY',
    'INCIDENT_POINTS',
    'G0_MONTHLY',
    'G0_G1_MONTHLY',
    'G0_G2_MONTHLY',
    'CANCEL_MONTHLY',
    'G1M',
    'G2M',
    'G0_G1_TYPES',
    'G0_ALL',
]

# G0 month constants in order
MONTH_CONSTS = [
    'G0_JAN','G0_FEB','G0_MAR','G0_APR','G0_MAY',
    'G0_JUN','G0_JUL','G0_AUG','G0_SEP','G0_OCT','G0_NOV','G0_DEC',
]


# ===== BLOCK END FINDER =====
def _block_end(text: str, pos: int) -> int:
    """
    หาตำแหน่งหลัง ; ของ JS block เริ่มจาก pos
    รองรับ: nested {}/[], strings (single/double/backtick + escape)
    """
    first = text[pos] if pos < len(text) else ''
    if first not in ('{', '['):
        # simple value — หา ;
        end = text.find(';', pos)
        return (end + 1) if end != -1 else len(text)

    depth = 0
    in_str = None
    i = pos
    while i < len(text):
        c = text[i]
        if in_str:
            if c == '\\':
                i += 2
                continue
            if c == in_str:
                in_str = None
        else:
            if c in ('"', "'", '`'):
                in_str = c
            elif c in ('{', '['):
                depth += 1
            elif c in ('}', ']'):
                depth -= 1
                if depth == 0:
                    j = i + 1
                    while j < len(text) and text[j] in (' ', '\t', '\r', '\n'):
                        j += 1
                    if j < len(text) and text[j] == ';':
                        return j + 1
                    return i + 1
        i += 1
    return len(text)


# ===== EXTRACT from output file =====
def _extract(output: str, name: str):
    """ดึง `const NAME=...;` จาก output string"""
    m = re.search(rf'const\s+{re.escape(name)}\s*=', output)
    if not m:
        return None
    start = m.start()
    eq = output.find('=', m.start()) + 1
    vs = eq
    while vs < len(output) and output[vs] in (' ', '\t'):
        vs += 1
    end = _block_end(output, vs)
    decl = output[start:end].rstrip()
    if not decl.endswith(';'):
        decl += ';'
    return decl


# ===== REPLACE in html =====
def _replace(html: str, name: str, new_decl: str):
    """แทนที่ `const NAME=...;` ใน html ด้วย new_decl — (new_html, ok)"""
    m = re.search(rf'const\s+{re.escape(name)}\s*=', html)
    if not m:
        return html, False
    start = m.start()
    eq = html.find('=', m.start()) + 1
    vs = eq
    while vs < len(html) and html[vs] in (' ', '\t'):
        vs += 1
    end = _block_end(html, vs)
    return html[:start] + new_decl + '\n' + html[end:], True


# ===== INSERT AFTER anchor =====
def _insert_after(html: str, anchor_name: str, new_decl: str):
    """แทรก new_decl หลัง const anchor=...;  — (new_html, ok)"""
    m = re.search(rf'const\s+{re.escape(anchor_name)}\s*=', html)
    if not m:
        return html, False
    eq = html.find('=', m.start()) + 1
    vs = eq
    while vs < len(html) and html[vs] in (' ', '\t'):
        vs += 1
    end = _block_end(html, vs)
    return html[:end] + '\n' + new_decl + '\n' + html[end:], True


# ===== PARSE VALUES =====
def parse_vals(output: str) -> dict:
    """
    Extract & compute all values needed for static text patching.
    Works directly on js_constants_output.txt — not on HTML.
    """
    v = {}

    def _int(pattern, s, default=0):
        m = re.search(pattern, s)
        return int(m.group(1)) if m else default

    def _arr(pattern, s):
        m = re.search(pattern, s)
        if not m:
            return []
        try:
            return json.loads(m.group(1))
        except Exception:
            return []

    # --- G0_ALL ---
    g0all = _extract(output, 'G0_ALL') or ''
    g1_found  = _int(r'\bg1\s*:\s*(\d+)', g0all)
    g2_found  = _int(r'\bg2\s*:\s*(\d+)', g0all)
    g0        = _int(r'\bg0\s*:\s*(\d+)', g0all)
    g0_g1     = _int(r'g0_g1\s*:\s*(\d+)', g0all)
    g0_g2     = _int(r'g0_g2\s*:\s*(\d+)', g0all)
    cancel    = _int(r'cancel\s*:\s*(\d+)', g0all)
    total     = _int(r'total\s*:\s*(\d+)', g0all)

    v['total']      = total
    v['g1_pure']    = g1_found             # pure G1 found (for donut)
    v['g2_pure']    = g2_found             # pure G2 found (for donut)
    v['g0']         = g0
    v['g0_g1']      = g0_g1               # G0 dispatched to G1 (for donut)
    v['g0_g2']      = g0_g2               # G0 dispatched to G2 (for donut)
    v['cancel']     = cancel
    v['g1_cd']      = g1_found + g0_g1    # total G1 dispatches (incl G0/G1)
    v['g2_cd']      = g2_found + g0_g2    # total G2 dispatches (incl G0/G2)
    v['dispatched'] = total - cancel

    # percentages
    v['g1_pct_vs_total'] = round(v['g1_cd'] / total * 100, 1) if total else 0
    v['g2_pct_vs_total'] = round(v['g2_cd'] / total * 100, 1) if total else 0

    # --- CD monthly arrays (extract from short first line of CD block) ---
    # Find the 'monthly' section inside CD: monthly:{labels:[...],g1:[...],g2:[...],total:[...]}
    m_monthly = re.search(
        r'monthly\s*:\s*\{[^{]*?labels\s*:\s*(\[[^\]]+\])[^{]*?'
        r'g1\s*:\s*(\[[^\]]+\])[^{]*?'
        r'g2\s*:\s*(\[[^\]]+\])[^{]*?'
        r'total\s*:\s*(\[[^\]]+\])',
        output
    )
    if m_monthly:
        v['labels']        = json.loads(m_monthly.group(1))
        v['monthly_g1']    = json.loads(m_monthly.group(2))
        v['monthly_g2']    = json.loads(m_monthly.group(3))
        v['monthly_total'] = json.loads(m_monthly.group(4))
    else:
        # fallback: extract from simple const arrays
        v['labels']        = []
        v['monthly_g1']    = _arr(r'G1M\s*=\s*(\[[^\]]+\])', output)
        v['monthly_g2']    = _arr(r'G2M\s*=\s*(\[[^\]]+\])', output)
        v['monthly_total'] = []

    # --- CD phase ---
    ph_m = re.search(r'\bphase\s*:\s*(\[[^\]]+\])', output)
    v['phase'] = json.loads(ph_m.group(1)) if ph_m else []

    # --- g1t / g2t top entry ---
    g1t_m = re.search(r'g1t\s*:\s*\[\s*\["([^"]+)",(\d+)\]', output)
    v['g1t_top_name']  = g1t_m.group(1) if g1t_m else ''
    v['g1t_top_count'] = int(g1t_m.group(2)) if g1t_m else 0

    g2t_m = re.search(r'g2t\s*:\s*\[\s*\["([^"]+)",(\d+)\]', output)
    v['g2t_top_name']  = g2t_m.group(1) if g2t_m else ''
    v['g2t_top_count'] = int(g2t_m.group(2)) if g2t_m else 0

    # pct of top type within pure group
    v['g1t_top_pct'] = round(v['g1t_top_count'] / v['g1_pure'] * 100) if v['g1_pure'] else 0
    v['g2t_top_pct'] = round(v['g2t_top_count'] / v['g2_pure'] * 100) if v['g2_pure'] else 0

    # number of months
    v['n_months']   = len(v['labels'])
    v['ruvam_idx']  = v['n_months']   # G0_G1_TYPES[idx===null?N:idx] where N = index of "รวม"

    return v


# ===== PATCH STATIC TEXT =====
def patch_text(html: str, v: dict) -> tuple:
    """
    Patch mechanical static values in index.html.
    Returns: (new_html, list_of_changes)
    Skips: free-form narrative (ca-text-all, flagData, insights with prose)
    """
    changes = []
    total   = v.get('total', 0)
    g1_cd   = v.get('g1_cd', 0)
    g2_cd   = v.get('g2_cd', 0)
    g1_pure = v.get('g1_pure', 0)
    g2_pure = v.get('g2_pure', 0)
    g0_g1   = v.get('g0_g1', 0)
    g0_g2   = v.get('g0_g2', 0)
    cancel  = v.get('cancel', 0)
    labels  = v.get('labels', [])
    m_total = v.get('monthly_total', [])
    g1t_top_pct = v.get('g1t_top_pct', 0)
    g2t_top_pct = v.get('g2t_top_pct', 0)
    ruvam_idx   = v.get('ruvam_idx', len(labels))

    def sub(pattern, repl, desc='', flags=0):
        nonlocal html
        old = html
        html = re.sub(pattern, repl, html, flags=flags)
        if html != old:
            changes.append(desc or pattern[:60])

    # ── 1. Donut initial data (in donutChartObj declaration) ──────────────
    sub(
        r'(donutChartObj\s*=\s*new Chart[^;]*?data\s*:\s*\[)\d+,\d+,\d+,\d+,\d+(\])',
        rf'\g<1>{g1_pure},{g0_g1},{g2_pure},{g0_g2},{cancel}\2',
        f'donut data: [{g1_pure},{g0_g1},{g2_pure},{g0_g2},{cancel}]',
        re.DOTALL
    )

    # ── 2. setMonthlyFilter defaults (idx===null branch) ─────────────────
    sub(r'(const g1\s*=\s*idx===null\s*\?\s*)\d+', rf'\g<1>{g1_pure}',
        f'setMonthlyFilter g1 default: {g1_pure}')
    sub(r'(const g0_g1\s*=\s*idx===null\s*\?\s*)\d+', rf'\g<1>{g0_g1}',
        f'setMonthlyFilter g0_g1 default: {g0_g1}')
    sub(r'(const g2\s*=\s*idx===null\s*\?\s*)\d+', rf'\g<1>{g2_pure}',
        f'setMonthlyFilter g2 default: {g2_pure}')
    sub(r'(const g0_g2\s*=\s*idx===null\s*\?\s*)\d+', rf'\g<1>{g0_g2}',
        f'setMonthlyFilter g0_g2 default: {g0_g2}')
    sub(r'(const cancel\s*=\s*idx===null\s*\?\s*)\d+', rf'\g<1>{cancel}',
        f'setMonthlyFilter cancel default: {cancel}')

    # ── 3. setMonthlyFilter mLabels and totals arrays ─────────────────────
    if labels:
        labels_js = json.dumps(labels, ensure_ascii=False)
        sub(r'(const mLabels\s*=\s*)\[[^\]]+\]', rf'\g<1>{labels_js}',
            f'mLabels: {labels_js}')
    if m_total:
        totals_js = json.dumps(m_total)
        sub(r'(const totals\s*=\s*)\[[^\]]+\]', rf'\g<1>{totals_js}',
            f'totals: {totals_js}')

    # ── 4. initMonthCharts labels ─────────────────────────────────────────
    if labels:
        labels_js = json.dumps(labels, ensure_ascii=False)
        # in initMonthCharts function: const labels=[...]
        sub(r'(function initMonthCharts\s*\(\s*\)[^{]*\{[^}]*?const labels\s*=\s*)\[[^\]]+\]',
            rf'\g<1>{labels_js}',
            f'initMonthCharts labels: {labels_js}',
            re.DOTALL)

    # ── 5. G0_G1_TYPES รวม index ──────────────────────────────────────────
    sub(r'(G0_G1_TYPES\[idx===null\s*\?\s*)\d+(\s*:)',
        rf'\g<1>{ruvam_idx}\2',
        f'G0_G1_TYPES รวม index: {ruvam_idx}')

    # ── 6. Chart ct headers: กลุ่ม 1 (NN เหตุ) / กลุ่ม 2 (NN เหตุ) ──────
    sub(r'(กลุ่ม 1 — ชีวิตร่างกาย \()\d+( เหตุ\))',
        rf'\g<1>{g1_cd}\2',
        f'g1 ct header: {g1_cd}')
    sub(r'(กลุ่ม 2 — ทรัพย์ \()\d+( เหตุ\))',
        rf'\g<1>{g2_cd}\2',
        f'g2 ct header: {g2_cd}')

    # ── 7. Chart cs subtitles: NN% ของกลุ่ม 1 / NN% ของกลุ่ม 2 ───────────
    sub(r'(ทะเลาะวิวาท \(200\) = )\d+(%\s*ของกลุ่ม 1)',
        rf'\g<1>{g1t_top_pct}\2',
        f'g1 cs pct: {g1t_top_pct}%')
    sub(r'(ลักทรัพย์ \(111\) = )\d+(%\s*ของกลุ่ม 2)',
        rf'\g<1>{g2t_top_pct}\2',
        f'g2 cs pct: {g2t_top_pct}%')

    # ── 7a. KPI box กลุ่ม 1 ชีวิตร่างกาย (top of section 1) ─────────────
    g1_pct = v.get('g1_pct_vs_total', 0)
    g2_pct = v.get('g2_pct_vs_total', 0)
    sub(
        r'(กลุ่ม 1 ชีวิตร่างกาย</div><div class="val"[^>]+>)\d+(</div><div class="sub">)[0-9.]+(%</div>)',
        rf'\g<1>{g1_cd}\g<2>{g1_pct}\3',
        f'KPI box g1: {g1_cd} ({g1_pct}%)'
    )

    # ── 7b. KPI box กลุ่ม 2 ทรัพย์ ──────────────────────────────────────
    sub(
        r'(กลุ่ม 2 ทรัพย์</div><div class="val"[^>]+>)\d+(</div><div class="sub">)[0-9.]+(%</div>)',
        rf'\g<1>{g2_cd}\g<2>{g2_pct}\3',
        f'KPI box g2: {g2_cd} ({g2_pct}%)'
    )

    # ── 7c. Narrative "คือปัญหาหลัก ด้วย NN เหตุ (NN%)" ────────────────
    sub(
        r'(คือปัญหาหลัก ด้วย )\d+( เหตุ \()[0-9.]+(%\))',
        rf'\g<1>{g1_cd}\g<2>{g1_pct}\3',
        f'narrative g1 count: {g1_cd} ({g1_pct}%)'
    )

    # ── 8. Phase-cs subtitle: (NN เหตุ*) ─────────────────────────────────
    sub(r'(id="phase-cs">[^<]*รวม\s+\d+\s+เดือน\s*\()\d+(\s*เหตุ\*\))',
        rf'\g<1>{total}\2',
        f'phase-cs total: {total}')

    # ── 9. Hourly mf buttons: per-month counts (ม.ค. (65)) ───────────────
    if labels and m_total and len(labels) == len(m_total):
        # Rebuild the entire hourly-mf div content
        # Format: <button class="mf-btn active" onclick="setHourlyFilter(null,this)">รวม N เดือน</button>
        # followed by per-month buttons

        n = len(labels)
        # Update "รวม N เดือน" in the first button
        sub(r'(setHourlyFilter\(null,this\)">รวม )\d+( เดือน<)',
            rf'\g<1>{n}\2',
            f'hourly all-months label: {n}')

        # Update per-month button counts: e.g. "ม.ค. (65)" → new count
        for i, (lbl, cnt) in enumerate(zip(labels, m_total)):
            # Escape label for regex (Thai text, safe characters)
            safe_lbl = re.escape(lbl)
            # Pattern: setHourlyFilter(i,this)">LABEL (NN)
            sub(
                rf'(setHourlyFilter\({i},this\)"[^>]*>⚡?){re.escape(lbl)}\s*\(\d+\)',
                rf'\g<1>{lbl} ({cnt})',
                f'hourly btn {lbl}: {cnt}'
            )

    # ── 10. Phase mf buttons: per-month counts ───────────────────────────
    if labels and m_total and len(labels) == len(m_total):
        n = len(labels)
        sub(r'(setPhaseFilter\(null,this\)">รวม )\d+( เดือน<)',
            rf'\g<1>{n}\2',
            f'phase all-months label: {n}')

        for i, (lbl, cnt) in enumerate(zip(labels, m_total)):
            sub(
                rf'(setPhaseFilter\({i},this\)"[^>]*>⚡?){re.escape(lbl)}\s*\(\d+\)',
                rf'\g<1>{lbl} ({cnt})',
                f'phase btn {lbl}: {cnt}'
            )

    return html, changes


# ===== MANUAL REVIEW REPORT =====
def review_report(v: dict) -> list:
    """สร้าง list ของ sections ที่ต้องแก้ด้วยมือ"""
    total   = v.get('total', 0)
    g1_cd   = v.get('g1_cd', 0)
    g2_cd   = v.get('g2_cd', 0)
    g1_pure = v.get('g1_pure', 0)
    g2_pure = v.get('g2_pure', 0)
    g0      = v.get('g0', 0)
    cancel  = v.get('cancel', 0)
    g0_g1   = v.get('g0_g1', 0)
    g0_g2   = v.get('g0_g2', 0)
    dispatched = v.get('dispatched', total - cancel)
    labels  = v.get('labels', [])
    m_total = v.get('monthly_total', [])
    g1t_top_count = v.get('g1t_top_count', 0)
    g2t_top_count = v.get('g2t_top_count', 0)
    phase   = v.get('phase', [])

    ph3 = phase[5] if len(phase) > 5 else 0
    ph4 = phase[7] if len(phase) > 7 else 0
    ph3_pct = round(ph3 / total * 100, 1) if total else 0

    g0_rate = round(g0 / dispatched * 100, 1) if dispatched else 0

    month_range = f'ม.ค.–{labels[-1]}' if labels else 'ม.ค.–?'

    rpt = [
        f'',
        f'╔══════════════════════════════════════════════════════╗',
        f'║  MANUAL REVIEW — static text ที่ต้องแก้ด้วยมือ       ║',
        f'╚══════════════════════════════════════════════════════╝',
        f'',
        f'ค่าอ้างอิง (จาก js_constants_output.txt):',
        f'  total={total}  G1_cd={g1_cd}  G2_cd={g2_cd}  G0={g0}',
        f'  G1_pure={g1_pure}  G2_pure={g2_pure}',
        f'  g0_g1={g0_g1}  g0_g2={g0_g2}  cancel={cancel}  dispatched={dispatched}',
        f'  G0_rate={g0_rate}%  G1_pct={round(g1_cd/total*100,1) if total else 0}%',
        f'  g1t_top={g1t_top_count} (ทะเลาะวิวาท)  g2t_top={g2t_top_count} (ลักทรัพย์)',
        f'  ph3={ph3} ({ph3_pct}%)  ph4={ph4}',
        f'',
        f'1. id="ca-text-all" — ภาพรวม {month_range} ({total} เหตุ)',
        f'   ต้องแก้: "{total} ครั้ง", "{g1_cd} เหตุ", "{g1t_top_count} ครั้ง pure G1"',
        f'          "ลักทรัพย์ {g2t_top_count} ครั้ง", "G0 {g0} ครั้งจาก {dispatched} ครั้ง ({g0_rate}%)"',
        f'',
        f'2. id="monthly-insight" — HTML initial + JS (setMonthlyFilter idx===null branch)',
        f'   ต้องแก้ trend text ให้ตรงกับ monthly totals: {m_total}',
        f'   g1 trend: {m_total[0] if m_total else "?"} ... g2 trend: check',
        f'',
        f'3. id="hourly-insight" — peak hour + 18-24 sum + 18-06 sum',
        f'   คำนวณจาก CD.hourly (ไม่ได้รวมไว้ใน script นี้)',
        f'',
        f'4. id="phase-insight" (initial HTML line 425)',
        f'   → แก้เป็น: Ph.3: {ph3} เหตุ ({ph3_pct}%) | Ph.4: {ph4} เหตุ',
        f'   (JS ใน setPhaseFilter จะ override เมื่อ filter ถูก trigger)',
        f'',
        f'5. const flagData=[...] — ตัวเลขใน flagData text',
        f'   ต้องแก้ตัวเลขที่เปลี่ยน: G1={g1_cd}, G2={g2_cd}, total={total}',
        f'   ph3={ph3} ({ph3_pct}%), g1t_top={g1t_top_count}',
        f'',
        f'6. setMonthlyFilter idx===null branch → monthly-insight innerHTML (line ~840)',
        f'   แก้ FAR analysis text ให้ตรงกับข้อมูลเดือนล่าสุด',
        f'',
    ]
    return rpt


# ===== MAIN =====
def main():
    for p in [HTML_P, JSOUT]:
        if not p.exists():
            print(f'[ERROR] ไม่พบไฟล์: {p}')
            sys.exit(1)

    output = JSOUT.read_text(encoding='utf-8')
    html   = HTML_P.read_text(encoding='utf-8')
    orig_lines = html.count('\n')

    # ตรวจ verify
    if '// ✅' not in output:
        print('[WARNING] js_constants_output.txt ยังไม่ผ่าน ✅ — รัน analyze_xls.py ใหม่')
        if '--force' not in sys.argv:
            sys.exit(1)

    print(f'[PATCH] {HTML_P.name}  ({orig_lines} lines)')
    print(f'[SRC]   {JSOUT.name}')
    if DRY:
        print('[MODE]  DRY RUN — ไม่เขียนไฟล์จริง')
    print()

    replaced, inserted, skipped = [], [], []

    # ── Replace ALWAYS constants ──────────────────────────────────────────
    for name in ALWAYS:
        decl = _extract(output, name)
        if not decl:
            skipped.append(f'{name} (not in output)')
            continue
        html, ok = _replace(html, name, decl)
        if ok:
            replaced.append(name)
        else:
            skipped.append(f'{name} (not in html)')

    # ── Replace / Insert month G0 constants ───────────────────────────────
    present = [m for m in MONTH_CONSTS if _extract(output, m)]
    for name in present:
        decl = _extract(output, name)
        html, ok = _replace(html, name, decl)
        if ok:
            replaced.append(name)
        else:
            # insert after previous present month or after G0_ALL
            idx = MONTH_CONSTS.index(name)
            anchor = None
            for pi in range(idx - 1, -1, -1):
                if MONTH_CONSTS[pi] in present:
                    anchor = MONTH_CONSTS[pi]
                    break
            if anchor:
                html, ok2 = _insert_after(html, anchor, decl)
            else:
                html, ok2 = _insert_after(html, 'G0_ALL', decl)
            if ok2:
                inserted.append(name)
            else:
                skipped.append(f'{name} insert failed')

    # ── Patch mechanical static text ─────────────────────────────────────
    text_changes = []
    if not SKIP_TEXT:
        v = parse_vals(output)
        html, text_changes = patch_text(html, v)
        review = review_report(v)
    else:
        review = []

    # ── Verify line count ─────────────────────────────────────────────────
    new_lines = html.count('\n')
    diff = new_lines - orig_lines
    if orig_lines > 0 and abs(diff) / orig_lines > 0.05:
        print(f'[ERROR] บรรทัดเปลี่ยนเกิน 5%: {orig_lines} → {new_lines}  abort')
        sys.exit(1)

    # ── Write ─────────────────────────────────────────────────────────────
    if not DRY:
        HTML_P.write_text(html, encoding='utf-8')
        MIRROR.write_text(html, encoding='utf-8')

    # ── Print summary ─────────────────────────────────────────────────────
    status = 'DRY' if DRY else 'WRITTEN'
    print(f'[{status}] {new_lines} lines  ({diff:+d})')
    print()
    print(f'[REPLACED]  {len(replaced)}: {", ".join(replaced)}')
    if inserted:
        print(f'[INSERTED]  {len(inserted)}: {", ".join(inserted)}')
    if skipped:
        print(f'[SKIPPED]   {len(skipped)}: {", ".join(skipped)}')
    if text_changes:
        print(f'[TEXT]      {len(text_changes)} patches:')
        for c in text_changes:
            print(f'            • {c}')
    if SKIP_TEXT:
        print('[TEXT]      skipped (--skip-text)')

    if review:
        print()
        for line in review:
            print(line)

    print()
    print('[DONE] ✅')
    if not DRY:
        print('[NEXT] git commit → push GitHub')


if __name__ == '__main__':
    main()

    # ── Write ─────────────────────