# Error Prevention Architecture

หลักการ: error เกิดจาก **gap ระหว่าง intent กับ execution** — ลด gap = ลด error

## 5 Layer Defense

```
┌──────────────────────────────────────────────┐
│ Layer 1: Single Source of Truth              │
│   → ค่าหนึ่งค่า อยู่ที่เดียว                    │
├──────────────────────────────────────────────┤
│ Layer 2: Locked Structures                   │
│   → โครงสร้างล็อคห้ามแตะ                       │
├──────────────────────────────────────────────┤
│ Layer 3: Cross-Validation                    │
│   → ทุก output ผ่านการ check ข้ามฝ่าย         │
├──────────────────────────────────────────────┤
│ Layer 4: QA Self-Rating                      │
│   → ก่อนรายงาน Self-Rate 9/10 ขั้นต่ำ          │
├──────────────────────────────────────────────┤
│ Layer 5: Sakchai Approval (high-stakes)     │
│   → push / locked structure / ค่าใหม่         │
└──────────────────────────────────────────────┘
```

## Layer 1 — Single Source of Truth

| Domain | Authoritative source |
|---|---|
| Coordinates | `skills/pathumwan-qa/references/locked_values.md` |
| Personnel | `memory/pathumwan_personnel.md` |
| Dashboard structure | `memory/dashboard_c3i_structure.md` |
| Brand identity | `skills/pathumwan-content/references/brand_palette.md` |
| Workflow rules | `CLAUDE.md` |
| Project status | `project_specs.md` |
| Workspace files | actual file content (not memory snapshot) |

**Rule:** ถ้ามีค่าใน 2 ที่ ต้องเลือก 1 ที่เป็น authority + อีกที่ reference back

## Layer 2 — Locked Structures

| Structure | Locked since | Where documented |
|---|---|---|
| C3I Dashboard 4 tabs | (initial) | CLAUDE.md + memory dashboard |
| ICP 16:00–24:00 | (initial) | CLAUDE.md |
| ตารางเวร v4 | (initial) | feedback_roster_pattern.md |
| 3 ชุด × 3 สัปดาห์ rotate | (initial) | project_pathumwan_patrol.md |
| G0 = 2 กลุ่ม | (initial) | feedback_g0_classification.md |
| Brand navy + gold | 2026-04-30 | brand_palette.md + locked_values |
| PCT-00, PCT-04 พิกัด | 2026-04-30 | locked_values.md |
| Phase Distribution structure | 2026-05-01 | dashboard_c3i_structure.md |
| Photo frame 3 templates | 2026-05-01 | template_catalog.md |

**Rule:** ถ้าจะแก้ → ต้อง confirm Sakchai (per CLAUDE.md ข้อ 6 high-stakes)

## Layer 3 — Cross-Validation

ดู `cross_validation.md` ละเอียด

**Rule:** ทุก output ที่ span > 1 โดเมน ต้องผ่าน 4 คำถาม:
1. Source check
2. Consistency check
3. Locked check
4. Authority check

## Layer 4 — QA Self-Rating 9/10

ดู `pathumwan-qa/SKILL.md` Self-Rating section

**Rule:** Self-rate < 9 → ห้ามรายงาน "เสร็จ" → ปรับก่อน

## Layer 5 — Sakchai Approval

ดู CLAUDE.md ข้อ 6 — high-stakes exceptions

**Rule:** push GitHub / publish FB / locked structure changes / ค่าทางการที่ไม่มี = ต้อง confirm 1 ครั้ง

## Common Error Patterns + Defense

### Pattern 1: Stale value in 2nd source

**สาเหตุ:** Update authority แต่ลืม update reference (เช่น memory)
**Defense:** Layer 3 — quarterly memory consolidation
**Detection:** consolidate-memory skill flag stale

### Pattern 2: Forgot recompute downstream value

**สาเหตุ:** เปลี่ยน input แต่ derived value ยังเก่า (เช่น phase หลัง XLS update)
**Defense:** Layer 3 — `03_xls_pipeline.md` ระบุ Phase recompute เป็น Step 4 ที่บังคับ
**Detection:** verify_data.py + cross-check sums

### Pattern 3: AI estimate ทับค่าทางการ

**สาเหตุ:** AI ไม่ทราบมีค่าทางการ → ทำใหม่
**Defense:** Layer 1 — locked_values.md
**Detection:** verify_data.py near-miss patterns

### Pattern 4: ใช้คำ jargon ใน public content

**สาเหตุ:** AI ลืมว่า audience = ประชาชน
**Defense:** Layer 4 — pathumwan-content QA includes language check
**Detection:** style_library.md anti-pattern list

### Pattern 5: Truncate file หลัง edit

**สาเหตุ:** Edit tool / write timing issue / file corruption
**Defense:** Layer 4 — verify_html.sh ตรวจ `</html>` ทุกครั้ง
**Detection:** size diff vs expected, missing closing tags

### Pattern 6: Out-of-sync mirror (root vs 04_Dashboard)

**สาเหตุ:** Edit one not the other
**Defense:** Layer 3 — `03_xls_pipeline.md` Step 6 บังคับ sync
**Detection:** `diff index.html 04_Dashboard/index.html` empty

### Pattern 7: Hardcoded insight / label not updated

**สาเหตุ:** Update data แต่ลืม update text ที่อ้างอิง
**Defense:** Layer 3 — XLS pipeline patch list ระบุ insight + button
**Detection:** grep ค่าเก่าที่ replaced

## Recovery Protocol (เมื่อ error ผ่าน defense)

1. **ยอมรับเร็ว** — Sakchai ระบุ → ยอมรับ "พบ จริง"
2. **Trace กลับ** — error ผ่าน Layer ไหน ทำไมผ่าน?
3. **Fix at root** — แก้ที่ Layer นั้น (ไม่ใช่แค่ symptom)
4. **Document** — log ใน feedback_*.md เพื่อไม่ซ้ำ
5. **Update workflow** — เพิ่ม check ที่ Layer ที่ fail ใน `08_Workflows/*`

## Continuous Improvement

ทุก 3 เดือน:
- Review `feedback_*.md` ใน memory
- Update Common Error Patterns ในไฟล์นี้
- Sharpen Layer 3 (cross-validation) ของ workflow ที่ error เกิดบ่อย

## หลักการ — Errors เป็น Signal

Error ที่ Sakchai จับได้ = signal ว่า defense layer มี gap
- ห้าม defensive ("ไม่ใช่ความผิดผม")
- ห้าม dismissive ("เคสพิเศษ ไม่เกิดอีก")
- ต้อง: ขอบคุณ + Trace + Fix at root + Document

**Goal:** ภายใน 6 เดือน — Sakchai catch error ของ AI < 1 ครั้ง/สัปดาห์
