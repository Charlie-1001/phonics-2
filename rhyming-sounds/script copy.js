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
function getRandomWords(unit, wordCount = 6) {
  // Randomize the order of rhyme groups
  const groups = shuffle(Object.values(unit));

  const words = [];

  for (const group of groups) {
    // Randomize words inside this rhyme group
    const shuffledGroup = shuffle(group);

    // Take words two at a time (a rhyming pair)
    for (let i = 0; i < shuffledGroup.length - 1; i += 2) {
      words.push(shuffledGroup[i], shuffledGroup[i + 1]);

      if (words.length === wordCount) {
        return shuffle(words); // optional: shuffle the final cards
      }
    }
  }

  return shuffle(words);
}

const wordPairs1 = getRandomWords(sortingLastTwoLetters[1], 6);
const wordPairs2 = getRandomWords(sortingLastTwoLetters[1], 6);

function populateCards(cards, team) {
  cards.forEach(card => {
    const cardBox = document.createElement('div');
    const cardImage = document.createElement('img');
    cardBox.className = "card-box";
    cardImage.src = card.imageUrl;

    cardBox.appendChild(cardImage);
    team === "1" ? cardPanel1.appendChild(cardBox) : cardPanel2.appendChild(cardBox);
  })
}

populateCards(wordPairs1, "1");
populateCards(wordPairs2, "2");
