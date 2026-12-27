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
  name2: "Chanty",
  startingNameForScramble: "name2",
  puzzlePhoto: REFERENCE_PUZZLE_IMAGE,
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
    "May your days be filled with laughter that comes from the heart.",
    "May every dream you hold find its own beautiful way to bloom.",
    "Never forget how much happiness your presence can bring.",
    "May courage walk beside you whenever a new road begins.",
    "May kind people, warm memories and unexpected joys find you often.",
    "Keep your beautiful spirit, your hopes and your wonderful smile.",
    "You deserve moments that make you pause and say, ‘This is happiness.’",
    "May the year ahead open doors to everything you have been wishing for.",
    "And whenever life feels ordinary, remember that you are someone's extraordinary.",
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

// Realistic Firecracker Shell Blast (rocket + glowing embers + crackle trails, NO confetti paper)
function realisticFirecrackerBlast() {
  const canvas = document.createElement("canvas");
  canvas.className = "firecracker-canvas";
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = innerWidth, h = innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cx = w / 2, cy = h / 2;
  const particles = [];
  const palette = ["#ffd166", "#ff9f1c", "#ff595e", "#fff3b0", "#ff7eb3"];

  // Core flash
  let flashAlpha = 1;

  // Create primary bursting sparks with trails & gravity
  for (let i = 0; i < 110; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.2 + Math.random() * 8.2;
    const color = palette[Math.floor(Math.random() * palette.length)];
    particles.push({
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 48 + Math.random() * 38,
      maxLife: 86,
      size: 1.4 + Math.random() * 2.4,
      color,
      trail: []
    });
  }

  // Secondary micro-crackle burst slightly delayed
  setTimeout(() => {
    for (let i = 0; i < 55; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 5;
      particles.push({
        x: cx + (Math.random() * 24 - 12),
        y: cy + (Math.random() * 24 - 12),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 32 + Math.random() * 24,
        maxLife: 56,
        size: 1 + Math.random() * 1.6,
        color: "#fff8d6",
        trail: []
      });
    }
    playTone(140, 0.25, "sawtooth");
  }, 140);

  playTone(210, 0.22, "square");

  let frameCount = 0;
  function animate() {
    frameCount++;
    ctx.clearRect(0, 0, w, h);

    if (flashAlpha > 0) {
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 130);
      grad.addColorStop(0, `rgba(255, 248, 210, ${flashAlpha})`);
      grad.addColorStop(0.4, `rgba(255, 168, 76, ${flashAlpha * 0.55})`);
      grad.addColorStop(1, "rgba(255, 120, 40, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 130, 0, Math.PI * 2);
      ctx.fill();
      flashAlpha -= 0.08;
    }

    let alive = 0;
    for (const p of particles) {
      if (p.life <= 0) continue;
      alive++;
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 6) p.trail.shift();

      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.965;
      p.vy *= 0.965;
      p.vy += 0.11; // gravity
      p.life--;

      const alpha = Math.max(0, p.life / p.maxLife);
      // Draw glowing trail
      if (p.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let k = 1; k < p.trail.length; k++) ctx.lineTo(p.trail[k].x, p.trail[k].y);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = alpha * 0.55;
        ctx.lineWidth = p.size * 0.7;
        ctx.stroke();
      }
      // Draw bright head ember
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (alive > 0 && frameCount < 130) {
      requestAnimationFrame(animate);
    } else {
      canvas.remove();
    }
  }
  animate();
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
  void scene.offsetWidth;
  scene.classList.add("active");
  $$("#progressDots button").forEach((b, i) => b.classList.toggle("active", i === index));

  if (index === 2) setupNameGame();
  if (index === 3) {
    $("#puzzleChoiceRow").classList.remove("hidden");
    $("#puzzleSkipNote").classList.add("hidden");
    $("#puzzleArea").classList.add("hidden");
  }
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

// CHAPTER 02 — Big Happy Birthday + Big Name Placeholders + Direct Drag-Follow Letters
function setupNameGame() {
  const letters = [...displayName(CONFIG.startingNameForScramble).toUpperCase()];
  nameSlots = Array(letters.length).fill("");
  const targets = $("#nameTargets"), bank = $("#letterBank");
  targets.innerHTML = "";
  bank.innerHTML = "";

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

    const origLeft = `${6 + (idx * (80 / Math.max(1, shuffled.length))) + (Math.random() * 5)}%`;
    const origTop = `${14 + Math.random() * 52}%`;
    const origRot = `${Math.random() * 34 - 17}deg`;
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
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;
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

      if (hitSlot && placeLetter(tile, +hitSlot.dataset.slot)) return;

      tile.style.left = tile.dataset.origLeft;
      tile.style.top = tile.dataset.origTop;
      tile.style.transform = `rotate(${tile.dataset.origRot})`;
    });

    bank.append(tile);
  });

  $("#nameFeedback").textContent = "Drag each letter into its glowing box.";
  $("#nameContinue").classList.add("hidden");
}

