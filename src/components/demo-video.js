// Gives each demo clip a visible player bar: play/pause, progress and length.
// Clips autoplay muted on a loop, except for readers who ask for reduced motion.
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const PLAY = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1l9 5-9 5z"/></svg>';
const PAUSE = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1h3v10H2zM7 1h3v10H7z"/></svg>';

function formatLength(seconds) {
  const s = Math.round(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function buildBar(video) {
  const frame = document.createElement("div");
  frame.className = "demo-frame";
  video.replaceWith(frame);
  frame.append(video);

  const bar = document.createElement("div");
  bar.className = "demo-bar";
  bar.innerHTML =
    '<button type="button" class="demo-toggle"></button>' +
    '<input type="range" class="demo-seek" min="0" max="1000" value="0" step="1" aria-label="Seek demo video" />' +
    '<span class="demo-label">Demo video</span>';
  frame.append(bar);
  return bar;
}

function wire(video) {
  if (reduceMotion) {
    video.removeAttribute("autoplay");
    video.pause();
  }
  const bar = buildBar(video);
  const toggle = bar.querySelector(".demo-toggle");
  const seek = bar.querySelector(".demo-seek");
  const label = bar.querySelector(".demo-label");

  const showState = () => {
    const playing = !video.paused;
    toggle.innerHTML = playing ? PAUSE : PLAY;
    toggle.setAttribute("aria-label", playing ? "Pause demo video" : "Play demo video");
  };
  const flip = () => (video.paused ? video.play() : video.pause());

  toggle.addEventListener("click", flip);
  video.addEventListener("click", flip);
  video.addEventListener("play", showState);
  video.addEventListener("pause", showState);
  let dragging = false;
  const showProgress = (fraction) => {
    seek.value = String(Math.round(fraction * 1000));
    seek.style.setProperty("--progress", `${fraction * 100}%`);
  };
  video.addEventListener("timeupdate", () => {
    if (video.duration && !dragging) showProgress(video.currentTime / video.duration);
  });
  seek.addEventListener("pointerdown", () => (dragging = true));
  seek.addEventListener("pointerup", () => (dragging = false));
  seek.addEventListener("change", () => (dragging = false));
  seek.addEventListener("input", () => {
    if (!video.duration) return;
    const fraction = Number(seek.value) / 1000;
    video.currentTime = fraction * video.duration;
    showProgress(fraction);
  });
  const showLength = () => (label.textContent = `Demo video · ${formatLength(video.duration)}`);
  if (video.readyState >= 1) showLength();
  else video.addEventListener("loadedmetadata", showLength, { once: true });
  showState();
}

for (const video of document.querySelectorAll("figure video")) wire(video);
