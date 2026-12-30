"use strict";
/* Cinematic camera for both scenes. Seek-safe: every frame is a pure function of t.
   Close shot: [start, subject, angleFrom, angleTo, heightFrom, heightTo, fov, lift]
   Crane shot: [start, "crane", posFrom, posTo, lookFrom, lookTo, fov]
   [start, null] keeps the scene's own wide move. */
(function () {
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function direct(Scene, duration, shots) {
    var cam = Scene.camera, cast = Scene.cast, update = Scene.update;
    var head = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), look = new THREE.Vector3();
    function anchor(c) { // head position without the walk bob, so the frame stays steady
      c.group.updateMatrixWorld(true); c.headInner.getWorldPosition(head);
      head.y += 0.12 * c.group.scale.y - c.group.position.y;
    }
    function lens(fov) { if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } }
    function dist(h, fov) { return h / (2 * Math.tan(fov * Math.PI / 360)); }

    Scene.update = function (t, amb) {
      update(t, amb);
      var tt = Scene.mapT ? Scene.mapT(Math.min(t, Scene.DURATION)) : t; // shot list is on the old timeline
      var i = 0;
      while (i < shots.length - 1 && tt >= shots[i + 1][0]) i++;
      var s = shots[i], end = (shots[i + 1] || [duration])[0];
      var x = Utils.clamp((tt - s[0]) / (end - s[0]), 0, 1);
      var u = reduced ? 0.5 : 0.5 * x + 0.5 * x * x * (3 - 2 * x); // soft ends, never dead still
      var L = Utils.lerp, d = 5;

      if (!s[1]) lens(46);
      else {
        if (s[1] === "crane") {
          lens(s[6]);
          cam.position.fromArray(s[2]).lerp(a.fromArray(s[3]), u);
          look.fromArray(s[4]).lerp(b.fromArray(s[5]), u);
          d = cam.position.distanceTo(look);
        } else if (s[1] === "track") { // rides alongside Rahim on the road
          lens(36); anchor(cast.rahim); d = 4.6;
          cam.position.set(head.x - L(4.4, 3.6, u), L(2.0, 2.3, u), head.z + L(-2.0, 0.2, u));
          look.set(head.x, head.y - 0.45, head.z);
        } else if (s[1] === "leave") { // crane up as he walks away
          anchor(cast.rahim);
          cam.position.set(s[2][0], s[2][1] + u * 1.3, s[2][2] + u * 0.5);
          look.set(head.x, head.y - 0.4, head.z);
          d = cam.position.distanceTo(look); lens(L(40, 32, u));
        } else {
          anchor(cast[s[1]]); lens(s[6]);
          var h = L(s[4], s[5], u), ang = L(s[2], s[3], u);
          d = dist(h, s[6]);
          cam.position.set(head.x + Math.sin(ang) * d, head.y + s[7] * d, head.z + Math.cos(ang) * d);
          look.set(head.x, head.y - h * 0.11, head.z); // eyes on the upper third
        }
        cam.lookAt(look);
      }
      if (!reduced) { // gentle operator breathing, scaled to shot distance
        var k = d * 0.0022;
        cam.position.x += k * (Math.sin(amb * 1.13) + 0.5 * Math.sin(amb * 2.31 + 1));
        cam.position.y += k * (Math.sin(amb * 0.91 + 2) + 0.4 * Math.sin(amb * 2.77));
      }
    };
  }

  /* Scene 01 — village morning */
  direct(Scene01, 60, [
    [0, null],
    [6, "mitu", 0.2, 0.55, 3.4, 2.4, 40, 0.3],
    [11.5, "mitu", 2.1, 1.85, 1.2, 1.0, 36, 0.11],
    [14.5, "amena", -0.5, -0.25, 1.35, 1.12, 36, 0.1],
    [18.5, "mitu", 1.95, 1.9, 1.0, 0.8, 34, 0.15],
    [20.5, "amena", -0.75, -0.45, 1.35, 1.0, 36, 0.08],
    [27.1, "mitu", 2.05, 1.75, 1.05, 0.9, 36, 0.1],
    [28.7, "rahim", 0.3, 0.7, 3.2, 2.2, 40, 0.22],
    [31.5, "rahim", 1.05, 0.85, 1.3, 1.1, 36, 0.07],
    [34.4, null],
    [36.2, "amena", -0.6, -0.35, 1.4, 1.1, 36, 0.1],
    [42.25, "rahim", 0.8, 1.0, 1.25, 1.05, 36, 0.06],
    [45.05, "amena", -0.65, -0.65, 1.22, 1.0, 34, 0.09],
    [48.35, "rahim", 1.2, 0.95, 1.3, 0.8, 32, 0.03], // slow push into the emotional beat
    [51.6, "leave", [-1.9, 2.4, 3.9]],
    [55, null]
  ]);

  /* Scene 02 — two brothers, two lives */
  direct(Scene02, 70, [
    [0, "crane", [-9.5, 3.9, 9.5], [0.5, 3.2, 10.8], [-6.4, 1.5, -6.4], [-0.8, 1.6, -6.4], 46],
    [8, "crane", [6.8, 4.8, 5.8], [5.6, 3.2, 3.2], [1.8, 1.0, -3.4], [1.9, 1.2, -3.4], 44],
    [11.8, "rafik", -0.65, -0.35, 1.9, 1.45, 40, 0.1],
    [17.3, "kader", 0.95, 0.7, 1.9, 1.55, 40, 0.08],
    [20, "track"],
    [27.7, "kader", 1.25, 1.05, 2.6, 2.0, 42, 0.04], // wide enough for the raised arm
    [30.3, "rahim", 3.15, 2.95, 1.7, 1.45, 40, 0.08],
    [32.8, "crane", [5.9, 2.3, -1.9], [5.3, 1.95, -2.6], [1.5, 1.2, -2.6], [1.5, 1.2, -2.6], 44],
    [36.3, "rahim", 3.05, 2.95, 1.55, 1.35, 40, 0.06],
    [39.8, "kader", 1.2, 1.1, 1.65, 1.35, 40, -0.04], // slightly low: he looms
    [44.3, "rahim", 2.9, 3.05, 1.55, 1.15, 38, 0.12], // slightly high: he shrinks
    [49.8, "kader", 1.25, 1.05, 1.6, 1.25, 38, -0.08],
    [54, "crane", [5.0, 2.2, -2.5], [6.0, 2.6, -1.9], [1.6, 1.2, -2.7], [1.6, 1.1, -2.7], 44],
    [55.8, "rafik", -1.25, -1.05, 1.6, 1.35, 40, 0.05],
    [59.5, "rahim", 2.6, 2.3, 1.45, 0.85, 32, 0.02], // arc + push-in on the forced smile
    [63.5, "leave", [0.4, 3.0, 0.3]]
  ]);

  // Scene 03: every dialogue camera stays inside the compound, clear of wall, gate and poles
  direct(Scene03, 80, [
    [0, "crane", [8.8, 4.6, 9], [5, 3.6, 3.2], [3, 1.2, 0], [1.2, 1.1, -3.5], 40],
    [6, "mitu", -1.9, -1.75, 2.6, 2.2, 38, 0.15],
    [10, "mitu", 2.75, 2.9, 1.3, 1.1, 42, 0.2],
    [13.4, "rahim", 3.45, 3.3, 1.5, 1.35, 42, 0.15],
    [16.4, "crane", [0.4, 2.7, -3.9], [0, 2.4, -4], [2.3, 0.8, -0.4], [0.2, 1, -2.6], 44],
    [19.9, "kader", -1.25, -1.15, 1.8, 1.55, 32, 0.06],
    [23.3, "rahim", 1.0, 1.1, 1.6, 1.4, 32, 0.08],
    [25, "crane", [-0.6, 2.6, -2.2], [3, 2.3, -2.4], [0.2, 0.8, -5], [2.8, 0.8, -5], 44],
    [29.6, "rafik", -1.7, -1.55, 1.65, 1.3, 32, 0.08],
    [35.2, "crane", [1.6, 2.4, -1.9], [0.5, 1.8, -1.9], [-1.6, 0.9, -3.2], [-1.7, 0.95, -3.2], 40],
    [44.8, "mitu", 1.15, 1.05, 1.15, 0.95, 32, 0.22],
    [48.3, "amena", 0.45, 0.35, 1.3, 1.1, 32, 0.12],
    [53.6, "mohila", -0.55, -0.45, 1.5, 1.3, 32, 0.2],
    [57.2, "rahim", 0.9, 0.8, 1.7, 1.45, 32, 0.08],
    [59.8, "crane", [0.3, 1.6, -1.8], [-0.2, 1.2, -1.9], [-1.45, 1.05, -2.95], [-1.45, 0.85, -2.95], 38],
    [67, "crane", [1.2, 3.0, -3.8], [2, 3.9, -3.4], [-0.2, 0.9, -2.2], [2.6, 0.9, 0.6], 44],
    [72, "crane", [0.2, 2.6, 2.8], [8.2, 4.4, 9.4], [2.8, 1, 0], [3, 1.4, -2.5], 40]
  ]);
})();
