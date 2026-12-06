// ---------------------------------------------------------------------------
// Reveal segment: a separate video clip appears inside a masked (non-
// rectangular) area, plays, and disappears — cued to the timecode of the
// main <video id="player">. Built with p5.js.
// ---------------------------------------------------------------------------

// ---- Cue configuration -----------------------------------------------------
// Edit this list to schedule reveals. Each cue is matched against the main
// player's currentTime (seconds). Windows should not overlap — if two cues
// overlap, whichever comes first in this array wins.
const cues = [
  { start: 12, end: 18, src: "videos/reveal-1.mp4" },
  { start: 47, end: 55, src: "videos/reveal-2.mp4" },
  // Add more cues here, e.g.:
  // { start: 90, end: 97, src: "videos/reveal-3.mp4" },
];

// How long the fade in/out takes at the edges of each cue window, in seconds.
const FADE_SECONDS = 0.4;

// ---- State -------------------------------------------------------------
const mainPlayer = document.getElementById("player");
const revealVideos = {}; // cue.src -> p5.MediaElement (lazily created)
let activeCue = null;
let maskShape; // p5.Image used as the alpha mask

function setup() {
  const container = document.getElementById("reveal-container");
  const w = container.clientWidth;
  const h = container.clientHeight;

  const canvas = createCanvas(w, h);
  canvas.parent("reveal-container");
  pixelDensity(1);
  noLoop(); // we redraw manually on timeupdate + video frame events

  maskShape = buildPlaceholderMask(w, h);

  mainPlayer.addEventListener("timeupdate", checkCues);
}

// Checks the main player's timecode against the cue list and starts/stops
// reveal videos as cue windows are entered/exited.
function checkCues() {
  const t = mainPlayer.currentTime;
  const cue = cues.find((c) => t >= c.start && t < c.end);

  if (cue !== activeCue) {
    if (activeCue) stopReveal(activeCue);
    if (cue) startReveal(cue);
    activeCue = cue;
    // Only redraw continuously while a cue is active (for the fade), so the
    // sketch is idle the rest of the time.
    cue ? loop() : noLoop();
  }

  redraw();
}

function getRevealVideo(cue) {
  if (!revealVideos[cue.src]) {
    const v = createVideo(cue.src, () => redraw());
    v.hide();
    v.volume(1);
    revealVideos[cue.src] = v;
  }
  return revealVideos[cue.src];
}

function startReveal(cue) {
  const v = getRevealVideo(cue);
  v.time(0);
  v.play();
}

function stopReveal(cue) {
  const v = revealVideos[cue.src];
  if (v) v.pause();
}

function draw() {
  clear();
  if (!activeCue) return;

  const v = revealVideos[activeCue.src];
  if (!v || v.width === 0) return; // not loaded yet

  const t = mainPlayer.currentTime;
  const fadeIn = constrain(map(t, activeCue.start, activeCue.start + FADE_SECONDS, 0, 255), 0, 255);
  const fadeOut = constrain(map(t, activeCue.end - FADE_SECONDS, activeCue.end, 255, 0), 0, 255);
  const alpha = min(fadeIn, fadeOut);

  const frame = coverCrop(v, width, height);
  frame.mask(maskShape);

  push();
  tint(255, alpha);
  image(frame, 0, 0);
  pop();
}

// Scales + crops a video/image element to fill w x h (like CSS
// object-fit: cover), returned as a p5.Image so it can be masked.
function coverCrop(media, w, h) {
  const mw = media.width;
  const mh = media.height;
  const scale = Math.max(w / mw, h / mh);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (mw - sw) / 2;
  const sy = (mh - sh) / 2;

  const g = createGraphics(w, h);
  g.image(media, 0, 0, w, h, sx, sy, sw, sh);
  return g.get();
}

// Placeholder organic "blob" mask (white = visible, black = hidden).
// Swap this out for a hand-designed shape: load an alpha PNG in preload()
// with loadImage() and use it directly in place of this function's result.
function buildPlaceholderMask(w, h) {
  const g = createGraphics(w, h);
  g.background(0);
  g.fill(255);
  g.noStroke();

  const cx = w / 2;
  const cy = h / 2;
  const baseR = Math.min(w, h) * 0.42;
  const points = 12;

  g.beginShape();
  for (let i = 0; i <= points; i++) {
    const angle = (i / points) * TWO_PI;
    const n = noise(Math.cos(angle) + 10, Math.sin(angle) + 10);
    const r = baseR * (0.75 + n * 0.5);
    g.vertex(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
  }
  g.endShape(CLOSE);

  return g.get();
}
