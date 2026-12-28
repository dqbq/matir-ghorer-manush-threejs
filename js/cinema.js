"use strict";
/* Cinematic shot list + syllable-timed lip sync (both pure functions of scene time) */
(function () {
  var cam = Scene01.camera, cast = Scene01.cast;

  /* ---- lip sync: Bangla syllables -> timed mouth shapes ---- */
  var cache = {};
  function shape(v) {
    return /[আা]/.test(v) ? [0.95, 1] : /[ইিঈী]/.test(v) ? [0.3, 1.25] : /[এেঐৈ]/.test(v) ? [0.5, 1.18]
      : /[উুঊূ]/.test(v) ? [0.35, 0.5] : /[ওোঔৌ]/.test(v) ? [0.65, 0.62] : [0.55, 0.8]; // inherent vowel
  }
  function syllables(text) {
    var list = [], total = 0;
    var C = "[\\u0995-\\u09B9\\u09DC-\\u09DF]\\u09BC?";
    var re = new RegExp("(" + C + "(?:\\u09CD" + C + ")*)([\\u09BE-\\u09CC]?)[\\u0981-\\u0983]?|([\\u0985-\\u0994])|([,\\u0964?.!])|(\\s+)", "g"), m;
    while ((m = re.exec(text))) {
      var s = m[4] ? { w: 1.6, pause: true } : m[5] ? { w: 0.35, pause: true }
        : { w: /[\u09BE-\u09CC]/.test(m[2] || "") || m[3] ? 1.15 : 0.9, v: shape(m[2] || m[3] || ""), lips: /^[\u09AA-\u09AE]/.test(m[1] || "") };
      s.at = total; total += s.w; list.push(s);
    }
    return { list: list, total: total };
  }
  // loudness of the recorded clip opens the jaw; the text picks the lip shape
  Pose.viseme = function (c, sub, t) {
    var k1 = Scene01.SUBS.indexOf(sub);
    var env = (k1 >= 0 ? LIPDATA[k1] : LIPDATA2[Scene02.SUBS.indexOf(sub)]) || "";
    var f = Math.floor((t - sub.a + 0.03) * 30), level = (+env[f] || 0) / 9;
    if (level < 0.08) { c.rig.to = [0, 1]; return; }
    var data = cache[sub.text] || (cache[sub.text] = syllables(sub.text));
    var spoken = data.list.filter(function (s) { return !s.pause; });
    var voiced = env.replace(/0/g, "").length, done = env.slice(0, f).replace(/0/g, "").length;
    var x = done / voiced * spoken.length, k = Math.min(spoken.length - 1, Math.floor(x)), s = spoken[k];
    if (s.lips && x - k < 0.25) { c.rig.to = [0, 0.9]; return; } // p, b, m close the lips first
    c.rig.to = [Math.min(1, s.v[0] * (0.25 + 1.1 * level)), s.v[1]];
    c.headInner.rotation.x += level * 0.03;
  };

  /* ---- camera: [start time, subject, angle, frame height at start, at end, camera lift] ---- */
  var SHOTS = [
    [0, null], [6, "mitu", 0.45, 3.2, 2.4, 0.7],
    [11.5, "mitu", 1.95, 1.15, 1.0, 0.22], [14.5, "amena", -0.35, 1.3, 1.12, 0.2],
    [18.5, "mitu", 1.95, 0.95, 0.82, 0.3], [20.5, "amena", -0.6, 1.25, 1.0, 0.15],
    [27.1, "mitu", 1.9, 1.0, 0.9, 0.2], [28.7, "rahim", 0.5, 3.0, 2.2, 0.5],
    [31.5, "rahim", 0.95, 1.25, 1.1, 0.15], [34.4, null],
    [36.2, "amena", -0.45, 1.35, 1.1, 0.2], [42.25, "rahim", 0.9, 1.2, 1.05, 0.12],
    [45.05, "amena", -0.65, 1.2, 1.05, 0.18], [48.35, "rahim", 1.1, 1.25, 0.82, 0.05],
    [51.6, "leave"], [55, null]
  ];
  var head = new THREE.Vector3(), pos = new THREE.Vector3();
  var update = Scene01.update;
  Scene01.update = function (t, amb) {
    update(t, amb);
    var i = 0;
    while (i < SHOTS.length - 1 && t >= SHOTS[i + 1][0]) i++;
    var s = SHOTS[i];
    if (!s[1]) return; // wide shots keep the scene's own crane moves
    var u = Utils.seg(t, s[0], (SHOTS[i + 1] || [60])[0]);
    var c = cast[s[1] === "leave" ? "rahim" : s[1]];
    c.group.updateMatrixWorld(true);
    c.headInner.getWorldPosition(head);
    head.y += 0.12 * c.group.scale.y;
    if (s[1] === "leave") { // fixed camera that pans with him, so he never fills the lens
      cam.position.set(-1.9, 2.4, 3.9);
      cam.lookAt(head.x, head.y - 0.45, head.z);
      return;
    }
    var h = Utils.lerp(s[3], s[4], u) * 1.18, d = h / (2 * Math.tan(cam.fov * Math.PI / 360));
    pos.set(head.x + Math.sin(s[2]) * d, head.y + s[5] * d * 0.5, head.z + Math.cos(s[2]) * d);
    cam.position.copy(pos);
    cam.lookAt(head.x, head.y - h * 0.1, head.z); // eyes sit on the upper third
  };
})();
