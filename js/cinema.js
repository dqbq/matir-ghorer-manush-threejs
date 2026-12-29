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
    var k2 = Scene02.SUBS.indexOf(sub);
    var env = (k1 >= 0 ? LIPDATA[k1] : (k2 >= 0 ? LIPDATA2[k2] : LIPDATA3[Scene03.SUBS.indexOf(sub)])) || "";
    var f = Math.floor((t - sub.a + 0.03) * 30), level = (+env[f] || 0) / 9;
    // Scene 03 has its own recorded full mix but no per-line amplitude map.
    // Use deterministic Bengali phoneme timing instead of forcing a closed mouth.
    if (!env) {
      var chars = Array.from(sub.text).filter(function (ch) { return !/\s|[,।?.!]/.test(ch); });
      var at = clamp((t - sub.a) / Math.max(0.01, sub.b - sub.a), 0, 0.999);
      var ch = chars[Math.floor(at * chars.length)] || "অ";
      var open = /[আা]/.test(ch) ? 0.92 : /[ইিঈীএেঐৈ]/.test(ch) ? 0.48
        : /[উুঊূওোঔৌ]/.test(ch) ? 0.60 : /[মপবফভ]/.test(ch) ? 0.10 : 0.56;
      c.rig.to = [open, /[উুঊূওোঔৌ]/.test(ch) ? 0.66 : 1.0];
      return;
    }
    if (level < 0.08) { c.rig.to = [0, 1]; return; }
    var data = cache[sub.text] || (cache[sub.text] = syllables(sub.text));
    var spoken = data.list.filter(function (s) { return !s.pause; });
    var voiced = env.replace(/0/g, "").length, done = env.slice(0, f).replace(/0/g, "").length;
    var x = done / voiced * spoken.length, k = Math.min(spoken.length - 1, Math.floor(x)), s = spoken[k];
    if (s.lips && x - k < 0.25) { c.rig.to = [0, 0.9]; return; } // p, b, m close the lips first
    c.rig.to = [Math.min(1, s.v[0] * (0.25 + 1.1 * level)), s.v[1]];
    c.headInner.rotation.x += level * 0.03;
  };
})();
