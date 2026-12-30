"use strict";
var errBox = document.getElementById("err");
function showErr(msg) { errBox.style.display = "block"; errBox.textContent = "দৃশ্যটি চালু হতে সমস্যা হলো: " + msg; }
window.addEventListener("error", function (e) { showErr(e.message || "অজানা ত্রুটি"); });
if (typeof THREE === "undefined") { showErr("Three.js লোড হয়নি।"); throw new Error("THREE undefined"); }


/* ================= 7. Player UI + main loop ================= */
var stage = document.getElementById("stage");
var renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.insertBefore(renderer.domElement, stage.firstChild);

function resize() {
  var w = stage.clientWidth, h = stage.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h);
  [Scene01.camera, Scene02.camera, Scene03.camera, Scene04.camera, Scene05.camera, Scene06.camera, Scene07.camera, Scene08.camera, Scene09.camera, Scene10.camera, LibraryScene.camera].forEach(function (cam) {
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  });
}
window.addEventListener("resize", resize);

var titleCard = document.getElementById("titleCard");
var hookCard = document.getElementById("hookCard");
var hookLine = document.getElementById("hookLine");
var subtitleEl = document.getElementById("subtitle");
var subWho = document.getElementById("subWho");
var subLine = document.getElementById("subLine");
var fadeBlack = document.getElementById("fadeBlack");
var bigPlay = document.getElementById("bigPlay");
var bigCap = document.getElementById("bigCap");
var bigSub = document.getElementById("bigSub");
var bigDisc = document.getElementById("bigDisc");
var playBtn = document.getElementById("playBtn");
var playIcon = document.getElementById("playIcon");
var replayBtn = document.getElementById("replayBtn");
var progressEl = document.getElementById("progress");
var progFill = document.getElementById("progFill");
var progKnob = document.getElementById("progKnob");
var timeLabel = document.getElementById("timeLabel");
var tabScene = document.getElementById("tabScene");
var tabScene2 = document.getElementById("tabScene2");
var tabScene3 = document.getElementById("tabScene3");
var tabScene4 = document.getElementById("tabScene4");
var tabScene5 = document.getElementById("tabScene5");
var tabScene6 = document.getElementById("tabScene6");
var tabScene7 = document.getElementById("tabScene7");
var tabScene8 = document.getElementById("tabScene8");
var tabScene9 = document.getElementById("tabScene9");
var tabScene10 = document.getElementById("tabScene10");
var tabLibrary = document.getElementById("tabLibrary");
var titleScene = document.getElementById("titleScene");
var captionUnder = document.getElementById("captionUnder");
var SCENES = {
  scene:  { mod: Scene01, label: "দৃশ্য ১", title: "দৃশ্য ১ — গ্রামের সকাল",
            cap: "গ্রামের সকাল · প্রায় ১ মিনিট", voice: "audio/scene01-full.mp3?v=4" },
  scene2: { mod: Scene02, label: "দৃশ্য ২", title: "দৃশ্য ২ — দুই ভাই, দুই জীবন",
            cap: "দুই ভাই, দুই জীবন · প্রায় ১ মিনিট ১০ সেকেন্ড", voice: "audio/scene02-full.mp3" },
  scene3: { mod: Scene03, label: "দৃশ্য ৩", title: "দৃশ্য ৩ — আত্মীয়ের বাড়ির দাওয়াত",
            cap: "আত্মীয়ের বাড়ির দাওয়াত · প্রায় ১ মিনিট ২০ সেকেন্ড", voice: "audio/scene03-full.mp3" },
  scene4: { mod: Scene04, label: "দৃশ্য ৪", title: "দৃশ্য ৪ — অপমান",
            cap: "অপমান · প্রায় ৩৭ সেকেন্ড", voice: "audio/scene04-full.mp3" },
  scene5: { mod: Scene05, label: "দৃশ্য ৫", title: "দৃশ্য ৫ — বৃষ্টির রাত",
            cap: "বৃষ্টির রাত · প্রায় ১ মিনিট ৩০ সেকেন্ড", voice: "audio/scene05-full.mp3" },
  scene6: { mod: Scene06, label: "দৃশ্য ৬", title: "দৃশ্য ৬ — পাশে মানুষ",
            cap: "পাশে মানুষ · প্রায় ১ মিনিট ৩০ সেকেন্ড", voice: "audio/scene06-full.mp3" },
  scene7: { mod: Scene07, label: "দৃশ্য ৭", title: "দৃশ্য ৭ — কাদেরের কাছে সাহায্য",
            cap: "কাদেরের কাছে সাহায্য · প্রায় ১ মিনিট ৩০ সেকেন্ড", voice: "audio/scene07-full.mp3" },
  scene8: { mod: Scene08, label: "দৃশ্য ৮", title: "দৃশ্য ৮ — ছেলের সিদ্ধান্ত",
            cap: "ছেলের সিদ্ধান্ত · প্রায় ১ মিনিট ৩০ সেকেন্ড", voice: "audio/scene08-full.mp3" },
  scene9: { mod: Scene09, label: "দৃশ্য ৯", title: "দৃশ্য ৯ — সময় বদলায়",
            cap: "সময় বদলায় · প্রায় ১ মিনিট ৪০ সেকেন্ড", voice: "audio/scene09-full.mp3" },
  scene10: { mod: Scene10, label: "দৃশ্য ১০", title: "দৃশ্য ১০ — আসল আত্মীয় কে?",
            cap: "আসল আত্মীয় কে? · প্রায় ১ মিনিট ৩৫ সেকেন্ড", voice: "audio/scene10-full.mp3" }
};
var DURATION = Scene01.DURATION, SUBS = Scene01.SUBS;
var BN = "০১২৩৪৫৬৭৮৯";
function bnNum(n) { return String(n).split("").map(function (ch) { return BN[+ch] || ch; }).join(""); }
function fmtTime(s) {
  s = Math.max(0, Math.min(DURATION, Math.floor(s)));
  return bnNum(Math.floor(s / 60)) + ":" + bnNum(String(s % 60).padStart(2, "0"));
}
var ICON_PLAY = "M7 4.5v15l13-7.5z";
var ICON_PAUSE = "M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z";
var ICON_REPLAY = "M12 5V1.8L6.8 6 12 10.2V7c3.3 0 6 2.7 6 6s-2.7 6-6 6-6-2.7-6-6H4c0 4.4 3.6 8 8 8s8-3.6 8-8-3.6-8-8-8z";

