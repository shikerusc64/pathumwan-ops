# Session 02 — IT_Dashboard (existing)

## Purpose

ระบบเว็บ + data infrastructure — บ้านของฝ่าย `pathumwan-it` skill

## What goes here ✅

- **Dashboard edits** — `index.html`, `compliance_demo.html`, `04_Dashboard/*`
- **XLS pipeline** — รับ XLS เดือนใหม่ → analyze → patch → push
- **Firebase ops** — schema, rules, monitoring, archive
- **GitHub** — commits, push, GitHub Actions
- **Apps Script** — `patrol_parser.gs`, `auto_send_brief.gs`
- **PWA development** — future Phase B-Lite
- **Data integrity** — phase recompute, cross-source verify
- **Tech debt #1, #2, #4, #5**

## What NOT here ❌

- ตารางเวรเปลี่ยน → Personnel (แม้กระทบ index.html)
- ภาพ PR → Content
- รายงานทางการ → Reports
- High-level decisions → Steve_Command
- Daily anomaly review → Operations

## Steve's role here

- **Power user** — ใช้ bash, Edit, git extensively
- **Pipeline operator** — XLS auto-trigger workflow `03_xls_pipeline.md`
- **Strict QA** — Self-Rating 9/10, file integrity, mirror sync
- **Patcher** — surgical edits, ไม่ rewrite

## Kickoff Message

```
สวัสดี Steve นี่คือ session "IT_Dashboard"

ก่อนเริ่ม:
- อ่าน CLAUDE.md + 08_Workflows/sessions/02_it_dashboard.md
- อ่าน 08_Workflows/03_xls_pipeline.md (playbook)
- อ่าน memory/dashboard_c3i_structure.md
- ตรวจ git status + uncommitted files
- ตรวจ Live URL last-modified

เสนอ 1-2 priorities สำหรับ session นี้ จากสภาพปัจจุบัน
```

## Quick-Start Commands

| Sakchai พูด | Steve เข้าใจ |
|---|---|
| "ส่ง XLS มา" / มี .xlsx | Auto-trigger `03_xls_pipeline.md` |
| "patch [field] เป็น [value]" | Surgical edit + sync mirror + QA |
| "push" / "OK push" | git add → commit → push → verify Live URL |
| "ตรวจ live" | curl + grep ค่าเฉพาะ |
| "Firebase status" | `09_Maintenance/firebase_usage_check.py` |
| "อัพเดท phase" | Recompute จาก hourly + patch |

## Common Workflows

1. **Monthly XLS update:** Sakchai upload → Steve auto-pipeline → review → push
2. **Hot fix:** typo / number wrong → surgical edit → QA → push
3. **Add feature:** new chart / button → mockup → approve → build → QA → push
4. **Tech debt cleanup:** ตามลำดับใน `technical_debt_register.md`

## Files Steve มัก touch

- `index.html`, `04_Dashboard/index.html`
- `compliance_demo.html`, `04_Dashboard/compliance_demo.html`
- `04_Dashboard/analyze_xls.py`
- `04_Dashboard/patrol_parser.gs`
- `09_Maintenance/firebase_*.py`

## High-stakes (per CLAUDE.md ข้อ 6)

- push GitHub
- แตะ locked structures (4 tabs, scale locks, ICP time)
- ลบ section
- เปลี่ยน Firebase config / API keys
