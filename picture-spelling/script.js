const team1Name = document.getElementById("team1Name");
const team2Name = document.getElementById("team2Name");
const correctScore1 = document.getElementById("correct1");
const correctScore2 = document.getElementById("correct2");
const incorrectScore1 = document.getElementById("incorrect1");
const incorrectScore2 = document.getElementById("incorrect2");
const bonusScore1 = document.getElementById("bonus1");
const bonusScore2 = document.getElementById("bonus2");
const luckyBoxScore1 = document.getElementById("luckyBox1");
const luckyBoxScore2 = document.getElementById("luckyBox2");
const luckyBoxImg1 = document.getElementById("luckyBoxImg1");
const luckyBoxImg2 = document.getElementById("luckyBoxImg2");
const totalScore1 = document.getElementById("totalScore1");
const totalScore2 = document.getElementById("totalScore2");
const letterBox1 = document.getElementById("letterBox1");
const letterBox2 = document.getElementById("letterBox2");
const imageSection1 = document.getElementById("imageSection1");
const imageSection2 = document.getElementById("imageSection2");
const checkBtn1 = document.getElementById("checkBtn1");
const checkBtn2 = document.getElementById("checkBtn2");
const unitSelection = document.getElementById("unit-selection");
const playAgainOverlay = document.querySelector(".play-again-overlay");
const playAgainBtn = document.getElementById("playAgainBtn");
const finalMessage = document.getElementById("finalMessage");
const gameStatus = document.getElementById("gameStatus");
const luckyBoxButton1 = document.getElementById("luckyBoxButton1");
const luckyBoxButton2 = document.getElementById("luckyBoxButton2");
const magicSound = new Audio('../assets/sounds/magic-sound.mp3');
const correctSound = new Audio('../assets/sounds/correct.mp3');
const incorrectSound = new Audio('../assets/sounds/incorrect.mp3');
const victorySound = new Audio('../assets/sounds/victory.mp3');
import {data} from "../data/data.js";
import { data1 } from "./data.js";
let soundId = "";
let currentUnit;
let roundVersion = 0;
let summaryScheduled = false;
const wideSmartboardQuery = window.matchMedia(
  "(min-width: 1024px) and (min-height: 600px)",
);
const gameMode = wideSmartboardQuery.matches ? "two-team" : "solo";
let gameFinished = false;
document.body.dataset.gameMode = gameMode;
const vocabularyByWord = new Map(
  data.flatMap(unit => unit.wordList).map(word => [word.word, word])
);
const boxList = [
  {value: 5, imageUrl: "../assets/app-images/lucky-box-5.png"}, 
  {value: 10, imageUrl: "../assets/app-images/lucky-box-10.png"},
  {value: 15, imageUrl: "../assets/app-images/lucky-box-15.png"}
];

function createTeamState(letterBox, imageSection, scoreElements, luckyBoxImage) {
  return {
    letterBox,
    imageSection,
    luckyBoxImage,
    scores: {
      correct: scoreElements.correct,
      incorrect: scoreElements.incorrect,
      bonus: scoreElements.bonus,
      luckyBox: scoreElements.luckyBox,
      total: scoreElements.total,
    },
    values: {
      correct: 0,
      incorrect: 0,
      bonus: 0,
      luckyBox: 0,
      total: 0,
    },
    hits: 0,
    luckyBoxOpened: false,
    wordIndex: -1,
    questionQueue: [],
  };
}

const team1 = createTeamState(
  letterBox1,
  imageSection1,
  {
    correct: correctScore1,
    incorrect: incorrectScore1,
    bonus: bonusScore1,
    luckyBox: luckyBoxScore1,
    total: totalScore1,
  },
  luckyBoxImg1,
);

const team2 = createTeamState(
  letterBox2,
  imageSection2,
  {
    correct: correctScore2,
    incorrect: incorrectScore2,
    bonus: bonusScore2,
    luckyBox: luckyBoxScore2,
    total: totalScore2,
  },
  luckyBoxImg2,
);

function getTeam(letterBox) {
  return letterBox === letterBox1 ? team1 : team2;
}

function resetTeamState(team) {
  team.values.correct = 0;
  team.values.incorrect = 0;
  team.values.bonus = 0;
  team.values.luckyBox = 0;
  team.values.total = 0;
  team.hits = 0;
  team.luckyBoxOpened = false;
  team.wordIndex = -1;
  team.questionQueue = [];
  team.luckyBoxImage.src = "../assets/app-images/lucky-box-closed.png";
  team.luckyBoxImage.alt = "Closed Lucky Box";
  const luckyBoxButton = team === team1 ? luckyBoxButton1 : luckyBoxButton2;
  luckyBoxButton.disabled = false;
  renderTeamScores(team);
}

