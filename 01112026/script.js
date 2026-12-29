const chapters = [...document.querySelectorAll(".chapter")];
const progressFill = document.getElementById("progressFill");
const chapterNumber = document.getElementById("chapterNumber");
const chapterLabel = document.getElementById("chapterLabel");
const backBtn = document.getElementById("backBtn");
const labels = ["A little hello","Friendship check","Follow the clues","The countdown","A sealed invitation","Mission: meetup"];
let current = 0;

function showChapter(index){
  current = Math.max(0, Math.min(chapters.length - 1, index));
  chapters.forEach((chapter,i)=>chapter.classList.toggle("active",i===current));
  progressFill.style.width = `${((current+1)/chapters.length)*100}%`;
  chapterNumber.textContent = String(current+1).padStart(2,"0");
  chapterLabel.textContent = labels[current];
  backBtn.disabled = current===0;
  if(current===5) launchConfetti();
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-next]").forEach(button=>button.addEventListener("click",()=>showChapter(current+1)));
backBtn.addEventListener("click",()=>showChapter(current-1));

const answers = document.querySelectorAll(".answer");
const quizFeedback = document.getElementById("quizFeedback");
answers.forEach(button=>button.addEventListener("click",()=>{
  answers.forEach(item=>item.classList.remove("chosen"));
  button.classList.add("chosen");
  const messages = {
    a:"Suspicious answer. We may need to review your friendship licence. 😭",
    b:"CORRECT! Friendship points +100. You may proceed. 💗",
    c:"Honestly… a very valid question. 😂"
  };
  quizFeedback.textContent = messages[button.dataset.answer];
  document.getElementById("quizNext").classList.remove("hidden");
}));

let cluesFound = new Set();
document.querySelectorAll(".clue").forEach(clue=>clue.addEventListener("click",()=>{
  const id = clue.dataset.clue;
  clue.classList.add("found");
  cluesFound.add(id);
  document.getElementById("clueStatus").textContent = `${cluesFound.size} of 3 clues discovered`;
  if(cluesFound.size===3) document.getElementById("clueNext").classList.remove("hidden");
}));

const envelope = document.getElementById("openEnvelope");
envelope.addEventListener("click",()=>{
  if(envelope.classList.contains("opened")) return;
  envelope.classList.add("opened");
  document.getElementById("tapHint").textContent = "INVITATION UNSEALED ♡";
  document.getElementById("envelopeFeedback").textContent = "Surprise! The mystery is almost over. 😄";
  setTimeout(()=>document.getElementById("envelopeNext").classList.remove("hidden"),650);
});

function launchConfetti(){
  const zone = document.getElementById("confettiZone");
  if(zone.dataset.launched) return;
  zone.dataset.launched = "yes";
  const colors = ["#e987a8","#c6a4e8","#f4c5a8","#f3d77d","#a9d7cf"];
  for(let i=0;i<42;i++){
    const piece=document.createElement("span");
    piece.className="confetti";
    piece.style.left=Math.random()*100+"%";
    piece.style.background=colors[i%colors.length];
    piece.style.animationDelay=(Math.random()*1.8)+"s";
    piece.style.transform=`rotate(${Math.random()*180}deg)`;
    zone.appendChild(piece);
  }
}
document.getElementById("yesBtn").addEventListener("click",()=>{
  document.getElementById("replyMessage").textContent="YAY! It's a date with friendship. See you tomorrow, Chanty! 💗";
  launchConfetti();
});
const excuses=["Excuse rejected by the Friendship Supreme Court. 😂","Your excuse is under review… please report at 10:00 AM.","Nice try! The college gate is expecting you. 😌","We accept only one excuse: 'I'm already there!'"];
let excuseIndex=0;
document.getElementById("maybeBtn").addEventListener("click",()=>{
  document.getElementById("replyMessage").textContent=excuses[excuseIndex%excuses.length];
  excuseIndex++;
});
document.getElementById("restartBtn").addEventListener("click",()=>{
  cluesFound.clear();
  document.querySelectorAll(".clue").forEach(clue=>clue.classList.remove("found"));
  document.getElementById("clueStatus").textContent="0 of 3 clues discovered";
  document.getElementById("clueNext").classList.add("hidden");
  answers.forEach(item=>item.classList.remove("chosen"));
  document.getElementById("quizNext").classList.add("hidden");
  envelope.classList.remove("opened");
  document.getElementById("tapHint").textContent="TAP TO OPEN";
  document.getElementById("envelopeNext").classList.add("hidden");
  document.getElementById("replyMessage").textContent="";
  document.getElementById("confettiZone").innerHTML="";
  delete document.getElementById("confettiZone").dataset.launched;
  showChapter(0);
});
showChapter(0);