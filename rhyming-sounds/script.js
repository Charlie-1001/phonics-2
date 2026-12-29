const teamName1 = document.getElementById('name1');
const teamName2 = document.getElementById('name2');
const score1 = document.getElementById('score1');
const score2 = document.getElementById('score2');
const cardPanel1 = document.getElementById('cardPanel1');
const cardPanel2 = document.getElementById('cardPanel2');
const unitSelect = document.getElementById('unitSelection');
const firstWinnerName = document.getElementById('firstWinnerName');
const secondWinnerName = document.getElementById('secondWinnerName');
const firstWinnerScore = document.getElementById('firstWinnerScore');
const secondWinnerScore = document.getElementById('secondWinnerScore');
const firstMedal = document.getElementById('firstMedal');
const secondMedal = document.getElementById('secondMedal');
const announcementText = document.getElementById('announcementText');
const playAgainBtn = document.getElementById('playAgainBtn');
const doneBtn = document.getElementById('doneBtn');
const pictureWordToggleBtn = document.getElementById('pictureWordToggleBtn');
const gameStatus = document.getElementById('gameStatus');
const gameScene = document.querySelector('.game-scene');
const victoryScene = document.querySelector('.victory-scene');

// import and modify data to include the review units after two units
import { data } from "./data.js";

const unitsPerReview = 2;
let units = [];

for (let i = 0; i < data.length; i += unitsPerReview) {
  const unitA = {
    ...data[i],
    id: units.length,
  }
  units.push(unitA);

  const unitB = data[i + 1];
  if (unitB) {
    units.push({
      ...unitB,
      id: units.length,
    })
  }

  if (data[i + 1]) {
    units.push({
      id: units.length,
      unit: `Review-${(i/unitsPerReview) + 1}`,
      title: `${data[i].title}, ${data[i + 1].title}`,
      wordList: [
        ...data[i].wordList, ...data[i + 1].wordList
      ]
    })
  }
}

// audios
const soundFiles = {
  correct: '../assets/sounds/correct.mp3',
  incorrect: '../assets/sounds/incorrect.mp3',
  victory: '../assets/sounds/victory.mp3',
  select: '../assets/sounds/select.mp3',
}

// play sounds function
function playSound(sound) {
  const audio = new Audio(soundFiles[sound]);
  audio.currentTime = 0;
  audio.play();
}

// TEAM STATES
let roundVersion = 0;

function announce(message) {
  gameStatus.textContent = "";
  requestAnimationFrame(() => {
    gameStatus.textContent = message;
  });
}

function createTeamState(teamNumber, nameInput, scoreElement, cardPanel) {
  return {
    teamNumber,
    nameInput,
    scoreElement,
    cardPanel,
    selectedCard: null,
    score: 0,
    hiddenCards: 0,
    inputLocked: false,
  };
}

const teamState = {
  1: createTeamState(1, teamName1, score1, cardPanel1),
  2: createTeamState(2, teamName2, score2, cardPanel2),
};

function resetTeamState(team) {
  team.selectedCard = null;
  team.score = 0;
  team.hiddenCards = 0;
  team.inputLocked = false;
  team.scoreElement.textContent = "0";
  team.cardPanel.replaceChildren();
}

function resetRoundState() {
  roundVersion += 1;
  resetTeamState(teamState[1]);
  resetTeamState(teamState[2]);
  showHidePicture();
}

function resetToUnit(unit) {
  resetRoundState();
  wordPairs1 = getRoundCards(unit);
  wordPairs2 = getRoundCards(unit);
  populateCards(wordPairs1, 1);
  populateCards(wordPairs2, 2);
}

// Populating the unit selections
units.forEach(unit => {
  const unitOption = document.createElement('option');
  unitOption.textContent = `${unit.unit}: ${unit.title}`;
  unitOption.value = unit.id;
  unitSelect.appendChild(unitOption);
})

unitSelect.addEventListener('change', (e) => {
  const selectedUnit = units[Number(e.target.value)];
  if (!selectedUnit) return;

  resetToUnit(selectedUnit);
})

// The pictuer/word toggle button
let showPicture = true;

pictureWordToggleBtn.addEventListener('click', () => {
  showPicture = !showPicture;
  pictureWordToggleBtn.textContent = showPicture ? 'Words' : 'Pictures';
  pictureWordToggleBtn.setAttribute("aria-pressed", String(showPicture));
  document.querySelectorAll('.card-box').forEach(cardBox => {
    cardBox.classList.toggle('toggleShow');
  })
});

