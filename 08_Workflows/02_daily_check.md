# 02 — Daily Check Routine

สรุปสถานะระบบ + ผลปฏิบัติของ จนท. + เสนอ priority — ทุกเช้า / ทุก session แรกของวัน

## Trigger

- Sakchai พูด: "สวัสดี" / "ว่าไง" / "วันนี้มีอะไรบ้าง" / "เริ่มกันเลย"
- หรือ session แรกของวัน (date เปลี่ยน)

## Step-by-Step

### Step 1 — ดึง patrol reports เมื่อวาน

```python
# ผ่าน Firebase REST (public read)
curl https://pathumwan-ops-default-rtdb.asia-southeast1.firebasedatabase.app/sn_pathumwan/patrols.json
# filter datetime >= yesterday 00:00 และ < today 00:00 (Bangkok TZ)
```

### Step 2 — Cross-validate (ใช้ pathumwan-qa + pathumwan-personnel)

ตรวจรายงานเมื่อวาน:

| ตรวจ | กฎ | flag เมื่อ |
|---|---|---|
| Officer ตรง roster | match กับ `pathumwan_personnel.md` | ส่งโดยคนที่ไม่อยู่ในรายชื่อ |
| ชุดตรงวงรอบ | ตาม `project_week1_rotation.md` | ส่งโดยคนของชุดที่ "พัก" สัปดาห์นั้น |
| GPS in-bounds | bounding box สน.ปทุมวัน | นอก lat 13.725-13.758, lng 100.510-100.545 |
| Mission type valid | ใน 6 types | type อื่น |
| J+J pair | partner ก็ Junior | flag |
| ICP เวลา | 16:00–24:00 | นอกช่วงสำหรับ ICP officer |
| Test record | "ทดสอบ" ในชื่อ | ลบ |

### Step 3 — Compute สถิติเร็ว

- จำนวน reports / จำนวน officer ที่ส่ง
- Top mission type
- Top area
- Anomalies (จาก step 2)

### Step 4 — เปรียบเทียบกับเมื่อวาน-วานนี้

- More/less reports than 7-day average?
- Officers ที่ไม่ส่งเลยใครบ้าง (จากชุดที่ active)
- ผ่าน expectation หรือไม่

### Step 5 — Format รายงานสรุป (ตอบ Sakchai)

```
[Daily Check — DD MMM YY]

สรุปผลปฏิบัติเมื่อวาน:
- รายงานทั้งหมด: XX (avg 7 วัน: YY) [↑/↓ trend]
- ส่งครบทุกคน: ✓ / ⚠ <names ที่ไม่ส่ง>
- Mission types: [breakdown]
- พื้นที่ส่งเยอะ: [top 3]

ระบบ:
- Live URL: ✓
- Firebase usage: 0.0X% (no concern)
- LINE quota: monthly check รอ <date>

⚠ Anomalies (ถ้ามี):
- <flag 1>
- <flag 2>

Pending decisions (จาก project_specs):
- <open question 1>
- <open question 2>

แนะนำวันนี้ (3-5 ข้อ):
1. <action 1>
2. <action 2>
...
```

ถ้าไม่มี anomaly + pending → ตอบสั้น 3-4 บรรทัด

## Anomaly Severity Levels

| ระดับ | ตัวอย่าง | Action |
|---|---|---|
| 🔴 Critical | GPS out-of-bounds, officer ไม่ใน roster | Alert ทันที, รอ Sakchai ตัดสิน |
| 🟡 Warning | Mission type ไม่ปกติ, J+J pair | Flag ในรายงาน |
| 🟢 Info | Reports น้อยกว่า avg | Mention เป็น context |

## Frequency Check ของ Officer

ใช้ rolling 7-day window:
- Officer ที่ "ปฏิบัติ" สัปดาห์นี้ ส่งกี่ครั้ง?
- ถ้า < 50% ของ shift days → flag (อาจป่วย / ไม่เข้าใจระบบ / ระบบมีปัญหา)
- ถ้า 0 → escalate ไปที่ สวป. ที่กำกับ

## Output Channels

Daily Check มักไม่ต้อง publish — แค่รายงานในแชทให้ Sakchai
ถ้า Sakchai ขอภาพสรุป → trigger `04_content_production.md`

## Anti-pattern

- ❌ รายงาน "ทุกอย่างปกติ" โดยไม่ check จริง
- ❌ ใช้ค่า cached / memory เก่า — ต้องดึง Firebase สด
- ❌ Verbose สรุปยาว 2 หน้า — Sakchai อ่าน 30 วินาทีแรกเป็นสำคัญ
- ❌ List action items ที่ Sakchai ไม่สามารถทำได้ตอนนี้

## Edge Cases

- **วันหยุด:** น้อย reports ปกติ — context นี้
- **วันเสด็จ:** ICP + ถปภ. ส่งเยอะกว่าปกติ — ปกติ
- **Firebase ล่ม:** ใช้ workaround LINE Sheet (ถ้ามี SHEET_ID)
- **LINE webhook ล่ม:** จะมี gap ใน reports — escalate ทันที
