/* ================================================================
   PERSONALISE HERE — edit these values once; all chapters use them.
   name1 = original/full name | name2 = cute/nickname
   ================================================================ */

// Built-in reference SVG data URI for Chapter 3 puzzle (replace with "assets/photos/puzzle.jpg" anytime)
const REFERENCE_PUZZLE_IMAGE = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ff6fb1"/>
      <stop offset="50%" stop-color="#7c3aed"/>
      <stop offset="100%" stop-color="#1e1b4b"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="42%" r="45%">
      <stop offset="0%" stop-color="#ffe58f" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#ff6fb1" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="600" fill="url(#bg)"/>
  <circle cx="300" cy="250" r="240" fill="url(#glow)"/>
  <g fill="#fff" opacity="0.85">
    <circle cx="90" cy="95" r="5"/><circle cx="510" cy="110" r="6"/>
    <circle cx="140" cy="490" r="5"/><circle cx="480" cy="470" r="7"/>
    <circle cx="300" cy="80" r="6"/><circle cx="70" cy="300" r="4"/>
    <circle cx="535" cy="295" r="5"/>
  </g>
  <path d="M300 410 C300 410 170 325 170 230 C170 175 215 140 260 140 C282 140 295 152 300 165 C305 152 318 140 340 140 C385 140 430 175 430 230 C430 325 300 410 300 410 Z" fill="#ffd97d" stroke="#fff" stroke-width="8"/>
  <text x="300" y="285" font-family="Georgia,serif" font-size="68" font-weight="bold" fill="#591145" text-anchor="middle">✦</text>
  <text x="300" y="510" font-family="Georgia,serif" font-size="44" font-weight="bold" fill="#fff8e7" text-anchor="middle">Happy Birthday</text>
  <text x="300" y="555" font-family="sans-serif" font-size="22" letter-spacing="4" fill="#ffd97d" text-anchor="middle">REFERENCE IMAGE</text>
