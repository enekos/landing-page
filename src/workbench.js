// The previous homepage also served as the handbook router. Keep bookmarked
// project, app and documentation links pointing to their original views.
function restoreBookmark() {
  const hash = location.hash;
  if (hash === "#repos") {
    location.replace("#projects");
  } else if (
    /^#(p\/|docs\/|app-)/.test(hash) ||
    ["#apps", "#archives", "#bikote", "#docs", "#why"].includes(hash)
  ) {
    location.replace("/handbook/" + location.search + hash);
  }
}
restoreBookmark();
window.addEventListener("hashchange", restoreBookmark);

function enableChoices(selector, choose) {
  const group = document.querySelector(selector);
  const buttons = Array.from(group.querySelectorAll("button"));
  group.addEventListener("click", (event) => {
    const next = event.target.closest("button");
    if (!buttons.includes(next)) return;
    for (const button of buttons)
      button.setAttribute("aria-pressed", String(button === next));
    choose(next);
  });
  group.hidden = false;
}

const cards = Array.from(document.querySelectorAll(".card"));
enableChoices(".filters", (button) => {
  const language = button.dataset.language;
  let count = 0;
  for (const card of cards) {
    card.hidden = language !== "all" && language !== card.dataset.language;
    if (!card.hidden) count++;
  }
  const qualifier = language === "all" ? "" : language + " ";
  document.querySelector("#project-status").textContent =
    "Showing " +
    count +
    " " +
    qualifier +
    (count === 1 ? "project." : "projects.");
});

const stage = document.querySelector(".terminal-stage");
enableChoices(".view-switch", (button) => {
  stage.dataset.view = button.dataset.view;
});

const processNotes = {
  load: "In the dark, the silver halide crystals wait for light.",
  expose:
    "Light creates tiny clusters of silver in the exposed crystals. The image is still invisible.",
  develop:
    "Developer turns exposed crystals into dark metallic silver. More exposure leaves a denser negative.",
  fix: "Fixer washes out the unexposed silver halide. The silver image can now stand in daylight.",
};
enableChoices(".film-steps", (button) => {
  const step = button.dataset.step;
  document.querySelector(".filmstrip").dataset.process = step;
  document.querySelector("#film-caption").textContent = processNotes[step];
});

const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
let pending = false;
function drawScrollPosition() {
  const progress = motion.matches
    ? 0
    : Math.min(1, Math.max(0, window.scrollY / stage.offsetHeight));
  stage.style.setProperty("--scroll", progress.toFixed(3));
  pending = false;
}
function requestScrollFrame() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(drawScrollPosition);
}
const visibility = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting && !motion.matches) {
    window.addEventListener("scroll", requestScrollFrame, { passive: true });
    requestScrollFrame();
  } else {
    window.removeEventListener("scroll", requestScrollFrame);
  }
});
function updateMotion() {
  visibility.unobserve(stage);
  visibility.observe(stage);
  requestScrollFrame();
}
motion.addEventListener("change", updateMotion);
updateMotion();
