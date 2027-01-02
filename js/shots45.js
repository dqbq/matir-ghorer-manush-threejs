"use strict";
/* Story shots for the silent stretches of Scene 05 (dialogue close-ups stay with director.js).
   Shot: [from, to, anchor, camStart, camEnd, lookStart, lookEnd, fov]. With an anchor, points are offsets from it. */
(function () {
  function play(S, shots, extra) {
    var update = S.update, cam = S.camera, at = new THREE.Vector3(), p = new THREE.Vector3(), l = new THREE.Vector3(), v = new THREE.Vector3();
    S.update = function (t, amb) {
      update(t, amb);
      if (extra) extra(t, amb);
      shots.forEach(function (s) {
        if (t < s[0] || t >= s[1]) return;
        var u = (t - s[0]) / (s[1] - s[0]); u = u * u * (3 - 2 * u);
        at.set(0, 0, 0);
        if (s[2]) { S.scene.updateMatrixWorld(true); S.cast[s[2]].headInner.getWorldPosition(at); at.y = 0; }
        cam.position.copy(p.fromArray(s[3]).lerp(v.fromArray(s[4]), u).add(at));
        cam.lookAt(l.fromArray(s[5]).lerp(v.fromArray(s[6]), u).add(at));
        if (cam.fov !== s[7]) { cam.fov = s[7]; cam.updateProjectionMatrix(); }
      });
    };
  }

  var s6 = Scene06.update, sick = Scene06.cast.rahim;
  Scene06.update = function (t, amb) { // fever: eyes shut, half open only while he speaks
    s6(t, amb);
    if (sick.rig) sick.rig.blink = Scene06.SUBS.some(function (s) { return s.sp === "rahim" && t >= s.a - 0.3 && t <= s.b + 0.3; }) ? 0.45 : 1;
  };

  play(Scene06, [
    [34.72, 42.74, null, [-3.7, 2.3, -1.6], [-3.0, 1.85, -1.1], [0.1, 0.5, 0.5], [0.2, 0.6, 0.6], 44]  // closing line: Rahim in front, Kashem watching over him
  ]);

  play(Scene07, [
    [33.2, 42.01, null, [1.1, 1.7, 7.2], [0.8, 1.6, 8.0], [-0.25, 1.15, 1.2], [-0.25, 1.3, 4.6], 34] // she walks out toward us, the big house and gate behind
  ]);
  play(Scene08, [
    [42.54, 50.66, "sojib", [2.2, 1.55, 1.4], [1.7, 1.4, 1.1], [0, 1.05, 0], [0, 1.18, 0], 34] // push in on the new fire in Sojib's eyes
  ]);

  var flash = new THREE.DirectionalLight(0xcfe0ff, 0);
  flash.position.set(-6, 7, 3); Scene05.scene.add(flash);
  play(Scene05, [
    [0, 1.4, null, [0.4, 3.3, 7.8], [0.3, 2.6, 6.4], [-0.5, 1.1, -1], [-0.5, 1, -0.8], 46],
    [1.4, 2.65, null, [0.0, 1.9, 2.0], [-0.5, 1.5, 1.2], [-1.7, 0.3, -0.95], [-1.7, 0.25, -0.95], 23],  // drip into the pot
    [13.4, 14.61, null, [1.4, 2.2, 3.1], [0.9, 1.7, 2.4], [0, 0.45, 0.45], [0, 0.45, 0.5], 34],          // counted money, all they have
    [28.19, 29.39, null, [0.2, 2.0, 5.4], [0.1, 1.5, 3.8], [0, 0.85, 0], [0, 0.85, 0], 42],            // slow push-in
    [41.15, 48.3, null, [0.3, 2.6, 6.2], [0.1, 1.7, 3.9], [0, 0.9, 0], [0, 0.8, 0], 44],       // push in on the family under the leaking roof
    [48.3, 50.95, "mitu", [0.7, 1.5, 2.0], [0.4, 1.15, 1.5], [0, 0.35, 0], [0, 0.35, 0], 30]         // the sleeping child
  ], function (t) {
    if (Scene05.cast.mitu.rig) Scene05.cast.mitu.rig.blink = 1; // eyes shut while she sleeps
    flash.intensity = [1.2, 18, 32, 46].reduce(function (sum, s) {
      var d = t - s;
      return sum + (d > 0 && d < 0.6 ? 2.6 * (1 - d / 0.6) * (Math.sin(d * 38) > -0.3 ? 1 : 0.2) : 0);
    }, 0);
  });
})();