function renderTeamScores(team) {
  Object.entries(team.scores).forEach(([name, element]) => {
    element.textContent = team.values[name];
  });
  team.scores.total.style.color = team.values.total > 0 ? "greenyellow" : "red";
}

function updateTeamTotal(team) {
  team.values.total =
    team.values.correct +
    team.values.bonus +
    team.values.luckyBox -
    (team.values.incorrect * 2);
  renderTeamScores(team);
}

function announce(message) {
  gameStatus.textContent = "";
  requestAnimationFrame(() => {
    gameStatus.textContent = message;
  });
}

function getVocabularyWord(word) {
  const vocabularyWord = vocabularyByWord.get(word);
  if (!vocabularyWord) {
    throw new Error(`Missing vocabulary entry for "${word}"`);
  }
  return vocabularyWord;
}

let units = [];
data1.forEach(unit => {
  let reviewWords = [];
  let reviewId = [];

  unit.groups.forEach(wordGroup => {
    const words = wordGroup.words.map(getVocabularyWord);
    units.push({
      unit: unit.unit,
      sound: unit.sound,
      ...wordGroup,
      words,
    });

    reviewId.push(wordGroup.id);
    reviewWords.push(...words);
  });

  // creating the reivew unit
  units.push({
    unit: unit.unit,
    sound: unit.sound,
    id: reviewId.join('-'),
    words: reviewWords,
  })
})

// dinamically create the option elements for the units
function populateSelect() {
  unitSelection.innerHTML = "";
  units.forEach(unit => {
    const option = document.createElement("option");
    option.value = unit.id;
    option.textContent = `Unit-${unit.unit}: ${unit.sound}, ${unit.id}`;
    unitSelection.appendChild(option);
  })
}
populateSelect();

function getShuffledIndexes(length) {
  const indexes = Array.from({ length }, (_, index) => index);
  for (let index = indexes.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [indexes[index], indexes[randomIndex]] = [indexes[randomIndex], indexes[index]];
  }
  return indexes;
}

function resetQuestionQueue(team) {
  team.questionQueue = getShuffledIndexes(currentUnit.words.length);
  team.wordIndex = -1;
}

function selectNextWordIndex(team) {
  if (team.questionQueue.length === 0) {
    resetQuestionQueue(team);
  }
  team.wordIndex = team.questionQueue.shift();
  return team.wordIndex;
}

function resetScores() {
  resetTeamState(team1);
  resetTeamState(team2);
}

// update the contents based on the unit selection
unitSelection.addEventListener("change", (e) => {
  roundVersion += 1;
  summaryScheduled = false;
  soundId = e.target.value;
  currentUnit = units.find(unit => unit.id === soundId);
  gameFinished = false;
  playAgainOverlay.style.display = "none";
  playAgainOverlay.setAttribute("aria-hidden", "true");
  finalMessage.textContent = "";
  checkBtn1.style.display = "";
  checkBtn1.disabled = false;
  checkBtn2.style.display = "";
  checkBtn2.disabled = false;
  resetScores();
  resetQuestionQueue(team1);
  if (gameMode === "two-team") resetQuestionQueue(team2);
  generateQuestion(team1);
  if (gameMode === "two-team") generateQuestion(team2);
  announce("Unit changed. New picture spelling questions are ready.");
})

// Generate the scrambled letters and pictures
function generateQuestion(team) {
  const { letterBox, imageSection } = team;
  letterBox.innerHTML = "";
  imageSection.innerHTML = "";
  const wordIndex = selectNextWordIndex(team);
  const currentWord = currentUnit.words[wordIndex].word;
  const scrambledWord = scrambling(currentWord);

  scrambledWord.split('').forEach(letter => {
    const letterSpan = document.createElement("span");
    letterSpan.textContent = letter;
    letterSpan.className = "scrambled-letter";
    letterSpan.setAttribute("aria-label", `Letter ${letter}. Drag to reorder.`);
    letterSpan.addEventListener("pointerdown", startDrag);
    letterBox.appendChild(letterSpan);
  });

  const currentImage = document.createElement("img");
  currentImage.src = currentUnit.words[wordIndex].imageUrl;
  currentImage.alt = `Picture for the word ${currentWord}`;
  currentImage.className = "vocabulary-img";
  imageSection.appendChild(currentImage);
}

// function to scrumble the words
function scrambling(word) {
  const chars = word.split('');
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  const scrambled = chars.join('');
  return scrambled === word && word.length > 1
    ? `${chars.slice(1).join('')}${chars[0]}`
    : scrambled;
}

