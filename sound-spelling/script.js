const correctBtn1 = document.getElementById("correctBtn1");
const wrongBtn1 = document.getElementById("wrongBtn1");
const correctBtn2 = document.getElementById("correctBtn2");
const wrongBtn2 = document.getElementById("wrongBtn2");
const dropZone1 = document.getElementById("dropzone1");
const dropZone2 = document.getElementById("dropzone2");
const summaryAnimation = document.getElementById("summaryAnimation");
const doneBtn = document.querySelectorAll(".done-btn");
const summaryPanel = document.querySelector(".summary-panel");
const gamePanel = document.querySelector(".container");
const playAgainBtn = document.getElementById("playAgainBtn");
const letterPanel1 = document.getElementById("letterPanel1");
const letterPanel2 = document.getElementById("letterPanel2");
const teamName1 = document.getElementById("teamName1");
const teamName2 = document.getElementById("teamName2");
const score1 = document.getElementById("score1");
const score2 = document.getElementById("score2");
const summaryTeam = document.getElementById("summaryTeam");
const unitSelection = document.getElementById("unit-selection");
const gameStatus = document.createElement("p");
const correctSound = new Audio('../assets/sounds/correct.mp3');
const incorrectSound = new Audio('../assets/sounds/incorrect.mp3');
const victorySound = new Audio('../assets/sounds/victory.mp3');
import {data} from "./data.js";
let unitIndex = "1";
let gameVersion = 0;
gameStatus.className = "visually-hidden";
gameStatus.setAttribute("aria-live", "polite");
document.body.appendChild(gameStatus);

function announce(message) {
  gameStatus.textContent = "";
  requestAnimationFrame(() => {
    gameStatus.textContent = message;
  });
}

function createTeamState(id, nameInput, scoreElement, dropzone, letterPanel) {
  return {
    id,
    nameInput,
    scoreElement,
    dropzone,
    letterPanel,
    score: 0,
    answerLocked: false,
  };
}

const teams = [
  createTeamState("team1", teamName1, score1, dropZone1, letterPanel1),
  createTeamState("team2", teamName2, score2, dropZone2, letterPanel2),
];

function resetTeam(team) {
  team.score = 0;
  team.scoreElement.textContent = "0";
  team.dropzone.replaceChildren();
  team.letterPanel.replaceChildren();
  team.answerLocked = false;
}

function resetGame({ preserveNames = true } = {}) {
  gameVersion += 1;
  document.body.style.cursor = "";
  pointerDrags.forEach(drag => {
    if (drag.source.closest(".letter-panel")) {
      drag.bubble.remove();
    }
  });
  pointerDrags.clear();
  document.removeEventListener("pointermove", moveDrag);
  document.removeEventListener("pointerup", finishDrag);
  document.removeEventListener("pointercancel", cancelDrag);
  document.removeEventListener("touchmove", moveTouch);
  document.removeEventListener("touchend", finishTouch);
  document.removeEventListener("touchcancel", cancelTouch);
  document.querySelectorAll(".dropzone-ready, .dropzone-target").forEach(dropzone => {
    dropzone.classList.remove("dropzone-ready", "dropzone-target");
  });
  teams.forEach(team => {
    resetTeam(team);
  });
  summaryAnimation.replaceChildren();
  summaryTeam.replaceChildren();
  summaryPanel.style.display = "none";
  gamePanel.style.display = "";
  if (!preserveNames) {
    teamName1.value = "Team-1";
    teamName2.value = "Team-2";
  }
}

// Dinamically create options elements in the select elements
function populateSelect() {
  unitSelection.innerHTML = "";
  data.forEach(item => {
    const option = document.createElement("option");
    option.value = item.unit;
    option.textContent = `Unit-${item.unit}: ${item.title}`;
    unitSelection.appendChild(option);
  })
}
populateSelect();

function getSelectedUnit() {
  const selectedUnit = data.find(unit => unit.unit === unitIndex);
  if (!selectedUnit) {
    throw new Error(`Missing sound-spelling unit "${unitIndex}"`);
  }
  if (!Array.isArray(selectedUnit.wordList) || selectedUnit.wordList.length === 0) {
    throw new Error(`Sound-spelling unit "${unitIndex}" has no words`);
  }
  return selectedUnit;
}

