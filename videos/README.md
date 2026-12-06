# Reveal video clips

Drop the separate video files referenced by the cue list here (e.g.
`reveal-1.mp4`, `reveal-2.mp4`). They're loaded and played by `script.js`
inside the masked reveal segment on `index.html`.

To change what's revealed, when, and for how long, edit the `cues` array
at the top of `script.js`:

```js
const cues = [
  { start: 12, end: 18, src: "videos/reveal-1.mp4" },
  { start: 47, end: 55, src: "videos/reveal-2.mp4" },
];
```

`start` / `end` are timecodes (in seconds) on the *main* player
(`#player` in `index.html`) — not the reveal clip itself. When the main
player's timecode enters a cue's window, that cue's video plays inside the
mask; when it exits, playback stops and the video hides again.

The masked shape itself is a placeholder organic blob generated in code
(`buildPlaceholderMask` in `script.js`). To use a custom shape instead,
export a black-and-white (or black-and-transparent) PNG mask — white/opaque
areas are visible, black/transparent areas are hidden — put it in this
folder, and load it with `loadImage()` in place of `buildPlaceholderMask()`.
