import { auth, db, storage } from './firebase-config.js';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.4/firebase-auth.js';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes
} from 'https://www.gstatic.com/firebasejs/10.12.4/firebase-storage.js';
import { buildMapEmbed, formatDateTime, formatFileSize, showError, showSuccess, toSlug } from './utils.js';

let currentUser = null;
let currentProfile = null;
let customers = [];
let histories = [];
let callLogs = [];
let notifications = [];
let statusChart = null;
let historyChart = null;

const userBadge = document.getElementById('userBadge');
const customerTableWrap = document.getElementById('customerTableWrap');
const customerForm = document.getElementById('customerForm');
const mapUrlInput = document.getElementById('mapUrl');
const mapPreview = document.getElementById('mapPreview');
const searchInput = document.getElementById('searchInput');
const customerModalTitle = document.getElementById('customerModalTitle');
const callLogForm = document.getElementById('callLogForm');
const callCustomerId = document.getElementById('callCustomerId');
const callLogList = document.getElementById('callLogList');
const notificationList = document.getElementById('notificationList');
const historyList = document.getElementById('historyList');
const logoutBtn = document.getElementById('logoutBtn');

const statCustomers = document.getElementById('statCustomers');
const statActive = document.getElementById('statActive');
const statHistory = document.getElementById('statHistory');
const statCalls = document.getElementById('statCalls');

function setUserBadge() {
  userBadge.textContent = `${currentProfile.fullName} | ${currentProfile.department} | ${currentProfile.role}`;
}

function generateCustomerId() {
  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const random = Math.floor(Math.random() * 9000) + 1000;
  return `CUS-${ymd}-${random}`;
}

async function uploadSingleFile(file, path) {
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(storageRef);
  return {
    name: file.name,
    size: file.size,
    type: file.type,
    path,
    url: downloadURL
  };
}

async function uploadGalleryFiles(files, folder) {
  const uploads = [];
  for (const file of files) {
    const path = `${folder}/${Date.now()}-${file.name}`;
    uploads.push(uploadSingleFile(file, path));
  }
  return Promise.all(uploads);
}

async function createNotification(type, message, payload = {}) {
  await addDoc(collection(db, 'notifications'), {
    type,
    message,
    payload,
    createdAt: serverTimestamp(),
    createdBy: currentUser.uid,
    createdByName: currentProfile.fullName,
    read: false
  });
}

async function createHistory(customerId, action, detail) {
  await addDoc(collection(db, 'customer_history'), {
    customerId,
    action,
    detail,
    createdAt: serverTimestamp(),
    createdBy: currentUser.uid,
    createdByName: currentProfile.fullName
  });
}

