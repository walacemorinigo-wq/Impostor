import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, set, push, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "COLE_SUA_API_KEY_AQUI",
  authDomain: "jogo-do-impostor-941a0.firebaseapp.com",
  databaseURL: "https://jogo-do-impostor-941a0-default-rtdb.firebaseio.com",
  projectId: "jogo-do-impostor-941a0",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export { db, ref, set, push, onValue };