// Demo clips autoplay muted on a loop. Readers who ask for reduced motion get
// controls instead, and a click on any clip pauses or resumes it.
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

for (const video of document.querySelectorAll("figure video[autoplay]")) {
  if (reduceMotion) {
    video.removeAttribute("autoplay");
    video.pause();
    video.controls = true;
    continue;
  }
  video.addEventListener("click", () => (video.paused ? video.play() : video.pause()));
}
