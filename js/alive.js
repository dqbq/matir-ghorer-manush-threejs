"use strict";
/* No frozen moments: continuous acting and camera drift in every scene.
   Offsets are removed before each scene update and re-applied after it, so they can never pile up. */
(function () {
  [Scene01, Scene02, Scene03, Scene04, Scene05, Scene06, Scene07, Scene08, Scene09, Scene10].forEach(function (S) {
    if (!S || !S.cast) return;
    var update = S.update, applied = [], up = new THREE.Vector3(), q = new THREE.Quaternion();
    function add(o, axis, d) { o.rotation[axis] += d; applied.push([o, axis, d]); }
    function pulse(x) { return Math.pow(Math.max(0, Math.sin(x)), 6); } // an occasional gesture
    S.update = function (t, amb) {
      applied.forEach(function (a) { a[0].rotation[a[1]] -= a[2]; });
      applied.length = 0;
      update(t, amb);
      Object.keys(S.cast).forEach(function (name, k) {
        var c = S.cast[name], p = k * 2.17;
        if (!c.group.visible) return;
        c.group.getWorldQuaternion(q);
        var lying = up.set(0, 1, 0).applyQuaternion(q).y < 0.7;
        add(c.torso, "x", Math.sin(amb * 1.5 + p) * 0.018); // breath
        if (lying) return;
        add(c.torso, "y", Math.sin(amb * 0.47 + p) * 0.06);  // weight shift
        add(c.torso, "z", Math.sin(amb * 0.71 + p) * 0.022);
        add(c.head, "y", Math.sin(amb * 0.53 + p * 1.7) * 0.11 + Math.sin(amb * 1.31 + p) * 0.035); // glances
        add(c.head, "x", pulse(amb * 0.9 + p) * 0.13);  // nod
        add(c.head, "z", Math.sin(amb * 0.63 + p) * 0.04);
        var right = pulse(amb * 0.62 + p), left = pulse(amb * 0.44 + p + 2.4);
        add(c.armR.sh, "x", -0.18 * right + Math.sin(amb * 1.1 + p) * 0.03);
        add(c.armR.el, "x", -0.42 * right);
        add(c.armL.sh, "x", -0.12 * left + Math.sin(amb * 0.93 + p) * 0.03);
        add(c.armL.el, "x", -0.3 * left);
      });
      // the camera breathes too: slow handheld drift on top of every shot
      S.camera.position.x += Math.sin(amb * 0.42) * 0.045;
      S.camera.position.y += Math.sin(amb * 0.31 + 1.7) * 0.028;
      S.camera.rotation.z += Math.sin(amb * 0.23) * 0.004;
    };
  });
})();
