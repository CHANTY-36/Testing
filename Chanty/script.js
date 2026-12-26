/* ================================================================
   PERSONALISE HERE — edit these values once; all chapters use them.
   name1 = original/full name | name2 = cute/nickname
   ================================================================ */
const CONFIG = {
  name1: "Chanty",
  name2: "Chanty",
  startingNameForScramble: "name2", // choose "name1" or "name2"
  puzzlePhoto: "assets/photos/puzzle.jpg",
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

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const displayName = key => (CONFIG[key] || CONFIG.name2 || CONFIG.name1 || "Chanty").trim();
let currentChapter = 0, selectedTheme = "galaxy", nameSlots = [], puzzleImage = null, selectedPuzzlePiece = null;
let memoryIndex = 0, quizIndex = 0, fireworksStarted = false, fireworksFrame = null;
const chapterIds = ["chapter-start","chapter-1","chapter-2","chapter-3","chapter-4","chapter-5","chapter-6","chapter-7","chapter-8"];

function playTone(freq=660,duration=0.12,type="sine"){try{const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;const c=new Ctx(),o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(.08,c.currentTime+.015);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+duration+.02);o.onended=()=>c.close()}catch(e){}}
function celebrate(){const layer=document.createElement("div");layer.className="confetti-layer";document.body.append(layer);for(let i=0;i<58;i++){const bit=document.createElement("i");bit.style.left=Math.random()*100+"%";bit.style.animationDelay=Math.random()*.7+"s";bit.style.setProperty("--drift",(Math.random()*160-80)+"px");bit.style.background=`hsl(${Math.random()*360} 95% 72%)`;layer.append(bit)}setTimeout(()=>layer.remove(),2800)}