function showHidePicture() {
  document.querySelectorAll('.card-box').forEach(cardBox => {
    showPicture ? cardBox.classList.remove('toggleShow') : cardBox.classList.add('toggleShow');
  })
}

// Returns a new shuffled array (Fisher-Yates shuffle)
function shuffle(array) {
  const arr = [...array];

  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return arr;
}

// Returns a specified number of random rhyming pairs from a unit.
const numOfCards = 6;
function getRandomWords(unit) {
  const groups = shuffle(unit);

  const selectedWords = [];
  const shuffledGroups = groups.map(group => ({
    ...group,
    rhymingWords: shuffle(group.rhymingWords),
  }));

  while (selectedWords.length < numOfCards) {
    let added = false;

    for (const group of shuffle(shuffledGroups)) {
      if (group.rhymingWords.length >= 2) {
        const ending = group.ending;
        selectedWords.push(
          { ...group.rhymingWords.pop(), ending },
          { ...group.rhymingWords.pop(), ending },
        );

        added = true;

        if (selectedWords.length >= numOfCards) {
          return shuffle(selectedWords);
        }
      }
    }

    if (!added) break;
  }

  return shuffle(selectedWords);
}

function getRoundCards(unit) {
  const cards = getRandomWords(unit.wordList);
  return cards.length === numOfCards ? cards : [];
}

let wordPairs1 = getRoundCards(units[Number(unitSelect.value)]);
let wordPairs2 = getRoundCards(units[Number(unitSelect.value)]);

// CREATE CARDS
function populateCards(cards, team) {

  const panel = team === 1 ? cardPanel1 : cardPanel2;

  panel.replaceChildren();

  if (cards.length === 0) {
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = "This unit does not have enough rhyme pairs.";
    panel.appendChild(message);
    return;
  }

  cards.forEach(card => {

    const cardBox = document.createElement("div");
    cardBox.className = "card-box";
    const cardImage = document.createElement("img");
    cardImage.src = card.imageUrl;
    cardImage.alt = `Picture for ${card.word}`;

    const cardText = document.createElement('h1');
    cardText.textContent = card.word;
    cardBox.tabIndex = 0;
    cardBox.setAttribute("role", "button");
    cardBox.setAttribute("aria-label", `Rhyme card ${card.word}`);

    cardBox.appendChild(cardImage);
    cardBox.appendChild(cardText);

    // Store useful information
    cardBox.dataset.word = card.word;
    cardBox.dataset.rhyme = card.ending;
    cardBox.dataset.team = team;
    cardBox.dataset.round = String(roundVersion);

    cardBox.addEventListener("click", handleCardClick);
    cardBox.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      cardBox.click();
    });

    panel.appendChild(cardBox);

    showHidePicture();
  });

}

populateCards(wordPairs1, 1);
populateCards(wordPairs2, 2);

// CARD CLICK
function handleCardClick(e) {
  const card = e.currentTarget;

  // Ignore hidden or matched cards
  if (
    card.classList.contains("matched") ||
    card.classList.contains("hidden") ||
    card.dataset.round !== String(roundVersion)
  ) return;

  const team = Number(card.dataset.team);
  const state = teamState[team];

  if (state.inputLocked) return;
  if (card.dataset.team !== String(team)) return;

  playSound('select');

  // Ignore clicking the same card twice
  if (state.selectedCard === card) return;

  // First Card
  if (!state.selectedCard) {

    state.selectedCard = card;
    card.classList.add("selected");
    announce(`${card.dataset.word} selected.`);

    return;
  }

  // Second Card
  card.classList.add("selected");
  state.inputLocked = true;

  checkMatch(state.selectedCard, card, team);

  state.selectedCard = null;

}