var mode = "scene"; // "scene" | "library"
var tNow = 0, ambNow = 0, playing = false, started = false, ended = false;
var lastTForPhys = 0;
/* One deterministic film frame, callable from the offline renderer:
   renderFilmFrame(t, amb, dt) — dt is the physics step (use 1/fps when capturing). */
window.renderFilmFrame = function (t, amb, dt) {
  var curScene = SCENES[mode].mod;
  curScene.update(t, amb == null ? t : amb);
  if (typeof Ambience !== "undefined") Ambience.update(amb == null ? t : amb, curScene.scene);
  if (typeof Dust !== "undefined") Dust.update(dt || 1 / 24);
  if (typeof CharPhysics !== "undefined") {
    if (Math.abs(t - lastTForPhys) > 0.7) CharPhysics.reset(curScene.scene);
    CharPhysics.step(dt || 1 / 24, curScene.scene);
    lastTForPhys = t;
  }
  if (Cine && Cine.enabled && !new URLSearchParams(location.search).has("nopost")) Cine.render(curScene.scene, curScene.camera);
  else renderer.render(curScene.scene, curScene.camera);
};
var wasPlaying = false;
var lastSubKey = "";
function refreshUI() {
  var hookText = mode === "scene2"
    ? "একই বাবার দুই ছেলে—তবু জীবন দুজনের আলাদা।"
    : mode === "scene3"
    ? "দাওয়াতে গিয়েও যাদের ডাক পড়ল না।"
    : mode === "scene4"
    ? "গরিব হওয়া অপরাধ নয়।"
    : mode === "scene5"
    ? "আটশো টাকা, হাতে মাত্র একশো বিশ।"
    : mode === "scene6"
    ? "মানুষ আগে, টাকা পরে।"
    : mode === "scene7"
    ? "বড় বাড়ি, ছোট মন।"
    : mode === "scene8"
    ? "বাবা থাকতে স্বপ্ন থামবে না।"
    : mode === "scene9"
    ? "সময় বদলায়, মানুষ বদলায় না।"
    : mode === "scene10"
    ? "আসল আত্মীয় কে?"
    : "আজ মিতুর আবদার—একটা ডিম।";
  hookLine.textContent = hookText;
  var firstLine = SUBS.length ? SUBS[0].a : 12;
  var hookEnd = Math.min(4.2, Math.max(1.2, firstLine - 1.5));
  var hookVisible = started && !ended && tNow >= 0.15 && tNow < hookEnd;
  hookCard.classList.toggle("show", hookVisible);
  titleCard.classList.toggle("show", !started || (tNow >= hookEnd && tNow < Math.min(7.8, firstLine - 0.15) && !ended));
  var cur = null;
  for (var i = 0; i < SUBS.length; i++) if (tNow >= SUBS[i].a && tNow <= SUBS[i].b) { cur = SUBS[i]; break; }
  var key = cur ? cur.who + cur.a : "";
  if (key !== lastSubKey) {
    lastSubKey = key;
    if (cur) {
      subWho.textContent = cur.who;
      subWho.style.color = cur.color;
      subLine.textContent = cur.text;
    }
  }
  subtitleEl.classList.toggle("show", !!cur && started && !ended);
  var fade = seg(tNow, DURATION - 1.3, DURATION);
  if (started && tNow < 1.6) fade = Math.max(fade, 1 - seg(tNow, 0, 1.4));
  fadeBlack.style.opacity = ended ? 1 : fade.toFixed(3);
  var pct = (tNow / DURATION) * 100;
  progFill.style.width = pct + "%";
  progKnob.style.left = pct + "%";
  progressEl.setAttribute("aria-valuenow", Math.round(tNow));
  timeLabel.textContent = fmtTime(tNow) + " / " + fmtTime(DURATION);
  playIcon.querySelector("path").setAttribute("d", playing ? ICON_PAUSE : ICON_PLAY);
  if (ended) {
    bigPlay.classList.remove("hidden");
    bigCap.textContent = "আবার দেখুন";
    bigSub.textContent = SCENES[mode].label + " শেষ";
    bigDisc.innerHTML = '<svg class="replay" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICON_REPLAY + '"/></svg>';
  } else if (!started) {
    bigPlay.classList.remove("hidden");
  } else {
    bigPlay.classList.add("hidden");
  }
}
function startPlay() {
  if (ended || tNow >= DURATION) { tNow = 0; ended = false; }
  started = true;
  playing = true;
  refreshUI();
}
function togglePlay() {
  if (mode === "library") return;
  if (!started || ended) { startPlay(); return; }
  playing = !playing;
  refreshUI();
}
function setMode(next) {
  if (next === mode) return;
  var prev = mode;
  mode = next;
  document.body.classList.toggle("lib", mode === "library");
  tabScene.setAttribute("aria-selected", mode === "scene" ? "true" : "false");
  tabScene2.setAttribute("aria-selected", mode === "scene2" ? "true" : "false");
  tabScene3.setAttribute("aria-selected", mode === "scene3" ? "true" : "false");
  tabScene4.setAttribute("aria-selected", mode === "scene4" ? "true" : "false");
  tabScene5.setAttribute("aria-selected", mode === "scene5" ? "true" : "false");
  tabScene6.setAttribute("aria-selected", mode === "scene6" ? "true" : "false");
  tabScene7.setAttribute("aria-selected", mode === "scene7" ? "true" : "false");
  tabScene8.setAttribute("aria-selected", mode === "scene8" ? "true" : "false");
  tabScene9.setAttribute("aria-selected", mode === "scene9" ? "true" : "false");
  tabScene10.setAttribute("aria-selected", mode === "scene10" ? "true" : "false");
  tabLibrary.setAttribute("aria-selected", mode === "library" ? "true" : "false");
  if (mode === "library") {
    wasPlaying = playing;
    playing = false;
  } else {
    if (prev !== "library") {
      tNow = 0; started = false; ended = false; playing = false; lastSubKey = "";
      Voice.stopAll();
    } else if (wasPlaying && !ended) {
      playing = true;
      wasPlaying = false;
    }
    var sc = SCENES[mode];
    DURATION = sc.mod.DURATION; SUBS = sc.mod.SUBS;
    titleScene.textContent = sc.title;
    captionUnder.textContent = "মাটির ঘরের মানুষ · " + sc.label + " — Three.js-এ তৈরি";
    bigCap.textContent = sc.label + " দেখুন";
    bigSub.textContent = sc.cap;
    progressEl.setAttribute("aria-valuemax", DURATION);
    Voice.setTrack(sc.voice);
  }
  refreshUI();
}
tabScene.addEventListener("click", function () { setMode("scene"); });
tabScene2.addEventListener("click", function () { setMode("scene2"); });
tabScene3.addEventListener("click", function () { setMode("scene3"); });
tabScene4.addEventListener("click", function () { setMode("scene4"); });
tabScene5.addEventListener("click", function () { setMode("scene5"); });
tabScene6.addEventListener("click", function () { setMode("scene6"); });
tabScene7.addEventListener("click", function () { setMode("scene7"); });
tabScene8.addEventListener("click", function () { setMode("scene8"); });
tabScene9.addEventListener("click", function () { setMode("scene9"); });
tabScene10.addEventListener("click", function () { setMode("scene10"); });
tabLibrary.addEventListener("click", function () { setMode("library"); });
/* Deep link: ?scene=2 (or #scene2) opens Scene 2 directly, no tab click
   needed — also the shareable link for episode 2. Tab clicks keep the
   URL in sync so a copied link reopens the same scene. */
