const MAX_LIVES = 8;
const LIFE_PRICE = 5;
const WORD_LENGTH = 5;

document.addEventListener("DOMContentLoaded", () => {
  const lettersEl = document.getElementById("letters");
  const buyButton = document.querySelector(".header .info .buy-button ");
  const guessEl = document.querySelector(".guess.main");
  const modalGuessEl = document.querySelector(".result .guess");
  const newGameButton = document.querySelector(".result .new-game-button");
  const modal = document.querySelector(".result");
  const modalTitle = document.querySelector(".result .title");
  const coinsTextEl = document.querySelector(
    ".header .info .coins .coins-count",
  );

  const letters = [..."abcdefghijklmnopqrstuvwxyz"];

  const correctAudio = new Audio("./assets/success_02-68338.mp3");
  const wrongAudio = new Audio("./assets/error-126627.mp3");
  const winAudio = new Audio("./assets/game-bonus-144751.mp3");
  const loseAudio = new Audio("./assets/failure-drum-sound-effect-2-7184.mp3");
  const coinsAudio = new Audio("./assets/coin-and-money-bag-3-185264.mp3");

  let lives = MAX_LIVES;
  let points = 0;
  let answer;
  let guess = Array(WORD_LENGTH).fill("");
  let chosenLetters = [];

  function chooseLetter(letter) {
    if (chosenLetters.includes(letter) || lives === 0) return;

    let result;

    const indexes = answer
      .map((l, i) => (l === letter ? i : null))
      .filter((l) => l !== null);

    if (indexes.length > 0) {
      coinsTextEl.style.viewTransitionName = "coins";
      points += 10;
      indexes.forEach((i) => (guess[i] = letter));

      if (guess.join("") === answer.join("")) {
        winAudio.play();
        result = "win";
      } else {
        correctAudio.play();
      }
    } else {
      lives -= 1;

      if (lives === 0) {
        loseAudio.play();
        result = "loss";
      } else {
        wrongAudio.play();
      }
    }

    chosenLetters.push(letter);

    const transition = document.startViewTransition(() => {
      updateDOM(letter, indexes, result);
    });

    transition.finished.then(() => {
      coinsTextEl.style.viewTransitionName = "none";
    });
  }

  function updateDOM(letter, indexes, result) {
    if (result) {
      displayModal(result);
    }
    if (letter) {
      const buttonToRemove = document.querySelector(`.letter.letter-${letter}`);
      buttonToRemove.remove();
    }
    if (letter && indexes) {
      populateGuess(letter, indexes);
    }

    populateLives();
    populateCoins();
  }

  function initDOM() {
    populateCoins();
    populateLives();

    lettersEl.innerHTML = "";
    guessEl.innerHTML = "";
    modalGuessEl.innerHTML = "";
    modal.classList.add("hide");
    modal.style.viewTransitionName = "none";

    letters.forEach((letter) => {
      let occurrences = 0;

      answer.forEach((l) => {
        if (l === letter) {
          occurrences += 1;
        }
      });

      const letterWrapper = document.createElement("div");
      letterWrapper.classList.add(`letter`, `letter-${letter}`);

      const buttons = [];

      const button = document.createElement("button");
      button.style.viewTransitionName = `letter-${letter}-0`;
      button.innerText = letter.toUpperCase();
      button.addEventListener("click", () => {
        chooseLetter(letter);
      });

      buttons.push(button);

      if (occurrences > 1) {
        Array(occurrences - 1)
          .fill(null)
          .forEach((n, i) => {
            const buttonClone = button.cloneNode(true);
            buttonClone.style.viewTransitionName = `letter-${letter}-${i + 1}`;
            buttonClone.classList.add("clone");
            buttons.push(buttonClone);
          });
      }

      letterWrapper.append(...buttons);

      lettersEl.appendChild(letterWrapper);
    });

    Array(WORD_LENGTH)
      .fill(null)
      .forEach((s, i) => {
        const slot = document.createElement("div");
        const modalSlot = document.createElement("div");
        const modalSlotItem = document.createElement("div");

        modalSlotItem.innerText = answer[i].toUpperCase();
        modalSlotItem.classList.add("letter", `letter-${answer[i]}`);
        slot.className = "slot";
        modalSlot.className = "slot";
        modalSlot.appendChild(modalSlotItem);
        guessEl.appendChild(slot);
        modalGuessEl.appendChild(modalSlot);
      });
  }

  function displayModal(result) {
    modalTitle.innerText = result === "win" ? "Good Job!" : "Game Over!";
    modal.classList.remove("hide");
    modal.style.viewTransitionName = "modal";
  }

  function populateLives() {
    const heartsEl = document.querySelector(".header .info .lives .hearts");
    const livesTextEl = document.querySelector(
      ".header .info .lives .lives-count",
    );
    livesTextEl.innerText = lives;
    heartsEl.innerHTML = "";
    Array(lives)
      .fill(null)
      .forEach((h, i) => {
        const heart = document.createElement("img");
        heart.src = "./assets/heart-balloon-svgrepo-com.svg";
        heart.alt = "";
        heart.style.viewTransitionName = `life-${i}`;
        heartsEl.appendChild(heart);
      });
  }

  buyButton.addEventListener("click", buyLife);
  function buyLife() {
    if (points < LIFE_PRICE) return;
    coinsAudio.play();
    coinsTextEl.style.viewTransitionName = "coins";
    points -= LIFE_PRICE;
    lives += 1;

    const transition = document.startViewTransition(() => {
      updateDOM();
    });

    transition.finished.then(() => {
      coinsTextEl.style.viewTransitionName = "none";
    });
  }

  function populateCoins() {
    coinsTextEl.innerText = points;
    if (points >= LIFE_PRICE) {
      buyButton.removeAttribute("disabled");
    } else {
      buyButton.setAttribute("disabled", true);
    }
  }

  function populateGuess(letter, indexes) {
    const slots = document.querySelector(".guess.main").children;
    indexes.forEach((pos, index) => {
      const slotItem = document.createElement("div");
      slotItem.innerText = letter.toUpperCase();
      slotItem.classList.add("letter", `letter-${letter}`);
      slotItem.style.viewTransitionName = `letter-${letter}-${index}`;
      slots[pos].appendChild(slotItem);
    });
  }

  async function newGame() {
    try {
      answer = "spoon".split("");
      lives = MAX_LIVES;
      points = 100;
      guess = Array(WORD_LENGTH).fill("");
      chosenLetters = [];

      document.startViewTransition(() => {
        initDOM();
      });
    } catch (e) {
      console.log(e);
    }
  }

  newGame();

  newGameButton.addEventListener("click", async () => {
    newGameButton.setAttribute("disabled", true);
    await newGame();
    newGameButton.removeAttribute("disabled");
  });
});
