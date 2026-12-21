const screens = [...document.querySelectorAll(".screen")];

const quoteElement = document.getElementById("friendshipQuote");
const originalQuote = quoteElement ? quoteElement.textContent.trim() : "";
let loadingTimer;
let typingTimer;

function typeFriendshipQuote() {
  if (!quoteElement) return;

  clearInterval(typingTimer);
  quoteElement.textContent = "";
  quoteElement.classList.add("typing");

  let index = 0;
  const textToType = originalQuote;

  typingTimer = setInterval(() => {
    quoteElement.textContent += textToType.charAt(index);
    index += 1;

    if (index >= textToType.length) {
      clearInterval(typingTimer);
      quoteElement.classList.remove("typing");
    }
  }, 55);
}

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
  if (!next) return;

  next.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (id === "final") {
    typeFriendshipQuote();
  }
}

document.querySelectorAll("[data-next]").forEach(button => {
  button.addEventListener("click", () => showScreen(button.dataset.next));
});

document.getElementById("restart").addEventListener("click", () => {
  clearTimeout(loadingTimer);
  clearInterval(typingTimer);
  if (quoteElement) {
    quoteElement.textContent = originalQuote;
    quoteElement.classList.remove("typing");
  }
  showScreen("welcome");
});

// Let the loading screen finish before revealing the final page.
const loadingButton = document.querySelector('#prank [data-next="loading"]');
if (loadingButton) {
  loadingButton.addEventListener("click", () => {
    clearTimeout(loadingTimer);
    loadingTimer = setTimeout(() => showScreen("final"), 3400);
  });
}

// Before deployment, replace the friendship quote in index.html and the
// friend-photo-placeholder.svg image path with your friend's actual photo.
