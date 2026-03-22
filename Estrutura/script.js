import { db, ref, set, push, onValue } from "./firebase.js";

const avatar = document.getElementById("avatar");
const randomBtn = document.getElementById("randomBtn");
const enterBtn = document.getElementById("enterBtn");
const nickname = document.getElementById("nickname");
const playersList = document.getElementById("playersList");
const readyBtn = document.getElementById("readyBtn");

const roomId = "sala_unica_wifi";

let playerId = localStorage.getItem("playerId");
if (!playerId) {
  playerId = push(ref(db)).key;
  localStorage.setItem("playerId", playerId);
}

let isReady = false;

const avatars = [
  "img/1.png","img/2.png","img/3.png","img/4.png","img/5.png",
  "img/6.png","img/7.png","img/8.png","img/9.png"
];

randomBtn.onclick = () => {
  avatar.src = avatars[Math.floor(Math.random()*avatars.length)];
};

enterBtn.onclick = () => {
  const name = nickname.value.trim();
  if (!name) return alert("Digite um nome");

  set(ref(db, `rooms/${roomId}/players/${playerId}`), {
    name,
    avatar: avatar.src,
    ready: false,
    points: 0
  });
};

readyBtn.onclick = () => {
  isReady = !isReady;

  set(ref(db, `rooms/${roomId}/players/${playerId}/ready`), isReady);

  readyBtn.innerText = isReady ? "👍 Pronto" : "👎 Não Pronto";
};

const playersRef = ref(db, `rooms/${roomId}/players`);

onValue(playersRef, (snap) => {
  const data = snap.val();
  playersList.innerHTML = "";

  if (!data) return;

  const players = Object.values(data);

  players.forEach(p => {
    const div = document.createElement("div");
    div.className = "player";

    div.innerHTML = `
      <img src="${p.avatar}">
      <span>${p.name}</span>
      <span>${p.ready ? "👍" : "👎"}</span>
    `;

    playersList.appendChild(div);
  });

  // TODOS PRONTOS = INICIA JOGO
  if (players.length > 1 && players.every(p => p.ready)) {
    startGame(data);
  }
});

function startGame(players) {
  const filmes = [
    "Harry Potter","Vingadores","Breaking Bad","Stranger Things",
    "Game of Thrones","Naruto","Dragon Ball","The Office",
    "Friends","Titanic","Matrix","Batman","Homem-Aranha"
  ];

  const ids = Object.keys(players);

  // Escolhe impostor baseado em rotação justa
  let last = localStorage.getItem("lastImpostorIndex") || 0;
  let impostorIndex = (parseInt(last) + 1) % ids.length;
  localStorage.setItem("lastImpostorIndex", impostorIndex);

  const filme = filmes[Math.floor(Math.random()*filmes.length)];

  ids.forEach((id, i) => {
    set(ref(db, `rooms/${roomId}/game/${id}`), {
      role: i === impostorIndex ? "impostor" : "player",
      word: i === impostorIndex ? "IMPOSTOR" : filme,
      vote: null,
      confirm: false
    });
  });

  window.location.href = "game.html";
}