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
  <path d="M300 410 C300 410 170 325 170 230 C170 175 215 140 260 140 C282 140 295 152 300 165 C305 152 318 140 340 140 C385 140 430 175 430 230 C430 325 300 410 300 410 Z" fill="#ffd97d" stroke="#fff" stroke-width="8"/>
  <text x="300" y="510" font-family="Georgia,serif" font-size="44" font-weight="bold" fill="#fff8e7" text-anchor="middle">Happy Birthday</text>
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

function realisticFirecrackerBlast() {
  const canvas = document.createElement("canvas");
  canvas.className = "firecracker-canvas";
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = innerWidth, h = innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cx = w / 2, cy = h / 2;
  const particles = [];
  const palette = ["#ffd166", "#ff9f1c", "#ff595e", "#fff3b0", "#ff7eb3"];
  let flashAlpha = 1;

  for (let i = 0; i < 110; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.2 + Math.random() * 8.2;
    particles.push({
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 48 + Math.random() * 38,
      maxLife: 86,
      size: 1.4 + Math.random() * 2.4,
      color: palette[Math.floor(Math.random() * palette.length)],
      trail: []
    });
  }

  let frameCount = 0;
  function animate() {
    frameCount++;
    ctx.clearRect(0, 0, w, h);

    if (flashAlpha > 0) {
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 130);
      grad.addColorStop(0, `rgba(255, 248, 210, ${flashAlpha})`);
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
      p.x += p.vx; p.y += p.vy; p.vx *= 0.965; p.vy = p.vy * 0.965 + 0.11; p.life--;
      const alpha = Math.max(0, p.life / p.maxLife);
      if (p.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let k = 1; k < p.trail.length; k++) ctx.lineTo(p.trail[k].x, p.trail[k].y);
        ctx.strokeStyle = p.color; ctx.globalAlpha = alpha * 0.55; ctx.lineWidth = p.size * 0.7; ctx.stroke();
      }
      ctx.globalAlpha = alpha; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (alive > 0 && frameCount < 130) requestAnimationFrame(animate);
    else canvas.remove();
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
  scene.scrollTop = 0;
  $$("#progressDots button").forEach((b, i) => b.classList.toggle("active", i === index));

  if (index === 2) setupNameGame();
  if (index === 3) {
    $("#puzzleChoiceRow").classList.remove("hidden");
    $("#puzzleSkipNote").classList.add("hidden");
    $("#puzzleArea").classList.add("hidden");
  }
  if (index === 4) {
    ingredientIndex = 0; boxTapCount = 0;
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
  if (a) { a.volume = 0.55; a.play().catch(() => {}); }
  goTo(1);
});

$$("[data-theme-choice]").forEach(btn => btn.addEventListener("click", () => {
  selectedTheme = btn.dataset.themeChoice;
  document.body.dataset.theme = selectedTheme;
  $$(".theme-orb").forEach(b => b.classList.toggle("selected", b === btn));
  $("#themeSelected").textContent = `${btn.querySelector("strong").textContent} selected — your universe is ready.`;
  setTimeout(() => goTo(2), 750);
}));

function setupNameGame() {
  const letters = [...displayName(CONFIG.startingNameForScramble).toUpperCase()];
  nameSlots = Array(letters.length).fill("");
  const targets = $("#nameTargets"), bank = $("#letterBank");
  targets.innerHTML = ""; bank.innerHTML = "";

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

    const origLeft = `${6 + (idx * (80 / Math.max(1, shuffled.length))) + (Math.random() * 5)}%`;
    const origTop = `${14 + Math.random() * 52}%`;
    const origRot = `${Math.random() * 34 - 17}deg`;
    tile.style.left = origLeft; tile.style.top = origTop; tile.style.transform = `rotate(${origRot})`;
    tile.dataset.origLeft = origLeft; tile.dataset.origTop = origTop; tile.dataset.origRot = origRot;

    let dragging = false, offsetX = 0, offsetY = 0;
    const onMove = e => {
      if (!dragging) return;
      tile.style.left = `${e.clientX - offsetX}px`;
      tile.style.top = `${e.clientY - offsetY}px`;
      $$(".letter-slot", targets).forEach(s => {
        const r = s.getBoundingClientRect();
        const over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        s.classList.toggle("drag-over", over && !nameSlots[+s.dataset.slot]);
      });
    };
    const onUp = e => {
      if (!dragging) return;
      dragging = false;
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      tile.classList.remove("dragging");
      $$(".letter-slot", targets).forEach(s => s.classList.remove("drag-over"));
      const hitSlot = $$(".letter-slot", targets).find(s => {
        const r = s.getBoundingClientRect();
        return e.clientX >= r.left - 10 && e.clientX <= r.right + 10 && e.clientY >= r.top - 10 && e.clientY <= r.bottom + 10;
      });
      if (hitSlot && placeLetter(tile, +hitSlot.dataset.slot)) return;
      tile.style.left = tile.dataset.origLeft; tile.style.top = tile.dataset.origTop; tile.style.transform = `rotate(${tile.dataset.origRot})`;
    };

    tile.addEventListener("pointerdown", e => {
      if (tile.classList.contains("used")) return;
      e.preventDefault();
      dragging = true;
      const rect = tile.getBoundingClientRect();
      offsetX = e.clientX - rect.left; offsetY = e.clientY - rect.top;
      tile.classList.add("dragging");
      tile.style.left = `${e.clientX - offsetX}px`; tile.style.top = `${e.clientY - offsetY}px`;
      document.addEventListener("pointermove", onMove);
      document.addEventListener("pointerup", onUp);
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
    $("#nameFeedback").textContent = "Happy Birthday! You unlocked the next chapter.";
    playTone(880, 0.22);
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
    tile.animate([{ filter: "brightness(1)" }, { filter: "brightness(2.2)" }, { filter: "brightness(1)" }], { duration: 900 });
    $("#nameFeedback").textContent = `Hint: drag ${correct} to box #${i + 1}.`;
  }
});
$("#nameContinue").addEventListener("click", () => goTo(3));

