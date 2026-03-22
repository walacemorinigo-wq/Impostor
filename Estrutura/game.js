import { db, ref, set, onValue } from "./firebase.js";

const roomId = "sala_unica_wifi";
const playerId = localStorage.getItem("playerId");

const topPlayers = document.getElementById("topPlayers");
const myAvatar = document.getElementById("myAvatar");
const myRole = document.getElementById("myRole");
const confirmBtn = document.getElementById("confirmBtn");
const resultScreen = document.getElementById("resultScreen");

let selectedVote = null;

const playersRef = ref(db, `rooms/${roomId}/players`);
const gameRef = ref(db, `rooms/${roomId}/game`);

let playersData = {};
let gameData = {};

onValue(playersRef, snap => {
  playersData = snap.val();
  renderPlayers();
});

onValue(gameRef, snap => {
  gameData = snap.val();
  updateMyInfo();
  checkEnd();
});

function renderPlayers() {
  topPlayers.innerHTML = "";

  Object.entries(playersData).forEach(([id, p]) => {
    const div = document.createElement("div");
    div.className = "playerBox";

    div.innerHTML = `
      <img src="${p.avatar}">
      <div>🏆 ${p.points || 0}</div>
    `;

    div.onclick = () => {
      selectedVote = id;
      highlightVote();
    };

    topPlayers.appendChild(div);
  });
}

function highlightVote() {
  document.querySelectorAll(".playerBox").forEach((el, i) => {
    const id = Object.keys(playersData)[i];
    el.style.border = id === selectedVote ? "3px solid yellow" : "none";
  });
}

function updateMyInfo() {
  const me = playersData[playerId];
  const game = gameData[playerId];

  if (!me || !game) return;

  myAvatar.src = me.avatar;
  myRole.innerText = game.word;
}

confirmBtn.onclick = () => {
  if (!selectedVote) return alert("Escolha alguém");

  set(ref(db, `rooms/${roomId}/game/${playerId}/vote`), selectedVote);
  set(ref(db, `rooms/${roomId}/game/${playerId}/confirm`), true);
};

function checkEnd() {
  if (!gameData) return;

  const allConfirmed = Object.values(gameData).every(p => p.confirm);

  if (!allConfirmed) return;

  const votes = {};
  let impostorId = null;

  Object.entries(gameData).forEach(([id, p]) => {
    if (p.role === "impostor") impostorId = id;
    votes[p.vote] = (votes[p.vote] || 0) + 1;
  });

  let mostVoted = Object.keys(votes).reduce((a,b)=> votes[a]>votes[b]?a:b);

  if (mostVoted === impostorId) {
    resultScreen.innerText = "IMPOSTOR FOI PEGO!";
  } else {
    resultScreen.innerText = "IMPOSTOR VENCEU!";
  }

  resultScreen.classList.remove("hidden");
}