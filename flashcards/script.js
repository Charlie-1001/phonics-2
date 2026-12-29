import { data } from "../data/data.js";

const container = document.getElementById("container");
const studyModeBtn = document.getElementById("studyMode");
const hideWordsModeBtn = document.getElementById("hideWordsMode");
const unitSelect = document.getElementById("unitSelect");

const state = {
  unit: "1",
  mode: "study",
  revealedCards: new Set(),
};

function createCard(item, index) {
  const card = document.createElement("article");
  const cardControl = document.createElement("button");
  const cardInner = document.createElement("span");
  const cardFront = document.createElement("span");
  const cardBack = document.createElement("span");
  const image = document.createElement("img");
  const studyWord = document.createElement("span");
  const hiddenWord = document.createElement("span");

  card.className = "img-frame";
  cardControl.className = "card-control";
  cardControl.type = "button";
  cardControl.dataset.cardIndex = String(index);
  cardInner.className = "card-inner";
  cardFront.className = "card-face card-front";
  cardBack.className = "card-face card-back";
  image.className = "images";
  image.src = item.imageUrl;
  image.alt = item.word;
  studyWord.className = "meaning";
  studyWord.textContent = item.word;
  hiddenWord.className = "hidden-word";
  hiddenWord.textContent = item.word;

  cardBack.setAttribute("aria-hidden", "true");
  cardFront.appendChild(image);
  cardBack.appendChild(hiddenWord);
  cardInner.append(cardFront, cardBack);
  cardControl.append(cardInner, studyWord);
  card.appendChild(cardControl);

  cardControl.addEventListener("click", () => toggleCard(cardControl, cardBack, item.word));

  return card;
}

function renderUnit(unit) {
  const selectedUnit = data.find(({ unit: itemUnit }) => itemUnit === unit);
  container.replaceChildren();

  if (!selectedUnit) {
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = "This unit is not available.";
    container.appendChild(message);
    return;
  }

  const fragment = document.createDocumentFragment();
  selectedUnit.wordList.forEach((item, index) => {
    fragment.appendChild(createCard(item, index));
  });
  container.appendChild(fragment);
  applyMode();
}

function toggleCard(cardControl, cardBack, word) {
  if (state.mode !== "hideWords") return;

  const cardIndex = cardControl.dataset.cardIndex;
  const revealed = state.revealedCards.has(cardIndex);

  if (revealed) {
    state.revealedCards.delete(cardIndex);
  } else {
    state.revealedCards.add(cardIndex);
  }

  const isRevealed = !revealed;
  cardControl.classList.toggle("revealed", isRevealed);
  cardBack.setAttribute("aria-hidden", String(!isRevealed));
  cardControl.setAttribute(
    "aria-label",
    isRevealed ? `Hide word ${word}` : `Reveal word ${word}`,
  );
}

function applyMode() {
  const hideWords = state.mode === "hideWords";
  container.classList.toggle("hide-words-mode", hideWords);
  studyModeBtn.classList.toggle("active", !hideWords);
  hideWordsModeBtn.classList.toggle("active", hideWords);
  studyModeBtn.setAttribute("aria-pressed", String(!hideWords));
  hideWordsModeBtn.setAttribute("aria-pressed", String(hideWords));

  container.querySelectorAll(".card-control").forEach((cardControl) => {
    const cardIndex = cardControl.dataset.cardIndex;
    const word = cardControl.querySelector(".hidden-word").textContent;
    const revealed = state.revealedCards.has(cardIndex);
    const cardBack = cardControl.querySelector(".card-back");

    cardControl.disabled = !hideWords;
    cardControl.classList.toggle("revealed", revealed);
    cardBack.setAttribute("aria-hidden", String(!revealed));
    cardControl.setAttribute(
      "aria-label",
      hideWords
        ? revealed
          ? `Hide word ${word}`
          : `Reveal word ${word}`
        : `Study ${word}`,
    );
  });
}

function setMode(mode) {
  state.mode = mode;
  state.revealedCards.clear();
  applyMode();
}

unitSelect.addEventListener("change", (event) => {
  state.unit = event.target.value;
  state.revealedCards.clear();
  renderUnit(state.unit);
});

studyModeBtn.addEventListener("click", () => setMode("study"));
hideWordsModeBtn.addEventListener("click", () => setMode("hideWords"));

renderUnit(state.unit);