// CHECK MATCH
function checkMatch(card1, card2, team) {
  const version = roundVersion;
  const state = teamState[team];

  const isMatch =
    card1.dataset.rhyme === card2.dataset.rhyme;

  if (isMatch) {
    playSound('correct');
    announce(`${card1.dataset.word} and ${card2.dataset.word} rhyme.`);

    // Remove yellow border
    card1.classList.remove("selected");
    card2.classList.remove("selected");

    // Add green border
    card1.classList.add("matched");
    card2.classList.add("matched");

    updateScore(team, true);
     teamState[team].hiddenCards += 2;

    // Shrink then disappear
    setTimeout(() => {
      if (version !== roundVersion) return;
      card1.classList.add("hidden");
      card2.classList.add("hidden");
      state.inputLocked = false;
    }, 500);

    // regenerate the cards
    if (teamState[team].hiddenCards >= numOfCards) {
      setTimeout(() => {
        if (version !== roundVersion) return;
        const selectedUnit = units[Number(unitSelect.value)];
        if (!selectedUnit) return;
        const nextCards = getRoundCards(selectedUnit);
        if (team === 1) {
          wordPairs1 = nextCards;
          populateCards(wordPairs1, 1);
        } else {
          wordPairs2 = nextCards;
          populateCards(wordPairs2, 2);
        }
        teamState[team].hiddenCards = 0;
        state.inputLocked = false;
      }, 1000)
    }
  }

  else {
    playSound('incorrect');
    announce(`${card1.dataset.word} and ${card2.dataset.word} do not rhyme.`);

    // minus scores
    updateScore(team, false);

    // Remove yellow
    card1.classList.remove("selected");
    card2.classList.remove("selected");

    // Show red border
    card1.classList.add("wrong");
    card2.classList.add("wrong");

    setTimeout(() => {
      if (version !== roundVersion) return;

      card1.classList.remove("wrong");
      card2.classList.remove("wrong");
      state.inputLocked = false;

    }, 1000);

  }

}

// SCORE
function updateScore(team, state) {
  const teamData = teamState[team];
  teamData.score = state
    ? teamData.score + 1
    : Math.max(0, teamData.score - 1);
  teamData.scoreElement.textContent = teamData.score;
}

// determine the winners
function determineWinners() {
  const score1Value = teamState[1].score;
  const score2Value = teamState[2].score;
  const team1Name = teamName1.value.trim() || "Team 1";
  const team2Name = teamName2.value.trim() || "Team 2";

  firstMedal.src = './assets/medal-first.png';
  secondMedal.src = './assets/medal-second.png';
  announcementText.textContent = "You both did an amazing job! 🤓🎉";

  // a tie condition
  if (score1Value === score2Value) {
    firstWinnerName.textContent = team1Name;
    firstWinnerScore.textContent = score1Value;
    secondWinnerName.textContent = team2Name;
    secondWinnerScore.textContent = score2Value;
    firstMedal.src = './assets/medal-first.png';
    secondMedal.src = './assets/medal-placeholder.png';
    announcementText.textContent =
      score1Value === 0
        ? "You both tried! Let's try one more time! 🚀💪"
        : "It's a tie! You both did an amazing job! 🤝🎉";
    firstWinnerScore.setAttribute("aria-label", `${team1Name} score ${score1Value}`);
    secondWinnerScore.setAttribute("aria-label", `${team2Name} score ${score2Value}`);
    return;
  }

  const firstTeam = score1Value > score2Value ? 1 : 2;
  const secondTeam = firstTeam === 1 ? 2 : 1;

  firstWinnerName.textContent =
    firstTeam === 1 ? team1Name : team2Name;
  firstWinnerScore.textContent =
    firstTeam === 1 ? score1Value : score2Value;

  secondWinnerName.textContent =
    secondTeam === 1 ? team1Name : team2Name;
  secondWinnerScore.textContent =
    secondTeam === 1 ? score1Value : score2Value;
  firstWinnerScore.setAttribute(
    "aria-label",
    `${firstTeam === 1 ? team1Name : team2Name} score ${firstTeam === 1 ? score1Value : score2Value}`,
  );
  secondWinnerScore.setAttribute(
    "aria-label",
    `${secondTeam === 1 ? team1Name : team2Name} score ${secondTeam === 1 ? score1Value : score2Value}`,
  );
}

// done button function
doneBtn.addEventListener('click', () => {
  playSound('victory');
  determineWinners();

  gameScene.style.display = "none";
  victoryScene.style.display = "flex";
  victoryScene.setAttribute("aria-hidden", "false");
  playAgainBtn.focus();
})

playAgainBtn.addEventListener('click', () => {
  victoryScene.style.display = "none";
  victoryScene.setAttribute("aria-hidden", "true");
  gameScene.style.display = "";
  resetRoundState();
  const selectedUnit = units[Number(unitSelect.value)];
  if (selectedUnit) resetToUnit(selectedUnit);
  announce("New game started.");
})