import { auth, db } from './firebase-config.js';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'https://www.gstatic.com/firebasejs/10.12.4/firebase-auth.js';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js';
import { showError, showSuccess } from './utils.js';

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const toggleLoginPassword = document.getElementById('toggleLoginPassword');
const toggleRegisterPassword = document.getElementById('toggleRegisterPassword');

function togglePassword(inputId, button) {
  const input = document.getElementById(inputId);
  if (!input || !button) return;
  const icon = button.querySelector('i');
  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  if (icon) {
    icon.classList.toggle('bi-eye', !isHidden);
    icon.classList.toggle('bi-eye-slash', isHidden);
  }
}

function getValue(id) {
  return document.getElementById(id)?.value?.trim() || '';
}

async function findEmailFromIdentifier(identifier) {
  const normalized = identifier.trim();
  if (!normalized) throw new Error('กรุณากรอกอีเมลหรือ Username');
  if (normalized.includes('@')) return normalized;

  const directoryQuery = query(
    collection(db, 'user_directory'),
    where('usernameLower', '==', normalized.toLowerCase()),
    limit(1)
  );

  const snapshot = await getDocs(directoryQuery);
  if (snapshot.empty) {
    throw new Error('ไม่พบ Username นี้ในระบบ');
  }

  return snapshot.docs[0].data().email;
}

async function ensureUsernameAvailable(username) {
  const normalized = username.trim().toLowerCase();
  const directoryQuery = query(
    collection(db, 'user_directory'),
    where('usernameLower', '==', normalized),
    limit(1)
  );
  const snapshot = await getDocs(directoryQuery);
  if (!snapshot.empty) {
    throw new Error('Username นี้ถูกใช้งานแล้ว');
  }
}

async function handleRegister(event) {
  event.preventDefault();
  if (!registerForm.checkValidity()) {
    registerForm.classList.add('was-validated');
    return;
  }

  const fullName = getValue('fullName');
  const department = getValue('department');
  const username = getValue('username');
  const email = getValue('email');
  const phone = getValue('phone');
  const password = document.getElementById('password')?.value || '';

  if (password.length < 6) {
    showError(new Error('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'));
    return;
  }

  try {
    await ensureUsernameAvailable(username);

    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const { uid } = userCredential.user;

    await Promise.all([
      setDoc(doc(db, 'users', uid), {
        uid,
        employeeCode: `EMP-${Date.now()}`,
        fullName,
        department,
        username,
        usernameLower: username.toLowerCase(),
        email,
        phone,
        role: 'employee',
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
      setDoc(doc(db, 'user_directory', uid), {
        uid,
        username,
        usernameLower: username.toLowerCase(),
        email,
        createdAt: serverTimestamp(),
      })
    ]);

    await showSuccess('สมัครสมาชิกสำเร็จ');
    window.location.href = 'index.html';
  } catch (error) {
    showError(error);
  }
}

async function handleLogin(event) {
  event.preventDefault();
  if (!loginForm.checkValidity()) {
    loginForm.classList.add('was-validated');
    return;
  }

  try {
    const identifier = getValue('loginIdentifier');
    const password = document.getElementById('loginPassword')?.value || '';
    const email = await findEmailFromIdentifier(identifier);
    await signInWithEmailAndPassword(auth, email, password);
    await showSuccess('เข้าสู่ระบบสำเร็จ');
    window.location.href = 'dashboard.html';
  } catch (error) {
    showError(error);
  }
}

if (toggleLoginPassword) {
  toggleLoginPassword.addEventListener('click', () => togglePassword('loginPassword', toggleLoginPassword));
}

if (toggleRegisterPassword) {
  toggleRegisterPassword.addEventListener('click', () => togglePassword('password', toggleRegisterPassword));
}

if (loginForm) {
  loginForm.addEventListener('submit', handleLogin);
}

if (registerForm) {
  registerForm.addEventListener('submit', handleRegister);
}
