# 03 — XLS Pipeline (Auto-trigger)

เมื่อมีไฟล์ XLS C3I ใหม่ → Steve รัน pipeline ไม่ต้องรอคำสั่ง

## Trigger

- ไฟล์ .xls / .xlsx ปรากฏใน `uploads/` หรือ workspace
- Sakchai พูด: "ส่ง XLS มาให้แล้ว" / "เพิ่มข้อมูล [เดือน]"
- detected ใน workspace ผ่าน Glob

## Pipeline Steps (ทำต่อเนื่อง — ไม่ถามระหว่างทาง เว้นแต่ error)

```
┌─────────────────────────────────────────────────┐
│ 1. Verify file integrity (สมบูรณ์, ไม่ corrupt) │
│ 2. Run analyze_xls.py                          │
│ 3. ตรวจ verification section                    │
│ 4. Compute Phase + PhaseM (recompute)          │
│ 5. Patch index.html (surgical edits)            │
│ 6. Sync 04_Dashboard mirror                     │
│ 7. chain pathumwan-qa Self-Rating 9/10         │
│ 8. รายงาน Sakchai พร้อม push                   │
│ 9. รอ Sakchai push GitHub                      │
│ 10. Verify Live URL                             │
│ 11. Update memory                               │
└─────────────────────────────────────────────────┘
```

## Step Details

### Step 1 — Verify file
- เปิดได้ไหม
- มีจำนวน rows ที่ valid
- รูปแบบ column ตรงตามที่ analyze_xls.py expect

### Step 2 — Run analyze_xls.py

```bash
cd 04_Dashboard
python3 analyze_xls.py jan.xls feb.xls mar.xls apr.xls
```

Output: `js_constants_output.txt`

### Step 3 — ตรวจ verification

```
✓ all checks must pass
✗ ERROR found → STOP, escalate Sakchai
⚠ warning g1tM col sum ≠ cd_g1 → ignore (known issue, ดู memory)
```

### Step 4 — Compute Phase + PhaseM

ใช้ formula จาก `analyze_xls.py`:
```python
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
```

Compute สำหรับ:
- `phase` (รวม 4 เดือน)
- `phaseM[เดือน]` ทุกเดือน

### Step 5 — Patch index.html

Surgical edits ที่ต้อง update:

```
Required updates:
✓ CD.monthly: g1, g2, total
✓ CD.hourly (รวม)
✓ CD.hourlyM (4 เดือน)
✓ CD.phase (recompute!)
✓ CD.phaseM (recompute!)
✓ CD.g1tM, g2tM
✓ CD.hotspots
✓ G0_JAN/FEB/MAR/APR/ALL
✓ G0_MONTHLY arrays
✓ phaseTotal = sum total ใหม่
✓ phase-insight default text (Ph.3 % + Ph.4 count)
✓ monthly-insight text (trend description)
✓ hourly-insight default (peak number + percentage)
✓ hourly-mf buttons (เดือน + ตัวเลขในวงเล็บ)
✓ hover-card text (65→59→56→XX)
✓ INCIDENT_POINTS (ถ้ามี XLS พิกัด)
```

### Step 6 — Sync mirror

```bash
cp index.html 04_Dashboard/index.html
diff index.html 04_Dashboard/index.html  # must be empty
```

### Step 7 — chain pathumwan-qa Self-Rating 9/10

ผ่าน 5 questions:
1. Sakchai zoom 200% — มีจุดผิดไหม?
2. Session ใหม่ใช้ต่อได้ไหม?
3. หลัง 1 เดือน — ค่ายังถูก?
4. ตัดสินใจมีคำอธิบาย?
5. มีจุดที่ Sakchai เคยจับผิด?

ถ้า < 9 → ปรับก่อน

### Step 8 — รายงาน Sakchai

```
[XLS Pipeline] เสร็จ — chain pathumwan-qa Self-Rating: 9/10

Update summary:
- Total: XX → YY (จาก เดือนใหม่ +ZZ)
- Phase: [old] → [new]
- All cross-checks passed
- root + 04_Dashboard sync ✓

ไฟล์พร้อม push:
- index.html
- 04_Dashboard/index.html

push เลยครับ
```

### Step 9 — รอ Sakchai push

ตามที่ตั้งใน CLAUDE.md ข้อ 6 — push GitHub = high-stakes ต้อง confirm 1 ครั้ง

### Step 10 — Verify Live URL

```bash
curl -s "https://syurak.github.io/pathumwan-ops/" | grep <ค่าใหม่>
curl -sI "https://syurak.github.io/pathumwan-ops/" | grep last-modified
```

ตรวจ:
- HTTP 200
- Last-modified ใหม่ (วันนี้)
- ค่าใหม่ปรากฏใน HTML

### Step 11 — Update memory

- `dashboard_c3i_structure.md` — sync ค่าใหม่
- `pathumwan-qa locked_values.md` — update monthly stats
- `09_Maintenance/_usage_log.md` — note update event (optional)

## Error Handling

| Error | Action |
|---|---|
| File corrupt | Stop, ขอไฟล์ใหม่ |
| analyze_xls.py FAIL | escalate Sakchai พร้อม error log |
| Verification ✗ ERROR | escalate, ห้ามแก้เอง |
| Phase recompute ไม่ตรง | recompute manually แล้วตรวจซ้ำ |
| Patch FAIL (file locked / busy) | retry 3x, escalate |
| Mirror diff หลัง cp | escalate |
| QA < 9 | กลับไปแก้, recompute |
| Live URL ไม่ update หลัง 60 วินาที | check GitHub Actions, escalate |

## Anti-pattern

- ❌ Skip Step 4 (Phase recompute) — มีบ่อย Sakchai patch ค่า monthly แต่ลืม phase
- ❌ Skip Step 6 (mirror sync) — ทำให้ 04_Dashboard ล้าหลัง
- ❌ รายงานก่อน Step 7 (QA)
- ❌ Push ขึ้น GitHub แทน Sakchai — high-stakes
- ❌ Update memory ก่อน Step 10 (Live URL verify) — ค่าอาจไม่ persist
