"use strict";
/* Story shots for the silent stretches of Scenes 04 and 05 (dialogue close-ups stay with director.js).
   Shot: [from, to, anchor, camStart, camEnd, lookStart, lookEnd, fov]. With an anchor, points are offsets from it. */
(function () {
  function play(S, shots, extra) {
    var update = S.update, cam = S.camera, at = new THREE.Vector3(), p = new THREE.Vector3(), l = new THREE.Vector3(), v = new THREE.Vector3();
    S.update = function (t, amb) {
      update(t, amb);
      t = S.mapT ? S.mapT(Math.min(t, S.DURATION)) : t; // shot list is on the old timeline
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

  var c4 = Scene04.cast;
  play(Scene04, [
    [0, 6.5, "rahim", [0.7, 4.1, 2.5], [0.4, 3.4, 2.4], [0, 0.9, -1], [0, 1, -1], 42],          // rear tracking
    [6.5, 11.6, "rahim", [0.8, 0.8, -3.8], [-0.5, 1.0, -3.0], [0, 1, 0], [0, 1.1, 0], 40],      // low, from the front
    [24.6, 27.6, "amena", [3.1, 1.7, 2.4], [2.6, 1.6, 2.0], [0, 1.05, 0], [0, 1.15, 0], 34],     // her silence
    [32.6, 35.6, "rahim", [-1.4, 1.8, -3.6], [-1.0, 1.7, -3.2], [1.4, 1.2, 4], [1.6, 1.3, 4], 40], // Kader's house behind them
    [43.6, 47.6, "amena", [2.7, 1.6, 1.9], [2.2, 1.55, 1.5], [0, 1.15, 0], [0, 1.2, 0], 32],   // wipes her eyes
    [58.6, 63.6, "rahim", [0.3, 1.5, 3.4], [0.6, 2.2, 4.6], [-0.2, 1, -2], [-0.3, 1.1, -3], 42]  // they walk home
  ], function (t, amb) {
    var wipe = Utils.seg(t, 43.8, 44.8) * (1 - Utils.seg(t, 46.6, 47.6));
    if (wipe > 0.01) {
      c4.amena.armR.sh.rotation.x = -0.75 * wipe;
      c4.amena.armR.el.rotation.x = -2.0 * wipe + Math.sin(amb * 5) * 0.08 * wipe;
      c4.amena.headInner.rotation.x += 0.22 * wipe;
    }
    c4.amena.group.position.z -= 1.5 * Utils.seg(t, 59, 66); // she walks on ahead
  });

  var flash = new THREE.DirectionalLight(0xcfe0ff, 0);
  flash.position.set(-6, 7, 3); Scene05.scene.add(flash);
  play(Scene05, [
    [0, 5, null, [0.4, 3.3, 7.8], [0.3, 2.6, 6.4], [-0.5, 1.1, -1], [-0.5, 1, -0.8], 46],
    [5, 9, null, [0.0, 1.9, 2.0], [-0.5, 1.5, 1.2], [-1.7, 0.3, -0.95], [-1.7, 0.25, -0.95], 34],  // drip into the pot
    [9, 13.6, null, [1.4, 2.2, 3.1], [0.9, 1.7, 2.4], [0, 0.45, 0.45], [0, 0.45, 0.5], 34],          // books, form, notes
    [26.6, 33.6, "rahim", [0.3, 1.55, 2.1], [0.15, 1.3, 1.6], [0, 0.55, 0.2], [0, 0.6, 0.15], 32],  // counting
    [53.6, 59.6, null, [0.2, 2.0, 5.4], [0.1, 1.5, 3.8], [0, 0.85, 0], [0, 0.85, 0], 42],            // slow push-in
    [73.6, 79.6, "mitu", [0.7, 1.5, 2.0], [0.4, 1.15, 1.5], [0, 0.35, 0], [0, 0.35, 0], 30]         // the sleeping child
  ], function (t) {
    if (Scene05.cast.mitu.rig) Scene05.cast.mitu.rig.blink = 1; // eyes shut while she sleeps
    flash.intensity = [4.2, 31, 57.5, 77].reduce(function (sum, s) {
      var d = t - s;
      return sum + (d > 0 && d < 0.6 ? 2.6 * (1 - d / 0.6) * (Math.sin(d * 38) > -0.3 ? 1 : 0.2) : 0);
    }, 0);
  });
})();
