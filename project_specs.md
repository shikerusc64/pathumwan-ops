# Pathumwan Ops — Project Specifications

> Living document — Sakchai update เมื่อมี milestone / phase ใหม่
> AI อ่านเริ่มทุก session เพื่อเข้าใจสภาพปัจจุบันของโครงการ

อัปเดตล่าสุด: **30 เม.ย. 2569**

---

## 🎯 Vision (เป้าหมายระยะยาว)

ยกระดับศักยภาพการป้องกันปราบปรามของ สน.ปทุมวัน ผ่าน:

1. **ระบบสายตรวจ Phase-Based Patrol** — จัดกำลังตามความเสี่ยงเชิงเวลา-สถานที่
2. **Data-Driven Decision** — C3I dashboard + LINE patrol reports เป็นข้อมูลตัดสินใจ
3. **Public Trust** — ประชาสัมพันธ์ผลงานต่อประชาชนอย่างมืออาชีพ
4. **AI Augmentation** — ทีมใช้ AI ช่วยลดงาน admin / ออกแบบ / วิเคราะห์ / ตรวจสอบ

---

## 📍 Current Phase (ณ 30 เม.ย. 2569)

**Phase: Pre-Rotation Setup** — สัปดาห์สุดท้ายก่อนเริ่มวงรอบสัปดาห์แรก 4 พ.ค. 2569

