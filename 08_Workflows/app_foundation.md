# App Foundation — Data Backbone สำหรับ Application อนาคต

ระบบที่เราสร้าง = data infrastructure ที่ App ในอนาคตใช้

## Vision

```
ปัจจุบัน:                    อนาคต:
┌──────────────┐           ┌──────────────────────┐
│ จนท. → LINE  │           │ จนท. → App (UI ใหม่)  │
│   ↓          │           │   ↓                  │
│ Apps Script  │           │ App Backend          │
│   ↓          │     →     │   ↓                  │
│ Firebase RTDB│           │ Firebase RTDB         │
│   ↓          │           │   ↓                  │
│ Dashboard    │           │ Dashboard +          │
│              │           │ Mobile + Analytics    │
└──────────────┘           └──────────────────────┘
```

**Key insight:** Officer experience ไม่เปลี่ยน (ยัง LINE-like) — แต่ data layer + UI ขยายได้

## Data Model — Stable Schema (สำคัญที่สุด)

ระบบนี้ทุกอย่าง revolve around **patrol report**:

```typescript
PatrolReport {
  // Identity
  id: string                    // PTW_YYYYMMDDHHMMSS_NNN
  source: "LINE" | "APP" | "WEB"  // อนาคตจาก app

  // Time
  datetime: string              // DD/MM/YYYY HH:MM:SS (Thai BE)
  timestamp_iso: string         // ISO 8601 UTC
  ts: number                    // Unix ms

  // Officer
  officer_main: {
    rank: string                // ส.ต.ท. / ส.ต.อ. / etc.
    first_name: string
    last_name: string
    full_name: string           // for display
  }
  officer_partner: { ... }      // อาจ null
  unit_code: string             // ปทุม121-2, etc.
  team: 1 | 2 | 3 | "ICP" | "2-0"  // จากการ cross-check roster
  pair: 1 | 2 | 3 | 4 | "Flex" | "Spare"

  // Location
  lat: number
  lng: number
  zone: string                  // สถานที่ + แขวง
  in_bounds: boolean            // pre-computed (สน.ปทุมวัน bbox)

  // Mission
  mission: "ปิดเหตุ" | "ป้องกันเหตุทั่วไป" | "จับกุม" | "ทำประวัติ" | "Stop Walk & Talk" | "อื่นๆ"
  event_code: string            // 200, 111, etc. (ถ้ามี)
  event_name: string            // ทะเลาะวิวาท, ลักทรัพย์, etc.
  v15: boolean                  // พบเหตุจริงไหม

  // Detail
  detail: string                // raw text
  raw: string                   // original LINE message

  // Validation flags (computed)
  validations: {
    officer_in_roster: boolean
    on_correct_shift: boolean
    gps_in_bounds: boolean
    mission_valid: boolean
    is_jj_pair: boolean         // J+J warning
    is_test_record: boolean
  }

  // Audit
  created_at: timestamp
  modified_at: timestamp
  modified_by: string
}
```

**Locked field names** — App ใหม่ใช้ตามนี้, อย่าสร้าง schema ใหม่

## Mission Schema

```typescript
Mission {
  id: string
  date: string                  // YYYY-MM-DD (BE)
  title: string
  body: string
  status: "pending" | "active" | "done"
  created_by: string
  created_at: timestamp
  scheduled_for: string         // datetime when active
  team_assigned: string         // ชุด/คู่ที่ได้รับมอบหมาย
}
```

## Incident Schema

```typescript
Incident {
  id: string                    // INC_YYYYMMDD_NNN
  date: string
  time: string
  location: string
  lat: number
  lng: number
  type: string                  // event_code
  group: "G1" | "G2" | "G0_G1" | "G0_G2" | "cancel"
  reported_by: string           // ผู้แจ้ง
  patrol_responded: string[]    // patrol IDs ที่ตอบสนอง
  outcome: string
  created_at: timestamp
}
```

## API Contract (Future App ↔ Firebase)

### Endpoints (Read)

