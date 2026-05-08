# Cross-Validation — ตรวจข้ามฝ่ายก่อนรายงาน "เสร็จ"

ทุก output ที่กระทบหลายโดเมน ต้องผ่าน cross-check ก่อนรายงาน

## ทำไม

ฝ่ายต่างๆ มี "single source of truth" ของตัวเอง:
- pathumwan-personnel → roster, J+J pair
- pathumwan-it → dashboard structure, locked values
- pathumwan-content → brand palette, photo PR
- pathumwan-qa → ตรวจสอบ + verify

แต่ output มัก span หลายโดเมน — เช่น:
- ตารางเวร (personnel + it)
- ภาพ PR ที่มีพิกัด (content + it)
- Daily check (personnel + it + qa)

ถ้า **ตรวจฝ่ายเดียว** → mismatch เกิดได้
ถ้า **cross-validate ทุกครั้ง** → ลด error 90%+

## Cross-Validation Matrix

| Output type | Validate ข้ามฝ่าย |
|---|---|
| ตารางเวร | personnel ↔ project_week1_rotation ↔ index.html roster section |
| Patrol report check | personnel (roster) ↔ memory week1 ↔ Firebase data ↔ qa rules |
| Phase recompute | analyze_xls.py formula ↔ index.html phase ↔ phaseM ↔ memory dashboard structure |
| Photo PR | brand_palette ↔ logo path ↔ caption language ↔ privacy rules ↔ date format |
| Memory entry | match กับ workspace files ↔ ไม่ขัด CLAUDE.md ↔ ไม่ duplicate |

## Validation Routine (สั้น)

ก่อนรายงาน "เสร็จ" — Steve ถามตัวเอง 4 คำถาม:

1. **Source check:** ค่าทุกตัวมาจาก authoritative source อะไร? (memory? skill ref? Sakchai?)
2. **Consistency check:** ค่าใน output A เท่ากับค่าใน output B ที่เกี่ยวข้องไหม?
3. **Locked check:** มีอะไรที่ Sakchai ล็อคแล้วผมแตะไหม?
4. **Authority check:** ผมมีสิทธิ์ตัดสิน หรือ Sakchai ต้อง confirm?

ถ้าทุกคำถามมีคำตอบชัด → ผ่าน
ถ้ามีคำตอบไม่แน่ใจ → ตรวจอีกครั้งหรือถาม Sakchai

## Trigger Validation Levels

| Level | เมื่อใช้ | Validation depth |
|---|---|---|
| **Quick** | edit ค่าเดียวที่ unique (เช่น แก้ tooltip text) | 1 source, 1 file |
| **Standard** | แก้หลายจุดในไฟล์เดียว | 1 source, multiple files |
| **Deep** | แก้ค่าทางการ (พิกัด, รายชื่อ, สถิติ) | All sources, all relevant files |
| **Critical** | กระทบโครงสร้างล็อค / push GitHub | Deep + 1 confirm Sakchai |

## ตัวอย่าง Cross-Validation Failures (ที่เคยเจอ)

### Case 1: Phase ลืม recompute (1 พ.ค. 2569)
- Sakchai update XLS เม.ย. (64 → 71)
- Patch monthly + hourly + tooltip ✓
- **ลืม:** phase array + phaseM["เม.ย."]
- ผลกระทบ: phase chart แสดง 102 (40.6%) แต่ insight 102 — implicit conflict

**Lesson:** Update XLS = ต้อง recompute phase ทุกครั้ง — เพิ่มเข้า `03_xls_pipeline.md` Step 4

### Case 2: PCT-00 พิกัดเก่า AI estimate
- index.html ใช้ 13.7505, 100.5283 (AI guess)
- Sakchai มีพิกัดทางการ 13.74801781..., 100.53127197...
- ห่างจริง 370 m

**Lesson:** ใช้ค่าทางการเสมอ — สร้าง locked_values.md เป็น authoritative source

### Case 3: Insight text กับ data ไม่ตรง
- Update monthly = "65→59→56→64"
- ลืม update insight: "ลดลง 20% ใน 4 เดือน" (จริง -1.5%)

**Lesson:** Insight text ที่ hardcoded = stale risk — เพิ่มเข้า patch list ของ XLS pipeline

### Case 4: Roster เก่าใน memory vs workspace
- memory project_pathumwan_patrol.md มี roster เก่า P1-P9
- pathumwan_personnel.md (newer) มี 3 ชุด × 4 คู่ + Flex
- AI session ใช้ memory อันแรก → ตอบผิด

**Lesson:** consolidate-memory ควรรันบ่อย — flag stale memory ที่ overlap

## Tools ช่วย Cross-Validation

- `pathumwan-qa/scripts/verify_data.py` — ตรวจค่าใน output vs locked_values
- `pathumwan-qa/scripts/verify_html.sh` — ตรวจ HTML syntax + balance
- `09_Maintenance/firebase_usage_check.py` — ตรวจ Firebase
- Manual diff ระหว่าง files

## Memory Hygiene Rules

เพื่อป้องกัน Case 4:

1. **One topic, one file** — ไม่ duplicate domain เดียวใน 2 memory file
2. **Old version retire** — file เก่าที่ replaced โดย file ใหม่ → mark "RETIRED — see <new>" หรือลบ
3. **Index ทันสมัย** — MEMORY.md update ทุกครั้งที่เพิ่ม/ลบ entry
4. **Quarterly review** — `consolidate-memory` skill ทุก 3 เดือน
