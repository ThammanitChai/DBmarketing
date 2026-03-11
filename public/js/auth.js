import { auth, db } from "./firebase-config.js";

import {
  createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.12.4/firebase-auth.js";

import {
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js";


const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  try {

    const fullName = document.getElementById("fullName").value;
    const department = document.getElementById("department").value;
    const username = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;
    const password = document.getElementById("password").value;

    // create firebase auth
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    const uid = userCredential.user.uid;

    // save user data in firestore
    await setDoc(doc(db, "users", uid), {
      uid: uid,
      fullName: fullName,
      department: department,
      username: username,
      email: email,
      phone: phone,
      role: "employee",
      createdAt: serverTimestamp()
    });

    Swal.fire({
      icon: "success",
      title: "สมัครสมาชิกสำเร็จ",
      text: "สามารถเข้าสู่ระบบได้แล้ว"
    }).then(() => {
      window.location.href = "index.html";
    });

  } catch (error) {

    console.error(error);

    Swal.fire({
      icon: "error",
      title: "เกิดข้อผิดพลาด",
      text: error.message
    });

  }
});