soundId = unitSelection.value || units[0]?.id || "";
currentUnit = units.find(unit => unit.id === soundId);
resetQuestionQueue(team1);
if (gameMode === "two-team") resetQuestionQueue(team2);
generateQuestion(team1);
if (gameMode === "two-team") generateQuestion(team2);

// To check the answer
function checkAnswer(letterBox, wordIndex) {
  const team = getTeam(letterBox);
  const unscrambledWord = Array.from(letterBox.children).map(child => child.textContent).join('');
  const originalWord = currentUnit.words[wordIndex].word;
  const isLongWord = unscrambledWord.length > 5;

  // checking the correct and incorrect answers
  if (unscrambledWord === originalWord) {
    correctSound.play();
    team.hits += 1;
    team.values.correct += isLongWord ? 8 : 5;
    Array.from(letterBox.children).forEach(letter => {
      letter.style.backgroundColor = "rgb(7, 175, 7)";
    });
    announce(`${team === team1 ? "Team 1" : "Team 2"} answer is correct.`);
  } else {
    incorrectSound.play();
    team.values.incorrect += 1;
    Array.from(letterBox.children).forEach(letter => {
      letter.style.backgroundColor = "rgb(240, 52, 52)";
    });
    announce(`${team === team1 ? "Team 1" : "Team 2"} answer is incorrect.`);
  }

  if (team.hits > 0 && team.hits % 5 === 0) {
    team.values.bonus += 10;
  }

  updateTeamTotal(team);
}

// check button functions
checkBtn1.addEventListener("click", () => {
  if (gameFinished) return;
  const version = roundVersion;
  checkBtn1.disabled = true;
  checkAnswer(letterBox1, team1.wordIndex);
  setTimeout(() => {
    if (version !== roundVersion || gameFinished) return;
    generateQuestion(team1);
    checkBtn1.disabled = false;
  }, 1000);
})

checkBtn2.addEventListener("click", () => {
  if (gameMode !== "two-team" || gameFinished) return;
  const version = roundVersion;
  checkBtn2.disabled = true;
  checkAnswer(letterBox2, team2.wordIndex);
  setTimeout(() => {
    if (version !== roundVersion || gameFinished) return;
    generateQuestion(team2);
    checkBtn2.disabled = false;
  }, 1000);
})

// The lucky box section
function luckyDraw(team) {
  if (team.luckyBoxOpened || gameFinished) return;

  const version = roundVersion;
  team.luckyBoxOpened = true;
  team.luckyBoxImage.alt = "Opening Lucky Box";
  const luckyBoxButton = team === team1 ? luckyBoxButton1 : luckyBoxButton2;
  luckyBoxButton.disabled = true;
  announce(`${team === team1 ? "Team 1" : "Team 2"} Lucky Box opened.`);
  magicSound.pause();
  magicSound.currentTime = 0;
  magicSound.play();

  const luckyIndex = Math.floor(Math.random() * boxList.length);
  setTimeout(() => {
    if (version !== roundVersion) return;
    team.luckyBoxImage.src = boxList[luckyIndex].imageUrl;
    team.luckyBoxImage.alt = `Lucky Box: ${boxList[luckyIndex].value} points`;
    team.values.luckyBox = boxList[luckyIndex].value;
    updateTeamTotal(team);

    if (gameMode === "solo") {
      setTimeout(() => {
        if (version !== roundVersion || gameFinished) return;
        gameSummarySolo();
        setTimeout(() => {
          if (version !== roundVersion) return;
          playAgainOverlay.style.display = "flex";
        }, 2000);
      }, 2000);
    } else if (
      team1.luckyBoxOpened &&
      team2.luckyBoxOpened &&
      !summaryScheduled
    ) {
      summaryScheduled = true;
      setTimeout(() => {
        if (version !== roundVersion) return;
        gameSummary();
        setTimeout(() => {
          if (version !== roundVersion) return;
          playAgainOverlay.style.display = "flex";
        }, 2000);
      }, 2000);
    }
  }, 1000);
}

luckyBoxButton1.addEventListener("click", () => luckyDraw(team1));
luckyBoxButton2.addEventListener("click", () => luckyDraw(team2));

function gameSummarySolo() {
  gameFinished = true;
  victorySound.play();
  imageSection1.innerHTML = "";
  letterBox1.innerHTML = "";
  checkBtn1.style.display = "none";
  checkBtn1.disabled = true;
  finalMessage.textContent = `Congratulations, ${team1Name.value}! Final score: ${team1.values.total}`;
  announce(finalMessage.textContent);
  document.querySelectorAll('.check-btn').forEach(btn => {
    btn.style.display = "none";
  });
  playAgainOverlay.setAttribute("aria-hidden", "false");
}

