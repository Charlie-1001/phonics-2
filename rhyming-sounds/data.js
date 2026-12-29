// Rhyme-family groupings reference the shared vocabulary by word.
import { data as vocabularyUnits } from "../data/data.js";

const vocabularyByWord = new Map(
  vocabularyUnits.flatMap(unit => unit.wordList).map(word => [word.word, word])
);

const rhymeUnits = [
  { // unit 1
    unit: "Unit-1",
    title: "am, an",
    wordList: [
      { ending: "am", rhymingWords: [
        "ram",
        "jam",
        "yam",
        "dam",
      ]},
      { ending: "an", rhymingWords: [
        "fan",
        "man",
        "pan",
        "can",
      ]},
    ],
  },

  { // unit 2
    unit: "Unit-2",
    title: "ad, ag, ap, at",
    wordList: [
      { ending: "ad", rhymingWords: [
        "dad",
        "pad",
      ]},
      { ending: "ag", rhymingWords: [
        "bag",
        "rag",
      ]},
      { ending: "ap", rhymingWords: [
        "cap",
        "map",
        "nap",
        "tap",
      ]},
      { ending: "at", rhymingWords: [
        "bat",
        "rat",
        "hat",
        "mat",
      ]},
    ],
  },

  { // unit 3
    unit: "Unit-3",
    title: "et, en, ed",
    wordList: [
      { ending: "et", rhymingWords: [
        "vet",
        "jet",
        "net",
        "wet",
        "pet",
      ]},
      { ending: "en", rhymingWords: [
        "hen",
        "pen",
        "ten",
      ]},
      { ending: "ed", rhymingWords: [
        "red",
        "bed",
      ]},
    ],
  },

  { // unit 4
    unit: "Unit-4",
    title: "ip, ib, id",
    wordList: [
      { ending: "ip", rhymingWords: [
        "hip",
        "zip",
        "lip",
        "tip",
        "sip",
        "rip",
      ]},
      { ending: "ib", rhymingWords: [
        "bib",
        "rib",
      ]},
      { ending: "id", rhymingWords: [
        "kid",
        "lid",
      ]},
    ],
  },

  { // unit 5
    unit: "Unit-5",
    title: "in, ig, it, ix",
    wordList: [
      { ending: "in", rhymingWords: [
        "pin",
        "fin",
        "bin",
        "win",
      ]},
      { ending: "ig", rhymingWords: [
        "fig",
        "wig",
        "big",
        "dig",
      ]},
      { ending: "it", rhymingWords: [
        "pit",
        "hit",
      ]},
      { ending: "ix", rhymingWords: [
        "six",
        "mix",
      ]},
    ],
  },

  { // unit 6
    unit: "Unit-6",
    title: "ox, ot, op",
    wordList: [
      { ending: "ox", rhymingWords: [
        "fox",
        "ox",
      ]},
      { ending: "ot", rhymingWords: [
        "pot",
        "hot",
        "cot",
        "dot",
      ]},
      { ending: "op", rhymingWords: [
        "top",
        "mop",
        "hop",
        "pop",
      ]},
    ],
  },

  { // unit 7
    unit: "Unit-7",
    title: "ug, ud, up",
    wordList: [
      { ending: "ug", rhymingWords: [
        "jug",
        "hug",
        "bug",
        "rug",
        "mug",
      ]},
      { ending: "ud", rhymingWords: [
        "bud",
        "mud",
      ]},
      { ending: "up", rhymingWords: [
        "pup",
        "cup",
        "up",
      ]},
    ],
  },

  { // unit 8
    unit: "Unit-8",
    title: "ut, ub, um, un",
    wordList: [
      { ending: "ut", rhymingWords: [
        "nut",
        "hut",
        "cut",
      ]},
      { ending: "ub", rhymingWords: [
        "cub",
        "tub",
      ]},
      { ending: "um", rhymingWords: [
        "gum",
        "hum",
      ]},
      { ending: "un", rhymingWords: [
        "bun",
        "run",
        "fun",
      ]},
    ],
  },
]

function getVocabularyWord(word) {
  const vocabularyWord = vocabularyByWord.get(word);
  if (!vocabularyWord) {
    throw new Error(`Missing vocabulary entry for "${word}"`);
  }
  return vocabularyWord;
}

export const data = rhymeUnits.map(({ wordList, ...unit }) => ({
  ...unit,
  wordList: wordList.map(({ ending, rhymingWords }) => ({
    ending,
    rhymingWords: rhymingWords.map(getVocabularyWord),
  })),
}));