var deepScene = new URLSearchParams(location.search).get("scene");
if (deepScene === "2" || location.hash === "#scene2") setMode("scene2");
else if (deepScene === "3" || location.hash === "#scene3") setMode("scene3");
else if (deepScene === "4" || location.hash === "#scene4") setMode("scene4");
else if (deepScene === "5" || location.hash === "#scene5") setMode("scene5");
else if (deepScene === "6" || location.hash === "#scene6") setMode("scene6");
else if (deepScene === "7" || location.hash === "#scene7") setMode("scene7");
else if (deepScene === "8" || location.hash === "#scene8") setMode("scene8");
else if (deepScene === "9" || location.hash === "#scene9") setMode("scene9");
else if (deepScene === "10" || location.hash === "#scene10") setMode("scene10");
else if (deepScene === "library" || location.hash === "#library") setMode("library");
[tabScene, tabScene2, tabScene3, tabScene4, tabScene5, tabScene6, tabScene7, tabScene8, tabScene9, tabScene10, tabLibrary].forEach(function (tab) {
  tab.addEventListener("click", function () {
    var q = mode === "scene2" ? "?scene=2" : mode === "scene3" ? "?scene=3" : mode === "scene4" ? "?scene=4" : mode === "scene5" ? "?scene=5" : mode === "scene6" ? "?scene=6" : mode === "scene7" ? "?scene=7" : mode === "scene8" ? "?scene=8" : mode === "scene9" ? "?scene=9" : mode === "scene10" ? "?scene=10" : mode === "library" ? "?scene=library" : "";
    history.replaceState(null, "", location.pathname + q);
  });
});
bigPlay.addEventListener("click", startPlay);
playBtn.addEventListener("click", togglePlay);
replayBtn.addEventListener("click", function () {
  tNow = 0; ended = false; started = true; playing = true;
  refreshUI();
});
progressEl.addEventListener("click", function (e) {
  var rect = progressEl.getBoundingClientRect();
  var ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1);
  tNow = ratio * DURATION;
  ended = tNow >= DURATION;
  if (ratio > 0) started = true;
  refreshUI();
});
document.addEventListener("keydown", function (e) {
  if (mode === "library") return;
  if (e.code === "Space" || e.key === " ") { e.preventDefault(); togglePlay(); }
  else if (e.key === "ArrowRight") {
    started = true; ended = false;
    tNow = Math.min(DURATION - 0.01, tNow + 5);
    refreshUI();
  } else if (e.key === "ArrowLeft") {
    started = true; ended = false;
    tNow = Math.max(0, tNow - 5);
    refreshUI();
  }
});
renderer.domElement.addEventListener("click", function () {
  if (mode !== "library" && started && !ended) togglePlay();
});

