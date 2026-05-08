# PWA Migration Plan — เร่ง Phase B

PWA = Progressive Web App = web app ที่ติดตั้งบนมือถือเหมือน app แต่ไม่ต้องผ่าน Play/App Store

## ทำไม PWA ก่อน Native App

| มิติ | LINE bot ปัจจุบัน | PWA | Native App |
|---|---|---|---|
| Time to build | — | **4–6 สัปดาห์** | 4–6 เดือน |
| Cost | ฟรี | **ฟรี** | $25 Google Play + ค่าทำ |
| Update | ไม่มี (ต้องเปลี่ยน LINE bot) | **Live update ทุกครั้ง** | ผ่าน store review |
| ทำงาน offline | ไม่ | **ได้** (Service Worker) | ได้ |
| GPS auto | ผ่าน LINE | **HTML5 Geolocation API** | Native API |
| Notification | LINE push | **Web Push (limited iOS)** | Native push |
| **ข้ามแพลตฟอร์ม** | LINE only | **iOS + Android + Desktop** | แต่ละ platform แยก |
| **ใครคุม** | LINE Corp | **เราเอง 100%** | Apple/Google review |
| Officer learning curve | LINE = familiar | **เหมือน website** (cuxx) | App ใหม่ที่ต้อง install |

## ความเสี่ยงของ LINE webhook ปัจจุบัน

- LINE Messaging API นโยบายเปลี่ยน → flow break (พบใน 2566 มีการเปลี่ยน webhook signing)
- LINE Corp เป็นเจ้าของ user data → privacy concern เมื่อ scale
- Free tier limit (200 push/เดือน) → ขยายงาน ปชส. ไม่ได้
- Apps Script quota (6,000 exec/วัน) → ขยายเจ้าหน้าที่หลายร้อยคนไม่ได้

→ **PWA = ถนนปลอดภัยกว่า** สำหรับ scale ระยะยาว

## What officer experience จะเป็นอย่างไร

```
LINE flow ปัจจุบัน:
  เปิด LINE → หาห้อง สน.ปทุมวัน → พิมพ์ "📋 รายงานผลการปฏิบัติ ..." → ส่ง

PWA flow ใหม่ (เป้าหมาย):
  เปิด App ที่ home screen → กด "+ รายงาน" → form auto-fill GPS+เวลา 
  → เลือกชุด/คู่ตรวจ (จาก dropdown roster) → เลือก mission type 
  → เพิ่มรายละเอียด → กด ส่ง

Same time investment (~30 วินาที/รายงาน)
ข้อมูลที่ได้ structured กว่า → ลด typo → AI process ง่ายกว่า
```

## Tech Stack ที่เสนอ

ใช้ stack ที่เรามีอยู่แล้ว — ไม่เพิ่ม dependency:

| Layer | Tech | เหตุผล |
|---|---|---|
| Frontend | HTML + CSS + Vanilla JS | เหมือน dashboard (familiar) |
| Hosting | GitHub Pages | ฟรี + เรา deploy แล้ว |
| Backend | Firebase Realtime Database | ที่ใช้อยู่ |
| Auth | Firebase Auth (email + password) | ฟรี + secure |
| GPS | HTML5 Geolocation API | browser native |
| Service Worker | Workbox library | offline + cache |
| Notification | Firebase Cloud Messaging (FCM) | ฟรี + ครอบคลุม |

**ไม่ใช้:** React/Vue/Angular (overkill สำหรับ form 5 ช่อง)

## MVP Features (Sprint 1 — 4 สัปดาห์)

```
✅ Login (Firebase Auth)
   → Email + password (ผบ.ตั้งให้แต่ละคน)
   → Auto-detect officer info จาก roster
✅ Form: รายงานผลการปฏิบัติ
   → Date/time auto
   → GPS auto (HTML5)
   → ชุด/คู่ตรวจ dropdown (จาก Firebase)
   → Mission type radio (6 types fixed)
   → Detail textarea
   → ว.15 checkbox
✅ Submit → Firebase /sn_pathumwan/patrols
✅ History: ดู report ของตัวเอง 7 วันล่าสุด
✅ Add to home screen prompt (PWA install)
```

## Sprint 2 — 4 สัปดาห์ต่อมา

```
✅ Service Worker — offline form (queue ไว้ส่งเมื่อกลับ online)
✅ Push notification (FCM) — แจ้งเตือนภารกิจ + reminder
✅ View team roster + ตารางเวร
✅ Real-time map ของ active patrols
✅ Profile page — สถิติส่วนตัว
```

## Sprint 3+ (Post-MVP)

```
⏳ Voice input (Web Speech API)
⏳ Photo attach (กล้องในมือถือ)
⏳ Multi-station support
⏳ Admin panel สำหรับ ผบ.
```

## Migration Plan (ปลอดภัย — ไม่ break ปัจจุบัน)

### Phase A — ปัจจุบัน (พ.ค. 2569)
- LINE webhook + Firebase **คงที่**
- Tech debt cleanup (#1 + #2 จาก app_foundation.md)
- ออกแบบ PWA UI mockup (Sakchai approve ก่อน build)

### Phase B-Lite — มิ.ย.–ก.ค. 2569
- Build PWA MVP
- Deploy ที่ `https://syurak.github.io/pathumwan-ops/app/`
- **Run parallel กับ LINE** — both write same Firebase
- Officer ใช้ทางไหนก็ได้

### Phase B — ส.ค.–ก.ย. 2569
- Officer feedback collected
- Push notification ใน PWA (ลด dependency LINE)
- Officer 50%+ ใช้ PWA

### Phase C — ต.ค.–ธ.ค. 2569
- PWA primary
- LINE optional fallback
- เริ่มขยายไปอีก สน. (ถ้ามี request)

## Risks + Mitigations

| Risk | Probability | Mitigation |
|---|---|---|
| Officer reject PWA, ใช้ LINE ต่อ | กลาง | Phase B-Lite parallel — ไม่บังคับเลือก |
| Apple Safari จำกัด PWA features | สูง | iOS users add-to-home-screen ได้ — push limited but workable |
| Firebase Auth setup ยาก | ต่ำ | Sakchai ตั้งให้แต่ละคนแบบ batch — 1 ครั้งสำหรับทุกคน |
| Officer ลืม password | สูง | Reset link via email + แจ้ง สวป. |
| Network ไม่มีในจุดสายตรวจ | สูง | Offline mode (Service Worker queue) |
| GPS ไม่แม่น | กลาง | accept lat/lng แล้ว manual override + nearest known location |

## ขั้นตอนถัดไป (Sakchai approve แต่ละ checkpoint)

1. **Approve concept** — Sakchai เห็นด้วยกับ PWA approach? (รอบนี้)
2. **Approve scope** — MVP features ที่ list ด้านบนพอไหม / เพิ่ม / ลด?
3. **Approve UI mockup** — ผมออกแบบ wireframe / mockup ก่อน build
4. **Approve sprint plan** — start date + deliverable timeline
5. **Build MVP** — Sprint 1 กับ Steve

ผมพร้อมเริ่ม **Step 3 (UI mockup)** ทันทีที่ Sakchai approve concept
