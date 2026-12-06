
/* =========================================
   FOOTBALL LIFE — CAREER ENGINE
   Version 1.0
========================================= */

"use strict";

// =========================================
// 1. CONFIGURATION
// =========================================

const STORAGE_KEY = "footballLifeSave_v1";

const DEFAULT_STATS = {
  speed: 65,
  shooting: 60,
  passing: 58,
  dribbling: 62,
  defense: 40,
  physical: 55
};

const $ = (id) => document.getElementById(id);

const screens = document.querySelectorAll(".screen");

let player = null;
let match = null;

// =========================================
// 2. SAVE SYSTEM
// =========================================

function saveGame() {
  if (!player) return;

  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    player,
    match
  }));
}

function loadGame() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (!saved || !saved.player) return false;

    player = saved.player;
    match = saved.match || null;

    return true;
  } catch (error) {
    console.error("Erreur de sauvegarde :", error);
    return false;
  }
}

// =========================================
// 3. NAVIGATION
// =========================================

function showScreen(id) {
  screens.forEach(screen => {
    screen.classList.remove("active");
  });

  const destination = $(id);

  if (destination) {
    destination.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

// =========================================
// 4. PLAYER CREATION
// =========================================

function createPlayer() {
  const name = $("playerName").value.trim();

  if (!name) {
    alert("Entre le nom de ton joueur.");
    return;
  }

  player = {
    name,
    nationality: $("nationality").value,
    position: $("position").value,
    foot: $("foot").value,

    age: 16,
    overall: 60,

    stats: { ...DEFAULT_STATS },

    club: "Sans club",
    season: "2026/2027",

    appearances: 0,
    goals: 0,
    assists: 0,

    energy: 100,
    morale: 75,
    reputation: 0,

    careerHistory: []
  };

  match = null;

  saveGame();
  updateCareer();
  showScreen("career");
}

// =========================================
// 5. PLAYER PROGRESSION
// =========================================

function calculateOverall() {
  const values = Object.values(player.stats);

  player.overall = Math.round(
    values.reduce((total, value) => total + value, 0) /
    values.length
  );
}

function trainAttribute(attribute) {
  if (!player || player.energy < 10) {
    $("trainingMessage").textContent =
      "Pas assez d'énergie pour t'entraîner.";
    return;
  }

  const stat = {
    Vitesse: "speed",
    Tir: "shooting",
    Dribble: "dribbling"
  }[attribute];

  if (!stat) return;

  if (player.stats[stat] >= 99) {
    $("trainingMessage").textContent =
      "Cette caractéristique est déjà au maximum.";
    return;
  }

  const improvement = Math.random() < 0.7 ? 1 : 2;

  player.stats[stat] = Math.min(
    99,
    player.stats[stat] + improvement
  );

  player.energy = Math.max(0, player.energy - 10);

  calculateOverall();
  saveGame();
  updateCareer();

  $("trainingMessage").textContent =
    `${attribute} amélioré de ${improvement} point(s) !`;
}

// =========================================
// 6. CAREER INTERFACE
// =========================================

function updateCareer() {
  if (!player) return;

  $("welcome").textContent =
    "BIENVENUE " + player.name.toUpperCase();

  $("displayName").textContent = player.name;

  $("playerInfo").textContent =
    `${player.nationality} • ${player.position} • ${player.age} ans`;

  const statsContainer = document.querySelector(".stats");

  statsContainer.innerHTML = `
    <div><strong>${player.stats.speed}</strong><span>Vitesse</span></div>
    <div><strong>${player.stats.shooting}</strong><span>Tir</span></div>
    <div><strong>${player.stats.passing}</strong><span>Passes</span></div>
    <div><strong>${player.stats.dribbling}</strong><span>Dribble</span></div>
  `;

  document.querySelector(".rating").textContent =
    `NOTE GÉNÉRALE : ${player.overall}`;

  $("profileDetails").innerHTML = `
    <div class="player-card">
      <div>
        <h3>${escapeHTML(player.name)}</h3>
        <p>Nationalité : ${escapeHTML(player.nationality)}</p>
        <p>Poste : ${escapeHTML(player.position)}</p>
        <p>Pied fort : ${escapeHTML(player.foot)}</p>
        <p>Âge : ${player.age} ans</p>
        <p>Club : ${escapeHTML(player.club)}</p>
        <p>Note générale : ${player.overall}</p>
        <p>Matchs : ${player.appearances}</p>
        <p>Buts : ${player.goals}</p>
        <p>Passes décisives : ${player.assists}</p>
        <p>Énergie : ${player.energy}/100</p>
        <p>Moral : ${player.morale}/100</p>
      </div>
    </div>
  `;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

// =========================================
// 7. MATCH SYSTEM
// =========================================

function startMatch() {
  if (!player) return;

  match = {
    minute: 1,
    homeScore: 0,
    awayScore: 0,
    actions: 0,
    completed: false
  };

  player.energy = Math.max(0, player.energy - 5);

  saveGame();
  updateMatchInterface();
  showScreen("match");
}

function updateMatchInterface() {
  if (!match) return;

  const header = document.querySelector(".match-header");

  header.innerHTML = `
    <span>${match.minute}'</span>
    <strong>FC MONTCLAIR ${match.homeScore} - ${match.awayScore} ROYAL NORD</strong>
    <span>${player.energy}%</span>
  `;
}

function performAction(type) {
  if (!match || match.completed) return;

  const description = $("matchDescription") ||
    document.querySelector(".match-description");

  const actions = {
    pass: {
      stat: "passing",
      success: "Belle passe ! Ton coéquipier récupère le ballon.",
      failure: "Passe interceptée par l'adversaire."
    },

    shoot: {
      stat: "shooting",
      success: "FRAPPE ! Le gardien est battu, BUT !",
      failure: "Frappe arrêtée par le gardien."
    },

    dribble: {
      stat: "dribbling",
      success: "Excellent dribble ! Tu élimines ton adversaire.",
      failure: "Le défenseur récupère le ballon."
    }
  };

  const action = actions[type];

  if (!action) return;

  const rating = player.stats[action.stat];

  const probability = Math.max(
    0.15,
    Math.min(0.9, 0.25 + rating / 100 * 0.65)
  );

  const success = Math.random() < probability;

  match.actions++;
  match.minute += Math.floor(Math.random() * 3) + 1;

  player.energy = Math.max(0, player.energy - 3);

  if (success && type === "shoot") {
    match.homeScore++;
    player.goals++;
  }

  if (success && type === "pass") {
    player.assists++;
  }

  description.textContent = success
    ? action.success
    : action.failure;

  if (type === "dribble") {
    document.querySelector(".opponent1").style.transform =
      success ? "translate(-35px, 10px)" : "translate(0, 0)";
  }

  if (type === "shoot") {
    document.querySelector(".ball").style.transform =
      success ? "translate(0, -150px) scale(0.7)" : "translate(0, -35px)";
  }

  if (match.minute >= 90) {
    finishMatch();
    return;
  }

  updateMatchInterface();
  saveGame();
}

function finishMatch() {
  match.completed = true;

  player.appearances++;

  player.careerHistory.push({
    season: player.season,
    score: `${match.homeScore}-${match.awayScore}`,
    goals: player.goals
  });

  player.energy = Math.max(0, player.energy - 10);

  saveGame();
  updateCareer();

  $("matchDescription").textContent =
    `FIN DU MATCH ! Score final : ${match.homeScore}-${match.awayScore}.`;

  ["passButton", "shootButton", "dribbleButton"].forEach(id => {
    $(id).disabled = true;
  });

  updateMatchInterface();
}

// =========================================
// 8. BUTTON EVENTS
// =========================================

$("newCareer").addEventListener("click", () => {
  showScreen("creation");
});

$("continueCareer").addEventListener("click", () => {
  if (!player) {
    alert("Aucune carrière sauvegardée.");
    return;
  }

  updateCareer();
  showScreen("career");
});

$("startCareer").addEventListener("click", createPlayer);

$("matchButton").addEventListener("click", startMatch);

$("trainingButton").addEventListener("click", () => {
  showScreen("training");
});

$("profileButton").addEventListener("click", () => {
  updateCareer();
  showScreen("profile");
});

document.querySelectorAll(".backHome").forEach(button => {
  button.addEventListener("click", () => showScreen("home"));
});

document.querySelectorAll(".backCareer").forEach(button => {
  button.addEventListener("click", () => {
    updateCareer();
    showScreen("career");
  });
});

document.querySelectorAll("[data-training]").forEach(button => {
  button.addEventListener("click", () => {
    trainAttribute(button.dataset.training);
  });
});

$("passButton").addEventListener("click", () => {
  performAction("pass");
});

$("shootButton").addEventListener("click", () => {
  performAction("shoot");
});

$("dribbleButton").addEventListener("click", () => {
  performAction("dribble");
});

// =========================================
// 9. INITIALIZATION
// =========================================

function initializeGame() {
  const hasSave = loadGame();

  if (hasSave) {
    updateCareer();
  }

  showScreen("home");
}

initializeGame();