### กำลังทำอยู่ / รอ deploy
- [x] AI Org Structure (เลขา + 4 ฝ่าย: QA / Personnel / IT / Content)
- [x] C3I Dashboard live (https://syurak.github.io/pathumwan-ops/)
- [x] PCT-00, PCT-04 พิกัดทางการ → live
- [x] Phase Distribution รายเดือน → live
- [x] LINE Patrol Report → Firebase pipeline
- [x] ICP Team 8 นาย confirmed
- [x] Photo PR template (3 รูปแบบ)
- [x] PCT-01, PCT-02 พิกัดทางการ — confirmed 2 พ.ค. 2569 (PCT-01: 13.7463,100.5307 | PCT-02: 13.7508,100.5216)
- [ ] 2-0 รายชื่อทุกชุดในรอบนี้
- [ ] Frontend-design plugin สำหรับ template UI ที่สวยกว่านี้

### Deliverables ที่ต้องส่ง 1 พ.ค. — 4 พ.ค.
- ภาพ PR เปิดสัปดาห์แรก (Phase-Based Patrol kick-off) — facebook.com/pathumwanpolice
- คำสั่งจัดกำลังสัปดาห์ที่ 1 — เอกสารราชการ
- ทดสอบ end-to-end flow: LINE → Firebase → Dashboard

---

## 🔮 Roadmap (Phase ถัดไป)

### Phase 1 — Active Rotation (พ.ค. 2569)
- เริ่มวงรอบสัปดาห์แรก 4 พ.ค. 2569
- ทดสอบ Phase-Based Patrol ในสนามจริง
- เก็บข้อมูล LINE reports เป็น baseline
- Daily/Weekly PR posts ผ่าน FB page

### Phase 2 — Performance Review (มิ.ย. — ก.ค. 2569)
- วิเคราะห์ผลปฏิบัติเทียบ baseline เม.ย. 2569
- ปรับ pattern จุดเสี่ยง (PCT) จากข้อมูลจริง
- Report ผู้บังคับบัญชา (รอบเดือน)

### Phase 3 — Optimization (ส.ค. 2569 +)
- ปรับ rotation schedule ตามที่ data ชี้
- ขยาย ICP coverage ตามที่จำเป็น
- เพิ่ม PCT จุดใหม่ (ถ้าข้อมูลชี้)

---

## 🔒 Locked Decisions (ห้ามเปลี่ยน — ถ้าจะเปลี่ยน ต้องประชุมใหม่)

| ตัดสินใจ | เมื่อ | เหตุผล |
|---|---|---|
| PCT-01 พิกัด: 13.7463,100.5307 | confirmed 2 พ.ค. 2569 | ทางการ — ห้ามเปลี่ยน |
| PCT-02 พิกัด: 13.7508,100.5216 | confirmed 2 พ.ค. 2569 | ทางการ — ห้ามเปลี่ยน |
| เฉลิมพร = 2-0 ชุด 3 (ทำ 2 หน้าที่) ไม่มี 2-0 เสริม | confirmed 11 พ.ค. 2569 | จับคู่กับ Junior รันตามตาราง |
| FB Story format = 1080×1920 vertical | confirmed 11 พ.ค. 2569 | เริ่มใช้ทันที |
| ICP 8 นาย ยศครบ | confirmed 11 พ.ค. 2569 | ดู personnel_roster.md |
| 3 ชุด × 3 สัปดาห์ rotate | confirmed | จากการวิเคราะห์อัตรากำลัง |
| ICP Team 8 นาย แยกจากชุดสายตรวจ | confirmed 2026-04-30 | เพื่อ flex-response เชิงรุก |
| ICP duty 16:00–24:00 | confirmed | ช่วงเหตุพีค |
| C3I Dashboard 4 tabs | confirmed | ครอบคลุมการใช้งานหลัก |
| G0 = 2 กลุ่มเท่านั้น | confirmed | สอดคล้องคำจำแนกของ Sakchai |
| Brand palette = navy + gold (logo) | confirmed 2026-04-30 | ตาม logo ทางการ |
| ตารางเวร v4 = baseline | confirmed | Sakchai approve pattern |

---

## 📊 KPIs (ตัวชี้วัดความสำเร็จ — ต้องตามดู)

### Operational
- จำนวนเหตุที่พบ vs ไม่พบ — เปรียบเทียบ rate
- ระยะเวลา response (ค่าเฉลี่ย จากรับเหตุถึงถึงที่)
- การกระจายเหตุตาม phase / hour / area
- LINE patrol report submission rate (ครบทุกชุด/วันหรือไม่)

### Public Trust
- FB engagement (likes, comments, shares — ต่อโพสต์)
- จำนวนเหตุที่ประชาชนแจ้งเบาะแสมา (proxy ของ trust)

### AI Effectiveness
- จำนวน task ที่ AI ทำให้ Sakchai/หน่วย ต่อสัปดาห์
- คุณภาพ output (ปัญหาที่ QA จับได้ vs ผ่านโดยไม่จับ)
- เวลาที่ประหยัดได้ (estimated)

---

## 👥 Stakeholders

| Role | ชื่อ | บทบาทใน project |
|---|---|---|
| ผกก.สน. | พ.ต.อ.ศิริชาติ จันทร์พรมมา | Approver / Reviewer |
| **รอง ผกก.ป.** (Owner) | **พ.ต.ท.ศักดิ์ชัย อยู่รักษ์** | **Project Lead — Sakchai** |
| สวป. | พ.ต.ท.ทรงพล วอทอง / สมชาย / นิวัฒน์ / พงศ์วุฒิ | Operations / สั่งการสนาม |
| ICP Team | 8 นาย (ดู `pathumwan_personnel.md`) | Active response |
| ชุด 1, 2, 3 | 9 นายต่อชุด | Routine patrol |

---

## 🔗 Dependencies (สิ่งที่ต้องมีก่อน)

- ✓ logo สน.ปทุมวัน (ไฟล์ `06_สื่อ/logo/LOGO สน.png`)
- ✓ KML polygon ขอบเขตพื้นที่ (`05_ข้อมูล_C3I/`)
- ✓ Firebase project (`pathumwan-ops-default-rtdb`)
- ✓ GitHub repo (`syurak/pathumwan-ops`)
- ✓ FB page (facebook.com/pathumwanpolice)
- ✓ Google Apps Script + LINE Channel (LINE webhook)
- ⏳ MCP GitHub (ตอนนี้ Sakchai push เอง)
- ⏳ Frontend-design plugin (nice-to-have)

---

## 🚧 Open Questions / Pending Decisions

ลิสต์เรื่องที่ยังไม่ตัดสินใจ — Sakchai add เมื่อมีเรื่องใหม่:

1. **Daily post frequency** — Sakchai หา format/ภาพที่ถูกใจก่อน ยังไม่จบ (ไม่ชอบ design ปัจจุบัน)
2. **MCP GitHub** — ต้องการโดยด่วน (ย้ายไป IT_Dashboard)

---

## 🤖 AI Orchestration — Steve

**ผู้ช่วย AI ของ Sakchai = "Steve"** (ตั้งชื่อ 5 พ.ค. 2569)

Steve ทำหน้าที่ orchestrator — รับคำสั่ง / กระจายไปฝ่าย / cross-validate / รายงาน

### Cowork Session Architecture (10 พ.ค. 2569)

โปรเจคแบ่งเป็น 7 sessions — แต่ละ session = mental focus เดียว, Steve อยู่ทุกที่

| Session | Focus | Charter |
|---|---|---|
| 🎯 Steve_Command | Strategy + decisions | `08_Workflows/sessions/01_steve_command.md` |
| 💻 IT_Dashboard | Web + data (maintenance) | `08_Workflows/sessions/02_it_dashboard.md` |
| 👥 Personnel | HR & roster | `08_Workflows/sessions/03_personnel.md` |
| 📸 Content | PR & สื่อ | `08_Workflows/sessions/04_content.md` |
| 🛡️ Operations | Daily ops + QA | `08_Workflows/sessions/05_operations.md` |
| 📋 Reports | Official documents | `08_Workflows/sessions/06_reports.md` |
| 🚀 App_Development | PWA → Native (Phase B+) | `08_Workflows/sessions/07_app_development.md` |

ดู `08_Workflows/sessions/README.md` สำหรับ session map + boundary rules

### Workflows (08_Workflows/)

| Workflow | เมื่อใช้ |
|---|---|
| `01_session_start.md` | ทุก session ใหม่ |
| `02_daily_check.md` | สรุปผลปฏิบัติประจำวัน |
| `03_xls_pipeline.md` | XLS file detected — auto run pipeline |
| `04_content_production.md` | รูปจริงจาก จนท. → ภาพ PR |
| `05_session_end.md` | บันทึก + handoff |
| `cross_validation.md` | ตรวจข้ามฝ่ายก่อนรายงาน |
| `error_prevention.md` | 5-layer defense architecture |
| `app_foundation.md` | Data model สำหรับ app อนาคต |

ดู `08_Workflows/README.md` สำหรับ Steve's role + rules

---

## 🎯 Stability KPIs (ระบบนิ่ง = ภารกิจหลัก)

ตัวชี้วัดว่าระบบนิ่งจริง:

| KPI | Target | วัดอย่างไร |
|---|---|---|
| Sakchai catch error/สัปดาห์ | < 1 (ภายใน 6 เดือน) | log ใน feedback memory |
| AI rework ใน session ใหม่ | 0 ครั้ง | continuity check |
| Data inconsistency cross-source | 0 ครั้ง/เดือน | cross-validation log |
| Time from XLS upload → live | < 30 นาที | XLS pipeline timing |
| Time from photo → publish-ready | < 15 นาที | content pipeline timing |
| Memory ตรงกับ workspace | 100% | quarterly consolidate |
| Self-rated 9/10 ก่อนรายงาน | 100% | enforce ใน pathumwan-qa |

### Pressure Relief Targets

- Sakchai รบกวนน้อยที่สุดในงาน routine
- Auto-running pipelines (XLS, content, daily check)
- Decision logging — ไม่ rework
- Incident response < 5 นาทีจาก trigger

---

## 🚀 Future App Foundation

ระบบปัจจุบัน = data backbone ของ App ในอนาคต

**Vision:** จนท. ใช้ UI ใหม่ (App) แต่ data layer + validation logic เหมือนเดิม → ไม่ rework

ดู `08_Workflows/app_foundation.md` สำหรับ:
- Data model (PatrolReport, Mission, Incident schemas)
- API contract (Firebase REST)
- Migration path: LINE → App (Phase A → B → C)
- Features roadmap (MVP → Phase 4 cross-station)
- Technical debt ที่ต้องแก้ก่อน app

### Phase สู่ App (เสนอ — รอ Sakchai approve)

| Phase | เมื่อ | ทำอะไร |
|---|---|---|
| **A (ปัจจุบัน)** | พ.ค. 2569 — ก.ค. 2569 | Stabilize LINE + Firebase + Dashboard, fix technical debt |
| **B** | ส.ค. — ต.ค. 2569 | Build MVP app (login, submit, view), parallel LINE |
| **C** | พ.ย. 2569 — ก.พ. 2570 | App primary, LINE optional |
| **D** | 2570+ | Cross-station expansion (บก.น.6 → บช.น. → สตช.) |

---

## 🛠️ Maintenance & Cost Monitoring

ระบบทั้งหมดอยู่ใน **free tier** ตอนนี้ — เพื่อไม่ให้ surprise bill ในอนาคต:

**Setup ครั้งเดียว (Sakchai ทำ — 5 นาที):**
- เปิด `09_Maintenance/firebase_budget_alert.md` → ทำตาม
- เพิ่ม Google Calendar reminders ตาม `09_Maintenance/maintenance_schedule.md`

**Monthly check (3 นาที ทุกวันที่ 1):**
- `09_Maintenance/firebase_usage_check.py` (รัน Python)
- `09_Maintenance/line_quota_check.md` (manual ผ่าน LINE Manager)
- บันทึกใน `09_Maintenance/_usage_log.md`

**Yearly archive (1 ม.ค. ทุกปี):**
- `09_Maintenance/firebase_archive.py` — export records > 12 เดือนเป็น JSON+CSV ลง `05_ข้อมูล_C3I/archive/`

**Trigger-based (ทำเมื่อมีเหตุ):**
- Firebase usage > 70% → archive ทันที
- LINE push > 150/เดือน → วางแผน upgrade ($45/เดือน LINE Light)

ดู `09_Maintenance/maintenance_schedule.md` — ตารางครบ + checklist

---

## 📖 Related Files

| ไฟล์ | เนื้อหา |
|---|---|
| `CLAUDE.md` | กฎทำงานกับ AI |
| `index.html` | C3I Dashboard (main) |
| `04_Dashboard/` | Mirror + analysis scripts |
| `05_ข้อมูล_C3I/` | KML, ข้อมูลพื้นที่ |
| `06_สื่อ/` | PR templates + logo + design prompts |
| `01_SOP/` | คู่มือ + scripts |
| `skills/pathumwan-qa/` | ฝ่ายตรวจสอบ |
| `skills/pathumwan-personnel/` | ฝ่ายกำลังพล |
| `skills/pathumwan-it/` | ฝ่ายไอที/สถิติ |
| `skills/pathumwan-content/` | ฝ่าย Content/PR |
| `09_Maintenance/` | Cost monitoring + archive scripts |
| `08_Workflows/` | Steve's orchestration workflows + error prevention |

---

## วิธี update ไฟล์นี้

- เมื่อจบ phase / เริ่ม phase ใหม่ → แก้ "Current Phase" + เลื่อน Roadmap
- เมื่อมี decision สำคัญ → เพิ่มใน "Locked Decisions"
- เมื่อตัดสินใจเรื่องใน Open Questions → ย้ายเป็น Locked Decisions
- เมื่อมี deliverable เสร็จ → tick checkbox `[x]`
- AI session ใหม่ → อ่านไฟล์นี้เป็นข้อแรกๆ พร้อม CLAUDE.md
