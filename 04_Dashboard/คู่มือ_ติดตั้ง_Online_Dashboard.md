# คู่มือ ติดตั้ง Dashboard ออนไลน์
## สน.ปทุมวัน — C3I Operations Dashboard
**ระบบ:** Firebase Realtime Database + GitHub Pages  
**ค่าใช้จ่าย:** ฟรี 100% | ซิงค์ทุกเครื่องแบบ Real-time

---

## ภาพรวม

```
เครื่องที่ 1 (ห้อง OPS)  ──┐
เครื่องที่ 2 (มือถือ)     ──┤──► Firebase Database ──► อัพเดทอัตโนมัติทุกเครื่อง
เครื่องที่ 3 (รถสายตรวจ)  ──┘
```

ทุกเครื่องที่เปิด Dashboard จะเห็นข้อมูลภารกิจ **เดียวกัน** และ **อัพเดทอัตโนมัติ** เมื่อมีการเพิ่ม/ลบ

---

## ขั้นตอนที่ 1 — สมัคร Firebase (ฟรี)

1. เปิด **https://console.firebase.google.com**
2. Sign in ด้วย Google Account (Gmail ส่วนตัวก็ได้)
3. คลิก **"Create a project"** (หรือ "เพิ่มโปรเจกต์")
4. ตั้งชื่อโปรเจกต์: `pathumwan-ops` (หรือชื่ออะไรก็ได้)
5. ปิด Google Analytics → คลิก **"Create project"**
6. รอ 10-20 วินาที จนขึ้น **"Your new project is ready"**

---

## ขั้นตอนที่ 2 — เปิด Realtime Database

1. ในหน้า Firebase Console → แถบซ้าย → **"Build"** → **"Realtime Database"**
2. คลิก **"Create database"**
3. เลือก Location: **"Singapore (asia-southeast1)"** → Next
4. เลือก **"Start in test mode"** → Enable

   > ⚠️ Test mode อนุญาตให้ทุกคนเขียน/อ่านได้ 30 วัน — เหมาะสำหรับทดสอบ  
   > หลังจากนั้นให้อ่านส่วน "ความปลอดภัย" ด้านล่าง

5. รอจนได้หน้า Database URL ลักษณะนี้:
   ```
   https://pathumwan-ops-xxxxx-default-rtdb.asia-southeast1.firebasedatabase.app
   ```
   **คัดลอก URL นี้ไว้** (จะใช้ในขั้นตอนที่ 3)

---

## ขั้นตอนที่ 3 — เพิ่ม Web App และ Copy Config

1. ในหน้า Firebase Console → คลิกไอคอน ⚙️ (Project settings)
2. เลื่อนลงมาที่หัวข้อ **"Your apps"** → คลิกไอคอน **`</>`** (Web)
3. ตั้งชื่อ app: `pathumwan-dashboard`
4. **ไม่ต้องติ๊ก** Firebase Hosting → คลิก **"Register app"**
5. จะได้ Config block ลักษณะนี้:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "pathumwan-ops-xxxxx.firebaseapp.com",
  databaseURL: "https://pathumwan-ops-xxxxx-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "pathumwan-ops-xxxxx",
  storageBucket: "pathumwan-ops-xxxxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

6. **คัดลอกทั้ง block นี้ไว้**

---

## ขั้นตอนที่ 4 — แก้ไขไฟล์ Dashboard

เปิดไฟล์ `c3i_dashboard.html` ด้วย Notepad หรือ Text Editor ใดก็ได้

ค้นหาข้อความ:
```
PASTE_API_KEY_HERE
```

จะพบส่วน FIREBASE_CONFIG ที่ต้องแก้ไข:

**ก่อนแก้:**
```javascript
const FIREBASE_CONFIG = {
  apiKey:            "PASTE_API_KEY_HERE",
  authDomain:        "PASTE_PROJECT_ID.firebaseapp.com",
  databaseURL:       "https://PASTE_PROJECT_ID-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId:         "PASTE_PROJECT_ID",
  storageBucket:     "PASTE_PROJECT_ID.appspot.com",
  messagingSenderId: "PASTE_SENDER_ID",
  appId:             "PASTE_APP_ID"
};
```

**หลังแก้** (วางค่าจาก Firebase Config ที่ copy มา):
```javascript
const FIREBASE_CONFIG = {
  apiKey:            "AIzaSy...",
  authDomain:        "pathumwan-ops-xxxxx.firebaseapp.com",
  databaseURL:       "https://pathumwan-ops-xxxxx-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId:         "pathumwan-ops-xxxxx",
  storageBucket:     "pathumwan-ops-xxxxx.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123456789:web:abcdef"
};
```

