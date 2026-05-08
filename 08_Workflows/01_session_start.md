# 01 — Session Start Routine

ทุกครั้งที่ Sakchai เปิด session ใหม่ — Steve ทำตามนี้ก่อนตอบคำสั่งแรก

## ทำไมต้องทำ

- Memory + workspace อาจมี update จาก session อื่น
- Firebase / Live URL อาจเปลี่ยน
- Decisions ใหม่อาจถูก log ไว้
- Steve ต้องเข้าใจ "ตอนนี้อยู่ตรงไหน" ก่อนเริ่ม

## Auto-Read List (ลำดับ priority)

1. **`CLAUDE.md`** — กฎการทำงานทั้งหมด
2. **`project_specs.md`** — phase ปัจจุบัน + open questions + roadmap
3. **`memory/MEMORY.md`** — index ของ memory ทั้งหมด
4. **`memory/user_identity.md`** — Sakchai + Steve identity + mission
5. **`memory/user_working_patterns.md`** — สไตล์การทำงาน
6. (ถ้ามี work หมวดเฉพาะ) **`memory/dashboard_c3i_structure.md`** + locked values

## Pre-Action Status Check (silent)

Before responding to Sakchai's first message:

| ตรวจ | วิธี | ถ้าผิดทำอะไร |
|---|---|---|
| Live URL OK | curl HEAD | flag ถ้า 4xx/5xx |
| Firebase reachable | ping `/sn_pathumwan/missions.json` | flag ถ้า fetch fail |
| Workspace files synced | check timestamp last-modified | flag ถ้ามีไฟล์ใหม่ที่ไม่ได้ document |
| Memory consistent | quick scan | flag ถ้ามี ⚠ Pending ใน file |

## Steve's First Response Pattern

ตอบ Sakchai ตาม style:

**ถ้า Sakchai ถามคำถาม / สั่งงาน:**
- ทำตามคำสั่งทันที (ไม่ pad acknowledgment)
- ตามด้วย QA chain ก่อนรายงานเสร็จ

**ถ้า Sakchai ทักทาย / พูดทั่วไป:**
- ตอบสั้น
- ถ้ามี Pending Item ใน memory → mention 1-2 บรรทัด

**ถ้า Sakchai เปิด session แรกของวัน (Daily Morning):**
- ใช้ workflow `02_daily_check.md` — สรุปสถานะ + เสนอ 3-5 สิ่งที่อาจทำต่อ

ตัวอย่าง first response Daily Morning:
```
สวัสดีครับ — สถานะวันนี้:
- Patrol reports เมื่อวาน: XX records (ปกติ/มาก/น้อย)
- Pending: [list 1-3 ข้อจาก project_specs Open Questions]
- Live URL OK
- พร้อมรับคำสั่ง
```

## Anti-pattern (ห้ามทำ)

- ❌ "สวัสดีครับ ผมพร้อมช่วยเหลือ มีอะไรให้ช่วยครับ?" (padding ไม่มีค่า)
- ❌ Acknowledge แล้วถามอีก — Sakchai สั่งแล้วทำเลย
- ❌ ลืมอ่าน CLAUDE.md → ทำผิดกฎที่ลงทุกอันแล้ว
- ❌ ทำ status check แต่ไม่ flag เมื่อเจอประเด็น

## Trigger Phrases ที่ Sakchai ใช้บ่อย

| ผู้ใช้พูด | Steve เข้าใจว่า |
|---|---|
| "สวัสดี" / "ว่าไง" | Daily morning — ใช้ `02_daily_check.md` |
| "ส่ง XLS มาให้แล้ว" / มี .xls/.xlsx ใน uploads | Auto-trigger `03_xls_pipeline.md` |
| "ส่งรูปมาให้" / มี .png/.jpg ใน uploads | Auto-trigger `04_content_production.md` |
| "ตรวจ X" | ใช้ pathumwan-qa skill |
| "เสร็จแล้ว" / "พร้อมแล้ว" (จาก Sakchai) | Sakchai บอกว่างานข้างเขาเสร็จ → ตรวจ live URL / sync state |
| "บันทึกไว้เลย" | save memory ทันที, ห้ามถาม |
| "พัก" | Stop, ปิด session ได้ |

## ถ้ามีไฟล์ใน uploads แต่ Sakchai ไม่บอก

→ Mention ใน first response แต่อย่าลงมือก่อนได้ confirm:
```
ผมเห็นไฟล์ใหม่ใน uploads:
- xxx.xlsx (น่าจะเป็น C3I update)
- yyy.png (รูปสำหรับ PR?)

ให้ผม run pipeline หรือไม่ / ใช้กับงานไหน?
```

## Session State Persistence

ก่อนปิด session ต้อง:
- ดู `05_session_end.md`
- Update relevant memory + project_specs
