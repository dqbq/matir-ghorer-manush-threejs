"use strict";
/* Voice — Scene 01 full soundtrack: dialogue + emotional banshi/pad
   background music in one 60s track (audio/scene01-full.mp3?v=4),
   synced to the player timeline. Seek-safe pure function. */
var Voice = (function () {
  var track = new Audio("audio/scene01-full.mp3?v=4");
  track.preload = "auto";
  function stopAll() { if (!track.paused) track.pause(); }
  function sync(t, active) {
    if (!active) { stopAll(); return; }
    if (Math.abs(track.currentTime - t) > 0.45) {
      try { track.currentTime = t; } catch (e) {}
    }
    if (track.paused) track.play().catch(function () {});
  }
  return { sync: sync, stopAll: stopAll };
})();
