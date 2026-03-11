import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyC84hlI5RmoxWf10LoK5OX_XKrPbpwdyZ4",
  authDomain: "dbmarketing-f78aa.firebaseapp.com",
  projectId: "dbmarketing-f78aa",
  storageBucket: "dbmarketing-f78aa.appspot.com",
  messagingSenderId: "229739319817",
  appId: "1:229739319817:web:c7c60c7c70078dd2b65ed8"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);