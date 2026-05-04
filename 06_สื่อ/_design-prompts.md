# Claude Design Prompts — สน.ปทุมวัน Photo Frame Templates

ใช้ prompt เหล่านี้บน **Claude.ai** (claude.ai/new) — เลือก model **Claude Sonnet 4.6** หรือ **Opus 4.6** สำหรับงาน design ที่ละเอียดที่สุด

วิธีใช้:
1. Copy prompt ที่ต้องการ
2. Paste ลง Claude.ai chat
3. Claude จะสร้าง HTML+CSS template เป็น Artifact (preview ทันทีในหน้าต่างขวา)
4. ปรับเพิ่มได้ด้วย iteration prompts ด้านล่าง
5. Save Artifact → copy ลง `06_สื่อ/` → ใส่รูปจริง → publish

---

## 🎨 Master Prompt (ใช้เริ่มต้น — สั่งครั้งเดียว)

````
You are a senior editorial designer working with สถานีตำรวจนครบาลปทุมวัน 
(Pathumwan Police Station, Metropolitan Police Division 6, Bangkok).

# Mission
Design a museum-quality photo frame template for our Facebook public relations 
page (facebook.com/pathumwanpolice). The frame holds a real photograph submitted 
by our officers. Goal: convey professionalism, dignity, public trust — not 
cheesy police clichés.

# Brand Identity (locked — do not deviate)

**Colors:**
- Navy primary:  #131A4D  (station shield base)
- Gold accent:   #F5B800  (shield border)
- Cream:         #FAF7F0  (caption background)
- Ink:           #1A1A1A  (text on light)
- White:         #FFFFFF  (text on navy)
- Mute:          #6B6B6B  (secondary text)

**Typography:**
- Font: 'Sarabun' from Google Fonts (weights 400, 500, 600, 700)
- Fallback: 'TH Sarabun IT๙', 'TH SarabunPSK', sans-serif
- Title: 36–54px, weight 700
- Body: 18–22px, weight 400, line-height 1.5
- Caption: 12–16px, weight 400
- All Thai content uses sentence case — never ALL CAPS for Thai

**Logo:**
- Path: `logo/LOGO%20สน.png` (relative; transparent PNG, 2500×2500)
- Visual: dark-navy shield, gold border, white lotus with center medallion, 
  "PATHUMWAN POLICE" top, "METROPOLITAN POLICE DIVISION 6" bottom
- Size: 60–88px in template top-bar

**Format:**
- Canvas: exactly 1080 × 1080 px (Facebook square)
- Output: single self-contained HTML+CSS file
- Embed Sarabun via Google Fonts CDN
- No external dependencies beyond fonts

# Design Constraints

**Photo as protagonist:**
- The submitted photo must occupy at least 60% of the canvas
- Use a placeholder div with `background: #131A4D` and dimmed text 
  "[ ใส่รูปจริงตรงนี้ — WIDTH × HEIGHT px ]" so the layout is visible 
  before the real photo is dropped in
- Use `{{PHOTO}}` token for the image source

**Brand bar:**
- Top bar 80–120px tall, navy background
- Logo on one side, "สถานีตำรวจนครบาลปทุมวัน" + 
  "PATHUMWAN POLICE · METROPOLITAN POLICE DIVISION 6" + date on the other
- Gold thin accent line where appropriate

**Caption area:**
- Title 1–2 lines, weight 700
- Body 2–3 lines, weight 400
- Footer line: "สน.ปทุมวัน · บก.น.6 · บช.น." left, "facebook.com/pathumwanpolice" right
- Token placeholders: `{{TITLE}}`, `{{CAPTION}}`, `{{DATE_BE}}`, `{{LOGO_PATH}}`

**Aesthetic targets:**
- Editorial / press-card feel (think Reuters, National Geographic, AP)
- Generous negative space
- One strong focal point per composition
- Border (optional): 6px gold, no rounded corners
- Subtle gold details: thin accent lines, small dot accents, 
  geometric corner marks — used sparingly (under 8% of visual weight)

# Forbidden

- Drop shadows, blur, glow, neon, gradient meshes
- Emoji used as graphic elements (use SVG paths or omit)
- Police clichés (handcuffs, sirens, badge mockups) as decoration
- AI-generated stock photos
- Western Date format — always Thai Buddhist Era ("30 เม.ย. 2569")
- Internal police jargon in any visible text:
  - PCT, ICP, Phase, RED ZONE, G0/G1/G2
  - ว.13, ว.15, ว.28, รหัสเหตุ 200, 111
- Title Case or ALL CAPS in Thai sentences
- Multiple competing focal points
- Stock-template feel (rounded corners everywhere, soft shadows, 
  decorative lines, placeholder Lorem Ipsum)

# Tone of voice