// the game summary section
function gameSummary() {
  gameFinished = true;
  imageSection1.innerHTML = "";
  imageSection2.innerHTML = "";
  const img1 = document.createElement('img');
  const img2 = document.createElement('img');
  const img3 = document.createElement('img');
  img1.className = "vocabulary-img";
  img2.className = "vocabulary-img";
  img3.className = "vocabulary-img";
  img1.src = "../assets/app-images/first-winner.jpg";
  img2.src = "../assets/app-images/second-winner.jpg";
  img3.src = "../assets/app-images/handshake.png";
  victorySound.play();
  playAgainOverlay.setAttribute("aria-hidden", "false");
  document.querySelectorAll('.check-btn').forEach(btn => btn.style.display = "none");
  document.querySelectorAll('.letter-box').forEach(box => {
    box.style.width = "100%";
    box.innerHTML = "";
  });
  if (team1.values.total > team2.values.total) {
    imageSection1.appendChild(img1);
    imageSection2.appendChild(img2);
    setWinnerMessage(letterBox1, "The first Winner", team1Name.value);
    setWinnerMessage(letterBox2, "The second Winner", team2Name.value);
    announce(`${team1Name.value} wins first place. ${team2Name.value} wins second place.`);
  } else if (team2.values.total > team1.values.total) {
    imageSection1.appendChild(img2);
    imageSection2.appendChild(img1);
    setWinnerMessage(letterBox1, "The second Winner", team1Name.value);
    setWinnerMessage(letterBox2, "The first Winner", team2Name.value);
    announce(`${team2Name.value} wins first place. ${team1Name.value} wins second place.`);
  } else {
    imageSection1.appendChild(img3);
    imageSection2.appendChild(img3.cloneNode(true));
    document.querySelectorAll('.letter-box').forEach(box => box.textContent = "It's a tie!");
    announce("The game ended in a tie.");
  }
}

function setWinnerMessage(letterBox, prefix, name) {
  letterBox.textContent = `${prefix}: `;
  const nameElement = document.createElement("span");
  nameElement.textContent = name;
  nameElement.style.color = "green";
  letterBox.appendChild(nameElement);
}

const pointerDrags = new Map();

function startDrag(event) {
  if (event.button !== undefined && event.button !== 0) return;

  const letter = event.currentTarget;
  const letterBox = letter.parentElement;
  const rect = letter.getBoundingClientRect();

  pointerDrags.set(event.pointerId, {
    letter,
    letterBox,
    offsetX: event.clientX - rect.left,
    offsetY: event.clientY - rect.top,
    startX: event.clientX,
    startY: event.clientY,
    moved: false,
  });

  letter.setPointerCapture(event.pointerId);
  document.addEventListener("pointermove", moveDrag);
  document.addEventListener("pointerup", finishDrag);
  document.addEventListener("pointercancel", cancelDrag);
}

function moveDrag(event) {
  const drag = pointerDrags.get(event.pointerId);
  if (!drag) return;

  const distance = Math.hypot(
    event.clientX - drag.startX,
    event.clientY - drag.startY,
  );

  if (distance > 6) {
    drag.moved = true;
    drag.letter.classList.add("dragging");
  }

  if (!drag.moved) return;

  drag.letter.style.left = `${event.clientX - drag.offsetX}px`;
  drag.letter.style.top = `${event.clientY - drag.offsetY}px`;
  event.preventDefault();
}

function finishDrag(event) {
  const drag = pointerDrags.get(event.pointerId);
  if (!drag) return;

  if (drag.moved) {
    insertLetterAtPoint(drag.letter, drag.letterBox, event.clientX);
  }

  cleanupDrag(event.pointerId, drag);
  event.preventDefault();
}

function cancelDrag(event) {
  const drag = pointerDrags.get(event.pointerId);
  if (drag) cleanupDrag(event.pointerId, drag);
}

function cleanupDrag(pointerId, drag) {
  drag.letter.classList.remove("dragging");
  drag.letter.style.left = "";
  drag.letter.style.top = "";
  pointerDrags.delete(pointerId);

  if (pointerDrags.size === 0) {
    document.removeEventListener("pointermove", moveDrag);
    document.removeEventListener("pointerup", finishDrag);
    document.removeEventListener("pointercancel", cancelDrag);
  }
}

function insertLetterAtPoint(letter, letterBox, clientX) {
  const letters = Array.from(letterBox.children).filter(child => child !== letter);
  const nextLetter = letters.find(candidate => {
    const rect = candidate.getBoundingClientRect();
    return clientX < rect.left + rect.width / 2;
  });

  if (nextLetter) {
    letterBox.insertBefore(letter, nextLetter);
  } else {
    letterBox.appendChild(letter);
  }
}

// reload button function
playAgainBtn.addEventListener("click", () => location.reload());
