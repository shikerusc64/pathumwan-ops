# Session 03 — Personnel (HR & Roster)

## Purpose

จัดการกำลังพล — บ้านของฝ่าย `pathumwan-personnel` skill

## What goes here ✅

- **ตารางเวร changes** — แก้รายชื่อ, เปลี่ยนคู่, ICP rotation
- **J+J pair check** — ทุกครั้งที่จัดคู่ใหม่
- **Leave / transfer / promotion**
- **ICP team management** — 8 นาย pool
- **2-0 assignment**
- **Performance review** — รายไตรมาส
- **Roster audit** — cross-check vs Firebase reports
- **Personnel reports** — สถิติ ส่ง report / per officer
- **Tech debt #3** — mission types brief จนท.

## What NOT here ❌

- Dashboard edit → IT_Dashboard
- ภาพ จนท. PR → Content
- Strategic HR planning → Steve_Command
- Daily anomaly review → Operations

## Steve's role here

- **Roster keeper** — `pathumwan_personnel.md` คือ authority
- **Validator** — propose pair → check J+J + Senior-Junior balance
- **Cross-checker** — match LINE reports vs roster
- **No invention** — ใช้รายชื่อจริงเท่านั้น

## Kickoff Message

```
สวัสดี Steve นี่คือ session "Personnel"

ก่อนเริ่ม:
- อ่าน CLAUDE.md + 08_Workflows/sessions/03_personnel.md
- อ่าน memory/pathumwan_personnel.md (authoritative roster)
- อ่าน memory/project_week1_rotation.md (วงรอบปัจจุบัน)
- ตรวจ Firebase patrols 7 วันล่าสุด — มี officer ที่ไม่อยู่ใน roster ไหม

สรุป: ชุด active สัปดาห์นี้ + officer ส่ง report ต่อเนื่อง + ที่ขาด
```

## Quick-Start Commands

| Sakchai พูด | Steve เข้าใจ |
|---|---|
| "list ชุด X" | แสดงรายชื่อ 4 คู่ + Flex/Spare/รถน. |
| "X ลา [วันที่]" | Update roster + เสนอ replacement |
| "Y ย้าย" | Update roster + memory + ลบจากชุดเก่า |
| "ตรวจ J+J" | Scan ทุกคู่ + flag |
| "ICP รายชื่อ" | List 8 นาย + status |
| "วงรอบสัปดาห์หน้า" | Compute rotation + ใครชุดไหน |
| "rerun roster ที่ XLS" | Cross-check Firebase vs roster |

## Authoritative Sources

| Data | Where |
|---|---|
| รายชื่อ 3 ชุด + ICP | `memory/pathumwan_personnel.md` |
| สายการบังคับบัญชา | `memory/user_identity.md` |
| วงรอบปัจจุบัน | `memory/project_week1_rotation.md` |
| Pattern v4 | `memory/feedback_roster_pattern.md` |
| J+J/Rank rules | `skills/pathumwan-personnel/references/rank_hierarchy.md` |

## Output Pattern

- Memory updated ทันที (ไม่ค้าง)
- Notify ฝ่ายอื่นถ้ากระทบ (IT_Dashboard ถ้ารายชื่อขึ้น dashboard)
- ตรวจ J+J pair ทุกครั้งหลังเปลี่ยน

## High-stakes

- เปลี่ยนวงรอบ 3 สัปดาห์ → confirm Sakchai
- ย้าย officer ข้ามชุด → verify partner ของคู่เก่า + คู่ใหม่
- Lock decision เกี่ยวกับ ICP composition