function createBubbleElement(word, teamId, unit) {
  const bubble = document.createElement("div");
  bubble.className = unit === "Testing" ? "spell-bubble" : "bubble";
  bubble.textContent = word;
  bubble.dataset.team = teamId;
  bubble.setAttribute("aria-label", `Drag ${word}`);
  bubble.tabIndex = 0;
  bubble.setAttribute("role", "button");
  bindBubbleInteractions(bubble);
  return bubble;
}

function bindBubbleInteractions(bubble) {
  if (window.PointerEvent) {
    bubble.addEventListener("pointerdown", startDrag);
  } else {
    bubble.addEventListener("touchstart", startTouch, { passive: false });
  }
  bubble.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    moveBubbleWithKeyboard(bubble);
  });
}

function moveBubbleWithKeyboard(bubble) {
  const team = teams.find(item =>
    item.letterPanel.contains(bubble) || item.dropzone.contains(bubble),
  );
  if (!team) return;

  if (team.letterPanel.contains(bubble)) {
    bubble.classList.add("new-bubble");
    bubble.className = unitIndex === "Testing"
      ? "spell-bubble new-bubble"
      : "bubble new-bubble";
    team.dropzone.appendChild(bubble);
    announce(`${bubble.textContent} moved to ${team.nameInput.value || team.id} drop zone.`);
  } else {
    team.letterPanel.appendChild(bubble);
    bubble.className = unitIndex === "Testing" ? "spell-bubble" : "bubble";
    announce(`${bubble.textContent} moved back to ${team.nameInput.value || team.id} letter panel.`);
  }
  bubble.focus();
}

// update the changes from unit selection
unitSelection.addEventListener("change", (e) => {
  unitIndex = e.target.value;
  resetGame();
  teams.forEach(team => createBubble(team.id, team.letterPanel));
  announce(`Unit ${unitIndex} loaded.`);
})

// --- Create text bubbles and assign drag and drop listeners to them ---
function createBubble(teamId, letterPanel) {
  const currentUnit = getSelectedUnit();
  const fragment = document.createDocumentFragment();
  letterPanel.replaceChildren();
  dropZone1.replaceChildren();
  dropZone2.replaceChildren();

  currentUnit.wordList.forEach(word => {
    fragment.appendChild(createBubbleElement(word, teamId, currentUnit.unit));
  });
  letterPanel.appendChild(fragment);
}
createBubble("team1", letterPanel1);
createBubble("team2", letterPanel2);

// The drag and drop functions
const pointerDrags = new Map();

function startDrag(event) {
  if (event.button !== undefined && event.button !== 0) return;

  const source = event.currentTarget;
  beginDrag(source, event.pointerId, event.clientX, event.clientY);
  source.setPointerCapture?.(event.pointerId);
  document.addEventListener("pointermove", moveDrag);
  document.addEventListener("pointerup", finishDrag);
  document.addEventListener("pointercancel", cancelDrag);
  event.preventDefault();
}

function startTouch(event) {
  const touch = event.changedTouches[0];
  if (!touch) return;

  beginDrag(event.currentTarget, touch.identifier, touch.clientX, touch.clientY);
  event.preventDefault();
  document.addEventListener("touchmove", moveTouch, { passive: false });
  document.addEventListener("touchend", finishTouch, { passive: false });
  document.addEventListener("touchcancel", cancelTouch, { passive: false });
}

function beginDrag(source, pointerId, clientX, clientY) {
  const sourceTeam = teams.find(team =>
    team.letterPanel.contains(source) || team.dropzone.contains(source),
  );
  if (!sourceTeam) return;

  const rect = source.getBoundingClientRect();
  const dragVersion = gameVersion;
  const bubble = source.closest(".letter-panel")
    ? source.cloneNode(true)
    : source;

  bubble.dataset.team = sourceTeam.id;
  bubble.classList.add("dragging");
  bubble.style.pointerEvents = "none";
  bubble.style.left = `${clientX - rect.left}px`;
  bubble.style.top = `${clientY - rect.top}px`;

  if (source.closest(".letter-panel")) {
    document.body.appendChild(bubble);
  }

  pointerDrags.set(pointerId, {
    bubble,
    source,
    sourceTeam,
    dragVersion,
    offsetX: clientX - rect.left,
    offsetY: clientY - rect.top,
  });

  sourceTeam.dropzone.classList.add("dropzone-ready");
}

