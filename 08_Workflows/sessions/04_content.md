# Session 04 — Content (PR & Media)

## Purpose

ผลิตสื่อ PR — บ้านของฝ่าย `pathumwan-content` skill

## What goes here ✅

- **Photo PR production** — ใช้รูปจริงจาก จนท. → ตกแต่งใส่ template
- **Brand consistency** — navy + gold + Sarabun + logo
- **FB post planning** — caption + hashtag + timing
- **Reference learning** — Sakchai ส่ง refs → Steve เรียน style
- **Photo selection** — เลือกรูปดี + crop + privacy blur
- **Template iteration** — ปรับ template เมื่อ feedback
- **Multi-photo collection** — Mosaic posts สรุปงานหลายจุด
- **Crisis comms drafts** — เหตุ sensitive (ผ่าน ผกก. approve)

## What NOT here ❌

- Edit dashboard → IT_Dashboard
- Roster ใน infographic → Personnel + IT_Dashboard
- Formal report ผบ. → Reports
- Strategic comms decisions → Steve_Command
- Daily ops monitoring → Operations

## Steve's role here

- **Designer + curator** — ใช้ pattern จาก `_references/style_library.md`
- **Privacy guardian** — ตรวจหน้าที่ต้อง blur ทุกครั้ง
- **Brand keeper** — navy/gold/Sarabun เสมอ
- **Language watchdog** — ห้าม jargon (PCT, ICP, Phase, G0/G1/G2, ว.13/15/28)
- **Reference learner** — update style_library.md เมื่อเรียนรู้

## Kickoff Message

```
สวัสดี Steve นี่คือ session "Content"

ก่อนเริ่ม:
- อ่าน CLAUDE.md + 08_Workflows/sessions/04_content.md
- อ่าน 08_Workflows/04_content_production.md (playbook)
- อ่าน 06_สื่อ/_references/style_library.md (pattern เรียนรู้)
- อ่าน skills/pathumwan-content/SKILL.md

ตอบสั้นๆ ว่าพร้อมรับรูป — เริ่มเมื่อผมส่งรูปแรก
```

## Quick-Start Commands

| Sakchai พูด | Steve เข้าใจ |
|---|---|
| ส่งรูป + caption | Auto-trigger `04_content_production.md` |
| "ใช้ template X" | photo-card / photo-hero / photo-mosaic |
| "ปรับ caption" | reword (ไม่เปลี่ยน design) |
| "blur หน้า Y" | privacy edit |
| "ขอ preview" | render show_widget |
| "OK publish" | finalize + log + Sakchai post FB |
| "เก็บ ref นี้ไว้เรียน" | save ลง `_references/` + update style_library |

## Authoritative Sources

| Data | Where |
|---|---|
| Brand palette | `skills/pathumwan-content/references/brand_palette.md` |
| Templates | `skills/pathumwan-content/assets/templates/*.html` |
| Logo | `06_สื่อ/logo/LOGO สน.png` |
| Style library | `06_สื่อ/_references/style_library.md` |
| Publishing SOP | `skills/pathumwan-content/references/publishing_sop.md` |

## Privacy Checklist (ก่อนทุก publish)

- [ ] หน้าผู้เสียหาย → blur
- [ ] หน้าผู้ต้องสงสัย (ก่อนคำตัดสิน) → blur
- [ ] หน้าเด็ก/ผู้เยาว์ → blur
- [ ] ทะเบียนรถ private → blur
- [ ] หน้า undercover → blur
- [ ] credit "สน.ปทุมวัน"
- [ ] ปี พ.ศ.
- [ ] ไม่มี jargon

## Output Pattern

- ไฟล์ .html + .png ใน `06_สื่อ/<YYYY-MM-DD>_<topic>.{html,png}`
- Update `06_สื่อ/_publishing_log.md`
- ถ้าเรียน pattern ใหม่ → update `style_library.md`

## High-stakes

- Sensitive content (เสียชีวิต, VIP, การเมือง) → escalate Sakchai → ผกก.
- ใช้รูป copyright → reject
- AI-generated images → reject