function placeLetter(tile, index) {
  if (nameSlots[index] || tile.classList.contains("used")) return false;
  const expected = [...displayName(CONFIG.startingNameForScramble).toUpperCase()][index];
  if (tile.dataset.letter !== expected) {
    playTone(190, 0.14, "triangle");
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
    $("#nameFeedback").textContent = "Happy Birthday! Tap continue below. ✨";
    playTone(880, 0.2);
    realisticFirecrackerBlast();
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
    $("#nameFeedback").textContent = `Hint: drag ${correct} to box #${i + 1}.`;
  }
});

$("#nameContinue").addEventListener("click", () => goTo(3));

// CHAPTER 03 — Animated Skip Note (no popup) + Seamless Big Puzzle Board
$("#puzzleYes").addEventListener("click", () => {
  $("#puzzleChoiceRow").classList.add("hidden");
  $("#puzzleSkipNote").classList.add("hidden");
  $("#puzzleArea").classList.remove("hidden");
  loadPuzzle(CONFIG.puzzlePhoto);
});

$("#puzzleNo").addEventListener("click", () => {
  $("#puzzleChoiceRow").classList.add("hidden");
  $("#puzzleSkipNote").classList.remove("hidden");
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

    let dragging = false, offsetX = 34, offsetY = 34;
    tile.addEventListener("pointerdown", e => {
      if (tile.classList.contains("used")) return;
      e.preventDefault();
      dragging = true;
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

  $("#puzzleFeedback").textContent = "Drag pieces into the big frame to complete the image.";
}

function placePuzzle(tile, cell) {
  if (cell.dataset.piece || tile.classList.contains("used")) return;
  const piece = +tile.dataset.id, slot = +cell.dataset.slot;
  if (piece !== slot) {
    playTone(185, 0.12, "triangle");
    $("#puzzleFeedback").textContent = "Not that square — try another one.";
    return;
  }
  cell.dataset.piece = piece;
  cell.style.backgroundImage = `url('${puzzleImage.src}')`;
  cell.style.backgroundSize = "300% 300%";
  cell.style.backgroundPosition = `${(piece % 3) * 50}% ${Math.floor(piece / 3) * 50}%`;
  cell.classList.add("solved");
  tile.classList.add("used");
  playTone(760, 0.09);

  if ($$(".puzzle-cell.solved").length === 9) {
    $("#puzzleFeedback").textContent = "Complete! A seamless picture. ❤️";
    realisticFirecrackerBlast();
    setTimeout(() => goTo(4), 1900);
  }
}

// CHAPTER 04 — Each emoji enters from a DIFFERENT direction, then revolves into black hole
const ingredientData = [
  { emoji: "❤️", name: "Love", quote: "Life becomes beautiful when surrounded by love.", anim: "enter-top" },
  { emoji: "😂", name: "Happiness", quote: "Never stop smiling; your smile makes the world brighter.", anim: "enter-left" },
  { emoji: "🌟", name: "Dreams", quote: "Dream big, because your future is waiting.", anim: "enter-right" },
  { emoji: "🎁", name: "Surprises", quote: "The best moments are often unexpected.", anim: "enter-bottom" },
  { emoji: "✨", name: "Magic", quote: "You make ordinary moments feel magical.", anim: "enter-diag" }
];

function showIngredient() {
  const d = ingredientData[ingredientIndex], btn = $("#currentIngredient");
  btn.className = "ingredient " + d.anim;
  btn.innerHTML = `<span>${d.emoji}</span><b>${d.name}</b>`;
  $("#ingredientQuote").textContent = d.quote;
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
      setTimeout(() => {
        orbit.classList.add("sucked-in");
        setTimeout(() => {
          orbit.classList.add("hidden");
          $("#magicBoxWrap").classList.remove("hidden");
        }, 2400);
      }, 1800);
    }
  }, 480);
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
    realisticFirecrackerBlast();
    setTimeout(() => goTo(5), 2100);
  }
});

