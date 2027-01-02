"use strict";
/* Scenes 04-10: audio lip sync (Scene 04 takes only this and the cartoon look), speaker close-ups with clear sightlines, listener reactions, cartoon look */
(function () {
  var scenes = { 4: Scene04, 5: Scene05, 6: Scene06, 7: Scene07, 8: Scene08, 9: Scene09, 10: Scene10 };
  var env = new Map(), baseViseme = Pose.viseme;
  Pose.viseme = function (c, sub, t) {
    var e = env.get(sub);
    if (e === undefined) return baseViseme(c, sub, t);
    var level = (+e[Math.floor((t - sub.a + 0.03) * 30)] || 0) / 9;
    var ch = Array.from(sub.text)[Math.floor((t - sub.a) / (e.length / 30) * Array.from(sub.text).length)] || "";
    var wide = /[ইিঈীএে]/.test(ch) ? 1.2 : /[উুঊূওো]/.test(ch) ? 0.6 : 1;
    c.rig.to = level < 0.08 || /[পফবভম]/.test(ch) && level < 0.35 ? [0, 1] : [Math.min(1, level * 1.05), wide];
  };
  // additive motion that can never pile up, even if a pose is not reset every frame
  function nudge(o, axis, delta) {
    var k = "_n" + axis, m = o[k];
    var base = m && Math.abs(o.rotation[axis] - m[1]) < 1e-6 ? m[0] : o.rotation[axis];
    o.rotation[axis] = base + delta;
    o[k] = [base, o.rotation[axis]];
  }

  Object.keys(scenes).forEach(function (n) {
    var S = scenes[n], cam = S.camera, cast = S.cast, update = S.update, SUBS = S.SUBS;
    SUBS.forEach(function (sub, i) {
      var e = (LIPLATE[n] || [])[i] || "", next = SUBS[i + 1] ? SUBS[i + 1].a - 0.05 : S.DURATION;
      env.set(sub, e);
      sub.b = Math.min(Math.max(sub.b, sub.a + e.length / 30 + 0.2), next); // don't cut a recording short
    });
    window.cartoon(S.scene);
    if (n === "5" || n === "8") S.scene.add(new THREE.HemisphereLight(0xaebcff, 0x6a4a32, 0.45)); // lift night faces
    if (n === "4") return; // Scene 04 stages its own camera and acting
    var solids = null, ray = new THREE.Raycaster(), shot = null, key = -1;
    var head = new THREE.Vector3(), q = new THREE.Quaternion(), fwd = new THREE.Vector3(), v = new THREE.Vector3(), dir = new THREE.Vector3();
    function shown(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
    function headOf(c, out) { c.headInner.getWorldPosition(out); out.y += 0.12 * c.group.scale.y; return out; }
    function inside(o, g) { for (; o; o = o.parent) if (o === g) return true; return false; }
    function findAngle(c, d, side) { // first camera angle whose view of face and chest is unobstructed
      if (!solids) {
        solids = [];
        S.scene.traverse(function (o) { if (o.isMesh && !o.isInstancedMesh && !o.material.transparent && o.material.side !== THREE.BackSide) solids.push(o); });
      }
      var others = solids.filter(function (o) { return !inside(o, c.group) && shown(o); });
      c.headInner.getWorldQuaternion(q); fwd.set(0, 0, 1).applyQuaternion(q);
      var yaw = Math.atan2(fwd.x, fwd.z);
      side = side || (Math.cos(yaw + 0.45) >= Math.cos(yaw - 0.45) ? 1 : -1);
      var offs = [0.45, -0.45, 0.8, -0.8, 0.1, 1.15, -1.15], lifts = [0.08, 0.4, 0.85];
      for (var l = 0; l < lifts.length; l++) for (var i = 0; i < offs.length; i++) {
        var a = yaw + offs[i] * side, ok = true;
        for (var p = 0; p < 4 && ok; p++) {
          v.set(head.x + Math.sin(a) * d, head.y + lifts[l] * d, head.z + Math.cos(a) * d);
          var side2 = p < 2 ? 0 : (p === 2 ? 0.42 : -0.42) * c.group.scale.y;
          dir.copy(head); dir.x += Math.cos(a) * side2; dir.z -= Math.sin(a) * side2;
          if (p === 1) dir.y -= 0.3 * c.group.scale.y;
          v.sub(dir);
          ray.set(dir, v.clone().normalize()); ray.near = 0.22; ray.far = v.length() + 0.2;
          ok = ray.intersectObjects(others, false).length === 0;
        }
        if (ok) return { a: a, lift: lifts[l], yaw: yaw };
      }
      return null;
    }
    S.update = function (t, amb) {
      update(t, amb);
      var i = -1;
      SUBS.forEach(function (s, k) {
        var end = s.b + 0.6, next = SUBS[k + 1];
        if (next && cast[next.sp] && next.a - 0.35 - end < 0.8) end = Math.max(end, next.a - 0.35);
        if (t >= s.a - 0.35 && t < end) i = k;
      });
      var sub = SUBS[i], who = sub && cast[sub.sp];
      S.scene.updateMatrixWorld(true);
      if (cam.fov !== 46) { cam.fov = 46; cam.updateProjectionMatrix(); }

      Object.keys(cast).forEach(function (name, k) {
        var c = cast[name], look = 0;
        if (!shown(c.group)) return;
        if (who && c !== who) { // listeners turn their heads to the speaker
          c.group.worldToLocal(headOf(who, v));
          var a = Math.atan2(v.x, v.z);
          if (Math.abs(a) < 2) look = Utils.clamp(a, -0.55, 0.55);
        }
        c._look = (c._look || 0) + (look - (c._look || 0)) * 0.07;
        nudge(c.head, "y", c._look * (1 - (c.acting || 0)));
        nudge(c.torso, "z", Math.sin(amb * 0.9 + k * 2) * 0.012); // weight shift
        var talk = c === who && t >= sub.a && t <= sub.b ? Math.sin(Math.PI * (t - sub.a) / (sub.b - sub.a)) : 0;
        nudge(c.armR.sh, "x", -talk * (0.16 + Math.sin(amb * 3.1) * 0.08));
        nudge(c.armR.el, "x", -talk * (0.22 + Math.sin(amb * 2.3) * 0.12));
      });

      if (!who || !shown(who.group)) return; // no speaker: keep the scene's own authored move
      S.scene.updateMatrixWorld(true);
      headOf(who, head);
      var from = sub.a - 0.35, u = Utils.clamp((t - from) / (sub.b + 0.6 - from), 0, 1);
      var tall = 1.5 * Math.max(0.8, who.group.scale.y), tan = Math.tan(17 * Math.PI / 180);
      if (key !== i) { key = i; shot = findAngle(who, tall / (2 * tan), 0); }
      if (!shot) return;
      var h = tall * (1.06 - 0.2 * u * u * (3 - 2 * u)), d = h / (2 * tan), a = shot.a + (u - 0.5) * 0.12; // slow push + arc
      cam.fov = 34; cam.updateProjectionMatrix();
      cam.position.set(head.x + Math.sin(a) * d, head.y + shot.lift * d, head.z + Math.cos(a) * d);
      var lead = (Math.sin(shot.yaw - a) > 0 ? 1 : -1) * h * 0.06;
      cam.lookAt(head.x + Math.cos(a) * lead, head.y - h * 0.11, head.z - Math.sin(a) * lead);
    };
  });
})();
