export function showError(error) {
  console.error(error);
  Swal.fire({
    icon: 'error',
    title: 'เกิดข้อผิดพลาด',
    text: error?.message || 'กรุณาลองใหม่อีกครั้ง'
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
