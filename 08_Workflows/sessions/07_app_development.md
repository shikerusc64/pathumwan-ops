# Session 07 — App_Development (PWA → Native)

## Purpose

Build new product — PWA → Native App สำหรับ จนท. สายตรวจ
Phase B-Lite → Phase C → Phase D ของ roadmap

ใช้ infrastructure เดียวกับ IT_Dashboard (Firebase, GitHub) แต่เป็น new product แยก mental mode

## What goes here ✅

- **PWA design** — UI/UX, wireframe, mockup, user flow
- **Tech stack decisions** — vanilla JS vs framework, library choice
- **Firebase Auth setup** — officer login, JWT, security rules
- **Service Worker** — offline mode, caching strategy
- **Push notification** — FCM setup, notification flow
- **Sprint planning** — feature priority, release plan
- **App testing** — manual/automated, officer trial feedback
- **App deployment** — hosting at `syurak.github.io/pathumwan-ops/app/`
- **Migration strategy** — LINE → PWA → Native (Phase A→B→C)
- **Native wrap (future)** — Capacitor/PWA Builder → Android/iOS
- **Cross-station expansion** — multi-tenant design (Phase D)

## What NOT here ❌

- Dashboard maintenance → IT_Dashboard
- XLS pipeline → IT_Dashboard
- Roster management → Personnel
- Photo PR → Content
- Daily ops monitoring → Operations
- Strategic roadmap decisions → Steve_Command

## Steve's role here

- **Product designer** — translate Sakchai's vision → UI mockup → spec
- **Sprint planner** — break down into deliverable chunks
- **Developer** — write HTML/CSS/JS, Firebase code, Service Worker
- **Tester** — manual test workflow + edge cases
- **Documenter** — keep spec + decisions in sync with code
- **Officer empath** — ทุก feature ถามตัวเอง "officer ใช้จริง = ง่ายขึ้นหรือเพิ่มภาระ?"

## Tools Steve ใช้

- Read/Write/Edit (HTML/CSS/JS files)
- bash (git, build tools, deploy)
- Firebase REST API
- WebFetch (test PWA on syurak.github.io)
- show_widget (preview UI mockups)

## Kickoff Message (paste เมื่อสร้าง session)

```
สวัสดี Steve นี่คือ session "App_Development"

ก่อนเริ่ม:
- อ่าน CLAUDE.md + 08_Workflows/sessions/07_app_development.md
- อ่าน 08_Workflows/pwa_migration.md (PWA roadmap)
- อ่าน 08_Workflows/app_foundation.md (data model + API contract)
- อ่าน 08_Workflows/technical_debt_register.md (สิ่งที่ต้องแก้ก่อน PWA)
- ดู skills/pathumwan-content/references/brand_palette.md (สี navy/gold)

สรุปสถานะ:
- Phase ปัจจุบัน (A — stabilize)
- Tech debt blockers (#1 officer name, #2 roster validation)
- พร้อมเริ่ม Phase B-Lite เมื่อไหร่
- เสนอ Sprint 1 (4 สัปดาห์แรก) — features + deliverables
```

## Quick-Start Commands

| Sakchai พูด | Steve เข้าใจ |
|---|---|
| "เริ่ม Sprint 1" | Plan + scaffolding code + Firebase setup |
| "ขอ mockup X" | render UI preview ผ่าน show_widget |
| "ทดสอบใน device" | Build → deploy → ส่ง URL |
| "Push notification flow" | Design notification flow + FCM setup |
| "Login flow" | Firebase Auth design + officer onboarding |
| "Officer feedback" | Capture + integrate → spec update |
| "Deploy MVP" | Build → deploy → Live URL → Sakchai test |

## Roadmap (จาก 08_Workflows/pwa_migration.md)

### Phase A — ปัจจุบัน (พ.ค. 2569)
- ทำใน IT_Dashboard + Steve_Command — **stabilize ก่อน build**
- Fix tech debt #1 + #2 (จาก technical_debt_register.md)
- ออกแบบ UI mockup (เริ่มใน session นี้เมื่อ Phase A เสร็จ)

### Phase B-Lite — มิ.ย.–ก.ค. 2569 (PWA MVP)
**Sprint 1 (4 สัปดาห์):**
- Login (Firebase Auth, email + password)
- Submit patrol report form (GPS auto, dropdown roster)
- View own reports (7 days history)
- Add to home screen prompt

