# Reference Library — สำหรับฝ่าย Content/PR เรียนรู้สไตล์ที่ Sakchai ชอบ

ที่นี่คือคลังตัวอย่าง + reference ที่ Sakchai ส่งให้ AI ดู เพื่อเรียนรู้สไตล์ในการผลิตสื่อ PR

## โครงสร้าง

```
_references/
├── README.md                  ← ไฟล์นี้
├── style_library.md           ← AI สรุป pattern ที่เรียนรู้จาก refs (อัพเดทอัตโนมัติ)
├── photos/                    ← รูปอ้างอิงจริง (poster, FB post ที่ Sakchai ชอบ)
├── examples/                  ← FB post / press release / banner ของหน่วยอื่นที่ดีๆ
├── brand_inspiration/         ← color palette, typography, layout idea
└── feedback/                  ← Sakchai's notes ว่าชอบ/ไม่ชอบอะไร
```

## วิธีใช้ (สำหรับ Sakchai)

### เพิ่ม reference

1. **รูป/ภาพ:** วางใน `photos/` หรือ `brand_inspiration/`
   - ใส่ชื่อไฟล์อธิบายสั้นๆ เช่น `2569-05-04_FB-post_arrest-good.png`
2. **เนื้อหา:** เขียน .md ใน `examples/` หรือ `feedback/`
3. **บอก AI:** ในการ chat ครั้งใหม่ — แค่บอก "ดูใน _references/ ก่อนผลิตงาน"

### เพิ่ม note ส่วนตัว (สั้นๆ ก็ได้)

ถ้าวางรูป → เพิ่ม `<filename>.md` ข้างๆ:
```markdown
ชอบเพราะ:
- ตัวอักษรไม่อัด
- รูปถ่ายเด่น
- สีเข้ม contrast สูง
ไม่ชอบเพราะ:
- หัวเรื่องเอียง
- ใช้ emoji เยอะ
```

หรือเขียนแค่ "ชอบสไตล์นี้" ก็ได้ — AI จะวิเคราะห์เอง

## วิธีใช้ (สำหรับ AI — `pathumwan-content` skill)

ก่อนผลิต PR ทุกครั้ง:

1. **อ่าน `style_library.md`** — pattern ที่เคยเรียนรู้
2. **Scan `photos/` + `examples/`** ที่ Sakchai เพิ่มล่าสุด
3. **ดู `feedback/`** — สิ่งที่ Sakchai ชอบ/ไม่ชอบ
4. ใช้ pattern เหล่านี้ปรับ template — ไม่ใช้ template raw

หลังจบงาน:
- ถ้าเรียนรู้ pattern ใหม่ → update `style_library.md`
- ถ้า Sakchai feedback "ชอบ X / ไม่ชอบ Y" → save ใน `feedback/`

## Path สำคัญ

- รูปจริงผลิตเสร็จ → `06_สื่อ/<YYYY-MM-DD>_<topic>.png`
- Reference เก็บที่นี่ → `06_สื่อ/_references/`
- Logo ทางการ → `06_สื่อ/logo/LOGO สน.png`
- Templates → `skills/pathumwan-content/assets/templates/`
- Design prompts สำหรับ Claude.ai → `06_สื่อ/_design-prompts.md`

## หลักการ — ทำไมต้องมี reference library

- AI สลับ session เยอะ → memory ระยะยาวอาจจาง
- Sakchai มีรสนิยม specific — ไม่อยากอธิบายซ้ำทุก session
- Reference เป็น "ตัวอย่างจริง" ที่บอกได้ดีกว่าคำพูด
- Style library ค่อยๆ สะสม → AI ผลิตงานตรงรสนิยมขึ้นทุกครั้ง
