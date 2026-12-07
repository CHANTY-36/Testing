/*
  INTERACTIVE RESUME WEBSITE
  --------------------------
  To add your own images:
  1. Put your image files in an "images" folder beside these files.
  2. Add the relative path in IMAGE_URLS below, for example:
       welcomeMain: "images/my-photo.jpg"
  3. Save this file and refresh index.html.

  Leave a value as "" to keep the designed image placeholder visible.
*/

const IMAGE_URLS = {
  welcomeMain: "",       // Your profile / welcome photo
  welcomeDetail: "",     // Welcome decorative image
  introPortrait: "",     // Profile photo for introduction
  introExtra: "",        // Additional introduction image
  skillsMain: "",        // Technology / workspace image
  skillsExtra: "",       // Additional skills image
  collegeImage: "",      // S.V. Arts College image
  intermediateImage: "", // Intermediate college image
  schoolImage: "",       // S.V.C. High School image
  certificateImage: "",  // Python Full Stack certificate image
  trainingImage: "",     // Internship / training image
  careerMain: "",        // Career-related image
  careerExtra: "",       // Additional career image
  hobbyNews: "",         // Reading news articles image
  hobbyTech: "",         // Latest technologies image
  hobbyAI: "",           // Artificial intelligence image
  contactMain: "",       // Contact / profile image
  contactExtra: "",      // Additional contact image
  resumeImage: ""        // Full resume image (JPG, PNG or WebP)
};

const pages = [...document.querySelectorAll(".page")];
const progressBar = document.getElementById("progressBar");
const progressLabel = document.getElementById("progressLabel");
const pageNames = {
  welcome: "WELCOME",
  introduction: "INTRODUCTION",
  skills: "SKILLS",
  education: "EDUCATION",
  certifications: "CERTIFICATIONS",
  experience: "EXPERIENCE",
  hobbies: "INTERESTS",
  contact: "CONTACT"
};
const pageOrder = ["welcome", "introduction", "skills", "education", "certifications", "experience", "hobbies", "contact"];

function showPage(pageId) {
  const target = document.getElementById(pageId);
  if (!target) return;
  pages.forEach(page => {
    page.classList.toggle("active", page.id === pageId);
    page.setAttribute("aria-hidden", page.id !== pageId ? "true" : "false");
  });
  const index = pageOrder.indexOf(pageId);
  progressBar.style.width = `${((index + 1) / pageOrder.length) * 100}%`;
  progressLabel.textContent = pageNames[pageId] || "MY PROFILE";
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (pageId === "welcome") replayWelcomeAnimation();
}

function replayWelcomeAnimation() {
  document.querySelectorAll(".jump-word").forEach(word => {
    word.style.animation = "none";
    void word.offsetWidth;
    word.style.animation = "";
  });
}

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", event => {
    event.preventDefault();
    showPage(button.dataset.go);
  });
});

// The "Not interested" action exits the resume experience.
// Browsers usually block closing a tab that was not opened by JavaScript,
// so a graceful farewell screen is shown if the browser refuses window.close().
document.getElementById("notInterested").addEventListener("click", () => {
  const confirmed = window.confirm("Would you like to leave this resume experience?");
  if (!confirmed) return;
  try { window.close(); } catch (error) { /* Browser may block this. */ }
  setTimeout(() => {
    if (!window.closed) {
      showPage("welcome");
      showToast("Thanks for visiting. You can close this tab whenever you're ready.");
    }
  }, 120);
});

// Image placeholders: an image appears automatically when a URL is supplied above.
document.querySelectorAll("[data-image]").forEach(placeholder => {
  const key = placeholder.dataset.image;
  const url = IMAGE_URLS[key];
  if (!url) return;
  const image = document.createElement("img");
  image.src = url;
  image.alt = `${key.replace(/([A-Z])/g, " $1")} image`;
  image.loading = "lazy";
  image.addEventListener("error", () => {
    image.remove();
    showToast(`Could not load image for ${key}. Check its path in script.js.`);
  });
  image.addEventListener("load", () => placeholder.classList.add("has-image"));
  placeholder.prepend(image);
});

// Full resume image viewer.
const resumeModal = document.getElementById("resumeModal");
const resumeWrap = document.getElementById("resumeImageWrap");

function openResume() {
  const url = IMAGE_URLS.resumeImage;
  const placeholder = resumeWrap.querySelector(".image-placeholder");
  if (url) {
    let image = resumeWrap.querySelector("img");
    if (!image) {
      image = document.createElement("img");
      image.alt = "Full resume";
      resumeWrap.appendChild(image);
    }
    image.src = url;
    if (placeholder) placeholder.style.display = "none";
    image.onerror = () => {
      image.remove();
      if (placeholder) placeholder.style.display = "flex";
      showToast("Resume image could not be loaded. Check the resumeImage path in script.js.");
    };
  } else if (placeholder) {
    placeholder.style.display = "flex";
  }
  resumeModal.classList.add("open");
  resumeModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.getElementById("closeResume").focus();
}

function closeResume() {
  resumeModal.classList.remove("open");
  resumeModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  document.getElementById("openResume").focus();
}

document.getElementById("openResume").addEventListener("click", openResume);
document.getElementById("closeResume").addEventListener("click", closeResume);
document.querySelectorAll("[data-close-resume]").forEach(el => el.addEventListener("click", closeResume));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && resumeModal.classList.contains("open")) closeResume();
});

// Small accessible feedback message.
let toastTimer;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3600);
}

// Start at the welcome screen.
showPage("welcome");