function moveDrag(event) {
  const drag = pointerDrags.get(event.pointerId);
  if (!drag) return;

  moveBubble(drag, event.clientX, event.clientY);
  event.preventDefault();
}

function finishDrag(event) {
  const drag = pointerDrags.get(event.pointerId);
  if (!drag) return;

  finishBubbleDrag(drag, event.pointerId, event.clientX, event.clientY);
  event.preventDefault();
}

function cancelDrag(event) {
  const drag = pointerDrags.get(event.pointerId);
  if (!drag) return;
  cancelBubbleDrag(drag, event.pointerId);
}

function moveTouch(event) {
  const touch = Array.from(event.changedTouches).find(item => pointerDrags.has(item.identifier));
  if (!touch) return;

  const drag = pointerDrags.get(touch.identifier);
  moveBubble(drag, touch.clientX, touch.clientY);
  event.preventDefault();
}

function finishTouch(event) {
  const touch = Array.from(event.changedTouches).find(item => pointerDrags.has(item.identifier));
  if (!touch) return;

  const drag = pointerDrags.get(touch.identifier);
  finishBubbleDrag(drag, touch.identifier, touch.clientX, touch.clientY);
  event.preventDefault();
}

function cancelTouch(event) {
  const touch = Array.from(event.changedTouches).find(item => pointerDrags.has(item.identifier));
  if (!touch) return;

  const drag = pointerDrags.get(touch.identifier);
  cancelBubbleDrag(drag, touch.identifier);
}

function moveBubble(drag, clientX, clientY) {
  drag.bubble.style.left = `${clientX - drag.offsetX}px`;
  drag.bubble.style.top = `${clientY - drag.offsetY}px`;

  const target = document.elementFromPoint(clientX, clientY);
  const targetDropzone = target?.closest(".dropzone");
  document.querySelectorAll(".dropzone.dropzone-target").forEach(dropzone => {
    dropzone.classList.remove("dropzone-target");
  });

  if (targetDropzone === drag.sourceTeam.dropzone) {
    targetDropzone.classList.add("dropzone-target");
  }
}

function finishBubbleDrag(drag, pointerId, clientX, clientY) {
  const target = document.elementFromPoint(clientX, clientY);
  const targetDropzone = target?.closest(".dropzone");
  const validDrop =
    drag.dragVersion === gameVersion &&
    targetDropzone === drag.sourceTeam.dropzone;

  if (validDrop) {
    drag.bubble.classList.remove("dragging");
    drag.bubble.classList.add("new-bubble");
    drag.bubble.style.pointerEvents = "";
    if (drag.source.closest(".letter-panel")) {
      bindBubbleInteractions(drag.bubble);
    }
    insertBubbleAtPoint(drag.bubble, drag.sourceTeam.dropzone, clientX);
  } else if (drag.source.closest(".letter-panel")) {
    drag.bubble.remove();
  } else if (drag.source.closest(".dropzone")) {
    drag.bubble.remove();
    announce(`${drag.bubble.textContent} removed from the drop zone.`);
  }

  cleanupDrag(pointerId, drag);
}

function cancelBubbleDrag(drag, pointerId) {
  if (drag.source.closest(".letter-panel")) {
    drag.bubble.remove();
  }
  cleanupDrag(pointerId, drag);
}

function cleanupDrag(pointerId, drag) {
  drag.bubble.classList.remove("dragging");
  drag.bubble.style.pointerEvents = "";
  drag.bubble.style.left = "";
  drag.bubble.style.top = "";
  drag.sourceTeam.dropzone.classList.remove("dropzone-ready", "dropzone-target");
  pointerDrags.delete(pointerId);

  if (pointerDrags.size === 0) {
    document.removeEventListener("pointermove", moveDrag);
    document.removeEventListener("pointerup", finishDrag);
    document.removeEventListener("pointercancel", cancelDrag);
    document.removeEventListener("touchmove", moveTouch);
    document.removeEventListener("touchend", finishTouch);
    document.removeEventListener("touchcancel", cancelTouch);
  }
}

function insertBubbleAtPoint(bubble, dropzone, clientX) {
  const existingBubbles = Array.from(
    dropzone.querySelectorAll(".new-bubble"),
  ).filter(candidate => candidate !== bubble);
  const nextBubble = existingBubbles.find(candidate => {
    const rect = candidate.getBoundingClientRect();
    return clientX < rect.left + rect.width / 2;
  });

  if (nextBubble) {
    dropzone.insertBefore(bubble, nextBubble);
  } else {
    dropzone.appendChild(bubble);
  }
}

