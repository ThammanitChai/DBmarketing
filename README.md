# CRM Ultimate Firebase (Fixed Version)

โปรเจกต์นี้เป็นระบบ CRM ตัวอย่างที่แก้บัคหลักให้พร้อมใช้งานใน VS Code มากขึ้น โดยมีฟีเจอร์หลักดังนี้

- Login / Register ด้วย Firebase Authentication
- Login ได้ทั้ง Email และ Username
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

## จุดที่แก้ในเวอร์ชันนี้

- แก้ระบบ Register ให้สร้างบัญชีได้เสถียรมากขึ้น
- แก้ระบบ Login ให้รองรับทั้ง Email และ Username
- เพิ่ม collection `user_directory` สำหรับ map Username -> Email
- เพิ่มปุ่ม Logout ให้ dashboard
- ปรับข้อความ error Firebase ให้เข้าใจง่ายขึ้น
- ลบส่วนอธิบายที่ปะปน citation ออก

## โครงสร้างฐานข้อมูลที่ใช้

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

### collection: `user_directory`
```json
{
  "uid": "firebase_uid",
  "username": "sales01",
  "usernameLower": "sales01",
  "email": "sales01@example.com"
}
```

## วิธีตั้งค่า Firebase

1. เปิด **Authentication** และเปิด **Email/Password**
2. เปิด **Firestore Database**
3. เปิด **Storage**
4. แก้ค่าในไฟล์ `public/js/firebase-config.js` ให้ตรงกับโปรเจกต์ของคุณ
5. deploy rules ด้วยคำสั่ง:

```bash
firebase deploy --only firestore:rules,storage
```

## วิธีรันแบบ local

```bash
cd public
python3 -m http.server 5500
```

จากนั้นเปิด:

```text
http://localhost:5500
```

## การตั้ง Admin คนแรก

1. สมัครสมาชิกจากหน้า `register.html`
2. เข้า Firestore > collection `users`
3. เปิด document ของผู้ใช้คนนั้น
4. เปลี่ยนฟิลด์ `role` จาก `employee` เป็น `admin`

## หมายเหตุ

- ต้องเปิดผ่าน local server ห้ามเปิดไฟล์แบบ `file:///...`
- ถ้าใช้งาน Username login ต้อง deploy Firestore rules เวอร์ชันใหม่ก่อน
