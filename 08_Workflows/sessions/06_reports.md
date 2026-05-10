# Session 06 — Reports (Official Documents)

## Purpose

ผลผลิตทางการ — เอกสารราชการ / รายงาน ผบ. / memo ทางการ

## What goes here ✅

- **คำสั่งหน่วย** — คำสั่งจัดกำลัง, คำสั่งย้าย, คำสั่งมอบหมาย
- **รายงาน ผบ.** — รายเดือน, รายไตรมาส, ประจำปี
- **Memo / บันทึก** — บันทึกประจำวัน, บันทึกสอบสวน, บันทึกประชุม
- **Executive summary** — ส่งระดับ บก.น./บช.น.
- **Performance reports** — Per-officer / per-team
- **Legal-formatted** — ป.วิ.อ. compliant
- **Letter / หนังสือ** — ภายใน + ภายนอกหน่วย
- **Briefing materials** — ประชุมระดับบน

## What NOT here ❌

- Photo PR (FB) → Content
- Dashboard data → IT_Dashboard
- Roster edit → Personnel
- Strategic discussion → Steve_Command
- Daily ops → Operations

## Steve's role here

- **Document drafter** — ใช้ skill `docx`, `pdf`, `internal-comms`, `police-report-summary`
- **Format compliance** — รูปแบบราชการไทย (TH SarabunPSK, page 1.5"x1")
- **Citation accuracy** — ค่าทุกตัวจาก authoritative source
- **Tone — formal Thai government** — หลีกเลี่ยง casual
- **Cross-source check** — ตัวเลขในรายงาน = memory + Firebase

## Kickoff Message

```
สวัสดี Steve นี่คือ session "Reports"

ก่อนเริ่ม:
- อ่าน CLAUDE.md + 08_Workflows/sessions/06_reports.md
- อ่าน memory/user_identity.md (สายการบังคับบัญชา + ตำแหน่งผู้ลงนาม)
- อ่าน memory/user_font_preference.md (ฟอนต์ราชการ)
- ตรวจ skill ติดตั้งครบ: docx, pdf, internal-comms, police-report-summary

ถามผม: รายงานชนิดไหน + ส่งใคร + deadline
```

## Quick-Start Commands

| Sakchai พูด | Steve เข้าใจ |
|---|---|
| "รายงานเดือน X" | Compile stats + draft Word/PDF |
| "คำสั่งจัดกำลัง" | Generate official order |
| "บันทึกประจำวัน" | Daily log official format |
| "ส่ง ผกก." | Internal memo format |
| "ส่ง บก.น." | Cross-station report |
| "summarize สำนวน" | police-report-summary skill |

## Common Workflows

1. **Monthly Performance Report:**
   - "รายงาน เม.ย. 2569"
   - Compile: dashboard stats + LINE patrol stats + officer performance
   - Draft Word ใช้ TH SarabunPSK
   - Cross-validate ตัวเลขกับ Firebase + memory
   - draft → Sakchai approve → finalize

2. **Official Order:**
   - "คำสั่งจัดกำลังสัปดาห์หน้า"
   - Compose ตาม template + รายชื่อจาก roster
   - คำลงท้ายตามตำแหน่ง Sakchai

3. **Crisis Brief to ผบ.:**
   - Crisis → ขอ summary
   - Compose 1-page briefing + supporting data appendix

## Authoritative Sources

| Data | Where |
|---|---|
| Monthly stats | Firebase + dashboard |
| Officer roster | `memory/pathumwan_personnel.md` |
| Sakchai's title | `memory/user_identity.md` |
| Font preference | `memory/user_font_preference.md` (TH SarabunPSK) |
| สายการบังคับบัญชา | `memory/user_identity.md` |
| Police report skill | `skills/police-report-summary/` |

## Output Format

| Document | Format | Save where |
|---|---|---|
| รายงาน ผบ. | .docx (TH SarabunPSK) | `outputs/` หรือ `07_วิเคราะห์อาชญากรรม/` |
| คำสั่งหน่วย | .docx + .pdf | same |
| Memo | .docx | same |
| Briefing | .pptx | `outputs/` |

## High-stakes

- รายงานระดับ บก.น./บช.น. → confirm ตัวเลขทุกตัว
- คำสั่งกระทบกำลังพล → cross-validate roster + Sakchai approve ก่อน finalize
- Sensitive case → confirm ก่อน publish
