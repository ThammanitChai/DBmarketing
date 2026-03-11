export function translateFirebaseError(error) {
  const code = error?.code || '';
  const fallback = error?.message || 'กรุณาลองใหม่อีกครั้ง';

  const map = {
    'auth/email-already-in-use': 'อีเมลนี้ถูกใช้งานแล้ว',
    'auth/invalid-email': 'รูปแบบอีเมลไม่ถูกต้อง',
    'auth/weak-password': 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร',
    'auth/invalid-credential': 'อีเมล/Username หรือรหัสผ่านไม่ถูกต้อง',
    'auth/user-not-found': 'ไม่พบบัญชีผู้ใช้นี้',
    'auth/wrong-password': 'รหัสผ่านไม่ถูกต้อง',
    'auth/operation-not-allowed': 'ยังไม่ได้เปิดใช้งาน Email/Password ใน Firebase Authentication',
    'auth/api-key-not-valid': 'Firebase API Key ไม่ถูกต้อง กรุณาตรวจสอบ firebase-config.js',
    'permission-denied': 'คุณไม่มีสิทธิ์เข้าถึงข้อมูลนี้ หรือยังไม่ได้สร้าง Firestore/Storage rules ให้ถูกต้อง',
    'unavailable': 'บริการ Firebase ยังไม่พร้อมใช้งานในขณะนี้',
  };

  return map[code] || fallback;
}

export function showError(error) {
  console.error(error);
  Swal.fire({
    icon: 'error',
    title: 'เกิดข้อผิดพลาด',
    text: translateFirebaseError(error)
  });
}

export function showSuccess(message) {
  Swal.fire({
    icon: 'success',
    title: 'สำเร็จ',
    text: message,
    timer: 1500,
    showConfirmButton: false
  });
}

export function formatDateTime(value) {
  if (!value) return '-';
  const date = value?.toDate ? value.toDate() : new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date);
}

export function toSlug(text = '') {
  return text.toString().trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function buildMapEmbed(url) {
  if (!url) return '';
  const safe = url.trim();
  if (safe.includes('/embed')) return safe;
  return `https://www.google.com/maps?q=${encodeURIComponent(safe)}&output=embed`;
}

export function formatFileSize(bytes = 0) {
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size.toFixed(1)} ${units[unit]}`;
}
