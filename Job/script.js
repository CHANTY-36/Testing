const pages = [...document.querySelectorAll(".page")];
const navDots = [...document.querySelectorAll(".nav-dot")];
const progressFill = document.getElementById("progressFill");
const progressLabel = document.getElementById("progressLabel");
const nav = document.getElementById("sideNav");
const menuButton = document.getElementById("menuButton");
let currentPage = 0;
const labels = ["WELCOME","INTRODUCTION","SKILLS","EDUCATION","TRAINING","CAREER","INTERESTS","CONTACT"];

function showPage(index) {
  index = Math.max(0, Math.min(pages.length - 1, Number(index)));
  currentPage = index;
  pages.forEach((page, i) => page.classList.toggle("active", i === index));
  navDots.forEach((dot, i) => dot.classList.toggle("active", i === index));
  progressFill.style.width = `${((index + 1) / pages.length) * 100}%`;
  progressLabel.textContent = labels[index];
  nav.classList.remove("open");
  if (index === 1) startTyping();
  window.scrollTo({top: 0, behavior: "smooth"});
}
document.querySelectorAll("[data-next]").forEach(btn => btn.addEventListener("click", () => showPage(btn.dataset.next)));
navDots.forEach(dot => dot.addEventListener("click", () => showPage(dot.dataset.go)));
menuButton.addEventListener("click", () => nav.classList.toggle("open"));

/* Theme picker: the chosen theme is applied to every section. */
const themeName = document.getElementById("themeName");
const themeButtons = [...document.querySelectorAll("[data-theme-choice]")];
function applyTheme(theme) {
  document.body.dataset.theme = theme;
  themeButtons.forEach(button => button.classList.toggle("selected", button.dataset.themeChoice === theme));
  themeName.textContent = theme === "ivory" ? "IVORY & EMERALD" : "MIDNIGHT BLUE";
}
themeButtons.forEach(button => button.addEventListener("click", () => applyTheme(button.dataset.themeChoice)));
applyTheme("midnight");

/* Character-by-character letter reveal. */
const greeting = "Dear Visitor,";
const message = "Thank you for taking a moment to know me. I am a motivated and hardworking graduate with good computer knowledge and technical skills. I have strong communication skills and the ability to learn new things quickly.\\n\\nI am looking for an opportunity to improve my skills, gain experience, and contribute to the growth of an organization. I am adaptable, responsible, and willing to take on new challenges.";
const signoff = "Warm regards,\\nYour future teammate";
let typingStarted = false;
let typingTimer;
const greetingEl = document.getElementById("letterGreeting");
const messageEl = document.getElementById("typedMessage");
const signEl = document.getElementById("letterSign");
const interestingButton = document.getElementById("interestingButton");
function startTyping() {
  if (typingStarted) return;
  typingStarted = true;
  const sequence = [
    {el:greetingEl, text:greeting, delay:65},
    {el:messageEl, text:message, delay:24},
    {el:signEl, text:signoff, delay:65}
  ];
  let part = 0, char = 0;
  function typeNext() {
    if (part >= sequence.length) {
      interestingButton.disabled = false;
      return;
    }
    const current = sequence[part];
    if (char < current.text.length) {
      current.el.textContent += current.text.charAt(char++);
      typingTimer = setTimeout(typeNext, current.delay);
    } else {
      part++; char = 0;
      typingTimer = setTimeout(typeNext, part === 1 ? 350 : 180);
    }
  }
  typeNext();
}
interestingButton.addEventListener("click", () => showPage(2));
document.getElementById("notInterestedButton").addEventListener("click", () => {
  const confirmed = confirm("Would you like to leave this resume experience?");
  if (confirmed) {
    document.querySelector(".intro-page .letter-paper").innerHTML =
      '<p class="letter-greeting">Thank you for visiting.</p><p class="typed-message">This page can now be closed. You may close this browser tab.</p>';
    interestingButton.disabled = true;
  }
});

/* Full resume preview modal. Replace placeholder with your resume file if desired. */
const modal = document.getElementById("resumeModal");
function closeModal(){ modal.classList.remove("open"); modal.setAttribute("aria-hidden","true"); }
document.getElementById("openResume").addEventListener("click", () => { modal.classList.add("open"); modal.setAttribute("aria-hidden","false"); });
document.getElementById("closeResume").addEventListener("click", closeModal);
document.getElementById("modalBackdrop").addEventListener("click", closeModal);
document.addEventListener("keydown", event => { if(event.key === "Escape") closeModal(); });