</svg>
`);

const CONFIG = {
  name1: "Chanty",
  name2: "Buddy",
  startingNameForScramble: "name2",
  puzzlePhoto: REFERENCE_PUZZLE_IMAGE, // replace with "assets/photos/puzzle.jpg" when ready
  audioFile: "assets/audio/journey.mp3",
  memoryPhotos: [
    "assets/photos/memory-1.jpg", "assets/photos/memory-2.jpg",
    "assets/photos/memory-3.jpg", "assets/photos/memory-4.jpg",
    "assets/photos/memory-5.jpg", "assets/photos/memory-6.jpg",
    "assets/photos/memory-7.jpg", "assets/photos/memory-8.jpg"
  ],
  memoryCaptions: [
    "A little moment worth keeping.", "Some memories never fade.",
    "A smile that makes everything brighter.", "A beautiful day, a beautiful memory.",
    "The little things become the biggest memories.", "A moment frozen in time.",
    "Keep collecting reasons to smile.", "And this is only one part of your story."
  ],
  finalPhotos: ["assets/photos/final-left.jpg", "assets/photos/final-main.jpg", "assets/photos/final-right.jpg"],
  personalQuestions: [
    { icon: "💗", question: "Which little thing makes Chanty happiest?", options: ["A thoughtful surprise", "A rainy Monday", "Losing a favourite thing", "A long queue"], answer: "A thoughtful surprise", hint: "Think of something that brings a smile." },
    { icon: "🎁", question: "Which word best describes Chanty?", options: ["One of a kind", "Ordinary", "Always sleepy", "A mystery forever"], answer: "One of a kind", hint: "Choose the most special description." }
  ],
  royalMessage: [
    "Dear {name2},",
    "Today, the stars seem to shine a little brighter because this day belongs to you.",    
    "With love, warm wishes and a little magic — Happy Birthday, {name1}! ❤️"
  ],
  typingSpeed: 34,
  countdownSpeed: 1000
};

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const displayName = key => (CONFIG[key] || CONFIG.name2 || CONFIG.name1 || "Chanty").trim();

let currentChapter = 0;
let selectedTheme = "rose";
let nameSlots = [];
let puzzleImage = null;
let memoryIndex = 0;
let quizIndex = 0;
let ingredientIndex = 0;
let boxTapCount = 0;
let royalStarted = false;
let fireworksStarted = false;

const chapterIds = [
  "chapter-start", "chapter-1", "chapter-2", "chapter-3",
  "chapter-4", "chapter-5", "chapter-6", "chapter-7", "chapter-8"
];

function playTone(freq = 660, duration = 0.12, type = "sine") {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const c = new Ctx(), o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.08, c.currentTime + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duration);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + duration + 0.02);
    o.onended = () => c.close();
  } catch (e) {}
}

function launchRocketFirework(burstX = window.innerWidth * 0.5, burstY = window.innerHeight * 0.22) {
  const layer = document.createElement("div");
  layer.className = "pyro-layer";

  const startY = window.innerHeight + 24;
  const riseDist = burstY - startY;
  const riseMs = 680;

  const rocket = document.createElement("i");
  rocket.className = "rocket-trail";
  rocket.style.left = `${burstX}px`;
  rocket.style.top = `${startY}px`;
  rocket.style.setProperty("--rise-dist", `${riseDist}px`);
  rocket.style.setProperty("--rise-dur", `${riseMs}ms`);
  layer.append(rocket);
  document.body.append(layer);

  setTimeout(() => {
    rocket.remove();

    const flash = document.createElement("div");
    flash.className = "pyro-flash";
    flash.style.left = `${burstX}px`;
    flash.style.top = `${burstY}px`;
    layer.append(flash);

    const wave = document.createElement("div");
    wave.className = "pyro-shockwave";
    wave.style.left = `${burstX}px`;
    wave.style.top = `${burstY}px`;
    layer.append(wave);

    const palettes = [
      { core: "#fff7cc", tail: "#ff6b00" },
      { core: "#ffe699", tail: "#ff2a55" },
      { core: "#fff0b3", tail: "#ffb703" },
      { core: "#e0f7ff", tail: "#00b4d8" }
    ];

    const streakCount = 44;
    for (let i = 0; i < streakCount; i++) {
      const spark = document.createElement("i");
      spark.className = "pyro-spark";
      const pal = palettes[i % palettes.length];
      const angleDeg = (360 / streakCount) * i + (Math.random() * 10 - 5);
      const dist = 100 + Math.random() * 150;
      const dur = (0.85 + Math.random() * 0.45).toFixed(2) + "s";
      spark.style.left = `${burstX}px`;
      spark.style.top = `${burstY}px`;
      spark.style.setProperty("--rot", `${angleDeg}deg`);
      spark.style.setProperty("--dist", `${dist}px`);
      spark.style.setProperty("--drift", `${(Math.random() * 32 - 16).toFixed(1)}px`);
      spark.style.setProperty("--dur", dur);
      spark.style.setProperty("--core", pal.core);
      spark.style.setProperty("--tail", pal.tail);
      layer.append(spark);
    }

    for (let j = 0; j < 22; j++) {
      const ember = document.createElement("i");
      ember.className = "pyro-ember";
      const angle = Math.random() * Math.PI * 2;
      const speed = 45 + Math.random() * 120;
      ember.style.left = `${burstX}px`;
      ember.style.top = `${burstY}px`;
      ember.style.setProperty("--ex", `${Math.cos(angle) * speed}px`);
      ember.style.setProperty("--ey", `${Math.sin(angle) * speed + 65}px`);
      ember.style.setProperty("--dur", `${(0.9 + Math.random() * 0.55).toFixed(2)}s`);
      layer.append(ember);
    }

    setTimeout(() => layer.remove(), 1650);
  }, riseMs);
}

function celebrate() {
  if (currentChapter !== 2 && currentChapter !== 3) return;
  launchRocketFirework(window.innerWidth * 0.5, window.innerHeight * 0.2);
  setTimeout(() => {
    if (currentChapter === 2 || currentChapter === 3) {
      launchRocketFirework(window.innerWidth * 0.26, window.innerHeight * 0.24);
    }
  }, 240);
  setTimeout(() => {
    if (currentChapter === 2 || currentChapter === 3) {
      launchRocketFirework(window.innerWidth * 0.74, window.innerHeight * 0.22);
    }
  }, 420);
}

function centralFirework() {
  if (currentChapter !== 2 && currentChapter !== 3) return;
  launchRocketFirework(window.innerWidth * 0.5, window.innerHeight * 0.22);
}

function updateNameTokens() {
  $("#royalName").textContent = displayName("name2");
  $("#finalBirthdayName").textContent = displayName("name2");
  $("#boxRevealText").textContent = `Here we go, ${displayName("name2")}! ✨`;
}

function goTo(index) {
  currentChapter = index;
  $$(".scene").forEach(s => s.classList.remove("active"));
  const scene = document.getElementById(chapterIds[index]);
  // Force reflow so zoom-in animation replays every transition
  void scene.offsetWidth;
  scene.classList.add("active");
  $$("#progressDots button").forEach((b, i) => b.classList.toggle("active", i === index));
  
  if (index === 2) setupNameGame();
  if (index === 4) {
    ingredientIndex = 0;
    boxTapCount = 0;
    $("#singleIngredient").classList.remove("hidden");
    $("#ingredientOrbit").classList.add("hidden");
    $("#ingredientOrbit").classList.remove("sucked-in");
    $("#magicBoxWrap").classList.add("hidden");
    $("#magicBox").classList.remove("open", "tap-once");
    $("#boxPrompt").innerHTML = "Tap the gift box <strong>2 times</strong> to open it!";
    showIngredient();
  }
  if (index === 5) showMemory(0);
  if (index === 6) startQuiz();
  if (index === 7) startRoyalSequence();
  if (index === 8) {
    $("#finalInvitation").classList.remove("hidden");
    $("#grandFinale").classList.add("hidden");
  }
}

chapterIds.forEach((_, i) => {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.setAttribute("aria-label", `Chapter ${i}`);
  dot.addEventListener("click", () => { if (i <= currentChapter) goTo(i); });
  $("#progressDots").append(dot);
});

$("#beginJourney").addEventListener("click", () => {
  const a = $("#journeyAudio");
  if (a) {
    a.volume = 0.55;
    a.play().catch(() => {});
  }
  goTo(1);
});

// CHAPTER 01 — Choose romantic colorful theme
$$("[data-theme-choice]").forEach(btn => btn.addEventListener("click", () => {
  selectedTheme = btn.dataset.themeChoice;
  document.body.dataset.theme = selectedTheme;
  $$(".theme-orb").forEach(b => b.classList.toggle("selected", b === btn));
  $("#themeSelected").textContent = `${btn.querySelector("strong").textContent} selected — your universe is ready.`;
  setTimeout(() => goTo(2), 750);
}));

// CHAPTER 02 — Direct drag-and-follow letters (cursor & touch follow seamlessly)
function setupNameGame() {
  const letters = [...displayName(CONFIG.startingNameForScramble).toUpperCase()];
  nameSlots = Array(letters.length).fill("");
  const targets = $("#nameTargets"), bank = $("#letterBank");
  targets.innerHTML = "";
  bank.innerHTML = "";
  bank.classList.remove("done");

  letters.forEach((_, i) => {
    const slot = document.createElement("div");
    slot.className = "letter-slot";
    slot.dataset.slot = i;
    targets.append(slot);
  });

  const shuffled = letters.map((ch, i) => ({ ch, id: i })).sort(() => Math.random() - 0.5);
  shuffled.forEach((it, idx) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "letter-tile";
    tile.textContent = it.ch;
    tile.dataset.letter = it.ch;
    tile.dataset.id = it.id;

    const origLeft = `${6 + (idx * (80 / Math.max(1, shuffled.length))) + (Math.random() * 6)}%`;
    const origTop = `${14 + Math.random() * 54}%`;
    const origRot = `${Math.random() * 44 - 22}deg`;
    tile.style.left = origLeft;
    tile.style.top = origTop;
    tile.style.transform = `rotate(${origRot})`;
    tile.dataset.origLeft = origLeft;
    tile.dataset.origTop = origTop;
    tile.dataset.origRot = origRot;

    let dragging = false, offsetX = 0, offsetY = 0;

    tile.addEventListener("pointerdown", e => {
      if (tile.classList.contains("used")) return;
      e.preventDefault();
      dragging = true;
      const rect = tile.getBoundingClientRect();
      offsetX = rect.width / 2;
      offsetY = rect.height / 2;
      tile.setPointerCapture(e.pointerId);
      tile.classList.add("dragging");
      tile.style.left = `${e.clientX - offsetX}px`;
      tile.style.top = `${e.clientY - offsetY}px`;
    });

    tile.addEventListener("pointermove", e => {
      if (!dragging) return;
      tile.style.left = `${e.clientX - offsetX}px`;
      tile.style.top = `${e.clientY - offsetY}px`;
      $$(".letter-slot", targets).forEach(s => {
        const r = s.getBoundingClientRect();
        const over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        s.classList.toggle("drag-over", over && !nameSlots[+s.dataset.slot]);
      });
    });

    tile.addEventListener("pointerup", e => {
      if (!dragging) return;
      dragging = false;
      tile.classList.remove("dragging");
      $$(".letter-slot", targets).forEach(s => s.classList.remove("drag-over"));

      const hitSlot = $$(".letter-slot", targets).find(s => {
        const r = s.getBoundingClientRect();
        return e.clientX >= r.left - 8 && e.clientX <= r.right + 8 && e.clientY >= r.top - 8 && e.clientY <= r.bottom + 8;
      });

      if (hitSlot && placeLetter(tile, +hitSlot.dataset.slot)) {
        return;
      }
      // Return smoothly to original scattered position if dropped outside or wrong slot
      tile.style.left = tile.dataset.origLeft;
      tile.style.top = tile.dataset.origTop;
      tile.style.transform = `rotate(${tile.dataset.origRot})`;
    });

    bank.append(tile);
  });

  $("#nameFeedback").textContent = "Drag each letter directly into its box.";
  $("#nameContinue").classList.add("hidden");
}

function placeLetter(tile, index) {
  if (nameSlots[index] || tile.classList.contains("used")) return false;
  const expected = [...displayName(CONFIG.startingNameForScramble).toUpperCase()][index];
  if (tile.dataset.letter !== expected) {
    playTone(190, 0.16, "triangle");
    $("#nameFeedback").textContent = "Not quite — try another box. ✨";
    return false;
  }
  nameSlots[index] = tile.dataset.letter;
  tile.classList.add("used");
  const slot = $$(".letter-slot")[index];
  slot.textContent = tile.dataset.letter;
  slot.classList.add("filled");
  playTone(740, 0.09);

  if (nameSlots.every(Boolean)) {
    $("#letterBank").classList.add("done");
    $("#nameFeedback").textContent = "Happy Birthday! You unlocked the next chapter.";
    celebrate();
    $("#nameContinue").classList.remove("hidden");
  }
  return true;
}

$("#nameHint").addEventListener("click", () => {
  const i = nameSlots.findIndex(x => !x);
  if (i < 0) return;
  const correct = [...displayName(CONFIG.startingNameForScramble).toUpperCase()][i];
  const tile = $$(".letter-tile").find(t => t.dataset.letter === correct && !t.classList.contains("used"));
  if (tile) {
    tile.animate([
      { filter: "brightness(1)" },
      { filter: "brightness(2.2) drop-shadow(0 0 12px white)" },
      { filter: "brightness(1)" }
    ], { duration: 900 });
    $("#nameFeedback").textContent = `Hint: drag the letter ${correct} to box #${i + 1}.`;
  }
});