// CHAPTER 05 — Large 7:14 portrait image with fade-in animation
function showMemory(index) {
  memoryIndex = Math.max(0, Math.min(7, index));
  const img = $("#memoryPhoto"), placeholder = $("#memoryPlaceholder");
  $("#memoryCounter").textContent = `MEMORY ${String(memoryIndex + 1).padStart(2, "0")} / 08`;
  $("#memoryCaption").textContent = (CONFIG.memoryCaptions[memoryIndex] || "")
    .replaceAll("{name1}", displayName("name1"))
    .replaceAll("{name2}", displayName("name2"));

  img.classList.remove("loaded");
  void img.offsetWidth;
  img.onload = () => {
    img.classList.add("loaded");
    placeholder.classList.add("hidden");
  };
  img.onerror = () => {
    img.removeAttribute("src");
    img.classList.remove("loaded");
    placeholder.classList.remove("hidden");
    placeholder.textContent = `Add ${CONFIG.memoryPhotos[memoryIndex].split("/").pop()} to assets/photos/`;
  };
  img.src = CONFIG.memoryPhotos[memoryIndex];
  $("#memoryPrev").disabled = memoryIndex === 0;
  $("#memoryNext").textContent = memoryIndex === 7 ? "Continue →" : "Next memory →";
}

$("#memoryPrev").addEventListener("click", () => showMemory(memoryIndex - 1));
$("#memoryNext").addEventListener("click", () => {
  if (memoryIndex < 7) showMemory(memoryIndex + 1);
  else goTo(6);
});

// CHAPTER 06 — Animated Mystery Quiz
const mysteryQuestions = [
  { icon: "⭐", question: "I shine in the sky, but I am not the sun. What am I?", options: ["Star", "Cloud", "Mountain", "Ocean"], answer: "Star", hint: "Look up on a clear night." },
  { icon: "🔎", question: "Find the hidden object: which symbol is the heart?", options: ["🌙", "🍀", "❤️", "🎈"], answer: "❤️", hint: "It is the symbol people use to show love." },
  { icon: "🕒", question: "What has a face and two hands but no arms or legs?", options: ["A doll", "A clock", "A robot", "A book"], answer: "A clock", hint: "It helps you know the time." },
  ...CONFIG.personalQuestions
];

function startQuiz() { quizIndex = 0; renderQuiz(); }
function renderQuiz() {
  const q = mysteryQuestions[quizIndex];
  $("#quizCount").textContent = `QUESTION ${quizIndex + 1} / 5`;
  $("#quizProgress").style.width = `${(quizIndex / 5) * 100}%`;
  const iconEl = $("#quizIcon");
  iconEl.textContent = q.icon;
  const qEl = $("#quizQuestion");
  qEl.textContent = q.question.replaceAll("{name1}", displayName("name1")).replaceAll("{name2}", displayName("name2"));
  qEl.classList.remove("quiz-question-anim");
  void qEl.offsetWidth;
  qEl.classList.add("quiz-question-anim");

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
        setTimeout(() => b.classList.remove("wrong"), 500);
      }
    });
    opts.append(b);
  });
  $("#quizFeedback").textContent = "Choose your answer.";
}
$("#quizHint").addEventListener("click", () => {
  $("#quizFeedback").textContent = `Hint: ${mysteryQuestions[quizIndex].hint}`;
});

// CHAPTER 07 — Countdown, Animated Doors, Scrollable Royal Message, Button Below Card
function startRoyalSequence() {
  if (royalStarted) return;
  royalStarted = true;
  const stage = $("#countdownStage"), reveal = $("#royalReveal");
  $("#royalContinue").classList.add("hidden");
  let n = 5;
  const words = { 5: "FIVE", 4: "FOUR", 3: "THREE", 2: "TWO", 1: "ONE" };
  function tick() {
    $("#countNumber").textContent = n;
    $("#countWord").textContent = words[n];
    $("#countNumber").animate([{ opacity: 0, transform: "scale(1.5)" }, { opacity: 1, transform: "scale(1)" }], { duration: 600 });
    if (n === 1) {
      setTimeout(() => {
        stage.classList.add("hidden");
        reveal.classList.remove("hidden");
        setTimeout(() => $("#palaceDoors").classList.add("open"), 550);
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
  box.textContent = "";
  const lines = CONFIG.royalMessage.map(line =>
    line.replaceAll("{name1}", displayName("name1")).replaceAll("{name2}", displayName("name2"))
  );
  let line = 0, char = 0;
  function type() {
    if (line >= lines.length) {
      $("#royalContinue").classList.remove("hidden");
      return;
    }
    if (char < lines[line].length) {
      box.textContent += lines[line][char++];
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
$("#royalContinue").addEventListener("click", () => goTo(8));

// CHAPTER 08 — Grand Finale (no popup on NOT YET)
$("#finalYes").addEventListener("click", () => {
  $("#finalInvitation").classList.add("hidden");
  $("#grandFinale").classList.remove("hidden");
  loadFinalPhotos();
  startFireworks();
});
$("#finalNotYet").addEventListener("click", () => {
  setTimeout(() => goTo(0), 350);
});
$("#replayJourney").addEventListener("click", () => {
  royalStarted = false;
  $("#countdownStage").classList.remove("hidden");
  $("#royalReveal").classList.add("hidden");
  $("#palaceDoors").classList.remove("open");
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