resize();
// sunlit outdoor sets get drifting motes (deterministic, pure function of the clock)
if (typeof Ambience !== "undefined") {
  [Scene01, Scene02, Scene03, Scene09, Scene10].forEach(function (sc) { Ambience.motes(sc.scene, { color: 0xffe2a8, count: 150 }); });
}
Scene01.update(0, 0);
Scene02.update(0, 0);
Scene03.update(0, 0);
Scene04.update(0, 0);
Scene05.update(0, 0);
Scene06.update(0, 0);
Scene07.update(0, 0);
Scene08.update(0, 0);
Scene09.update(0, 0);
Scene10.update(0, 0);
LibraryScene.update(0);
refreshUI();
var lastTs = performance.now();
var errorShown = false;
function frame(ts) {
  try {
    var dt = Math.min((ts - lastTs) / 1000, 0.1);
    lastTs = ts;
    ambNow += dt;
    if (mode === "library") {
      Voice.stopAll();
      LibraryScene.update(ambNow);
      if (Cine && Cine.enabled && !new URLSearchParams(location.search).has("nopost")) Cine.render(LibraryScene.scene, LibraryScene.camera);
      else renderer.render(LibraryScene.scene, LibraryScene.camera);
    } else {
      if (playing) {
        tNow += dt;
        if (tNow >= DURATION) { tNow = DURATION; playing = false; ended = true; }
      }
      var curScene = SCENES[mode].mod;
      curScene.update(tNow, ambNow);
      if (typeof Ambience !== "undefined") Ambience.update(ambNow, curScene.scene);
      if (typeof Dust !== "undefined") Dust.update(dt);
      // character physics (hair / skirt cloth): only the active scene's cast
      if (typeof CharPhysics !== "undefined") {
        if (Math.abs(tNow - lastTForPhys) > 0.7) CharPhysics.reset(curScene.scene);
        CharPhysics.step(dt, curScene.scene);
        lastTForPhys = tNow;
      }
      Voice.sync(tNow, playing && started && !ended, SUBS);
      refreshUI();
      if (Cine && Cine.enabled && !new URLSearchParams(location.search).has("nopost")) Cine.render(curScene.scene, curScene.camera);
      else renderer.render(curScene.scene, curScene.camera);
    }
  } catch (err) {
    if (!errorShown) { errorShown = true; showErr(err && err.message ? err.message : String(err)); }
  } finally {
    requestAnimationFrame(frame);
  }
}
requestAnimationFrame(frame);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