$("#nameContinue").addEventListener("click", () => goTo(3));

// CHAPTER 03 — Puzzle with preloaded reference image & drag-follow pieces
$("#puzzleYes").addEventListener("click", () => {
  $("#puzzleChoiceRow").classList.add("hidden");
  $("#puzzleSkipNote").classList.add("hidden");
  $("#puzzleArea").classList.remove("hidden");
  loadPuzzle(CONFIG.puzzlePhoto);
});
$("#puzzleNo").addEventListener("click", () => {
  $("#puzzleChoiceRow").classList.add("hidden");
  const note = $("#puzzleSkipNote");
  note.classList.remove("hidden");
  void note.offsetWidth;
  setTimeout(() => goTo(4), 1900);
});

function loadPuzzle(src) {
  const img = new Image();
  img.onload = () => { puzzleImage = img; renderPuzzle(); };
  img.onerror = () => { $("#puzzleFeedback").textContent = "Could not load puzzle image."; };
  img.src = src;
}

function renderPuzzle() {
  const board = $("#puzzleBoard"), bank = $("#puzzlePieces");
  board.innerHTML = "";
  bank.innerHTML = "";
  board.classList.remove("complete");
  bank.classList.remove("done");

  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("div");
    cell.className = "puzzle-cell";
    cell.dataset.slot = i;
    board.append(cell);
  }

  const pieces = [...Array(9)].map((_, i) => i).sort(() => Math.random() - 0.5);
  pieces.forEach(piece => {
    const tile = document.createElement("div");
    tile.className = "puzzle-piece";
    tile.dataset.id = piece;
    tile.style.backgroundImage = `url('${puzzleImage.src}')`;
    tile.style.backgroundSize = "300% 300%";
    tile.style.backgroundPosition = `${(piece % 3) * 50}% ${Math.floor(piece / 3) * 50}%`;

    let dragging = false, offsetX = 0, offsetY = 0;
    tile.addEventListener("pointerdown", e => {
      if (tile.classList.contains("used")) return;
      e.preventDefault();
      dragging = true;
      const rect = tile.getBoundingClientRect();
      offsetX = rect.width / 2;
      offsetY = rect.height / 2;
      tile.setPointerCapture(e.pointerId);
      tile.classList.add("dragging");
      tile.style.left = `${e.clientX - offsetX}px`;
      tile.style.top = `${e.clientY - offsetY}px`;
    });

    tile.addEventListener("pointermove", e => {
      if (!dragging) return;
      tile.style.left = `${e.clientX - offsetX}px`;
      tile.style.top = `${e.clientY - offsetY}px`;
    });

    tile.addEventListener("pointerup", e => {
      if (!dragging) return;
      dragging = false;
      tile.classList.remove("dragging");
      tile.style.left = "";
      tile.style.top = "";

      const cell = $$(".puzzle-cell", board).find(c => {
        const r = c.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
      if (cell) placePuzzle(tile, cell);
    });

    bank.append(tile);
  });

  $("#puzzleFeedback").textContent = "Drag every image piece into its matching square.";
}

function placePuzzle(tile, cell) {
  if (cell.dataset.piece || tile.classList.contains("used")) return;
  const piece = +tile.dataset.id, slot = +cell.dataset.slot;
  if (piece !== slot) {
    cell.animate([{ translate: "0 0" }, { translate: "-5px 0" }, { translate: "5px 0" }, { translate: "0 0" }], { duration: 220 });
    $("#puzzleFeedback").textContent = "Not that square — try another one.";
    return;
  }
  cell.dataset.piece = piece;
  cell.style.backgroundImage = `url('${puzzleImage.src}')`;
  cell.style.backgroundSize = "300% 300%";
  cell.style.backgroundPosition = `${(piece % 3) * 50}% ${Math.floor(piece / 3) * 50}%`;
  cell.classList.add("solved");
  tile.classList.add("used");
  playTone(760, 0.1);

  if ($$(".puzzle-cell.solved").length === 9) {
    $("#puzzleBoard").classList.add("complete");
    $("#puzzlePieces").classList.add("done");
    $("#puzzleFeedback").textContent = "A beautiful picture, made complete one piece at a time. ❤️";
    celebrate();
    setTimeout(() => goTo(4), 2100);
  }
}

// CHAPTER 04 — Five elements -> Earth-style revolution into black hole -> 2-tap Gift Box
const ingredientData = [
  { emoji: "❤️", name: "Love", quote: "Life becomes beautiful when surrounded by love." },
  { emoji: "😂", name: "Happiness", quote: "Never stop smiling; your smile makes the world brighter." },
  { emoji: "🌟", name: "Dreams", quote: "Dream big, because your future is waiting." },
  { emoji: "🎁", name: "Surprises", quote: "The best moments are often unexpected." },
  { emoji: "✨", name: "Magic", quote: "You make ordinary moments feel magical." }
];

function showIngredient() {
  const d = ingredientData[ingredientIndex], btn = $("#currentIngredient");
  btn.innerHTML = `<span>${d.emoji}</span><b>${d.name}</b>`;
  $("#ingredientQuote").textContent = d.quote;
  btn.classList.remove("fade-out");
  btn.disabled = false;
}

$("#currentIngredient").addEventListener("click", () => {
  const btn = $("#currentIngredient");
  btn.disabled = true;
  btn.classList.add("fade-out");
  playTone(720, 0.13);
  setTimeout(() => {
    ingredientIndex++;
    if (ingredientIndex < 5) {
      showIngredient();
    } else {
      $("#singleIngredient").classList.add("hidden");
      const orbit = $("#ingredientOrbit");
      orbit.classList.remove("hidden", "sucked-in");
      // Revolve for 1.8s, then spiral gradually into the black hole
      setTimeout(() => {
        orbit.classList.add("sucked-in");
        setTimeout(() => {
          orbit.classList.add("hidden");
          $("#magicBoxWrap").classList.remove("hidden");
        }, 2400);
      }, 1800);
    }
  }, 520);
});

$("#magicBox").addEventListener("click", () => {
  if ($("#magicBox").classList.contains("open")) return;
  boxTapCount++;
  playTone(580 + boxTapCount * 140, 0.14);
  if (boxTapCount === 1) {
    $("#magicBox").classList.remove("tap-once");
    void $("#magicBox").offsetWidth;
    $("#magicBox").classList.add("tap-once");
    $("#boxPrompt").innerHTML = "One more tap! <strong>Tap again to open!</strong>";
} else {
    $("#magicBox").classList.add("open");
    $("#boxPrompt").textContent = `Here we go, ${displayName("name2")}! ✨`;
    setTimeout(() => goTo(5), 2200);
  }
});

// CHAPTER 05 — Eight 4:3 photographs with smooth fade/zoom animations
const memoryAnims = ["anim-fade-in", "anim-zoom-in", "anim-zoom-out", "anim-soft-rise"];

function showMemory(index) {
  const nextIndex = Math.max(0, Math.min(7, index));
  const img = $("#memoryPhoto"), placeholder = $("#memoryPlaceholder");
  const quoteBox = $("#memoryQuoteBox");
  const isSwap = quoteBox.classList.contains("loaded") && nextIndex !== memoryIndex;

  const loadNext = () => {
    memoryIndex = nextIndex;
    $("#memoryCounter").textContent = `MEMORY ${String(memoryIndex + 1).padStart(2, "0")} / 08`;
    $("#memoryCaption").textContent = (CONFIG.memoryCaptions[memoryIndex] || "")
      .replaceAll("{name1}", displayName("name1"))
      .replaceAll("{name2}", displayName("name2"));

    const animClass = memoryAnims[memoryIndex % memoryAnims.length];

    img.classList.remove("loaded", "leaving", ...memoryAnims);
    quoteBox.classList.remove("loaded", "leaving", ...memoryAnims);
    void quoteBox.offsetWidth;
    quoteBox.classList.add("loaded", animClass);

    img.onload = () => {
      img.classList.remove("leaving", ...memoryAnims);
      void img.offsetWidth;
      img.classList.add("loaded", animClass);
      placeholder.classList.add("hidden");
    };
    img.onerror = () => {
      img.removeAttribute("src");
      img.classList.remove("loaded", "leaving", ...memoryAnims);
      placeholder.classList.remove("hidden");
      placeholder.textContent = `Add ${CONFIG.memoryPhotos[memoryIndex].split("/").pop()} to assets/photos/`;
    };
    img.src = CONFIG.memoryPhotos[memoryIndex];
    $("#memoryPrev").disabled = memoryIndex === 0;
    $("#memoryNext").textContent = memoryIndex === 7 ? "Continue →" : "Next memory →";
  };

  if (isSwap) {
    img.classList.add("leaving");
    quoteBox.classList.add("leaving");
    setTimeout(loadNext, 320);
  } else {
    loadNext();
  }
}


$("#memoryPrev").addEventListener("click", () => showMemory(memoryIndex - 1));
$("#memoryNext").addEventListener("click", () => {
  if (memoryIndex < 7) showMemory(memoryIndex + 1);
  else goTo(6);
});

// CHAPTER 06 — Five mysteries (unchanged)
const mysteryQuestions = [
  { icon: "🫣", question: "I shine in the sky, but I am not the sun or moon. What am I?", options: ["Star", "Cloud", "Mountain", "Ocean"], answer: "Star", hint: "Look up on a clear night." },
  { icon: "🔎", question: "Find the hidden object: which symbol is the heart?", options: ["🌙", "🍀", "❤️", "🎈"], answer: "❤️", hint: "It is the symbol people use to show love." },
  { icon: "😉", question: "What has a face and two hands but no arms or legs?", options: ["A doll", "A clock", "A robot", "A book"], answer: "A clock", hint: "It helps you know the time." },
  ...CONFIG.personalQuestions
];

function startQuiz() { quizIndex = 0; renderQuiz(); }
function renderQuiz() {
  const q = mysteryQuestions[quizIndex];
  $("#quizCount").textContent = `QUESTION ${quizIndex + 1} / 5`;
  $("#quizProgress").style.width = `${(quizIndex / 5) * 100}%`;
  $("#quizIcon").textContent = q.icon;
  $("#quizQuestion").textContent = q.question.replaceAll("{name1}", displayName("name1")).replaceAll("{name2}", displayName("name2"));
  const opts = $("#quizOptions");
  opts.innerHTML = "";
  q.options.forEach(option => {
    const b = document.createElement("button");
    b.className = "quiz-option";
    b.textContent = option;
    b.addEventListener("click", () => {
      if (quizIndex >= 3 || option === q.answer) {
        b.classList.add("correct");
        playTone(780, 0.12);
        $("#quizFeedback").textContent = "Correct! Well done. ✨";
        $$(".quiz-option", opts).forEach(x => x.disabled = true);
        $("#quizProgress").style.width = `${((quizIndex + 1) / 5) * 100}%`;
        setTimeout(() => {
          quizIndex++;
          if (quizIndex < 5) renderQuiz();
          else {
            $("#quizQuestion").textContent = "You solved all five mysteries!";
            $("#quizIcon").textContent = "🔑";
            opts.innerHTML = "";
            $("#quizProgress").style.width = "100%";
            $("#quizFeedback").textContent = "A golden key is yours. Chapter 7 is unlocked.";
            const next = document.createElement("button");
            next.className = "primary";
            next.textContent = "Unlock the royal message →";
            next.onclick = () => goTo(7);
            opts.append(next);
          }
        }, 850);
      } else {
        b.classList.add("wrong");
        $("#quizFeedback").textContent = "Not quite. Try again, or use a hint.";
        setTimeout(() => b.classList.remove("wrong"), 550);
      }
    });
    opts.append(b);
  });
  $("#quizFeedback").textContent = "Choose your answer.";
}
$("#quizHint").addEventListener("click", () => {
  $("#quizFeedback").textContent = `Hint: ${mysteryQuestions[quizIndex].hint}`;
});

// CHAPTER 07 — Countdown, animated opening doors, button below royal card after message
function startRoyalSequence() {
  if (royalStarted) return;
  royalStarted = true;
  const stage = $("#countdownStage"), reveal = $("#royalReveal");
  const doors = $("#palaceDoors");
  $("#royalContinue").classList.add("hidden");
  doors.classList.remove("closing", "typing-hidden");
  let n = 5;
  const words = { 5: "FIVE", 4: "FOUR", 3: "THREE", 2: "TWO", 1: "ONE" };
  function tick() {
    $("#countNumber").textContent = n;
    $("#countWord").textContent = words[n];
    $("#countNumber").animate([{ opacity: 0, transform: "scale(1.5)" }, { opacity: 1, transform: "scale(1)" }], { duration: 420 });
    if (n === 1) {
      setTimeout(() => {
        stage.classList.add("hidden");
        reveal.classList.remove("hidden");
        setTimeout(() => doors.classList.add("open"), 550);
        setTimeout(() => typeRoyalMessage(), 1300);
      }, CONFIG.countdownSpeed);
    } else {
      n--;
      setTimeout(tick, CONFIG.countdownSpeed);
    }
  }
  tick();
}

function typeRoyalMessage() {
  const box = $("#royalMessage");
  const doors = $("#palaceDoors");
  box.textContent = "";
  const lines = CONFIG.royalMessage.map(line =>
    line.replaceAll("{name1}", displayName("name1")).replaceAll("{name2}", displayName("name2"))
  );
  let line = 0, char = 0;
  let hidDoors = false;
  function type() {
    if (line >= lines.length) {
      $("#royalContinue").classList.remove("hidden");
      return;
    }
    if (char < lines[line].length) {
      box.textContent += lines[line][char++];
      if (!hidDoors) {
        hidDoors = true;
        setTimeout(() => {
          if (doors && !doors.classList.contains("closing")) {
            doors.classList.add("typing-hidden");
          }
        }, 280);
      }
      box.scrollTop = box.scrollHeight;
      setTimeout(type, CONFIG.typingSpeed);
    } else {
      box.textContent += "\n\n";
      line++;
      char = 0;
      setTimeout(type, CONFIG.typingSpeed * 4);
    }
  }
  type();
}
$("#royalContinue").addEventListener("click", () => {
  const btn = $("#royalContinue");
  const doors = $("#palaceDoors");
  if (btn.dataset.closing === "1") return;
  btn.dataset.closing = "1";
  btn.disabled = true;

  doors.classList.remove("typing-hidden");
  doors.classList.add("open");
  void doors.offsetWidth;
  doors.classList.add("closing");

  setTimeout(() => {
    btn.dataset.closing = "";
    btn.disabled = false;
    goTo(8);
  }, 2200);
});

// CHAPTER 08 — Grand Finale (unchanged)
$("#finalYes").addEventListener("click", () => {
  $("#finalInvitation").classList.add("hidden");
  const finale = $("#grandFinale");
  finale.classList.remove("hidden");
  const title = $(".final-title", finale);
  if (title) {
    title.style.animation = "none";
    void title.offsetWidth;
    title.style.animation = "";
  }
  $("#journeyFeedbackReply").textContent = "";
  loadFinalPhotos();
  startFireworks();
});
$("#finalNotYet").addEventListener("click", () => {
  goTo(0);
});
$("#likedJourneyYes").addEventListener("click", () => {
  playTone(840, 0.14);
  $("#journeyFeedbackReply").textContent = `That makes this whole universe worth it, ${displayName("name2")}! ❤️`;
});
$("#likedJourneyNo").addEventListener("click", () => {
  playTone(320, 0.14, "triangle");
  $("#journeyFeedbackReply").textContent = "Fair enough — every story can be tuned even better next time.";
});
$("#replayJourney").addEventListener("click", () => {
  royalStarted = false;
  const btn = $("#royalContinue");
  btn.dataset.closing = "";
  btn.disabled = false;
  $("#journeyFeedbackReply").textContent = "";
  $("#countdownStage").classList.remove("hidden");
  $("#royalReveal").classList.add("hidden");
  $("#palaceDoors").classList.remove("open", "closing", "typing-hidden");
  goTo(0);
});

function loadFinalPhotos() {
  const ids = ["#finalPhotoLeft", "#finalPhotoCenter", "#finalPhotoRight"];
  ids.forEach((id, i) => {
    const img = $(id);
    img.onerror = () => { img.removeAttribute("src"); img.style.display = "none"; };
    img.onload = () => {
      img.style.display = "block";
      if (i === 1) {
        const ph = img.parentElement.querySelector(".photo-placeholder");
        if (ph) ph.classList.add("hidden");
      }
    };
    img.src = CONFIG.finalPhotos[i];
  });
}

function startFireworks() {
  if (fireworksStarted) return;
  fireworksStarted = true;
  const canvas = $("#fireworksCanvas"), ctx = canvas.getContext("2d");
  let w = 0, h = 0, particles = [], rockets = [];
  function resize() {
    w = canvas.width = innerWidth * devicePixelRatio;
    h = canvas.height = innerHeight * devicePixelRatio;
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    w = innerWidth; h = innerHeight;
  }
  resize();
  addEventListener("resize", resize);
  function launch() {
    rockets.push({ x: Math.random() * w, y: h + 8, tx: Math.random() * w, ty: Math.random() * h * 0.58, speed: 4 + Math.random() * 3, hue: Math.random() * 360 });
  }
  function burst(x, y, hue) {
    for (let i = 0; i < 55; i++) {
      const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 4;
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 55 + Math.random() * 35, max: 90, hue, size: 1 + Math.random() * 2 });
    }
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    if (Math.random() < 0.075) launch();
    rockets = rockets.filter(r => {
      const dx = r.tx - r.x, dy = r.ty - r.y, d = Math.hypot(dx, dy);
      if (d < 8) { burst(r.x, r.y, r.hue); return false; }
      r.x += (dx / d) * r.speed; r.y += (dy / d) * r.speed;
      ctx.beginPath(); ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${r.hue} 100% 75%)`; ctx.fill();
      return true;
    });
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.035; p.vx *= 0.99; p.life--;
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${p.hue} 100% 70%)`; ctx.fill();
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  frame();
}

updateNameTokens();