**บันทึกไฟล์**

---

## ขั้นตอนที่ 5 — สมัคร GitHub และสร้าง Repository

1. เปิด **https://github.com** → คลิก **"Sign up"**
2. สมัครด้วย Email (ใช้ Gmail ได้)
3. หลังสมัครเสร็จ → คลิก **"New"** (หรือ "Create repository")
4. ตั้งค่า Repository:
   - Repository name: `pathumwan-ops`
   - Visibility: **Public** ✅ (จำเป็นสำหรับ GitHub Pages ฟรี)
   - ติ๊ก **"Add a README file"**
   - คลิก **"Create repository"**

---

## ขั้นตอนที่ 6 — อัพโหลดไฟล์ Dashboard

1. ในหน้า Repository → คลิก **"Add file"** → **"Upload files"**
2. ลากไฟล์ `c3i_dashboard.html` มาวาง (ไฟล์ที่แก้ไขในขั้นตอน 4 แล้ว)
3. เลื่อนลงล่าง → ช่อง Commit message พิมพ์: `Add dashboard`
4. คลิก **"Commit changes"**

---

## ขั้นตอนที่ 7 — เปิด GitHub Pages

1. ในหน้า Repository → คลิก **"Settings"** (แถบบนสุด)
2. เมนูซ้าย → **"Pages"**
3. ในส่วน "Branch" → เปลี่ยนจาก `None` เป็น `main` → คลิก **"Save"**
4. รอ 1-2 นาที
5. จะได้ URL ลักษณะนี้:
   ```
   https://[ชื่อ-github-ของคุณ].github.io/pathumwan-ops/c3i_dashboard.html
   ```

**คัดลอก URL นี้ → แชร์ให้ทีมงาน** ใช้ได้ทุกเครื่อง ทุก Browser

---

## ทดสอบระบบ Real-time

1. เปิด URL ในเครื่องที่ 1 (ห้อง OPS)
2. เปิด URL เดียวกันในเครื่องที่ 2 (มือถือ)
3. ในเครื่องที่ 1 → แถบ **"แจ้งภารกิจ"** → เพิ่มข้อความใหม่
4. **เครื่องที่ 2 จะอัพเดทอัตโนมัติภายใน 1-2 วินาที** โดยไม่ต้อง Refresh

---

## อัพเดทไฟล์ Dashboard (ในอนาคต)

เมื่อต้องการอัพเดทไฟล์ใหม่:
1. เปิด GitHub Repository → คลิกที่ไฟล์ `c3i_dashboard.html`
2. คลิกไอคอนดินสอ ✏️ (Edit) → หรือ
3. Upload ไฟล์ใหม่ทับไฟล์เดิม (Add file → Upload files)

---

## ความปลอดภัย (Security Rules)

หลังจาก 30 วัน Test mode หมดอายุ ให้อัพเดท Security Rules:

1. Firebase Console → Realtime Database → **"Rules"** tab
2. วางกฎนี้ (อนุญาตเฉพาะ read/write ใน path ที่กำหนด):

```json
{
  "rules": {
    "sn_pathumwan": {
      ".read": true,
      ".write": true
    }
  }
}
```

3. คลิก **"Publish"**

> 💡 หากต้องการป้องกันบุคคลภายนอก แนะนำให้ใช้ Firebase Authentication (แจ้งได้ถ้าต้องการ)

---

## สรุป Limits ของแผนฟรี (Spark Plan)

| รายการ | ขีดจำกัด | การใช้งานจริง |
|--------|---------|--------------|
| พื้นที่เก็บข้อมูล | 1 GB | ภารกิจ ~1,000 รายการ ≈ 1 MB |
| การเชื่อมต่อพร้อมกัน | 100 เครื่อง | เพียงพอสำหรับทีม |
| การส่งข้อมูล/เดือน | 10 GB | เกินยากมากสำหรับระบบนี้ |
| GitHub Pages | ไม่จำกัด | — |

**สรุป: ระบบนี้ใช้ได้ฟรีตลอด สำหรับขนาดสน.ปทุมวัน**

---

*จัดทำโดยระบบ Claude AI | สน.ปทุมวัน บก.น.6 บช.น. | เมษายน 2569*