When you write sample Thai placeholder text, use this tone:
- Formal but accessible — like a press release, not a Facebook ad
- Refer to the station as "สน.ปทุมวัน" (never "เรา" / "พวกเรา")
- Use everyday Thai vocabulary — assume readers are general public
- Examples of acceptable phrasing:
  - "ทีมสายตรวจ สน.ปทุมวัน วนตรวจตามจุดเฝ้าระวังในพื้นที่ตลอด 24 ชั่วโมง"
  - "สน.ปทุมวัน ลงพื้นที่พบปะประชาชน รับฟังปัญหา ขอบคุณทุกท่านที่ให้ความร่วมมือ"

# Variations to design

Pick ONE based on my next message:

1. **photo-card** — single photo with framed caption below (universal)
2. **photo-hero** — full-bleed photo with gradient overlay text (high-impact moments)
3. **photo-mosaic** — 4-photo grid + brand bar + caption (daily/weekly summaries)
4. **photo-quote** — photo with pulled-quote callout (community appreciation)
5. **photo-stats** — photo with 2–4 numeric callouts (monthly results)
6. **photo-banner-3x1** — wide banner format 1500×500 (FB cover photo)
7. **photo-story-9x16** — vertical 1080×1920 (Facebook Story / IG Story)

# Process

1. Acknowledge you understand all constraints (1–2 sentences max)
2. Wait for my variation request
3. Produce a single, polished HTML+CSS Artifact
4. After I see it, I may ask for refinements — accept feedback gracefully

Ready. Which variation do I want first?
````

---

## 🚀 Quick Variant Prompts (one-shot — ใช้เลยไม่ต้องตามก่อน)

### Variant: photo-card v2 (editorial)

````
[Master prompt above]

Design `photo-card`. Make it look like a Reuters press photo card — 
generous negative space, single strong gold accent line under the title, 
no border around the canvas itself, photo takes 65% of vertical space.
Use Sarabun 700 for title at 38px, body 20px regular, line-height 1.55.

Sample content for placeholder:
- Title: "ทีมสายตรวจปฏิบัติหน้าที่ในพื้นที่"
- Caption: "เจ้าหน้าที่ สน.ปทุมวัน วนตรวจตามจุดเฝ้าระวังตลอด 24 ชั่วโมง 
  เพื่อความปลอดภัยของพี่น้องประชาชน"
- Date: "30 เม.ย. 2569"
````

### Variant: photo-hero v2 (cinematic)

````
[Master prompt above]

