const screens = [...document.querySelectorAll(".screen")];

function showScreen(id) {
  screens.forEach(screen => {
    screen.classList.remove("active");
    screen.querySelectorAll(".reveal").forEach(el => {
      el.style.animation = "none";
      void el.offsetWidth;
      el.style.animation = "";
    });
  });
  const next = document.getElementById(id);
  next.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-next]").forEach(button => {
  button.addEventListener("click", () => showScreen(button.dataset.next));
});

document.getElementById("restart").addEventListener("click", () => showScreen("welcome"));

// Let the loading screen finish before revealing the final page.
let loadingTimer;
const loadingButton = document.querySelector('#prank [data-next="loading"]');
loadingButton.addEventListener("click", () => {
  clearTimeout(loadingTimer);
  loadingTimer = setTimeout(() => showScreen("final"), 3400);
});

// EDIT THESE TWO VALUES BEFORE DEPLOYMENT:
// 1) Replace "YOUR FRIENDSHIP QUOTE GOES HERE" in index.html.
// 2) Put your friend's image beside index.html and set the img src to its filename.
