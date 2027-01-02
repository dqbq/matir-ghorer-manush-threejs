"use strict";
/* Amena's performance (scenes 4-10): she turns to the person she is talking to, holds eye contact,
   glances down on the heavy beats, leans in, and nods with her own voice. Loads before director.js. */
(function () {
  var plan = { 4: [Scene04, "rahim", -0.8], 5: [Scene05, "rahim", -0.3], 6: [Scene06, "rahim", -0.8],
               7: [Scene07, null, -0.55], 8: [Scene08, "sojib", 0.35], 9: [Scene09, "sojib", 0.6] };
  Object.keys(plan).forEach(function (n) {
    var S = plan[n][0], mood = plan[n][2], c = S.cast.amena, update = S.update, v = new THREE.Vector3(), nod = 0;
    if (!c) return;
    // head and torso start each frame from rest, so no offset can carry over and pile up
    var rest = [c.head, c.torso].map(function (o) { return [o, o.rotation.clone()]; });
    function partner(i) {
      var name = plan[n][1];
      if (n === "6" && S.SUBS[i].a > 10) name = "kashem"; // second line is for Kashem
      for (var k = 1; !name && k < S.SUBS.length; k++) [i - k, i + k].forEach(function (j) {
        var s = S.SUBS[j];
        if (!name && s && s.sp !== "amena" && S.cast[s.sp]) name = s.sp;
      });
      return S.cast[name];
    }
    S.update = function (t, amb) {
      rest.forEach(function (r) { r[0].rotation.copy(r[1]); });
      update(t, amb);
      var i = -1;
      S.SUBS.forEach(function (s, k) { if (s.sp === "amena" && t > s.a - 1 && t < s.b + 0.8) i = k; });
      var s = S.SUBS[i], other = s && partner(i), w = 0, turn = 0, gaze = 0;
      if (other) {
        w = Utils.clamp((t - s.a + 1) / 0.6, 0, 1) * Utils.clamp((s.b + 0.8 - t) / 0.6, 0, 1);
        w = w * w * (3 - 2 * w);
        S.scene.updateMatrixWorld(true);
        other.headInner.getWorldPosition(v);
        c.head.parent.worldToLocal(v).sub(c.head.position);
        var yaw = Math.atan2(v.x, v.z);
        turn = Utils.clamp(yaw, -0.6, 0.6) * 0.8;
        gaze = Utils.clamp((yaw - turn) * 1.8, -0.8, 0.8);
      }
      c.acting = w; // director.js leaves her head alone while she performs
      var talking = other && t >= s.a && t <= s.b;
      nod += ((talking ? c.rig.to[0] : 0) - nod) * 0.15;
      var down = talking ? Math.max(0, 1 - Math.abs((t - s.a) / (s.b - s.a) - 0.58) / 0.09) : 0; // one glance down mid-line
      c.head.rotation.y += (turn - c.head.rotation.y) * w;
      c.head.rotation.x += w * (nod * 0.06 + down * 0.1);
      c.head.rotation.z += w * 0.035 * Utils.clamp(turn * 4, -1, 1);
      c.torso.rotation.x += w * 0.05;
      c.torso.rotation.y += turn * w * 0.2;
      if (w > 0) {
        c.rig.lx += (gaze * (1 - down) - c.rig.lx) * w;
        c.rig.ly += (-0.6 * down - c.rig.ly) * w;
        c.rig.mood += (mood - c.rig.mood) * w;
      }
    };
  });
})();
