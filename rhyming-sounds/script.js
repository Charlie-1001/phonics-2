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
const teamState = {
  1: {
    selectedCard: null,
    score: 0,
    hiddenCards: 0,
  },
  2: {
    selectedCard: null,
    score: 0,
    hiddenCards: 0,
  },
};

// Populating the unit selections
units.forEach(unit => {
  const unitOption = document.createElement('option');
  unitOption.textContent = `${unit.unit}: ${unit.title}`;
  unitOption.value = unit.id;
  unitSelect.appendChild(unitOption);
})

unitSelect.addEventListener('change', (e) => {
  const wordPairs1 = getRandomWords(units[e.target.value].wordList);
  const wordPairs2 = getRandomWords(units[e.target.value].wordList);
  populateCards(wordPairs1, 1);
  populateCards(wordPairs2, 2);
})

// The pictuer/word toggle button
let showPicture = true;

pictureWordToggleBtn.addEventListener('click', () => {
  showPicture = !showPicture;
  pictureWordToggleBtn.textContent = showPicture ? 'Words' : 'Pictures';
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
    rhymingWords: shuffle(group.rhymingWords)
  }));

  while (selectedWords.length < numOfCards) {
    let added = false;

    for (const group of shuffle(shuffledGroups)) {
      if (group.rhymingWords.length >= 2) {
        selectedWords.push(
          group.rhymingWords.pop(),
          group.rhymingWords.pop()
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

const wordPairs1 = getRandomWords(units[unitSelect.value].wordList);
const wordPairs2 = getRandomWords(units[unitSelect.value].wordList);

// CREATE CARDS
function populateCards(cards, team) {

  const panel = team === 1 ? cardPanel1 : cardPanel2;

  panel.innerHTML = "";

  cards.forEach(card => {

    const cardBox = document.createElement("div");
    cardBox.className = "card-box";
    cardBox.classList.remove('hidden');

    const cardImage = document.createElement("img");
    cardImage.src = card.imageUrl;

    const cardText = document.createElement('h1');
    cardText.textContent = card.word;

    cardBox.appendChild(cardImage);
    cardBox.appendChild(cardText);

    // Store useful information
    cardBox.dataset.word = card.word;
    cardBox.dataset.rhyme = card.word.slice(-2);
    cardBox.dataset.team = team;

    cardBox.addEventListener("click", handleCardClick);

    panel.appendChild(cardBox);

    showHidePicture();
  });

}

populateCards(wordPairs1, 1);
populateCards(wordPairs2, 2);

// CARD CLICK
function handleCardClick(e) {
  playSound('select');

  const card = e.currentTarget;

  // Ignore hidden or matched cards
  if (
    card.classList.contains("matched") ||
    card.classList.contains("hidden")
  ) return;

  const team = Number(card.dataset.team);
  const state = teamState[team];

  // Ignore clicking the same card twice
  if (state.selectedCard === card) return;

  // First Card
  if (!state.selectedCard) {

    state.selectedCard = card;
    card.classList.add("selected");

    return;
  }

  // Second Card
  card.classList.add("selected");

  checkMatch(state.selectedCard, card, team);

  state.selectedCard = null;

}

// CHECK MATCH
function checkMatch(card1, card2, team) {

  const isMatch =
    card1.dataset.rhyme === card2.dataset.rhyme;

  if (isMatch) {
    playSound('correct');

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
      card1.classList.add("hidden");
      card2.classList.add("hidden");
    }, 500);

    // regenerate the cards
    if (teamState[team].hiddenCards >= numOfCards) {
      setTimeout(() => {
        team === 1 ? populateCards(wordPairs1, 1) : populateCards(wordPairs2, 2);
        teamState[team].hiddenCards = 0;
      }, 1000)
    }
  }

  else {
    playSound('incorrect');

    // minus scores
    updateScore(team, false);

    // Remove yellow
    card1.classList.remove("selected");
    card2.classList.remove("selected");

    // Show red border
    card1.classList.add("wrong");
    card2.classList.add("wrong");

    setTimeout(() => {

      card1.classList.remove("wrong");
      card2.classList.remove("wrong");

    }, 1000);

  }

}

// SCORE
function updateScore(team, state) {

  teamState[team].score = state ? teamState[team].score + 1 : teamState[team].score - 1;

  if (team === 1) {
    score1.textContent = teamState[1].score;
  }
  else {
    score2.textContent = teamState[2].score;
  }

}

// determine the winners
function determineWinners() {
  const score1 = teamState[1].score;
  const score2 = teamState[2].score;

  // a tie condition
  if (score1 !== 0 && score2 !== 0 && score1 === score2) {
    firstWinnerName.textContent = teamName1.value;
    firstWinnerScore.textContent = score1;
    secondWinnerName.textContent = teamName2.value;
    secondMedal.src = './assets/medal-first.png';
    secondWinnerScore.textContent = score2;
    return;
  }

  // not attempting condition
  if (score1 === 0 && score2 === 0) {
    firstWinnerName.textContent = teamName1.value;
    firstMedal.src = './assets/medal-placeholder.png';
    firstWinnerScore.textContent = score1;
    secondWinnerName.textContent = teamName2.value;
    secondMedal.src = './assets/medal-placeholder.png';
    secondWinnerScore.textContent = score2;
    announcementText.textContent = "Never giveup! Let's try one more time! 🚀💪"
    return;
  }

  const firstTeam = score1 > score2 ? 1 : 2;
  const secondTeam = firstTeam === 1 ? 2 : 1;

  firstWinnerName.textContent =
    firstTeam === 1 ? teamName1.value : teamName2.value;
  firstWinnerScore.textContent =
    firstTeam === 1 ? score1 : score2;

  secondWinnerName.textContent =
    secondTeam === 1 ? teamName1.value : teamName2.value;
  secondWinnerScore.textContent =
    secondTeam === 1 ? score1 : score2;
}

// done button function
doneBtn.addEventListener('click', () => {
  playSound('victory');
  determineWinners();

  document.querySelector('.game-scene').style.display = "none";
  document.querySelector('.victory-scene').style.display = "flex";
})

playAgainBtn.addEventListener('click', () => {
  location.reload();
})