function renderMapPreview() {
  const url = mapUrlInput.value.trim();
  if (!url) {
    mapPreview.className = 'map-preview empty-state';
    mapPreview.innerHTML = 'ยังไม่มีแผนที่';
    return;
  }
  const embed = buildMapEmbed(url);
  mapPreview.className = 'map-preview';
  mapPreview.innerHTML = `<iframe src="${embed}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
}

function resetCustomerForm() {
  customerForm.reset();
  document.getElementById('customerDocId').value = '';
  customerModalTitle.textContent = 'เพิ่มลูกค้า';
  renderMapPreview();
}

function fillCallCustomerOptions() {
  const options = ['<option value="">-- เลือกลูกค้า --</option>'];
  customers.forEach((customer) => {
    options.push(`<option value="${customer.id}">${customer.companyName} (${customer.customerId})</option>`);
  });
  callCustomerId.innerHTML = options.join('');
}

function filterCustomers() {
  const keyword = (searchInput.value || '').trim().toLowerCase();
  if (!keyword) return customers;
  return customers.filter((customer) => [
    customer.companyName,
    customer.customerId,
    customer.primaryContact,
    customer.secondaryContact,
    customer.notes
  ].filter(Boolean).some((field) => field.toLowerCase().includes(keyword)));
}

function renderCustomers() {
  const isAdmin = currentProfile.role === 'admin';
  const rows = filterCustomers().map((customer) => {
    const galleryCount = customer.gallery?.length || 0;
    return `
      <tr>
        <td>
          <div class="d-flex align-items-center gap-2">
            <img src="${customer.storeImage?.url || 'https://placehold.co/80x80?text=No+Image'}" class="customer-avatar" alt="${customer.companyName}">
            <div>
              <div class="fw-semibold">${customer.companyName}</div>
              <div class="small text-muted">${customer.customerId}</div>
            </div>
          </div>
        </td>
        <td>${customer.primaryContact || '-'}</td>
        <td><span class="badge ${customer.status === 'active' ? 'text-bg-success' : customer.status === 'lead' ? 'text-bg-warning' : 'text-bg-secondary'}">${customer.status}</span></td>
        <td>
          <div class="small">${customer.secondaryContact || '-'}</div>
          ${customer.mapUrl ? `<a href="${customer.mapUrl}" target="_blank" class="small">เปิดแผนที่</a>` : ''}
        </td>
        <td>
          <span class="gallery-badge"><i class="bi bi-images"></i> ${galleryCount} ไฟล์</span>
        </td>
        <td>${formatDateTime(customer.updatedAt || customer.createdAt)}</td>
        <td>
          <div class="d-flex gap-2 flex-wrap">
            <button class="btn btn-sm btn-outline-primary" data-action="edit" data-id="${customer.id}">แก้ไข</button>
            <button class="btn btn-sm btn-outline-info" data-action="history" data-id="${customer.id}">ประวัติ</button>
            ${isAdmin ? `<button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${customer.id}">ลบ</button>` : '<span class="badge text-bg-light border">ลบไม่ได้</span>'}
          </div>
        </td>
      </tr>`;
  }).join('');

  customerTableWrap.innerHTML = `
    <table class="table align-middle">
      <thead>
        <tr>
          <th>บริษัท</th>
          <th>ผู้ติดต่อหลัก</th>
          <th>สถานะ</th>
          <th>ข้อมูลเพิ่มเติม</th>
          <th>ไฟล์แนบ</th>
          <th>อัปเดตล่าสุด</th>
          <th>จัดการ</th>
        </tr>
      </thead>
      <tbody>${rows || '<tr><td colspan="7" class="text-center text-muted py-4">ยังไม่มีข้อมูลลูกค้า</td></tr>'}</tbody>
    </table>`;

  customerTableWrap.querySelectorAll('[data-action]').forEach((button) => {
    button.addEventListener('click', handleCustomerAction);
  });
}

function renderCallLogs() {
  callLogList.innerHTML = callLogs.map((log) => `
    <div class="stack-item">
      <div class="d-flex justify-content-between gap-2">
        <strong>${log.customerName}</strong>
        <span class="badge text-bg-light border">${log.type}</span>
      </div>
      <div class="small text-muted mb-2">${formatDateTime(log.callDate)}</div>
      <div>${log.summary}</div>
      <div class="small text-muted mt-2">โดย ${log.createdByName}</div>
    </div>
  `).join('') || '<div class="text-muted">ยังไม่มี Call Logs</div>';
}

function renderNotifications() {
  notificationList.innerHTML = notifications.map((item) => `
    <div class="stack-item">
      <div class="d-flex justify-content-between gap-2">
        <strong>${item.type}</strong>
        <span class="small text-muted">${formatDateTime(item.createdAt)}</span>
      </div>
      <div>${item.message}</div>
      <div class="small text-muted mt-2">โดย ${item.createdByName}</div>
    </div>
  `).join('') || '<div class="text-muted">ยังไม่มี Notification</div>';
}

function renderHistoryList() {
  historyList.innerHTML = histories.map((item) => `
    <div class="stack-item">
      <div class="d-flex justify-content-between gap-2">
        <strong>${item.action}</strong>
        <span class="small text-muted">${formatDateTime(item.createdAt)}</span>
      </div>
      <div>${item.detail}</div>
      <div class="small text-muted mt-2">ลูกค้า ${item.customerId} | โดย ${item.createdByName}</div>
    </div>
  `).join('') || '<div class="text-muted">ยังไม่มีประวัติ</div>';
}

function renderCharts() {
  const statusCounts = customers.reduce((acc, customer) => {
    acc[customer.status] = (acc[customer.status] || 0) + 1;
    return acc;
  }, {});

  const monthlyMap = {};
  histories.forEach((item) => {
    const date = item.createdAt?.toDate ? item.createdAt.toDate() : new Date(item.createdAt);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    monthlyMap[key] = (monthlyMap[key] || 0) + 1;
  });
  const monthKeys = Object.keys(monthlyMap).sort().slice(-6);

  const statusCtx = document.getElementById('statusChart');
  const historyCtx = document.getElementById('historyChart');

  if (statusChart) statusChart.destroy();
  if (historyChart) historyChart.destroy();

  statusChart = new Chart(statusCtx, {
    type: 'bar',
    data: {
      labels: Object.keys(statusCounts),
      datasets: [{ label: 'ลูกค้า', data: Object.values(statusCounts) }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });

  historyChart = new Chart(historyCtx, {
    type: 'line',
    data: {
      labels: monthKeys,
      datasets: [{ label: 'กิจกรรม', data: monthKeys.map((key) => monthlyMap[key]) }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}

function updateStats() {
  statCustomers.textContent = customers.length;
  statActive.textContent = customers.filter((c) => c.status === 'active').length;
  statHistory.textContent = histories.length;
  statCalls.textContent = callLogs.length;
}

async function handleCustomerAction(event) {
  const action = event.currentTarget.dataset.action;
  const customerId = event.currentTarget.dataset.id;
  const customer = customers.find((item) => item.id === customerId);
  if (!customer) return;

  if (action === 'edit') {
    customerModalTitle.textContent = 'แก้ไขลูกค้า';
    document.getElementById('customerDocId').value = customer.id;
    document.getElementById('companyName').value = customer.companyName || '';
    document.getElementById('customerStatus').value = customer.status || 'active';
    document.getElementById('primaryContact').value = customer.primaryContact || '';
    document.getElementById('secondaryContact').value = customer.secondaryContact || '';
    document.getElementById('mapUrl').value = customer.mapUrl || '';
    document.getElementById('notes').value = customer.notes || '';
    renderMapPreview();
    bootstrap.Modal.getOrCreateInstance(document.getElementById('customerModal')).show();
    return;
  }

  if (action === 'history') {
    const customerHistories = histories.filter((item) => item.customerId === customer.customerId).slice(0, 10);
    await Swal.fire({
      title: `ประวัติ ${customer.companyName}`,
      width: 800,
      html: customerHistories.length ? customerHistories.map((item) => `
        <div style="text-align:left;border:1px solid #e5e7eb;border-radius:12px;padding:12px;margin-bottom:8px;">
          <strong>${item.action}</strong><br>
          <small>${formatDateTime(item.createdAt)} โดย ${item.createdByName}</small>
          <div>${item.detail}</div>
        </div>
      `).join('') : 'ยังไม่มีประวัติ',
      confirmButtonText: 'ปิด'
    });
    return;
  }

  if (action === 'delete') {
    const result = await Swal.fire({
      icon: 'warning',
      title: 'ยืนยันการลบลูกค้า',
      text: `ต้องการลบ ${customer.companyName} ใช่หรือไม่`,
      showCancelButton: true,
      confirmButtonText: 'ลบ',
      cancelButtonText: 'ยกเลิก'
    });
    if (!result.isConfirmed) return;

    try {
      await deleteDoc(doc(db, 'customers', customer.id));
      if (customer.storeImage?.path) {
        await deleteObject(ref(storage, customer.storeImage.path)).catch(() => null);
      }
      if (customer.gallery?.length) {
        await Promise.all(customer.gallery.map((file) => deleteObject(ref(storage, file.path)).catch(() => null)));
      }
      await createHistory(customer.customerId, 'DELETE_CUSTOMER', `ลบข้อมูลลูกค้า ${customer.companyName}`);
      await createNotification('DELETE_CUSTOMER', `ลบข้อมูลลูกค้า ${customer.companyName}`, { customerId: customer.customerId });
      showSuccess('ลบข้อมูลลูกค้าแล้ว');
    } catch (error) {
      showError(error);
    }
  }
}

async function submitCustomerForm(event) {
  event.preventDefault();
  try {
    const docId = document.getElementById('customerDocId').value;
    const storeImageFile = document.getElementById('storeImage').files[0];
    const galleryFiles = Array.from(document.getElementById('galleryImages').files || []);
    const companyName = document.getElementById('companyName').value.trim();
    const status = document.getElementById('customerStatus').value;
    const primaryContact = document.getElementById('primaryContact').value.trim();
    const secondaryContact = document.getElementById('secondaryContact').value.trim();
    const mapUrl = document.getElementById('mapUrl').value.trim();
    const notes = document.getElementById('notes').value.trim();

    let existing = null;
    if (docId) {
      existing = customers.find((item) => item.id === docId);
    }

    let storeImage = existing?.storeImage || null;
    if (storeImageFile) {
      const folder = `customers/${toSlug(companyName || 'customer')}/store`;
      storeImage = await uploadSingleFile(storeImageFile, `${folder}/${Date.now()}-${storeImageFile.name}`);
    }

    let gallery = existing?.gallery || [];
    if (galleryFiles.length) {
      const folder = `customers/${toSlug(companyName || 'customer')}/gallery`;
      const uploadedGallery = await uploadGalleryFiles(galleryFiles, folder);
      gallery = [...gallery, ...uploadedGallery];
    }

    const payload = {
      companyName,
      slug: toSlug(companyName),
      status,
      primaryContact,
      secondaryContact,
      mapUrl,
      notes,
      storeImage,
      gallery,
      updatedAt: serverTimestamp(),
      updatedBy: currentUser.uid,
      updatedByName: currentProfile.fullName
    };

    if (docId) {
      await updateDoc(doc(db, 'customers', docId), payload);
      await createHistory(existing.customerId, 'UPDATE_CUSTOMER', `อัปเดตข้อมูลลูกค้า ${companyName}`);
      await createNotification('UPDATE_CUSTOMER', `อัปเดตข้อมูลลูกค้า ${companyName}`, { customerId: existing.customerId });
      showSuccess('อัปเดตข้อมูลลูกค้าแล้ว');
    } else {
      const customerId = generateCustomerId();
      await addDoc(collection(db, 'customers'), {
        ...payload,
        customerId,
        createdAt: serverTimestamp(),
        createdBy: currentUser.uid,
        createdByName: currentProfile.fullName
      });
      await createHistory(customerId, 'CREATE_CUSTOMER', `เพิ่มข้อมูลลูกค้า ${companyName}`);
      await createNotification('CREATE_CUSTOMER', `เพิ่มข้อมูลลูกค้า ${companyName}`, { customerId });
      showSuccess('บันทึกข้อมูลลูกค้าแล้ว');
    }

    resetCustomerForm();
    bootstrap.Modal.getOrCreateInstance(document.getElementById('customerModal')).hide();
  } catch (error) {
    showError(error);
  }
}

async function submitCallLog(event) {
  event.preventDefault();
  try {
    const customerDocId = callCustomerId.value;
    const customer = customers.find((item) => item.id === customerDocId);
    if (!customer) throw new Error('กรุณาเลือกลูกค้า');

    const payload = {
      customerDocId,
      customerId: customer.customerId,
      customerName: customer.companyName,
      type: document.getElementById('callType').value,
      callDate: new Date(document.getElementById('callDate').value),
      summary: document.getElementById('callSummary').value.trim(),
      createdAt: serverTimestamp(),
      createdBy: currentUser.uid,
      createdByName: currentProfile.fullName
    };

    await addDoc(collection(db, 'call_logs'), payload);
    await createHistory(customer.customerId, 'ADD_CALL_LOG', `เพิ่ม Call Log: ${payload.type} - ${payload.summary}`);
    await createNotification('ADD_CALL_LOG', `มีการเพิ่ม Call Log ให้ลูกค้า ${customer.companyName}`, { customerId: customer.customerId });
    showSuccess('บันทึก Call Log แล้ว');
    callLogForm.reset();
  } catch (error) {
    showError(error);
  }
}

function bindRealtime() {
  onSnapshot(query(collection(db, 'customers'), orderBy('createdAt', 'desc')), (snapshot) => {
    customers = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    renderCustomers();
    fillCallCustomerOptions();
    updateStats();
    renderCharts();
  });

  onSnapshot(query(collection(db, 'customer_history'), orderBy('createdAt', 'desc'), limit(20)), (snapshot) => {
    histories = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    renderHistoryList();
    updateStats();
    renderCharts();
  });

  onSnapshot(query(collection(db, 'call_logs'), orderBy('createdAt', 'desc'), limit(20)), (snapshot) => {
    callLogs = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    renderCallLogs();
    updateStats();
  });

  onSnapshot(query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(20)), (snapshot) => {
    notifications = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    renderNotifications();
  });
}

mapUrlInput.addEventListener('input', renderMapPreview);
searchInput.addEventListener('input', renderCustomers);
customerForm.addEventListener('submit', submitCustomerForm);
callLogForm.addEventListener('submit', submitCallLog);
document.getElementById('customerModal').addEventListener('hidden.bs.modal', resetCustomerForm);
document.getElementById('callDate').value = new Date().toISOString().slice(0, 16);

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = 'index.html';
    return;
  }
  currentUser = user;
  const userDoc = await getDoc(doc(db, 'users', user.uid));
  if (!userDoc.exists()) {
    showError(new Error('ไม่พบข้อมูลผู้ใช้ในระบบ'));
    return;
  }
  currentProfile = userDoc.data();
  setUserBadge();
  bindRealtime();
});


if (logoutBtn) {
  logoutBtn.addEventListener('click', async () => {
    try {
      await signOut(auth);
      window.location.href = 'index.html';
    } catch (error) {
      showError(error);
    }
  });
}
