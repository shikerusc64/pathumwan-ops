# Style Library — สไตล์ที่ Sakchai ชอบ (AI สรุปจาก references)

> AI ฝ่าย Content/PR อัพเดทไฟล์นี้ทุกครั้งที่เรียนรู้ pattern ใหม่จาก references ที่ Sakchai เพิ่ม

อัปเดตล่าสุด: **1 พ.ค. 2569 (initial)**

---

## ✓ Confirmed Patterns (จาก decisions ของ Sakchai)

### Brand Identity
- **สีหลัก:** Navy `#131A4D` + Gold `#F5B800` (จาก logo สน.)
- **Cream:** `#FAF7F0` (caption background)
- **Logo:** ขอบทอง shield navy + ดอกบัวขาว (`06_สื่อ/logo/LOGO สน.png`)
- **ฟอนต์:** Sarabun (Google Fonts) — Thai-readable, professional sans-serif

### Photo-First Approach
- **รูปจริงเป็นตัวเอก** — ไม่ใช่ infographic ที่ generate text
- รูปต้องมาจากเจ้าหน้าที่จริง — ห้าม AI-generated
- รูปครอง ≥ 50–60% ของพื้นที่ canvas

### ภาษา
- **ภาษาประชาชน** — ไม่ใช้ jargon ภายในหน่วย
- ห้าม: PCT, ICP, Phase, RED ZONE, G0/G1/G2, ว.13/15/28
- ใช้แทน: "พื้นที่เสี่ยง", "ทีมป้องกันเหตุพิเศษ", "วนตรวจเข้ม"
- ทางการแบบเข้าใจง่าย — ไม่หรูหราเกินไป
- ปี พ.ศ. (2569) ไม่ใช่ ค.ศ.
- ใช้ "สน.ปทุมวัน" (ไม่ใช่ "เรา")

### Format
- 1080×1080 (Facebook square) เป็นหลัก
- 3 templates: photo-card, photo-hero, photo-mosaic
- ขอบ 6px gold (optional)

### Anti-pattern
- ❌ Drop shadows, blur, glow, neon, gradient mesh
- ❌ Emoji เป็น graphic element
- ❌ Police clichés (handcuffs, sirens, badge mockups) เป็น decoration
- ❌ Title Case / ALL CAPS ในภาษาไทย
- ❌ Stock-template feel (rounded corners, soft shadows ทั่วไป)
- ❌ Western Date format

---

## 🆕 Patterns ใหม่ที่เรียนรู้ (จาก references — เริ่มสะสม)

### จาก `photos/`
*(ยังไม่มี reference)*

### จาก `examples/`
*(ยังไม่มี reference)*

### จาก `brand_inspiration/`
*(ยังไม่มี reference)*

### จาก `feedback/`
*(ยังไม่มี feedback บันทึกไว้)*

---

## 📝 รูปแบบการบันทึก pattern ใหม่

เมื่อ AI เรียนรู้ pattern ใหม่ — เพิ่มเข้า section ที่เกี่ยวข้องด้วย format นี้:

```markdown
### [วันที่] [ชื่อ ref ไฟล์]

**Source:** photos/2569-05-04_FB-arrest.png
**Pattern ที่เรียนรู้:**
- รูปถ่ายมีฉากหลังเรียบ → focus ที่เจ้าหน้าที่
- Caption สั้น 1 บรรทัด + วันที่
- ใช้สีคู่ navy + gold (ตรง brand เรา)
- Logo มุมล่างขวา ขนาด ~80px

**ไปประยุกต์กับ template:**
- เพิ่ม blur/dim background option ใน photo-hero
- แนะนำให้ Sakchai ส่งรูปที่ฉากหลังเรียบ
```

---

## 🎯 ใช้ library นี้ยังไง

1. **ก่อนผลิตงาน** — อ่าน section "Confirmed Patterns" + "Patterns ใหม่"
2. **ระหว่างผลิต** — ตรวจ Anti-pattern list
3. **หลังผลิต** — ถ้า Sakchai feedback → save เข้า `feedback/` + update library

---

## 🔗 Related

- `README.md` (ในโฟลเดอร์เดียวกัน) — วิธีใช้ overall
- `skills/pathumwan-content/references/brand_palette.md` — brand specs ละเอียด
- `skills/pathumwan-content/references/template_catalog.md` — 3 templates
- `06_สื่อ/_design-prompts.md` — Claude.ai prompts สำหรับสร้าง template ใหม่
