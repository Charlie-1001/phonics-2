const awardBox1 = document.getElementById('awardBox1');
const awardBox2 = document.getElementById('awardBox2');
const teamName1 = document.getElementById('name1');
const teamName2 = document.getElementById('name2');
const score1 = document.getElementById('score1');
const score2 = document.getElementById('score2');
const medalBox1 = document.getElementById('medalBox1');
const medalBox2 = document.getElementById('medalBox2');
const cardPanel1 = document.getElementById('cardPanel1');
const cardPanel2 = document.getElementById('cardPanel2');

import { data } from "../data/data.js";

const sortingLastTwoLetters = {};
// sorting the words with the same last two ending letters
data.forEach(unit => {
  // extracting the last two letters
  const sorting = unit.wordList.reduce((acc, item) => {
    const ending = item.word.slice(-2);
    if (!acc[ending]) acc[ending] = [];
    acc[ending].push(item);
    return acc;
  }, {});

  // removing the words which don't have the same last two letters as others
  Object.keys(sorting).forEach(key => {
    if (sorting[key].length < 2) delete sorting[key];
  })

  // appending the filtered data into the object
  sortingLastTwoLetters[unit.unit] = sorting;
});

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
  // Randomize the order of rhyme groups
  const groups = shuffle(Object.values(unit));

  const words = [];

  for (const group of groups) {
    // Randomize words inside this rhyme group
    const shuffledGroup = shuffle(group);

    // Take words two at a time (a rhyming pair)
    for (let i = 0; i < shuffledGroup.length - 1; i += 2) {
      words.push(shuffledGroup[i], shuffledGroup[i + 1]);

      if (words.length === numOfCards) {
        return shuffle(words); // optional: shuffle the final cards
      }
    }
  }

  return shuffle(words);
}

const wordPairs1 = getRandomWords(sortingLastTwoLetters[1]);
const wordPairs2 = getRandomWords(sortingLastTwoLetters[1]);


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

    cardBox.appendChild(cardImage);

    // Store useful information
    cardBox.dataset.word = card.word;
    cardBox.dataset.rhyme = card.word.slice(-2);
    cardBox.dataset.team = team;

    cardBox.addEventListener("click", handleCardClick);

    panel.appendChild(cardBox);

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
    card.classList.contains("hidden")
  ) return;

  const team = Number(card.dataset.team);
  const state = teamState[team];

  // Ignore clicking the same card twice
  if (state.selectedCard === card) return;

  // -----------------------
  // First Card
  // -----------------------
  if (!state.selectedCard) {

    state.selectedCard = card;
    card.classList.add("selected");

    return;
  }

  // -----------------------
  // Second Card
  // -----------------------
  card.classList.add("selected");

  checkMatch(state.selectedCard, card, team);

  state.selectedCard = null;

}

// ===============================
// CHECK MATCH
// ===============================
function checkMatch(card1, card2, team) {

  const isMatch =
    card1.dataset.rhyme === card2.dataset.rhyme;

  if (isMatch) {
    // Remove yellow border
    card1.classList.remove("selected");
    card2.classList.remove("selected");

    // Add green border
    card1.classList.add("matched");
    card2.classList.add("matched");

    updateScore(team);
     teamState[team].hiddenCards += 2;

    // Shrink then disappear
    setTimeout(() => {
      card1.classList.add("hidden");
      card2.classList.add("hidden");

      // regenerate the cards
      if (teamState[team].hiddenCards >= numOfCards) {
        populateCards(wordPairs1, 1);
        populateCards(wordPairs2, 2);
        teamState[team].hiddenCards = 0;
      }

    }, 500);

  }

  else {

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

// ===============================
// SCORE
// ===============================
function updateScore(team) {

  teamState[team].score++;

  if (team === 1) {
    score1.textContent = teamState[1].score;
  }
  else {
    score2.textContent = teamState[2].score;
  }

}