$("#puzzleYes").addEventListener("click", () => {
  $("#puzzleChoiceRow").classList.add("hidden");
  $("#puzzleSkipNote").classList.add("hidden");
  $("#puzzleArea").classList.remove("hidden");
  loadPuzzle(CONFIG.puzzlePhoto);
});
$("#puzzleNo").addEventListener("click", () => {
  $("#puzzleChoiceRow").classList.add("hidden");
  $("#puzzleSkipNote").classList.remove("hidden");
  setTimeout(() => goTo(4), 1700);
});

function loadPuzzle(src) {
  const img = new Image();
  img.onload = () => { puzzleImage = img; renderPuzzle(); };
  img.src = src;
}

function renderPuzzle() {
  const board = $("#puzzleBoard"), bank = $("#puzzlePieces");
  board.innerHTML = ""; bank.innerHTML = "";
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

    let dragging = false;
    const onMove = e => {
      if (!dragging) return;
      tile.style.left = `${e.clientX - 34}px`;
      tile.style.top = `${e.clientY - 34}px`;
    };
    const onUp = e => {
      if (!dragging) return;
      dragging = false;
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      tile.classList.remove("dragging");
      tile.style.left = ""; tile.style.top = "";
      const cell = $$(".puzzle-cell", board).find(c => {
        const r = c.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
      if (cell) placePuzzle(tile, cell);
    };
    tile.addEventListener("pointerdown", e => {
      if (tile.classList.contains("used")) return;
      e.preventDefault(); dragging = true;
      tile.classList.add("dragging");
      tile.style.left = `${e.clientX - 34}px`; tile.style.top = `${e.clientY - 34}px`;
      document.addEventListener("pointermove", onMove);
      document.addEventListener("pointerup", onUp);
    });
    bank.append(tile);
  });
  $("#puzzleFeedback").textContent = "Drag every image piece into its matching square.";
}

function placePuzzle(tile, cell) {
  if (cell.dataset.piece || tile.classList.contains("used")) return;
  const piece = +tile.dataset.id, slot = +cell.dataset.slot;
  if (piece !== slot) {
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
    $("#puzzleFeedback").textContent = "A beautiful picture, made complete one piece at a time. ❤️";
    realisticFirecrackerBlast();
    setTimeout(() => goTo(4), 1900);
  }
}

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
  btn.disabled = true; btn.classList.add("fade-out"); playTone(720, 0.13);
  setTimeout(() => {
    ingredientIndex++;
    if (ingredientIndex < 5) showIngredient();
    else {
      $("#singleIngredient").classList.add("hidden");
      const orbit = $("#ingredientOrbit");
      orbit.classList.remove("hidden", "sucked-in");
      setTimeout(() => {
        orbit.classList.add("sucked-in");
        setTimeout(() => { orbit.classList.add("hidden"); $("#magicBoxWrap").classList.remove("hidden"); }, 2400);
      }, 1800);
    }
  }, 520);
});

$("#magicBox").addEventListener("click", () => {
  if ($("#magicBox").classList.contains("open")) return;
  boxTapCount++; playTone(580 + boxTapCount * 140, 0.14);
  if (boxTapCount === 1) {
    $("#magicBox").classList.remove("tap-once"); void $("#magicBox").offsetWidth; $("#magicBox").classList.add("tap-once");
    $("#boxPrompt").innerHTML = "One more tap! <strong>Tap again to open!</strong>";
  } else {
    $("#magicBox").classList.add("open");
    $("#boxPrompt").textContent = `Here we go, ${displayName("name2")}! ✨`;
    realisticFirecrackerBlast();
    setTimeout(() => goTo(5), 2200);
  }
});

function showMemory(index) {
  memoryIndex = Math.max(0, Math.min(7, index));
  const img = $("#memoryPhoto"), placeholder = $("#memoryPlaceholder");
  $("#memoryCounter").textContent = `MEMORY ${String(memoryIndex + 1).padStart(2, "0")} / 08`;
  $("#memoryCaption").textContent = (CONFIG.memoryCaptions[memoryIndex] || "").replaceAll("{name1}", displayName("name1")).replaceAll("{name2}", displayName("name2"));
  img.classList.remove("loaded"); void img.offsetWidth;
  img.onload = () => { img.classList.add("loaded"); placeholder.classList.add("hidden"); };
  img.onerror = () => { img.removeAttribute("src"); img.classList.remove("loaded"); placeholder.classList.remove("hidden"); placeholder.textContent = `Add ${CONFIG.memoryPhotos[memoryIndex].split("/").pop()} to assets/photos/`; };
  img.src = CONFIG.memoryPhotos[memoryIndex];
  $("#memoryPrev").disabled = memoryIndex === 0;
  $("#memoryNext").textContent = memoryIndex === 7 ? "Continue →" : "Next memory →";
}
$("#memoryPrev").addEventListener("click", () => showMemory(memoryIndex - 1));
$("#memoryNext").addEventListener("click", () => memoryIndex < 7 ? showMemory(memoryIndex + 1) : goTo(6));

const mysteryQuestions = [
  { icon: "⭐", question: "I shine in the sky,