**Sprint 2 (4 สัปดาห์):**
- Service Worker (offline form queue)
- Push notification (FCM)
- View team roster + ตารางเวร
- Real-time map ของ active patrols

### Phase B — ส.ค.–ก.ย. 2569
- Officer feedback collected
- Push notification ใน PWA → ลด dependency LINE
- Officer 50%+ ใช้ PWA

### Phase C — ต.ค.–ธ.ค. 2569
- PWA primary
- LINE optional fallback

### Phase D — 2570+
- Scale to other สน. ใน บก.น.6
- Cross-station incident sharing
- บก.น./บช.น./สตช. admin dashboard

## Authoritative Sources

| Data | Where |
|---|---|
| PWA roadmap | `08_Workflows/pwa_migration.md` |
| Data schema | `08_Workflows/app_foundation.md` |
| Brand palette | `skills/pathumwan-content/references/brand_palette.md` |
| Logo | `06_สื่อ/logo/LOGO สน.png` |
| Roster (for dropdown) | `memory/pathumwan_personnel.md` |
| Tech debt blockers | `08_Workflows/technical_debt_register.md` |
| Firebase URL | `https://pathumwan-ops-default-rtdb.asia-southeast1.firebasedatabase.app` |

## Output Structure (ใน workspace)

```
Pathumwan Ops plan/
├── app/                          ← root ของ PWA app (new)
│   ├── index.html               ← Login + main UI
│   ├── manifest.json            ← PWA manifest
│   ├── sw.js                    ← Service Worker
│   ├── css/style.css
│   ├── js/
│   │   ├── auth.js
│   │   ├── report-form.js
│   │   └── firebase-config.js
│   └── icons/                   ← PWA icons
└── 08_Workflows/sessions/07_app_development.md  ← this charter
```

App deploy ที่ `https://syurak.github.io/pathumwan-ops/app/` (sub-path)

## Officer Experience Principle (สำคัญที่สุด)

**"Officer ใช้ PWA = ง่ายเท่าหรือง่ายกว่า LINE"**

- เปิด app → 1 click ที่ home screen
- รายงาน → form 5 ช่อง (ไม่ต้องพิมพ์ template)
- GPS auto-fill
- Send → confirmation < 2 วินาที
- Total time per report: < 30 วินาที (เท่ากับ LINE)

ถ้า PWA ทำให้ช้าลง → ไม่ deploy → revert + redesign

## Sprint Process

ทุก sprint (4 สัปดาห์):

1. **Plan** — Sakchai approve features + deliverables
2. **Build** — Steve develop + show progress รายสัปดาห์
3. **Test** — Manual test ภายในก่อน → Sakchai test
4. **Deploy** — Live ที่ test URL
5. **Officer trial** — เลือก 3-5 จนท. ทดลอง 1 สัปดาห์
6. **Feedback** — สรุปจุดปรับ
7. **Refine** — ปรับตาม feedback → release v1.X
8. **Retro** — ใน Steve_Command session — ตัดสิน Sprint ถัดไป

## High-stakes

- **Deploy to production URL** — ต้อง Sakchai approve + officer trial sample ก่อน
- **Firebase Auth setup** — security rules ต้อง review + test
- **Migration LINE → PWA** — ห้ามฝืนบังคับ officer; parallel ดีกว่า force migration
- **Native wrap** — ต้อง budget + Play Store account; ตัดสินใจใน Steve_Command

## Sprint 1 Deliverables (เมื่อพร้อมเริ่ม)

ผมจะ propose Sprint 1 plan แรกเมื่อ Sakchai เปิด session นี้และพร้อมเริ่ม Phase B-Lite

แต่ Phase A ยังไม่เสร็จ — ต้อง:
- ✅ Tech debt #1 (officer name format) — รอ Sakchai approve Steve เริ่ม
- ✅ Tech debt #2 (roster validation) — รอ Sakchai approve Steve เริ่ม
- ⏳ Apps Script auto-send setup — รอ Sakchai setup
- ⏳ Daily Brief workflow test 1-2 สัปดาห์ — ดู stability

หลัง Phase A เสร็จ → เปิด App_Development session → Sprint 1 ลุยเลย
