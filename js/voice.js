"use strict";
/* Voice — per-scene full soundtrack (dialogue + background music),
   synced to the player timeline. setTrack() switches scene audio.
   Seek-safe pure function. */
var Voice = (function () {
  var track = new Audio("audio/scene01-full.mp3?v=4");
  track.preload = "auto";
  var currentSrc = "audio/scene01-full.mp3?v=4";
  function setTrack(src) {
    if (src === currentSrc) return;
    currentSrc = src;
    track.pause();
    track.src = src;
    track.load();
  }
  function stopAll() { if (!track.paused) track.pause(); }
  function sync(t, active) {
    if (!active) { stopAll(); return; }
    if (Math.abs(track.currentTime - t) > 0.45) {
      try { track.currentTime = t; } catch (e) {}
    }
    if (track.paused) track.play().catch(function () {});
  }
  return { sync: sync, stopAll: stopAll, setTrack: setTrack };
})();
