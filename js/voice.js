"use strict";
/* Voice — Scene 01 dialogue audio, synced to the subtitle timeline.
   One clip per line (audio/lineNN.mp3), cast: Mitu = Shikha,
   Amina = Sharmin, Rahim = Hasan (ElevenLabs). Seek-safe: sync()
   is a pure function of timeline position + playing state. */
var Voice = (function () {
  var clips = [];
  for (var i = 1; i <= 10; i++) {
    var a = new Audio("audio/line" + String(i).padStart(2, "0") + ".mp3");
    a.preload = "auto";
    clips.push(a);
  }
  var current = -1;
  function stopAll() {
    clips.forEach(function (c) { if (!c.paused) c.pause(); });
    current = -1;
  }
  function sync(t, active, subs) {
    if (!active) { stopAll(); return; }
    var idx = -1;
    for (var i = 0; i < subs.length; i++) {
      if (t >= subs[i].a && t <= subs[i].b) { idx = i; break; }
    }
    if (idx === -1) { stopAll(); return; }
    var clip = clips[idx];
    var offset = t - subs[idx].a;
    if (idx !== current) {
      stopAll();
      current = idx;
      try { clip.currentTime = Math.min(offset, Math.max(0, (clip.duration || offset) - 0.05)); } catch (e) {}
      clip.play().catch(function () {});
    } else if (clip.paused && offset < (clip.duration || 0)) {
      clip.play().catch(function () {});
    } else if (Math.abs(clip.currentTime - offset) > 0.45) {
      try { clip.currentTime = offset; } catch (e) {}
    }
  }
  return { sync: sync, stopAll: stopAll };
})();