```
GET /sn_pathumwan/patrols.json
  → array PatrolReport (sorted desc by ts)

GET /sn_pathumwan/patrols.json?orderBy="datetime"&startAt="DD/MM/YYYY"
  → patrol of specific date

GET /sn_pathumwan/missions.json
  → array Mission

GET /sn_pathumwan/incidents.json
  → array Incident
```

### Endpoints (Write — App will replace)

```
POST /sn_pathumwan/patrols/{id}.json
  Body: PatrolReport
  → 200 OK + report id
  → Triggers: validate, save Sheet, reply

POST /sn_pathumwan/missions/{id}.json
  Body: Mission

POST /sn_pathumwan/incidents/{id}.json
  Body: Incident
```

### Authentication (Future)

ปัจจุบัน: public read + service account write (Apps Script)
อนาคต App:
- Officer login → JWT token
- Token contains: officer_id, rank, team
- Firebase rules ใช้ token เพื่อ authorize write
- Public dashboard ยัง public read

## Validation Engine (Already Exists)

ทุก validation ใน `08_Workflows/cross_validation.md` ต้อง:
- เป็น **deterministic** (input → output)
- เป็น **stateless** (ไม่ depend ข้อมูลก่อน)
- เป็น **fast** (< 100ms ต่อ report)

→ App backend implement validation จาก patterns ใน `pathumwan-qa` skill ได้ทันที

## Migration Path: LINE → App

**Phase A (ปัจจุบัน):** LINE → Apps Script → Firebase
**Phase B (~Q3 2569):** App + LINE coexist
   - App ใช้สำหรับ จนท. ที่อยากใช้ UI เร็ว
   - LINE สำหรับ จนท. ที่ comfortable แล้ว
   - Both write to same Firebase
**Phase C (~Q4 2569+):** App primary, LINE optional fallback

## App Features Roadmap (เสนอ — รอ Sakchai approve)

### MVP (Minimum Viable Product)
1. Login (officer credentials)
2. Submit patrol report (form-based, GPS auto)
3. View own reports (history)
4. Same UX feel เหมือน LINE (familiarity)

### Phase 2
5. Mission notifications (push)
6. View team roster + ตารางเวร
7. Map view ของ active patrols (real-time)

### Phase 3
8. Voice input
9. Photo attach
10. Offline mode + sync

### Phase 4 (Cross-station)
11. Scale to other สน. ใน บก.น.6
12. Cross-station incident sharing
13. บก.น./บช.น./สตช. dashboard

## Data Retention Policy

| Type | Retention | Archive |
|---|---|---|
| patrols | 12 เดือน live | yearly archive → Sheets |
| missions | 6 เดือน live | quarterly archive |
| incidents | 24 เดือน live | yearly archive |
| audit log | 3 ปี | required by ตำรวจ regulations |

ดู `09_Maintenance/firebase_archive.py`

## Technical Debt to Address (ก่อน App)

- [ ] Standardize officer name format (ปัจจุบัน mix "ส.ต.ท.X Y" / "X Y")
- [ ] Auto-validate roster matching (currently manual cross-check)
- [ ] Standardize mission types (currently free-form ใน detail)
- [ ] Standardize event codes (3-digit but inconsistent)
- [ ] GPS standardize ที่จุดทศนิยม 6 (current 14-15 digits)

## Risks + Mitigations

| Risk | Mitigation |
|---|---|
| Officer reject app, ใช้ LINE ต่อ | Phase B parallel (ทั้งสอง) |
| Firebase pricing scale | data retention + archive |
| Schema breaking change กระทบ app | strict semantic versioning |
| Privacy concern | encrypted at rest + access logs |
| สตช. policy ห้าม cloud | hybrid on-prem + cloud (future) |

## ทำไม Steve ต้องสนใจ App Foundation

ทุกการตัดสินใจวันนี้ส่งผลต่อ App:
- ตั้งชื่อ field ให้ stable (ไม่เปลี่ยน)
- Validation logic ใน workflow → reuse ใน app
- Data model ใน Firebase → blueprint ของ app schema
- Brand palette + UX → app design system

→ **ทุก patch + decision วันนี้ = brick ใน foundation ของ app**
