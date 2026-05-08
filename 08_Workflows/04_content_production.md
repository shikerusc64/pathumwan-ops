# 04 — Content Production Pipeline

เมื่อ Sakchai ส่งรูปจริงจากเจ้าหน้าที่ → Steve ตกแต่งเป็น PR

## Trigger

- ไฟล์ .png / .jpg ปรากฏใน `uploads/`
- Sakchai พูด: "ส่งรูปมาให้แล้ว" / "ทำภาพ PR" / "เอารูปนี้มาทำ banner"
- ในข้อความมีคำว่า: ภาพ, รูป, poster, content, Facebook, ปชส.

## Pipeline Steps

### Step 1 — Brief

ก่อนผลิต Steve confirm 4 ข้อ (สั้น) ถ้า Sakchai ไม่ระบุ:
- Purpose (รายงานปฏิบัติ / จับกุม / กิจกรรม / เตือนภัย / อื่นๆ)
- Channel (Facebook page / LINE / บอร์ดภายใน — default = Facebook)
- Deadline (default = within 24 ชม.)
- Privacy concern (มีหน้าผู้เสียหาย/ผู้ต้องสงสัย/เด็ก ที่ต้อง blur ไหม)

ถ้า Sakchai ระบุ context พอแล้ว → ข้าม brief, ลงมือเลย

### Step 2 — Read Reference Library

```
06_สื่อ/_references/
├── style_library.md   ← อ่านก่อน — pattern ที่เคยเรียนรู้
├── photos/            ← ภาพ ref ที่ Sakchai ชอบ
├── examples/          ← ตัวอย่างจากหน่วยอื่น
└── feedback/          ← like/dislike ที่ระบุ
```

ใช้ pattern เหล่านี้ปรับ template — ไม่ใช้ raw template

### Step 3 — เลือก Template

```
จำนวนรูป?
├─ 1 รูป
│   ├─ รูปธรรมดา → photo-card
│   └─ รูปเด่น/impact → photo-hero
├─ 4 รูป → photo-mosaic
└─ อื่น → ปรึกษา Sakchai
```

### Step 4 — Produce

1. Copy template → workspace `06_สื่อ/<YYYY-MM-DD>_<topic>.html`
2. ใส่:
   - `{{LOGO_PATH}}` → `logo/LOGO%20สน.png`
   - `{{DATE_BE}}` → ปี พ.ศ. (ห้าม ค.ศ.)
   - `{{TITLE}}` → ภาษาประชาชน 1-2 บรรทัด
   - `{{CAPTION}}` → 2-3 บรรทัด (no jargon)
   - รูปจริงที่ Sakchai ส่ง
3. Crop รูปให้พอดี aspect ratio
4. (Optional) blur หน้าตามที่ระบุ

### Step 5 — Privacy Check

ก่อน QA ตรวจ:
- [ ] หน้าผู้เสียหาย — blur ครบ?
- [ ] หน้าผู้ต้องสงสัย (ก่อนคำตัดสิน) — blur?
- [ ] หน้าเด็ก / ผู้เยาว์ — blur?
- [ ] ทะเบียนรถ private — blur?
- [ ] หน้า undercover — blur?
- [ ] credit "สน.ปทุมวัน" ใส่แล้ว?
- [ ] ปี พ.ศ. ไม่ใช่ ค.ศ.?
- [ ] ไม่มี jargon (PCT, ICP, Phase, G0/G1/G2, ว.13/15/28)?

### Step 6 — chain pathumwan-qa

QA checklist 5 ด้าน + Self-Rating 9/10:
1. Data integrity (วันที่/ชื่อ/ตัวเลขตรง)
2. Locked structures (template ไม่แก้โครง)
3. File integrity (HTML จบ `</html>`)
4. Cross-source (รูป + caption + brand consistency)
5. Privacy + Language

### Step 7 — Submit ให้ Sakchai

```
[Content] เสร็จ — pathumwan-content + pathumwan-qa Self-Rated: 9/10

- Template: photo-XXX
- Topic: <สรุป 1 บรรทัด>
- Privacy: ✓ ตรวจครบ
- File: <computer:// link>

เปิด preview ใน browser → ถ้า OK เปลี่ยนเป็น .png แล้ว publish FB
```

### Step 8 — รอ Sakchai approve

Sakchai เปิดดู → ตอบ:
- "OK" → Steve update reference + log
- "แก้ X" → กลับไปแก้ (surgical)
- "ไม่เอา" → discard, รอ brief ใหม่

### Step 9 — Publish

Sakchai post FB → กลับมาบอก Steve "publish แล้ว"

### Step 10 — Log + Learn

ทุกครั้งที่ publish:
1. บันทึกใน `06_สื่อ/_publishing_log.md`
2. ถ้า Sakchai feedback (like/dislike) → save ใน `_references/feedback/`
3. ถ้าเรียนรู้ pattern ใหม่ → update `_references/style_library.md`

## Anti-pattern

- ❌ ใช้รูป AI-generated
- ❌ Skip privacy check
- ❌ ใช้ jargon ในข้อความ
- ❌ ใช้ dashboard palette (cyan/red/green) แทน navy/gold
- ❌ Publish ก่อน Sakchai approve
- ❌ ไม่ update style_library หลัง learn pattern ใหม่

## Edge Cases

- **รูปไม่ครบ aspect ratio** → crop หรือ pad ด้วย navy
- **รูปคุณภาพต่ำ** → enhance contrast/brightness เล็กน้อย, ไม่แก้หนัก
- **ไม่รู้ใช้ template ไหน** → default photo-card
- **รูปเหตุการณ์ที่ผู้เสียหายตาย / sensitive** → escalate ทันที, ใช้ Crisis Comms