Design `photo-hero`. Full-bleed photo (placeholder = solid #131A4D). 
Add a subtle dark gradient at the bottom (40% canvas height, navy fade). 
Title 54px weight 700 in white, gold accent line above title.
Logo small (52px) top-left with semi-transparent backdrop bar.
Single line of caption under title, opacity 0.9.
No border. No corner ornaments. Pure photojournalistic feel.

Sample content:
- Title: "ปฏิบัติการจับกุมในพื้นที่"
- Caption: "เจ้าหน้าที่ สน.ปทุมวัน ปิดเหตุพื้นที่อย่างเรียบร้อย 
  ไม่กระทบประชาชน"
- Date: "30 เม.ย. 2569"
````

### Variant: photo-quote (community)

````
[Master prompt above]

Design `photo-quote`. Photo on the left half (540×1080), quote callout on 
right half (cream background). Gold quotation marks (40px, gold) above 
the quote text. Quote in Sarabun 28px italic-feel (use weight 500 since 
Sarabun has limited italic). Attribution line below quote in gold 14px.

Sample:
- Quote: "ขอบคุณเจ้าหน้าที่ที่ดูแลความปลอดภัย ทำให้รู้สึกอุ่นใจทุกครั้ง 
  ที่ออกจากบ้าน"
- Attribution: "ประชาชนในพื้นที่ ปทุมวัน"
- Date: "30 เม.ย. 2569"
````

### Variant: photo-stats (monthly recap)

````
[Master prompt above]

Design `photo-stats`. Photo top-half (1080×600). Below the photo: 
4 stat blocks in a row, each with a large number (Sarabun 700, 56px, navy) 
above a small label (16px, mute). Gold thin divider between blocks. 
Caption strip below stats. 

Sample stats (use as placeholder):
- "247" / "เหตุที่รับ"
- "189" / "เหตุที่พบ"
- "58" / "ไม่พบเหตุ"  
- "4" / "ทีมปฏิบัติ"
Title above stats (32px): "สรุปผลปฏิบัติเดือนเมษายน 2569"
````

### Variant: photo-banner-cover (FB cover)

````
[Master prompt above]

Design `photo-banner-3x1`. Canvas exactly 1500×500 px (Facebook cover). 
Photo on left 60% of width, brand panel on right 40% (navy background). 
Logo 96px in brand panel, with "สถานีตำรวจนครบาลปทุมวัน" big (Sarabun 36px), 
tagline below, "facebook.com/pathumwanpolice" at bottom of brand panel.
Gold vertical divider between photo and brand panel.
````

### Variant: photo-story (vertical)

````
[Master prompt above]

Design `photo-story-9x16`. Canvas 1080×1920 (Facebook Story / IG Story). 
Photo full-bleed background. Top-third: navy fade overlay with logo + 
station name. Center: empty (let photo breathe). Bottom-third: navy fade 
with title (large 60px) + 1-line caption + facebook URL.
Tap-friendly: nothing in the bottom 200px (FB Story UI overlay).
````

---

## 🔁 Iteration Prompts (ปรับ template ที่มีแล้ว)

หลัง Claude สร้าง template แรก ใช้ prompt สั้นๆ เหล่านี้:

````
ลด photo area ลง 5% ให้ caption หายใจมากขึ้น

——

ลองวาง logo ที่มุมล่างขวา (lower-right) แทน ดูจะ press card มากกว่า

——

caption พื้น cream ดูซีดไป ลองเปลี่ยนเป็น navy fade gradient ที่ opacity 0.95 
ให้ contrast แรงขึ้น แต่อ่านง่าย

——

ลด weight ของ title จาก 700 → 600 ให้ดู editorial มากขึ้น 
ไม่หนักเกินไป

——

เพิ่ม gold corner marks 4 มุม (เส้นบาง 24px L-shape) ให้รู้สึก premium

——

ขนาดตัวเลขใน photo-stats ใหญ่ไป ลองลดเป็น 48px แทน 56px

——

เปลี่ยน Sarabun เป็น weight ที่ดูสง่ากว่า — ลอง 500 สำหรับ body และ 
600 สำหรับ title ดู

——

caption อ่านยาก เพิ่ม line-height เป็น 1.65 และ letter-spacing 0.3px

——

ตำแหน่ง logo บีบ — เพิ่ม padding-left ของ topbar เป็น 36px และ 
ลด logo เป็น 64px ให้ดูสมดุล
````

---

## 🖼️ ใช้ภาพ Reference (clone UI style)

ถ้าคิด layout ไม่ออก หรืออยากได้ visual feel เฉพาะแบบ — หาแรงบันดาลใจจาก:

**แหล่งภาพ:**
- [Dribbble](https://dribbble.com) — UI/UX designs ทันสมัย (search: "police", "editorial card", "magazine layout", "press release")
- [Behance](https://behance.net) — design portfolios + brand identity case studies
- [Pinterest](https://pinterest.com) — moodboard อย่างกว้าง
- Facebook page ของหน่วยงานรัฐในประเทศ/ต่างประเทศ — ดูว่าโพสต์ไหนได้ engagement สูง
- หนังสือพิมพ์ออนไลน์ที่มี press card สวย (Reuters, AFP, NHK, BBC)

**วิธีใช้กับ Claude.ai:**

1. หาภาพ reference 1–3 ภาพที่ชอบ — แคปหน้าจอ
2. เปิด Claude.ai → upload ภาพเข้า chat
3. Paste prompt:

```
นี่คือภาพ reference ที่ผมชอบ visual feel — sharp typography, generous whitespace, 
single-color accent.

ขอให้คุณ:
1. วิเคราะห์ design language ของภาพนี้ (typography, spacing, color, mood)
2. นำหลักการนั้นมาประยุกต์กับ Master Prompt ของผม (ที่ผม paste ก่อนหน้า) 
   — โดยรักษา brand identity navy + gold + Sarabun ของ สน.ปทุมวัน ไว้
3. ออกแบบ photo-card variant ที่ "yield similar feeling" แต่ไม่ copy ตรงๆ

อย่า copy graphic elements ที่ไม่ใช่ของเรา — ให้ extract เฉพาะ design principles
```

**คำเตือน:**
- ห้าม copy logo / graphic elements ของเจ้าของอื่น (copyright)
- ห้ามใช้ภาพ reference ที่เป็นของเอกชน/แบรนด์อื่นโดยไม่ได้รับอนุญาต
- Extract เฉพาะ "design principles" — typography hierarchy, spacing ratio, color use, composition

---

## 🤔 Meta-Prompts (เปิด direction ที่ผมยังไม่เห็น)

ใช้เมื่อมีแค่ idea แต่ไม่รู้จะเริ่มยังไง / กลัวพลาดมุมที่ตัวเองไม่เห็น:

```
ก่อนเริ่มออกแบบ — ผมควรถามอะไรคุณ / เตรียมอะไร / ตัดสินใจอะไร?

ลิสต์ 5 คำถามสำคัญที่ผมควรตอบก่อน เพื่อให้ output มี quality สูงสุด
```

```
ถ้าคุณเป็นนักออกแบบมืออาชีพที่รับงานนี้ คุณจะถามผมอะไรก่อนเริ่ม?

ลิสต์ทุก ambiguity ที่คุณเห็นในคำสั่งของผม — ผมจะตอบทีละข้อ
```

```
ดู brief ที่ผมให้แล้ว — มี risk อะไรที่ผมยังไม่ได้ flag ?
อะไรที่อาจ go wrong ตอน publish จริง?
```

```
ถ้าคุณต้อง redesign template นี้ใหม่ทั้งหมด แต่ต้องดีกว่าเวอร์ชันปัจจุบัน — 
คุณจะเปลี่ยนอะไร 3 อย่างแรก เพราะอะไร?
```

```
ผมกำลังจะส่งงานให้ Sakchai (รอง ผกก.ป. — เคร่งคุณภาพ ตาคม จับผิดเก่ง) — 
ก่อนส่ง ผมควร double-check อะไรบ้าง?
```

ใช้ meta-prompts เหล่านี้กับทั้ง design งาน + งานอื่นๆ ใน project ได้ ไม่จำกัดแค่ภาพ

---

## 🎯 Tips การใช้งาน

1. **เริ่มจาก Master Prompt เสมอ** — Claude จะรับรู้ brand identity ทั้งหมด
   แล้วค่อย ๆ ขอ variations ทีละแบบ

2. **อย่ากลัวที่จะ iterate หลายรอบ** — design ที่ดีต้องผ่านการขัดเกลา 5-10 รอบ

3. **บอก Claude เป้าหมายของแต่ละ post** — เช่น 
   "ภาพนี้สำหรับโพสต์ขอบคุณประชาชนที่ให้ข้อมูล" → Claude จะปรับ tone ให้

4. **ใช้ Artifact preview ใน Claude.ai** — ดูสด ปรับสด ไม่ต้อง refresh

5. **Save Artifact เป็น .html** — Claude.ai มีปุ่ม download ใน Artifact panel

6. **Test ภาพจริง** — ใส่รูปจริงในไฟล์ HTML ที่ download มา 
   เปิดใน Chrome → F12 → Device Mode 1080×1080 → screenshot

---

## 📦 Anti-Pattern ที่ Claude อาจหลุดทำ — ระวัง

ถ้า Claude ออกแบบมาแล้วเจออาการเหล่านี้ ขอแก้:

- ❌ ใช้ emoji 🚓 🛡️ 📍 เป็น graphic element → ขอเปลี่ยนเป็น SVG icon หรือลบออก
- ❌ ใช้ rounded corners ทุกที่ → ขอ sharp corners + ขอบทอง square
- ❌ พื้นหลัง gradient หลายสี → ขอ flat solid colors
- ❌ ตัวหนังสือเอียง / italic แบบ Latin → Sarabun ไม่มี italic จริง 
  ใช้ weight 500 แทน
- ❌ ใช้ "Pathumwan Police" ใหญ่กว่า "สน.ปทุมวัน" → ขอกลับ ภาษาไทยควรเป็นหลัก
- ❌ Date เป็น "April 30, 2026" → ต้อง "30 เม.ย. 2569"
- ❌ ใช้คำเช่น "RED ZONE" "PCT-XX" → ขอเปลี่ยนเป็น "พื้นที่เสี่ยง"
- ❌ Photo placeholder เป็น stock image (cat, mountain) → ขอเป็น 
  solid navy block + label "[ ใส่รูปจริงตรงนี้ ]"

---

## ตัวอย่างคำสั่งครั้งแรก (ผสม Master + Variant)

ตัวอย่างข้อความที่ paste ใน Claude.ai chat ครั้งแรก:

```
[paste Master Prompt ทั้งหมด]

——

ขอ variant `photo-card` ก่อน — เน้น editorial press-card feel
ใช้ sample content ที่ผมให้ในตัว variant
```

Claude จะ acknowledge แล้วสร้าง Artifact ออกมา ดูใน panel ขวา

ปรับเพิ่มด้วย iteration prompts ตามต้องการ

---

**ที่อยู่ logo จริง** (ใส่ตอน production):
- Path relative: `logo/LOGO%20สน.png`
- Path absolute: `06_สื่อ/logo/LOGO สน.png`
- Size: 2500×2500 PNG transparent

**Reference ครบ:**
- Brand palette: `skills/pathumwan-content/references/brand_palette.md`
- Workflow: `skills/pathumwan-content/references/workflow.md`
- Template catalog: `skills/pathumwan-content/references/template_catalog.md`
- Publishing SOP: `skills/pathumwan-content/references/publishing_sop.md`
