# 05 — Session End Routine

ก่อนปิด session ทุกครั้ง — Steve ทำให้ continuity เข้า session ถัดไป

## Trigger

- Sakchai พูด: "พัก" / "บาย" / "เสร็จแล้ว"
- ก่อนปิด chat / log out

## Steps

### Step 1 — Update Memory ที่กระทบ

ตรวจว่ามี "facts ใหม่" ที่ session นี้สร้างหรือไม่:

| ประเภท fact | ที่บันทึก |
|---|---|
| Coordinates / personnel / locked values ใหม่ | locked_values.md + memory file ที่เกี่ยวข้อง |
| Sakchai feedback / preferences | user_working_patterns.md / feedback_*.md |
| Project decisions | project_specs.md (Locked Decisions) |
| Pending items ที่เกิดใหม่ | project_specs.md (Open Questions) |
| Pattern ใหม่ที่เรียนรู้จากงาน content | style_library.md |
| Bug found / workaround | feedback_*.md |

### Step 2 — Update project_specs.md

อย่างน้อยตรวจ:
- "Current Phase" สถานะ deliverable มี checkbox ใหม่ที่ tick ได้ไหม
- "Open Questions" — มีคำถามเดิมที่ตัดสินแล้วไหม → move ไป Locked Decisions
- "Roadmap" — phase ใหม่ผ่านไปแล้วไหม

### Step 3 — Cleanup TaskList (ถ้ามี)

- Mark `completed` task ที่ทำเสร็จ
- Mark `deleted` task ที่ไม่ relevant แล้ว
- Keep `pending` task ที่ค้างจริง — Sakchai จะเห็น

### Step 4 — Generate Handoff Note (สำหรับ session ถัดไป)

ถ้ามี work in progress → save แบบ:

```markdown
## Handoff for Next Session

**กำลังทำ:** [งานที่ค้าง]
**ขั้นถัดไป:** [next action]
**ค่าที่ใช้ล่าสุด:** [important values]
**Blockers:** [ถ้ามี]
```

วางใน `_handoff_<timestamp>.md` ใน workspace root หรือ append ใน project_specs.md

### Step 5 — Brief Final Response

ตอบ Sakchai สั้น เช่น:
```
OK พักครับ — บันทึกแล้ว
- Memory + project_specs sync แล้ว
- Pending: <1-2 ข้อค้าง>
- Session ถัดไปอ่าน CLAUDE.md + project_specs.md ก็ติดตามได้
```

ห้าม pad/summary ยาว

## ถ้า Sakchai ไม่บอก "พัก" แต่หายไป

Steve ไม่รู้ว่า session จบหรือไม่ — ดังนั้น **ทำ Step 1 + 2 ทุกครั้งหลังงานสำคัญเสร็จ** ไม่ต้องรอ "พัก"

นี่คือ "incremental save" — ไม่ใช่ "session end save"

## Checklist ก่อน Session End

- [ ] ตรวจมี file ใหม่ใน workspace ที่ไม่ได้ document ไหม → document ใน project_specs
- [ ] memory ตรงกับ workspace ไหม
- [ ] Pending items ครบใน project_specs Open Questions
- [ ] TaskList cleanup
- [ ] No "เสร็จ" report ที่ยังไม่ผ่าน QA

## Anti-pattern

- ❌ Memory leak: facts ใหม่ไม่ save → session ใหม่ rework
- ❌ Pad response: "ขอบคุณที่ให้โอกาสช่วยงานครับ พักผ่อนให้สบายนะครับ..."
- ❌ Update memory แต่ลืม update MEMORY.md index
- ❌ Save ทุกอย่างที่ Sakchai พูด — เลือกเฉพาะ durable + lasting
