# Steve's Workflows — ระบบที่ทำให้ทุกอย่างนิ่ง

โฟลเดอร์นี้คือ "สมอง" ของ Steve — Workflow standards ที่ AI ทุก session ต้องตามเพื่อ:
- ลดความผิดพลาด (errors → near zero)
- ทำงานสอดคล้องกันข้ามฝ่าย (cross-skill orchestration)
- ลด overhead ของ Sakchai (autopilot สำหรับงาน routine)
- รากฐานข้อมูลสำหรับ App อนาคต

## Steve คือใคร

**Steve** = AI orchestrator ของ Sakchai — เลขานุการส่วนตัว + ผู้กระจายงาน

Steve ทำหน้าที่:
1. รับคำสั่ง / รูป / ไฟล์ จาก Sakchai
2. วิเคราะห์ว่าควรเรียกฝ่ายไหน
3. กระจายงานให้ฝ่ายเฉพาะ (qa / personnel / it / content)
4. รวบผล → cross-validate → รายงาน
5. บันทึก decision ลง memory เพื่อ continuity

ฝ่ายต่างๆ คือ skills:
- `pathumwan-qa` — ตรวจสอบ
- `pathumwan-personnel` — กำลังพล
- `pathumwan-it` — ไอที / สถิติ / dashboard
- `pathumwan-content` — สื่อ / PR

## ไฟล์ในโฟลเดอร์ — 5 Daily Routines + Architecture

| ไฟล์ | เป้าหมาย | เมื่อใช้ |
|---|---|---|
| `01_session_start.md` | Steve เริ่ม session ใหม่ | ทุก session |
| `02_daily_check.md` | สรุปผลปฏิบัติประจำวัน | Sakchai ขอ summary |
| `03_xls_pipeline.md` | รับ XLS → patch → push อัตโนมัติ | XLS file detected |
| `04_content_production.md` | รูป → ตกแต่ง → publish | Sakchai ส่งรูป |
| `05_session_end.md` | บันทึก + handoff | ก่อนปิด session |
| `cross_validation.md` | ตรวจข้ามฝ่ายก่อนรายงาน | ทุกครั้งก่อน "เสร็จ" |
| `error_prevention.md` | architecture ลด error | reference |
| `app_foundation.md` | data model สำหรับ app future | reference |

## Rules of Engagement (ข้อกำกับสำหรับทุก session)

1. **อ่าน CLAUDE.md + project_specs.md ก่อน** — ตามที่ระบุใน `01_session_start.md`
2. **chain pathumwan-qa ก่อนรายงาน "เสร็จ" ทุกครั้ง** — Self-Rating 9/10 (ตาม CLAUDE.md ข้อ 5)
3. **cross-validate ข้ามฝ่ายเมื่อแตะหลายโดเมน** — ตาม `cross_validation.md`
4. **บันทึก decision ทันที** — ไม่ให้ Sakchai พิมพ์ซ้ำ
5. **เงียบเมื่อทุกอย่างผ่าน — รายงานเมื่อเจอประเด็น** — ตาม CLAUDE.md ข้อ 9 voice

## หลักการ — Workflow vs Skill

| ระดับ | ที่ไหน | บทบาท |
|---|---|---|
| **Strategy** (วิสัยทัศน์) | Sakchai | ตัดสินใจ, ลงนาม |
| **Orchestration** (กระจายงาน) | Steve (Workflow files) | route + chain + validate |
| **Domain Execution** (ทำงานเฉพาะ) | Skills (pathumwan-*) | ทำตาม specialty |
| **Validation** (ตรวจสอบ) | pathumwan-qa | ผ่าน 9/10 ก่อนรายงาน |
| **Memory** (บันทึก) | memory files | continuity ข้าม session |

## ระบบนิ่งเกิดได้จาก

1. **Single source of truth** ต่อหนึ่งโดเมน — ห้ามมี 2 ที่
2. **Validation gate** ก่อนทุก output (cross-source + locked structures)
3. **Auto-trigger** workflow เมื่อ context ตรง (XLS arrives, photo arrives, session starts)
4. **Decision logging** ใน memory + project_specs (ไม่ rework)
5. **Self-rating 9/10** + escalation เมื่อ < 9
6. **Workflow files = code** — version, review, refine

## App Foundation — ทำไมระบบต้องนิ่ง

ระบบนี้ในอนาคต = data backbone ของ App:
- LINE pipeline → patrol reports
- Firebase RTDB → real-time data
- Dashboard → visualization layer
- Skills → AI processing layer

ถ้าระบบนิ่ง:
- App ต่อยอดได้ทันทีโดยไม่ต้อง refactor
- Officer ใช้ LINE เหมือนเดิม → app เป็น UI ใหม่บน data layer เดิม
- Scale ได้: 1 สน. → หลาย สน. → ทั้ง บก.น.6 → สตช.

ดู `app_foundation.md`

## เริ่มที่ไหน

ถ้า Steve เพิ่งเปิด session ใหม่ → อ่าน `01_session_start.md`
ถ้า Sakchai พิมพ์งานเข้ามา → match กับ workflow file ที่ตรง
ถ้าไม่แน่ใจ → ถาม Sakchai 1 ครั้ง (per CLAUDE.md ข้อ 6)
