# Technical Debt Register

Tech debt = ปัญหาเล็กๆ ใน data หรือ workflow ที่สะสมไว้ — ไม่กระทบทันที แต่ถ้าไม่แก้ ตอน scale หรือสร้าง app จะเจอบ่อย

## Severity Legend

- 🔴 **High** — แก้ก่อน Phase B (PWA build)
- 🟡 **Medium** — แก้ระหว่าง Phase B
- 🟢 **Low** — แก้เมื่อมีเวลาเหลือ

## Debt Items (เรียงจาก high → low)

### 🔴 #1 — Officer name format ไม่ standard

**Problem:**
ใน Firebase patrol reports ชื่อ officer มีหลายรูปแบบ:
- `ส.ต.ท.จุลจักร มูลเพชร` (มียศ)
- `จุลจักร มูลเพชร` (ไม่มียศ)
- `ส.ต.ท. จุลจักร มูลเพชร` (มี space หลังจุด)

**Impact:**
- App match กับ roster ยาก → false negative
- สถิติ per-officer เพี้ยน
- Search/filter ใช้งานไม่ได้

**Solution (proposed):**
1. Apps Script `patrol_parser.gs` แยก rank กับ name ตอน parse
2. Save แยก field: `rank`, `first_name`, `last_name`, `full_name_display`
3. Migrate records เก่า — script normalize ครั้งเดียว

**Effort:** 2-3 ชม. (Steve ทำได้)
**Status:** ⏳ รอ Sakchai approve

---

### 🔴 #2 — Officer ส่ง report ที่ไม่อยู่ใน roster

**Problem:**
Apps Script ปัจจุบัน accept ทุก message ที่มี header — ไม่ตรวจว่า officer อยู่ใน roster

**Example:**
จาก Firebase scan 5 พ.ค.: 7 คนที่ส่ง report ไม่อยู่ใน 3 ชุด + ICP roster (รวม Sakchai + ผบ. ที่ลงตรวจ — น่าจะ legit)

**Impact:**
- เจ้าหน้าที่นอกหน่วย (cross-station, ICP from นอก) อาจส่งผิดพลาด
- ขาด audit trail
- Spam-able ถ้าใครรู้ webhook URL

**Solution (proposed):**
1. Apps Script รับ report แล้ว match กับ roster
2. ถ้าตรง → save ปกติ + tag `roster_verified: true`
3. ถ้าไม่ตรง → save แยก path `/unverified/` + alert Sakchai
4. Sakchai review → approve หรือ delete

**Effort:** 3-4 ชม.
**Status:** ⏳ รอ Sakchai approve

---

### 🟡 #3 — Mission type ใช้แค่ 2 จาก 6 types

**Problem:**
6 mission types ที่กำหนด: ปิดเหตุ / ป้องกันเหตุทั่วไป / จับกุม / ทำประวัติ / Stop Walk & Talk / อื่นๆ

จาก Firebase scan: officer ใช้แค่ **ป้องกันเหตุทั่วไป (89%)** + **ปิดเหตุ (11%)**

**Impact:**
- สถิติไม่ละเอียด → วิเคราะห์ผลปฏิบัติยาก
- Officer อาจไม่เข้าใจความต่างของ types
- ปฎิบัติงานจริงน่ามีหลากหลาย แต่บันทึกแค่ generic

**Solution (proposed):**
1. **Brief จนท.** — สอนความต่าง 6 types พร้อมตัวอย่าง
2. (ใน PWA Phase B) — dropdown บังคับเลือก 1 ใน 6 + tooltip คำอธิบาย
3. **Reward** ใช้หลากหลาย — Daily Brief highlight officer ที่ใช้ types หลากหลาย

**Effort:** 1 ชม. brief + ongoing reinforcement
**Status:** ⏳ รอ Sakchai brief ทีม

---

### 🟡 #4 — Event code ไม่ standard

**Problem:**
ใน detail field officer เขียน event code หลายแบบ:
- `200` (3 หลักล้วน)
- `200 ทะเลาะวิวาท` (มี name)
- `เหตุ 200` (มี prefix)
- ไม่มี (ละไว้)

**Impact:**
- Filter by event code ยาก
- Stats per event type ไม่ accurate
- ต้อง parse regex ทุกครั้ง

**Solution (proposed):**
1. Apps Script extract code (regex) → save เป็น field `event_code` (3-digit only)
2. Lookup table 3-digit → ชื่อเหตุ → save `event_name`
3. (ใน PWA) — dropdown event code + auto-show name

**Effort:** 2 ชม. (extract regex มีอยู่แล้วใน patrol_parser.gs ขยาย)
**Status:** ⏳

---

### 🟢 #5 — GPS precision verbose

**Problem:**
Sakchai ส่งพิกัด 15 หลัก เช่น `13.74801781508335` — Google Maps share format
patrol reports พิกัด GPS ก็มีหลายหลัก

**Impact:**
- File size เพิ่มขึ้นเล็กน้อย
- Storage Firebase เพิ่ม < 1%
- Display ไม่สวย

**Solution (proposed):**
1. ตอน save → round เป็น 6 หลัก (precision ~10cm — เพียงพอ)
2. Migrate เก่า ถ้ามีเวลา

**Effort:** 30 นาที
**Status:** 🟢 Low priority — แก้เมื่อมีเวลา

---

## Suggested Order (จัดความสำคัญ)

### Sprint Cleanup A (พ.ค. 2569 — 2 สัปดาห์)
- #1 Officer name format (Steve ทำ)
- #2 Roster validation (Sakchai approve + Steve ทำ)

### Sprint Cleanup B (มิ.ย. 2569 — 1 สัปดาห์)
- #3 Mission type brief (Sakchai)
- #4 Event code standardize (Steve)

### Sprint Cleanup C (ก.ค. 2569 — เก็บตก)
- #5 GPS precision

## ความคืบหน้า (Steve อัพเดท)

| # | สถานะ | วันที่ | หมายเหตุ |
|---|---|---|---|
| 1 | ⏳ Pending | — | รอ Sakchai approve |
| 2 | ⏳ Pending | — | รอ Sakchai approve |
| 3 | ⏳ Pending | — | รอ Sakchai brief |
| 4 | ⏳ Pending | — | รอ Sakchai approve |
| 5 | ⏳ Pending | — | low priority |

## Steve จะเตือน Sakchai ใน Daily Brief

ทุกวัน Daily Brief 07:00 — ถ้ามี item ใน register นี้ที่ status = pending > 7 วัน → mention 1 บรรทัดเตือน

## Workflow รับ debt ใหม่

ถ้าเจอ debt ใหม่:
1. เพิ่มเข้า register นี้ (Steve ทำได้เอง — แต่ต้อง mark "AUTO" ใน หมายเหตุ)
2. Severity assign (default = 🟢 Low ถ้าไม่ urgent)
3. รายงาน Sakchai ใน Daily Brief
4. รอ Sakchai approve severity + priority
5. แก้ตามลำดับ