// --- CHECK ANSWERS ---
function correctAnswer(team) {
  const { scoreElement: score, dropzone } = team;
  if (team.answerLocked || !dropzone.querySelector(".new-bubble")) return;

  team.answerLocked = true;
  correctSound.pause();
  correctSound.currentTime = 0;
  correctSound.play();
  team.score += 5;
  score.textContent = team.score;
  announce(`${team.nameInput.value || team.id} answer marked correct. Score ${team.score}.`);
  dropzone.querySelectorAll('.new-bubble').forEach(bubble => {
    bubble.style.backgroundColor = 'rgb(131, 245, 131)';
    bubble.style.color = 'white';
    const version = gameVersion;
    setTimeout(() => {
      if (version !== gameVersion) return;
      bubble.remove();
      if (!dropzone.querySelector(".new-bubble")) {
        team.answerLocked = false;
      }
    }, 1000);
  });
}

function wrongAnswer(team) {
  const { scoreElement: score, dropzone } = team;
  if (team.answerLocked || !dropzone.querySelector(".new-bubble")) return;

  team.answerLocked = true;
  incorrectSound.pause();
  incorrectSound.currentTime = 0;
  incorrectSound.play();
  team.score -= 2;
  score.textContent = team.score;
  announce(`${team.nameInput.value || team.id} answer marked incorrect. Score ${team.score}.`);
  dropzone.querySelectorAll('.new-bubble').forEach(bubble => {
    bubble.style.backgroundColor = 'rgb(245, 131, 131)';
    bubble.style.color = 'white';
    const version = gameVersion;
    setTimeout(() => {
      if (version !== gameVersion) return;
      bubble.remove();
      if (!dropzone.querySelector(".new-bubble")) {
        team.answerLocked = false;
      }
    }, 1000);
  });
}

correctBtn1.addEventListener("click", () => correctAnswer(teams[0]));
wrongBtn1.addEventListener("click", () => wrongAnswer(teams[0]));
correctBtn2.addEventListener("click", () => correctAnswer(teams[1]));
wrongBtn2.addEventListener("click", () => wrongAnswer(teams[1]));

// --- SUMMARY SECTION ---
function summaryVideo() {
  const imgSources = [
    '../assets/memes/amazing1.gif',
    '../assets/memes/amazing2.gif',
    '../assets/memes/omg1.gif',
    '../assets/memes/well-done1.gif',
    '../assets/memes/wow1.gif',
    '../assets/memes/wow2.gif',
    '../assets/memes/wow3.gif'
  ];
  const randomIndex = Math.floor(Math.random() * imgSources.length);
  const img = document.createElement('img');
  img.className = 'animation-gif';
  img.src = imgSources[randomIndex];
  img.alt = "Celebration animation";
  summaryAnimation.appendChild(img);
}

function determineWinners() {
  const score1Value = teams[0].score;
  const score2Value = teams[1].score;
  summaryTeam.replaceChildren();

  const team1Line = document.createElement("p");
  const team2Line = document.createElement("p");
  team1Line.textContent = `${teamName1.value || "Team 1"}: Score ${score1Value}`;
  team2Line.textContent = `${teamName2.value || "Team 2"}: Score ${score2Value}`;

  if (score1Value > score2Value) {
    team1Line.prepend(document.createTextNode("🥇 "));
    team2Line.prepend(document.createTextNode("🥈 "));
  } else if (score1Value === score2Value) {
    team1Line.prepend(document.createTextNode("🤝 "));
    team2Line.prepend(document.createTextNode("🤝 "));
  } else {
    team1Line.prepend(document.createTextNode("🥈 "));
    team2Line.prepend(document.createTextNode("🥇 "));
  }

  summaryTeam.append(team1Line, team2Line);
  victorySound.play();
  summaryVideo();
  announce("Game summary ready.");
}

doneBtn.forEach(btn => {
  btn.addEventListener("click", () => {
    gameVersion += 1;
    announce("Game finished.");
    gamePanel.style.display = 'none';
    summaryPanel.style.display = 'grid';
    determineWinners();
  });
});

playAgainBtn.addEventListener("click", () => {
  resetGame();
  teams.forEach(team => createBubble(team.id, team.letterPanel));
  announce("New game started.");
});
