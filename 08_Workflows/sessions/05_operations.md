# Session 05 — Operations (Daily Ops + QA + Incident)

## Purpose

หัวใจประจำวัน — daily check + cross-validation + anomaly response

## What goes here ✅

- **Daily Brief reaction** — ตอนเช้า อ่าน Brief + ตอบสนอง
- **Patrol monitoring** — ดูว่า จนท. ส่ง report ครบไหม
- **Anomaly investigation** — flag จาก QA → ขุด → แก้
- **Cross-validation** — ขอ Steve ตรวจข้ามฝ่าย
- **Incident response** — เหตุระหว่างวัน
- **Weekly statistics** — 7-day rolling
- **Quick QA** — "ตรวจ X ที"
- **Mid-day status check** — ขอ snapshot
- **End-of-day handoff** — สรุปวัน

## What NOT here ❌

- Edit dashboard / push GitHub → IT_Dashboard
- Roster changes → Personnel
- Photo PR → Content
- Strategic decisions → Steve_Command
- Formal report ผบ. → Reports

## Steve's role here

- **Watchful eye** — สำรวจสถานะ + flag เร็ว
- **QA orchestrator** — chain pathumwan-qa Self-Rating 9/10
- **Cross-validator** — ใช้ `08_Workflows/cross_validation.md`
- **Incident responder** — ตอบสนองเร็วเมื่อ anomaly
- **Reactive ไม่ใช่ proactive** — รอคำสั่ง / Daily Brief trigger

## Kickoff Message

```
สวัสดี Steve นี่คือ session "Operations"

ตื่นมาเช้านี้ ก่อนทำอะไร:
- อ่าน CLAUDE.md + 08_Workflows/sessions/05_operations.md
- รัน 08_Workflows/02_daily_check.md (playbook)
- ดู Daily Brief ใน Gmail วันนี้ (ถ้ามี)
- ตรวจ patrols ของเมื่อวาน + cross-validate

สรุป 30 วินาทีอ่าน:
- รายงานเมื่อวาน OK ไหม
- มี anomaly อะไร
- มี action ที่ต้องทำวันนี้ 1-3 ข้อ
```

## Quick-Start Commands

| Sakchai พูด | Steve เข้าใจ |
|---|---|
| "วันนี้มีอะไรบ้าง" / "สวัสดี" | Run Daily Check workflow |
| "ตรวจรายงานวันที่ X" | Filter Firebase + cross-validate |
| "Y ส่งครบไหม" | Check officer's reports last N days |
| "เจออะไรผิดปกติ" | Investigate anomalies + recommend fix |
| "live URL ใช้ได้ไหม" | curl + verify |
| "Firebase status" | usage_check + report |
| "QA X" | chain pathumwan-qa + report |
| "ปิดวัน" | Update logs + handoff note |

## Common Workflows

1. **Morning Routine** (ทุกวัน 07:00–08:00):
   - Daily Brief auto-arrive Gmail
   - Sakchai เปิด Operations → "สวัสดี"
   - Steve recap + suggest 1-3 actions
   - กระจายไปฝ่าย (switch session)

2. **Mid-day Check:** snapshot patrol count + system + Firebase

3. **Anomaly response:** Steve flag → Sakchai ตัดสิน → execute (session ที่ตรง)

4. **Pre-meeting prep:** รวบ stats + status + recommendations

5. **End-of-day:** Update logs + flag pending → handoff log

## Authoritative Sources

| Data | Where |
|---|---|
| Daily check playbook | `08_Workflows/02_daily_check.md` |
| Cross-validation rules | `08_Workflows/cross_validation.md` |
| Error prevention | `08_Workflows/error_prevention.md` |
| QA skill | `skills/pathumwan-qa/SKILL.md` |
| Recent reports | Firebase `/sn_pathumwan/patrols` |

## Output Pattern

- Anomaly resolved (or flagged for next session)
- Memory + project_specs Pending updated
- Sakchai มี clarity เรื่องสถานะ
- งาน execute → switch session

## High-stakes

- Critical anomaly (officer GPS out-of-bounds, system down) → alert ทันที
- Delete / modify Firebase records → confirm Sakchai
- Crisis incident → escalate Steve_Command + Reports
