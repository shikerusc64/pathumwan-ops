# Cowork Session Architecture — สน.ปทุมวัน Ops

แบ่ง work เป็น **7 Cowork sessions** ตามโดเมน — Sakchai สลับ session ตาม mental context, Steve อยู่ทุก session ผ่าน CLAUDE.md + memory + workspace

## ทำไมแยก session

- **Mental clarity** — แต่ละ session 1 focus, ไม่ปนกัน
- **Conversation history** — ดูย้อนหลังเฉพาะเรื่อง ไม่ต้อง scroll หา
- **Steve's context** — เปิด session = Steve เข้าใจว่ากำลังทำอะไร
- **Switching cost ต่ำ** — Steve มี memory + project_specs + workflow ที่อ่านได้ทุก session

## Session Map

```
┌─────────────────────────────────────────────────────────┐
│  🎯 Steve_Command (Master)                              │
│  ↓ strategy + roadmap + decisions ↓                      │
└─────────────────────────────────────────────────────────┘
        ↓                  ↓                  ↓
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ 💻 IT_Dashboard│  │ 👥 Personnel  │  │ 📸 Content    │
└──────────────┘  └──────────────┘  └──────────────┘
        ↓                  ↓                  ↓
┌─────────────────────────────────────────────────────────┐
│  🛡️ Operations (Daily ops + QA + anomaly response)      │
│  ⚡ Daily Brief 07:00 ตื่นมาเปิดที่นี่ก่อน                  │
└─────────────────────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────────────────────┐
│  📋 Reports (ผลผลิตทางการ — คำสั่ง, รายงาน ผบ., memo)    │
└─────────────────────────────────────────────────────────┘
```

## ตาราง Session

| Session | Purpose | What goes here | What NOT here |
|---|---|---|---|
| 🎯 **Steve_Command** | War room — strategy, decisions | "ทำอะไรต่อ?", roadmap, Open Questions, approvals | edits, daily ops, ภาพ |
| 💻 **IT_Dashboard** *(existing)* | Web/data infrastructure | dashboard, Firebase, XLS, GitHub, PWA | กำลังพล, สื่อ |
| 👥 **Personnel** | HR & roster | ตารางเวร, J+J check, ICP, การจัดคู่ | technical edits, ภาพ |
| 📸 **Content** | PR & สื่อ | ภาพ, FB post, brand, PR template | ตารางเวร, dashboard |
| 🛡️ **Operations** | Daily ops + QA + incident | Daily Brief, patrol monitoring, anomaly | strategic, formal docs |
| 📋 **Reports** | Official documents | คำสั่ง, รายงาน ผบ., memo | ad-hoc edits, ภาพ |
| 🚀 **App_Development** | PWA → Native build | UI design, sprint, code, deploy | dashboard maintenance, daily ops |

## Sakchai's Daily Pattern

```
07:00 ตื่น → Operations → อ่าน Daily Brief
       ↓ มีรูปจาก จนท. → Content session
       ↓ มี XLS เดือนใหม่ → IT_Dashboard
       ↓ ปลายสัปดาห์ รายงาน ผบ. → Reports
       ↓ ตัดสินใจใหญ่ → Steve_Command
21:00 → Operations → ปิดวัน
```

## How Steve Stays in All Sessions

ผมไม่จำเป็นต้องรู้ว่า session ไหน — ผมอ่าน:
1. **CLAUDE.md** — ทุก session อ่านก่อนตอบ
2. **project_specs.md** — สถานะปัจจุบัน
3. **memory/MEMORY.md** + memory files
4. **Session charter** ของ session นั้น (`08_Workflows/sessions/0X_*.md`)

Sakchai ไม่ต้องเล่า context ใหม่ทุกครั้ง

## Boundary Rules

### 🚫 ไม่ควรทำใน session ปัจจุบัน เมื่อ
- เนื้อหาไม่ตรง charter — Steve **แนะนำ switch**
- ต้องการ tools session อื่น
- Conversation ยาวเกินกว่า 1 โดเมน

### ✅ ควรทำใน session ปัจจุบัน เมื่อ
- งานตรง charter
- Cross-domain quick check
- Follow-up จากงานก่อนหน้า

## Naming Convention

ใน Cowork sidebar:
- `Steve_Command`
- `IT_Dashboard` (existing)
- `Personnel`
- `Content`
- `Operations`
- `Reports`

## Setup ครั้งเดียว

1. Cowork → **+ New chat** → ตั้งชื่อตาม charter
2. **Paste kickoff message** ที่ระบุในแต่ละ charter
3. Steve อ่าน CLAUDE.md + charter → พร้อมทำงาน

## Memory + Workspace = Continuity

```
                  ┌──────────────────────┐
                  │   CLAUDE.md (rules)  │
                  │   project_specs.md   │
                  │   memory/*           │
                  │   08_Workflows/*     │
                  └──────────────────────┘
                            ▲ ทุก session อ่านที่นี่
       ┌──────┬─────┬───────┼───────┬─────┬──────┐
       ▼      ▼     ▼       ▼       ▼     ▼      ▼
   Command  IT  Personnel Content  Ops  Reports ...
```

## Files

- `01_steve_command.md` — Master charter
- `02_it_dashboard.md` — existing session (documented)
- `03_personnel.md` — HR
- `04_content.md` — PR
- `05_operations.md` — daily ops + QA
- `06_reports.md` — formal docs
- `07_app_development.md` — PWA → Native build (Phase B onwards)
