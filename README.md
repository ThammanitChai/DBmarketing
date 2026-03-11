# CRM Ultimate Firebase

โปรเจกต์นี้เป็นตัวอย่างระบบ CRM แบบ Full Function สำหรับเปิดใน VS Code แล้วพัฒนาต่อได้ทันที โดยมีฟีเจอร์หลักดังนี้

- Login / Register ด้วย Firebase Authentication
- เก็บข้อมูลพนักงานใน Firestore พร้อม role (`admin`, `employee`)
- Customer Management: เพิ่ม, แก้ไข, ค้นหา, ลบตามสิทธิ์
- Auto Generate Customer ID
- Upload รูปภาพร้านค้า และไฟล์แนบหลายไฟล์ด้วย Firebase Storage
- Google Map URL + แสดงผลแบบ Embed
- Customer History อัตโนมัติทุกครั้งที่มีการเพิ่ม/แก้ไข/ลบ/เพิ่ม Call Log
- Call Log ต่อรายลูกค้า
- Notifications อัตโนมัติในระบบ
- Dashboard Graph ด้วย Chart.js
- Responsive Mobile ด้วย Bootstrap 5
- Email Notification ผ่าน Firebase Cloud Functions + Resend

## ฟีเจอร์ที่อ้างอิงจากไฟล์ PDF ที่แนบมา

ในไฟล์ JUBILI มีการระบุถึงการบันทึกกิจกรรม, To-do/ติดตามงาน, ฐานข้อมูลลูกค้า, Dashboard ผู้บริหาร, รายงานแบบ real time, sales pipeline และการคาดการณ์ยอดขาย fileciteturn1file0L1-L10 fileciteturn1file1L1-L5 ระบบตัวอย่างนี้จึงครอบคลุมส่วนสำคัญที่คุณขอเพิ่ม ได้แก่ Dashboard Graph, Customer History, Call Log, File Upload, Google Map Embed, Email Notification และ Responsive Mobile โดยออกแบบให้ต่อยอดเป็น CRM เต็มระบบได้

## โครงสร้างฐานข้อมูลแนะนำ

### collection: `users`
```json
{
  "employeeCode": "EMP-1719999999999",
  "fullName": "สมชาย ใจดี",
  "department": "Sales",
  "username": "sales01",
  "usernameLower": "sales01",
  "email": "sales01@example.com",
  "phone": "0812345678",
  "role": "employee",
  "status": "active"
}
```

### collection: `customers`
```json
{
  "customerId": "CUS-20260311-1234",
  "companyName": "ABC Company",
  "status": "active",
  "primaryContact": "คุณเอ",
  "secondaryContact": "คุณบี 08x-xxx-xxxx",
  "mapUrl": "https://maps.google.com/...",
  "notes": "ลูกค้าสำคัญ",
  "storeImage": {
    "name": "store.jpg",
    "path": "customers/abc-company/store/...",
    "url": "https://..."
  },
  "gallery": [
    {
      "name": "doc.pdf",
      "path": "customers/abc-company/gallery/...",
      "url": "https://..."
    }
  ]
}
```

### collection: `customer_history`
```json
{
  "customerId": "CUS-20260311-1234",
  "action": "UPDATE_CUSTOMER",
  "detail": "อัปเดตข้อมูลลูกค้า ABC Company",
  "createdByName": "สมชาย ใจดี"
}
```

### collection: `call_logs`
```json
{
  "customerDocId": "firestore_doc_id",
  "customerId": "CUS-20260311-1234",
  "customerName": "ABC Company",
  "type": "โทรออก",
  "summary": "ติดตามใบเสนอราคา"
}
```

### collection: `notifications`
```json
{
  "type": "UPDATE_CUSTOMER",
  "message": "อัปเดตข้อมูลลูกค้า ABC Company",
  "createdByName": "สมชาย ใจดี",
  "read": false
}
```

## วิธีติดตั้ง

1. ติดตั้ง Firebase CLI
```bash
npm install -g firebase-tools
```

2. Login Firebase
```bash
firebase login
```

3. สร้าง Firebase Project ใหม่ที่ Firebase Console
- เปิด Authentication (Email/Password)
- เปิด Firestore Database
- เปิด Storage
- ถ้าจะใช้ Email Notification ให้เปิด Functions ด้วย

4. แก้ค่าที่ไฟล์ `public/js/firebase-config.js`
```js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

5. แก้ `.firebaserc`
```json
{
  "projects": {
    "default": "YOUR_PROJECT_ID"
  }
}
```

6. Deploy Rules + Hosting
```bash
firebase deploy --only firestore:rules,storage,hosting
```

7. ถ้าจะใช้ Email Notification ให้ติดตั้ง dependencies ของ functions
```bash
cd functions
npm install
cd ..
```

8. ตั้งค่า environment variables สำหรับ functions
```bash
firebase functions:config:set app.name="crm-ultimate"
```

สำหรับตัวอย่างนี้ใช้ `process.env` ใน local deployment environment ได้เช่นกัน โดยกำหนด
- `RESEND_API_KEY`
- `NOTIFICATION_FROM`
- `ADMIN_EMAIL`

9. Deploy functions
```bash
firebase deploy --only functions
```

## วิธีรันแบบ local

เพราะโปรเจกต์นี้ใช้ ES Modules และ import จากไฟล์ JS ให้เปิดด้วย local server แทนการดับเบิลคลิกไฟล์

ตัวอย่างด้วย VS Code Live Server หรือใช้ Python
```bash
cd public
python3 -m http.server 5500
```

จากนั้นเปิด
```text
http://localhost:5500
```

## การตั้ง Admin คนแรก

1. สมัครสมาชิกจากหน้า `register.html`
2. เข้า Firestore > collection `users`
3. เปิด document ของผู้ใช้คนนั้น
4. เปลี่ยนฟิลด์ `role` จาก `employee` เป็น `admin`

## สิทธิ์ผู้ใช้

- `employee`: เพิ่ม/แก้ไขลูกค้า, เพิ่ม call log, ดู notifications ได้
- `admin`: ทำได้ทั้งหมดรวมถึงลบลูกค้าและลบไฟล์

## จุดที่ต่อยอดได้ทันที

- เพิ่มหน้า To-do list สำหรับงานติดตามลูกค้า
- เพิ่ม opportunity / quotation / sales pipeline
- เพิ่ม sales forecast ตามสูตรในเอกสาร JUBILI ที่มีเป้า ยอดขายจริง และคาดการณ์ยอดใหม่ fileciteturn1file4L1-L12
- เพิ่มรายงานผู้บริหารรายทีม/รายบุคคลตามแนวคิดในคู่มือ JUBILI fileciteturn1file3L1-L10 fileciteturn1file7L1-L8
- เพิ่ม Voice Recognition สำหรับบันทึกกิจกรรมตามที่ JUBILI รองรับ fileciteturn1file0L1-L4

## หมายเหตุ

ระบบนี้เป็นโครงสร้างพร้อมใช้จริงระดับต้นแบบพัฒนาได้ต่อทันที ไม่ได้ clone JUBILI ทั้งหมด 100% แต่จัดให้ครบฟีเจอร์หลักที่คุณร้องขอและออกแบบให้ต่อยอดได้ง่ายใน VS Code + Firebase