const toast = message => { const el=$("#toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),1900); };
function updateNameTokens(){
  $$('[data-name="name1"]').forEach(el=>el.textContent=displayName("name1"));
  $$('[data-name="name2"]').forEach(el=>el.textContent=displayName("name2"));
  $("#royalName").textContent=displayName("name2");
  $("#finalBirthdayName").textContent=displayName("name2");
}
function goTo(index){
  currentChapter=index;
  $$(".scene").forEach(s=>s.classList.remove("active"));
  const scene=document.getElementById(chapterIds[index]); scene.classList.add("active");
  $$("#progressDots button").forEach((b,i)=>b.classList.toggle("active",i===index));
  window.scrollTo({top:0,behavior:"smooth"});
  if(index===2) setupNameGame();
  if(index===5) showMemory(0);
  if(index===6) startQuiz();
  if(index===7) startRoyalSequence();
  if(index===8){ $("#finalInvitation").classList.remove("hidden"); $("#grandFinale").classList.add("hidden"); }
}
chapterIds.forEach((_,i)=>{const dot=document.createElement("button");dot.type="button";dot.setAttribute("aria-label",`Chapter ${i}`);dot.addEventListener("click",()=>{if(i<=currentChapter)goTo(i)});$("#progressDots").append(dot)});
$("#beginJourney").addEventListener("click",()=>goTo(1));

// Chapter 1 — choose and persist a theme.
$$("[data-theme-choice]").forEach(btn=>btn.addEventListener("click",()=>{
  selectedTheme=btn.dataset.themeChoice; document.body.dataset.theme=selectedTheme;
  $$(".theme-orb").forEach(b=>b.classList.toggle("selected",b===btn));
  $("#themeSelected").textContent=`${btn.querySelector("strong").textContent} selected — your universe is ready.`;
  setTimeout(()=>goTo(2),750);
}));

// Chapter 2 — touch-friendly tap-to-place plus native drag/drop.
function setupNameGame(){
  const raw=displayName(CONFIG.startingNameForScramble); const letters=[...raw.toUpperCase()];
  nameSlots=Array(letters.length).fill("");
  const targets=$("#nameTargets"), bank=$("#letterBank"); targets.innerHTML="";bank.innerHTML="";
  letters.forEach((_,i)=>{const slot=document.createElement("button");slot.className="letter-slot";slot.dataset.slot=i;slot.textContent="";slot.setAttribute("aria-label",`Letter position ${i+1}`);slot.addEventListener("click",()=>{if(nameSlots[i]){const ch=nameSlots[i];nameSlots[i]="";slot.textContent="";slot.classList.remove("filled");const tile=$$(".letter-tile",bank).find(t=>t.dataset.letter===ch&&!t.classList.contains("used"));if(tile)tile.classList.remove("used");}});targets.append(slot)});
  letters.map((ch,i)=>({ch,id:i})).sort(()=>Math.random()-.5).forEach(item=>{
    const tile=document.createElement("button");tile.className="letter-tile";tile.textContent=item.ch;tile.dataset.letter=item.ch;tile.dataset.id=item.id;tile.draggable=true;
    tile.addEventListener("click",()=>{if(tile.classList.contains("used"))return;const empty=nameSlots.findIndex(x=>!x);if(empty<0)return;placeLetter(tile,empty)});
    tile.addEventListener("dragstart",e=>{e.dataTransfer.setData("text/plain",item.id);tile.classList.add("dragging")});tile.addEventListener("dragend",()=>tile.classList.remove("dragging"));bank.append(tile);
  });
  $$(".letter-slot",targets).forEach(slot=>{slot.addEventListener("dragover",e=>e.preventDefault());slot.addEventListener("drop",e=>{e.preventDefault();const tile=$$(".letter-tile",bank).find(t=>t.dataset.id===e.dataTransfer.getData("text/plain"));if(tile)placeLetter(tile,+slot.dataset.slot)})});
  $("#nameFeedback").textContent="Tap a letter, then fill the empty spaces in order.";$("#nameContinue").classList.add("hidden");
}
function placeLetter(tile,index){if(nameSlots[index]||tile.classList.contains("used"))return;const expected=[...displayName(CONFIG.startingNameForScramble).toUpperCase()][index];if(tile.dataset.letter!==expected){playTone(190,.16,"triangle");$("#nameFeedback").textContent="Not quite — try another letter. ✨";tile.animate([{transform:"translateX(0)"},{transform:"translateX(-5px)"},{transform:"translateX(5px)"},{transform:"translateX(0)"}],{duration:260});return;}nameSlots[index]=tile.dataset.letter;playTone(740,.09);tile.classList.add("used");const slot=$$(".letter-slot") [index];slot.textContent=tile.dataset.letter;slot.classList.add("filled");$("#nameFeedback").textContent="Beautiful! That's the right place. ✨";if(nameSlots.every(Boolean)){$("#nameFeedback").textContent="You know who you are. But are you ready to discover your birthday story?";playTone(880,.22);celebrate();$("#nameContinue").classList.remove("hidden");}}
$("#nameHint").addEventListener("click",()=>{const i=nameSlots.findIndex(x=>!x);if(i<0)return;const correct=[...displayName(CONFIG.startingNameForScramble).toUpperCase()][i];const tile=$$(".letter-tile").find(t=>t.dataset.letter===correct&&!t.classList.contains("used"));if(tile){tile.animate([{filter:"brightness(1)"},{filter:"brightness(2.2) drop-shadow(0 0 12px white)"},{filter:"brightness(1)"}],{duration:900});$("#nameFeedback").textContent=`Hint: look for the letter ${correct}.`;}});
$("#nameContinue").addEventListener("click",()=>goTo(3));

// Chapter 3 — optional 3 x 3 picture puzzle. Tap a piece, then its target cell.
$("#puzzleYes").addEventListener("click",()=>{$("#puzzleArea").classList.remove("hidden");loadPuzzle(CONFIG.puzzlePhoto)});
$("#puzzleNo").addEventListener("click",()=>{toast("Not in a gaming mood? No problem! Let's discover what's next. 😉");setTimeout(()=>goTo(4),1000)});
$("#puzzleUpload").addEventListener("change",e=>{const file=e.target.files[0];if(file)loadPuzzle(URL.createObjectURL(file))});
function loadPuzzle(src){const img=new Image();img.onload=()=>{puzzleImage=img;renderPuzzle()};img.onerror=()=>{$("#puzzleFeedback").textContent="Add a photo using the upload button to start your puzzle."};img.src=src;}
function renderPuzzle(){const board=$("#puzzleBoard");board.innerHTML="";let order=[...Array(9)].map((_,i)=>i).sort(()=>Math.random()-.5);let selected=null;
  const cells=order.map((piece,pos)=>{const cell=document.createElement("button");cell.className="puzzle-cell";cell.dataset.pos=pos;cell.dataset.piece=piece;cell.setAttribute("aria-label",`Puzzle position ${pos+1}`);cell.style.backgroundImage=`url('${puzzleImage.src}')`;cell.style.backgroundSize="300% 300%";cell.style.backgroundPosition=`${(piece%3)*50}% ${Math.floor(piece/3)*50}%`;cell.addEventListener("click",()=>{if(selected===null){selected=pos;cell.style.outline="3px solid var(--accent)";return;}[cells[selected].dataset.piece,cell.dataset.piece]=[cell.dataset.piece,cells[selected].dataset.piece];selected=null;cells.forEach(c=>{c.style.outline="";const p=+c.dataset.piece;c.style.backgroundPosition=`${(p%3)*50}% ${Math.floor(p/3)*50}%`});checkPuzzle()});board.append(cell);return cell;});
  $("#puzzleFeedback").textContent="Tap one piece, then tap the place you want to swap it with.";}
function checkPuzzle(){const cells=$$(".puzzle-cell");if(cells.every((c,i)=>+c.dataset.piece===i)){cells.forEach(c=>c.style.border="2px solid #8fffd2");$("#puzzleFeedback").textContent="A beautiful picture, made complete one piece at a time. ❤️";playTone(880,.25);celebrate();setTimeout(()=>goTo(4),1700)}}

// Chapter 4 — five elements and the magic box.
const ingredientQuotes=["Life becomes beautiful when surrounded by love.","Never stop smiling; your smile makes the world brighter.","Dream big, because your future is waiting.","The best moments are often unexpected.","You make ordinary moments feel magical."];
let ingredientsDone=new Set();
$$('.ingredient').forEach(btn=>btn.addEventListener('click',()=>{const i=+btn.dataset.ingredient;if(ingredientsDone.has(i))return;ingredientsDone.add(i);btn.classList.add("done");$("#ingredientQuote").textContent=ingredientQuotes[i];if(ingredientsDone.size===5){setTimeout(()=>{$("#ingredients").classList.add("hidden");$("#ingredientQuote").classList.add("hidden");$("#ingredientOrbit").classList.remove("hidden");setTimeout(()=>{$("#ingredientOrbit").classList.add("hidden");$("#magicBoxWrap").classList.remove("hidden")},3000)},650)}}));
$("#magicBox").addEventListener("click",()=>{$("#magicBox").classList.add("open");$("#magicBoxWrap .sub").textContent=`Here we go, ${displayName("name2")}! ✨`;setTimeout(()=>goTo(5),1700)});

// Chapter 5 — eight photographs, one at a time.
function showMemory(index){memoryIndex=Math.max(0,Math.min(7,index));const img=$("#memoryPhoto"),placeholder=$("#memoryPlaceholder");$("#memoryCounter").textContent=`MEMORY ${String(memoryIndex+1).padStart(2,"0")} / 08`;$("#memoryCaption").textContent=(CONFIG.memoryCaptions[memoryIndex]||"").replaceAll("{name1}",displayName("name1")).replaceAll("{name2}",displayName("name2"));img.classList.remove("loaded");img.onload=()=>{img.classList.add("loaded");placeholder.classList.add("hidden")};img.onerror=()=>{img.removeAttribute("src");img.classList.remove("loaded");placeholder.classList.remove("hidden");placeholder.textContent=`Add ${CONFIG.memoryPhotos[memoryIndex].split('/').pop()} to assets/photos/`};img.src=CONFIG.memoryPhotos[memoryIndex];$("#memoryPrev").disabled=memoryIndex===0;$("#memoryNext").textContent=memoryIndex===7?"Continue →":"Next memory →";}
$("#memoryPrev").addEventListener("click",()=>showMemory(memoryIndex-1));$("#memoryNext").addEventListener("click",()=>{if(memoryIndex<7)showMemory(memoryIndex+1);else goTo(6)});

// Chapter 6 — first three fixed clues, final two editable personal questions.
const mysteryQuestions=[
 {icon:"⭐",question:"I shine in the sky, but I am not the sun. What am I?",options:["Star","Cloud","Mountain","Ocean"],answer:"Star",hint:"Look up on a clear night."},
 {icon:"🔎",question:"Find the hidden object: which symbol is the heart?",options:["🌙","🍀","❤️","🎈"],answer:"❤️",hint:"It is the symbol people use to show love."},
 {icon:"🕒",question:"What has a face and two hands but no arms or legs?",options:["A doll","A clock","A robot","A book"],answer:"A clock",hint:"It helps you know the time."},
 ...CONFIG.personalQuestions
];
function startQuiz(){quizIndex=0;renderQuiz()}
function renderQuiz(){const q=mysteryQuestions[quizIndex];$("#quizCount").textContent=`QUESTION ${quizIndex+1} / 5`;$ ("#quizProgress").style.width=`${quizIndex/5*100}%`;$ ("#quizIcon").textContent=q.icon;$ ("#quizQuestion").textContent=q.question.replaceAll("{name1}",displayName("name1")).replaceAll("{name2}",displayName("name2"));const opts=$("#quizOptions");opts.innerHTML="";q.options.forEach(option=>{const b=document.createElement("button");b.className="quiz-option";b.textContent=option;b.addEventListener("click",()=>{if(option===q.answer){b.classList.add("correct");playTone(780,.12);$("#quizFeedback").textContent="Correct! Well done. ✨";$$('.quiz-option',opts).forEach(x=>x.disabled=true);$("#quizProgress").style.width=`${(quizIndex+1)/5*100}%`;setTimeout(()=>{quizIndex++;if(quizIndex<5)renderQuiz();else{$("#quizQuestion").textContent="You solved all five mysteries!";$("#quizIcon").textContent="🔑";opts.innerHTML="";$("#quizProgress").style.width="100%";$("#quizFeedback").textContent="A golden key is yours. Chapter 7 is unlocked.";const next=document.createElement("button");next.className="primary";next.textContent="Unlock the royal message →";next.onclick=()=>goTo(7);opts.append(next)}},850)}else{b.classList.add("wrong");$("#quizFeedback").textContent="Not quite. Try again, or use a hint.";setTimeout(()=>b.classList.remove("wrong"),550)}});opts.append(b)});$("#quizFeedback").textContent="Choose your answer.";}
$("#quizHint").addEventListener("click",()=>{$("#quizFeedback").textContent=`Hint: ${mysteryQuestions[quizIndex].hint}`});

// Chapter 7 — five-to-one countdown, guards, opening doors and a scrollable typewriter letter.
let royalStarted=false;
function startRoyalSequence(){if(royalStarted)return;royalStarted=true;const stage=$("#countdownStage"),reveal=$("#royalReveal");let n=5;const words={5:"FIVE",4:"FOUR",3:"THREE",2:"TWO",1:"ONE"};function tick(){ $("#countNumber").textContent=n;$("#countWord").textContent=words[n];$("#countNumber").animate([{opacity:0,transform:"scale(1.5)"},{opacity:1,transform:"scale(1)"}],{duration:650});if(n===1){setTimeout(()=>{stage.classList.add("hidden");reveal.classList.remove("hidden");setTimeout(()=>$("#palaceDoors").classList.add("open"),600);typeRoyalMessage()},CONFIG.countdownSpeed)}else{n--;setTimeout(tick,CONFIG.countdownSpeed)}}tick();}
function typeRoyalMessage(){const box=$("#royalMessage");box.textContent="";const lines=CONFIG.royalMessage.map(line=>line.replaceAll("{name1}",displayName("name1")).replaceAll("{name2}",displayName("name2")));let line=0,char=0;function type(){if(line>=lines.length){$("#royalContinue").classList.remove("hidden");return;}if(char<lines[line].length){box.textContent+=lines[line][char++];box.scrollTop=box.scrollHeight;setTimeout(type,CONFIG.typingSpeed)}else{box.textContent+="\n\n";line++;char=0;setTimeout(type,CONFIG.typingSpeed*5)}}type();}
$("#royalContinue").addEventListener("click",()=>goTo(8));

// Chapter 8 — YES opens the finale; NOT YET returns to the starting screen.
$("#finalYes").addEventListener("click",()=>{$("#finalInvitation").classList.add("hidden");$("#grandFinale").classList.remove("hidden");loadFinalPhotos();startFireworks()});
$("#finalNotYet").addEventListener("click",()=>{toast("No problem! Let's return to the beginning. 💫");setTimeout(()=>goTo(0),750)});
$("#replayJourney").addEventListener("click",()=>{royalStarted=false;goTo(0)});
function loadFinalPhotos(){const ids=["#finalPhotoLeft","#finalPhotoCenter","#finalPhotoRight"];ids.forEach((id,i)=>{const img=$(id);img.onerror=()=>{img.removeAttribute("src");img.style.display="none"};img.onload=()=>{img.style.display="block";if(i===1){const ph=img.parentElement.querySelector(".photo-placeholder");if(ph)ph.classList.add("hidden")}};img.src=CONFIG.finalPhotos[i]})}

// Continuous canvas fireworks. Animation keeps running for the lifetime of this page.
function startFireworks(){if(fireworksStarted)return;fireworksStarted=true;const canvas=$("#fireworksCanvas"),ctx=canvas.getContext("2d");let w=0,h=0,particles=[],rockets=[];function resize(){w=canvas.width=innerWidth*devicePixelRatio;h=canvas.height=innerHeight*devicePixelRatio;canvas.style.width=innerWidth+"px";canvas.style.height=innerHeight+"px";ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);w=innerWidth;h=innerHeight}resize();addEventListener("resize",resize);function launch(){rockets.push({x:Math.random()*w,y:h+8,tx:Math.random()*w,ty:Math.random()*h*.58,speed:4+Math.random()*3,hue:Math.random()*360})}function burst(x,y,hue){for(let i=0;i<55;i++){const a=Math.random()*Math.PI*2,s=1+Math.random()*4;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:55+Math.random()*35,max:90,hue, size:1+Math.random()*2})}}
  function frame(){ctx.clearRect(0,0,w,h);if(Math.random()<.075)launch();rockets=rockets.filter(r=>{const dx=r.tx-r.x,dy=r.ty-r.y,d=Math.hypot(dx,dy);if(d<8){burst(r.x,r.y,r.hue);return false}r.x+=dx/d*r.speed;r.y+=dy/d*r.speed;ctx.beginPath();ctx.arc(r.x,r.y,2,0,Math.PI*2);ctx.fillStyle=`hsl(${r.hue} 100% 75%)`;ctx.fill();return true});particles=particles.filter(p=>p.life>0);particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.vx*=.99;p.life--;ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fillStyle=`hsl(${p.hue} 100% 70%)`;ctx.fill()});ctx.globalAlpha=1;fireworksFrame=requestAnimationFrame(frame)}frame();}

updateNameTokens();
