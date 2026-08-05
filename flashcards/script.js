const container = document.getElementById("container");
const toggleTextBtn = document.getElementById("toggleText");
const readingBtn = document.getElementById("reading");
const unitSelect = document.querySelector("header select");
import {data} from "./data.js";

function loadImages(unit = "unit1") {
  const selectedUnit = data.find(u => u.unit === unit);
  selectedUnit.flashcards.forEach(item => {
    const imgFrame = document.createElement("div");
    const image = document.createElement("img");
    const meaning = document.createElement("h1");

    imgFrame.className = "img-frame";
    image.src = item.image;
    image.className = "images";
    meaning.className = "meaning";
    meaning.textContent = item.name;
    imgFrame.appendChild(image);
    imgFrame.appendChild(meaning);
    container.appendChild(imgFrame);
  });
}

loadImages();

unitSelect.addEventListener("change", (e) => {
  container.innerHTML = "";
  loadImages(e.target.value);
})

toggleTextBtn.addEventListener("click", () => {
    toggleTextBtn.textContent = toggleTextBtn.textContent === "Hide Text" ? "Show Text" : "Hide Text";
    document.querySelectorAll(".meaning").forEach(meaning => {
      meaning.classList.toggle("hide-items");
    })
});

readingBtn.addEventListener("click", () => {
  readingBtn.textContent = readingBtn.textContent === "Reading" ? "Studying" : "Reading";
  document.querySelectorAll(".meaning").forEach(meaning => {
    meaning.classList.toggle("reading");
  })
  document.querySelectorAll(".images").forEach(image => {
    image.classList.toggle("hide-items");
  })
});
