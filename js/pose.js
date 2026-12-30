"use strict";
/* ================= 4. Pose — animation API, separate from template ================= */
var Pose = {
  // distance travelled -> gait phase (one cycle = 0.9 local units)
  gait: function (c, dist) { return dist * Math.PI * 2 / (0.9 * c.group.scale.y); },
  // two-bone leg IK in the sagittal plane; (y, z) = ankle relative to hip
  legIK: function (hip, y, z) {
    var a = 0.44, b = 0.445, d = clamp(Math.sqrt(y * y + z * z), 0.2, a + b - 0.0001);
    var t = Math.atan2(-z, -y) - Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    var k = Math.PI - Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
    hip.rotation.set(t, 0, 0);
    hip.userData.knee.rotation.set(k, 0, 0);
    hip.userData.foot.rotation.set(-(t + k), 0, 0);
  },
  // arm IK, blended over the current FK pose by weight w (0..1).
  // Delegates to Rig2.armIK (pole-controlled elbow, out-and-back) when available.
  reach: function (c, side, worldTarget, w, poleWorld) {
    if (typeof Rig2 !== "undefined") return Rig2.armIK(c, side, worldTarget, w, poleWorld);
    var arm = side === "L" ? c.armL : c.armR, a = 0.40, b = 0.335;
    c.group.updateMatrixWorld(true);
    var t = arm.sh.parent.worldToLocal(worldTarget.clone()).sub(arm.sh.position);
    var d = clamp(t.length(), 0.15, a + b - 0.001);
    var bend = Math.PI - Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
    var end = new THREE.Vector3(0, -a - b * Math.cos(bend), b * Math.sin(bend)).normalize();
    arm.sh.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(end, t.normalize()), w);
    arm.el.rotation.x = lerp(arm.el.rotation.x, -bend, w);
  },
  // lip shapes driven by the Bengali line being spoken
  viseme: function (c, sub, t) {
    var chars = Array.from(sub.text);
    var ch = chars[Math.min(chars.length - 1, Math.floor((t - sub.a) / (sub.b - sub.a) * chars.length))] || " ";
    var m = /[আা]/.test(ch) ? [1.15, 1] : /[ইিঈীএে]/.test(ch) ? [0.55, 1.22] : /[উুঊূওো]/.test(ch) ? [0.8, 0.68]
      : /[মপবফভ ,.?।]/.test(ch) ? [0.12, 1.05] : [0.5, 1];
    var v = c._v || (c._v = [0.16, 1]);
    v[0] += (m[0] - v[0]) * 0.45; v[1] += (m[1] - v[1]) * 0.45;
    c.lips.cavity.scale.set(1.18 * v[1], v[0], 0.45);
    c.lips.top.position.y = 0.010 + v[0] * 0.016;
    c.lips.bot.position.y = -0.011 - v[0] * 0.020;
    c.lips.top.scale.x = 1.28 * v[1];
    c.lips.bot.scale.x = 1.18 * v[1];
    if (c.lips.teeth) c.lips.teeth.visible = v[0] > 0.6;
  },
  // relaxed standing arms + gentle sway, braid/drape micro-sway
  idle: function (c, amb, ph) {
    c._seated = false;
    c.armL.sh.rotation.set(Math.sin(amb * 1.5 + ph) * 0.045, 0, -0.11);
    c.armR.sh.rotation.set(Math.sin(amb * 1.5 + ph + 0.6) * 0.045, 0, 0.11);
    c.armL.el.rotation.x = -0.22 + Math.sin(amb * 1.3 + ph) * 0.03;
    c.armR.el.rotation.x = -0.22 + Math.cos(amb * 1.3 + ph) * 0.03;
    [c.legL, c.legR].forEach(function (l) { l.rotation.set(0, 0, 0); l.userData.knee.rotation.set(0, 0, 0); l.userData.foot.rotation.set(0, 0, 0); });
    if (c.skirt) { c.skirt.rotation.z = Math.sin(amb * 1.1 + ph) * 0.008; c.skirt.rotation.x = Math.cos(amb * 0.9 + ph) * 0.006; }
    // slow weight shift from one leg to the other (set, not accumulated)
    c.torso.rotation.z = Math.sin(amb * 0.47 + ph) * 0.014;
    c.torso.rotation.y = Math.sin(amb * 0.31 + ph * 1.3) * 0.02;
    c._walking = false;
    if (c.braid) { c.braid.rotation.z = Math.sin(amb * 1.6 + ph) * 0.05; c.braid.rotation.x = Math.sin(amb * 1.2 + ph) * 0.03; }
  },
  // breathing torso (baseY = standing 0.92, seated ~0.54) + chest swell
  breathe: function (c, amb, ph, baseY, rate) {
    var br = Math.sin(amb * (rate || 1.55) + ph);
    c.torso.position.y = baseY + br * 0.011;
    if (c.torsoMesh) {
      var b = c.cfg.build || 1;
      c.torsoMesh.scale.set(1.14 * b * (1 + br * 0.012), 1, 0.84 * b * (1 + br * 0.02));
    }
  },
  // walk cycle; returns vertical bob. opts.holdPlate keeps left arm still.
  // eased arm swing, skirt/drape sway, braid bounce, head counter-bob
  walk: function (c, phase, amt, opts) {
    opts = opts || {};
    c._walking = amt > 0.05;
    c._seated = false;
    var s = Math.sin(phase) * amt;
    var ease = Math.sin(phase - 0.35) * amt; // arms lag the legs slightly
    var p = phase / (Math.PI * 2);
    var bob = -(0.015 + 0.02 * Math.pow(Math.sin(phase), 2)) * amt;
    var stride = 0.45, hipH = 0.92, ankH = -0.885;
    if (Pose.use3DIK !== false && typeof Rig2 !== "undefined") {
      // premium gait: 3D two-bone IK, feet plant on the ground, heel-toe roll
      c.group.updateMatrixWorld(true);
      if (!Pose._ank) { Pose._ank = new THREE.Vector3(); Pose._gv2 = new THREE.Vector3(); Pose._gv3 = new THREE.Vector3(); Pose._gq = new THREE.Quaternion(); }
      c.group.getWorldQuaternion(Pose._gq);
      var gpos = Pose._gv3.setFromMatrixPosition(c.group.matrixWorld), gscale = c.group.scale.y;
      [[c.legL, 0.75, "L", -1], [c.legR, 0.25, "R", 1]].forEach(function (leg) {
        var ft = Rig2.footTarget(p + leg[1], amt, stride, 0.11);
        var side = leg[3], build = c.cfg.build || 1;
        // ankle target in the group's local frame: hip height + hip-relative ankle drop, then to world
        Pose._ank.set(side * 0.115 * build, hipH + ankH - bob + ft.y, ft.z)
          .multiplyScalar(gscale).applyQuaternion(Pose._gq).add(gpos);
        var poleW = Pose._gv2.set(side * 0.16, 0, 1.35).applyQuaternion(Pose._gq).add(gpos);
        Rig2.legIK3D(c, leg[2], Pose._ank, { poleWorld: poleW, pitch: ft.roll, yaw: 0 });
        // footstep dust when this foot plants (end of swing -> start of stance)
        var qNow = ((p + leg[1]) % 1 + 1) % 1, lastQ = c._stepQ ? c._stepQ[side] : null;
        if (lastQ != null && lastQ > 0.9 && qNow < 0.2 && amt > 0.55 && typeof Dust !== "undefined") Dust.spawn(Pose._ank, 0.24 * gscale, Dust.sceneOf(c));
        (c._stepQ || (c._stepQ = {}))[side] = qNow;
      });
    } else {
      [[c.legL, 0.75], [c.legR, 0.25]].forEach(function (leg) {
        var q = (((p + leg[1]) % 1) + 1) % 1, sw = (q - 0.5) * 2; // q < 0.5 = stance
        var z = q < 0.5 ? 0.9 * (0.25 - q) : 0.9 * (-0.25 + 0.5 * sw * sw * (3 - 2 * sw));
        var lift = q < 0.5 ? 0 : Math.sin(Math.PI * sw) * 0.11;
        Pose.legIK(leg[0], -0.885 - bob + lift * amt, z * amt);
      });
    }
    if (!opts.holdPlate) c.armL.sh.rotation.x = ease * 0.48;
    c.armR.sh.rotation.x = -ease * 0.48;
    c.armR.el.rotation.x = -0.3 - Math.max(0, -ease) * 0.38;
    if (!opts.holdPlate) c.armL.el.rotation.x = -0.3 - Math.max(0, ease) * 0.38;
    c.torso.rotation.z = Math.sin(phase) * 0.045 * amt;
    c.torso.rotation.y = Math.sin(phase) * 0.06 * amt;
    c.torso.rotation.x = 0.07 * amt;
    if (c.skirt) {
      c.skirt.rotation.z = Math.sin(phase - 0.5) * 0.055 * amt;
      c.skirt.rotation.x = Math.cos(phase * 2 - 0.4) * 0.028 * amt;
    }
    if (c.braid) {
      c.braid.rotation.z = Math.sin(phase - 0.7) * 0.20 * amt;
      c.braid.rotation.x = -0.08 * amt + Math.abs(Math.cos(phase)) * 0.10 * amt;
    }
    if (c.headInner) c.headInner.rotation.z = -Math.sin(phase) * 0.03 * amt;
    return bob * c.group.scale.y;
  },
  // talking lips: cavity opens, lips part + widen, teeth flash on wide vowels
  talk: function (c, speaking, amb, ph) {
    if (!c.lips) return;
    var wave = speaking
      ? 0.30 + (0.5 + 0.5 * Math.sin(amb * 12.5 + ph)) * 0.62 + (0.5 + 0.5 * Math.sin(amb * 5.3 + ph * 2)) * 0.28
      : 0.16;
    var cur = c.lips.cavity.scale.y;
    var next = cur + (wave - cur) * 0.55;
    c.lips.cavity.scale.y = next;
    c.lips.cavity.scale.x = 1.18 - next * 0.10 + (speaking ? Math.sin(amb * 6.1 + ph) * 0.05 : 0);
    c.lips.top.position.y = 0.010 + next * 0.016;
    c.lips.bot.position.y = -0.011 - next * 0.020;
    c.lips.top.scale.x = 1.28 - next * 0.08;
    c.lips.bot.scale.x = 1.18 - next * 0.06;
    if (c.lips.teeth) c.lips.teeth.visible = speaking && next > 0.62;
  },
  // living face: blink cycle, gaze toward (lookX, lookY), brow mood
  // mood: -1 sad .. 0 neutral .. 1 bright/speaking. Also head micro-motion.
  face: function (c, amb, ph, lookX, lookY, mood) {
    lookX = clamp(lookX || 0, -1, 1);
    lookY = clamp(lookY || 0, -1, 1);
    mood = clamp(mood || 0, -1, 1);
    lookX = clamp(lookX + Math.sin(Math.floor(amb * 1.7 + ph) * 12.9) * 0.18, -1, 1); // eye darts
    var cycle = ((amb + ph * 1.7) % 3.9) / 3.9;
    var blink = cycle < 0.035 ? Math.sin((cycle / 0.035) * Math.PI) : 0;
    var eyeOpen = 1 - blink * 0.92 - Math.max(0, -mood) * 0.18;
    (c.eyes || []).forEach(function (e) {
      e.g.scale.y = Math.max(0.08, eyeOpen);
      e.lid.visible = blink > 0.25;
      e.iris.position.x += ((lookX * 0.010) - e.iris.position.x) * 0.18;
      e.iris.position.y += ((lookY * 0.008) - e.iris.position.y) * 0.18;
    });
    (c.brows || []).forEach(function (brow) {
      var sd = brow.userData.side;
      brow.position.y = brow.userData.y + mood * 0.010 + Math.max(0, -mood) * 0.006;
      brow.position.x = brow.userData.x - sd * Math.max(0, -mood) * 0.006;
      brow.rotation.z = brow.userData.rz + sd * (mood > 0 ? mood * 0.10 : mood * 0.34);
    });
    if (c.headInner) {
      c.headInner.rotation.y = Math.sin(amb * 0.62 + ph * 2.1) * 0.028 + lookX * 0.05;
      c.headInner.rotation.x = Math.sin(amb * 0.83 + ph) * 0.016 - lookY * 0.03;
    }
    if (c.braid && !c._walking) {
      c.braid.rotation.z = Math.sin(amb * 1.7 + ph * 2) * 0.06;
    }
  },
  // seated on the ground (legs tucked under skirt, torso lowered by caller)
  seated: function (c) {
    c._seated = true;
    c.legL.visible = false;
    c.legR.visible = false;
    if (c.skirt) { c.skirt.scale.set(1.26, 0.60, 1.26); c.skirt.position.y = 0.56; c.skirt.rotation.set(0, 0, 0); }
    if (c.contactShadow) c.contactShadow.scale.set(1.55, 1.1, 1);
  },
  // stirring a pot with the right hand; handOver blends into offering a plate
  stir: function (c, amt, amb, handOver) {
    var ph = amb * 2.7;
    var shX = lerp(-0.58, -0.98 + Math.sin(ph) * 0.14, amt);
    var shZ = lerp(0.30, 0.26 + Math.cos(ph) * 0.14, amt);
    var elX = lerp(-0.52, -0.34 + Math.cos(ph) * 0.20, amt);
    c.armR.sh.rotation.set(lerp(shX, -1.18, handOver || 0), 0, lerp(shZ, -0.52, handOver || 0));
    c.armR.el.rotation.x = lerp(elX, -0.12, handOver || 0);
  },
  // raise one arm (side: "L"|"R"), optional wave
  raiseArm: function (c, side, amt, amb, wave) {
    var arm = side === "L" ? c.armL : c.armR;
    var dir = side === "L" ? -1 : 1;
    arm.sh.rotation.x = lerp(arm.sh.rotation.x, -0.35, amt);
    arm.sh.rotation.z = dir * lerp(0.11, 2.45, amt) + (wave ? Math.sin(amb * 6) * 0.28 * amt : 0);
    arm.el.rotation.x = lerp(arm.el.rotation.x, -0.25, amt);
  },
  // head tilt (pitch x, roll z)
  headTilt: function (c, x, z) {
    c.head.rotation.x = x;
    c.head.rotation.z = z || 0;
  },
  // sad / bowed mood, amt 0..1 (applied after idle)
  moodSad: function (c, amt) {
    c.torso.rotation.x = amt * 0.24;
    c.armL.sh.rotation.x = -0.12 * amt;
    c.armR.sh.rotation.x = -0.12 * amt;
    c.armL.el.rotation.x = -0.22 - 0.3 * amt;
    c.armR.el.rotation.x = -0.22 - 0.3 * amt;
  },
  // left arm bent up holding a plate, blended by amt
  holdPlateArm: function (c, amt) {
    c.armL.sh.rotation.x = lerp(c.armL.sh.rotation.x, -0.88, amt);
    c.armL.sh.rotation.z = lerp(c.armL.sh.rotation.z, -0.18, amt);
    c.armL.el.rotation.x = lerp(c.armL.el.rotation.x, -0.52, amt);
  },
  // both hands up front (holding a book / hands folded)
  handsFront: function (c) {
    c.armL.sh.rotation.set(-0.72, 0, -0.28);
    c.armR.sh.rotation.set(-0.72, 0, 0.28);
    c.armL.el.rotation.x = -0.85;
    c.armR.el.rotation.x = -0.85;
  },
  // right hand up at ear height looking at a phone
  phonePose: function (c, amb) {
    c.armR.sh.rotation.set(-0.55, 0, 0.38);
    c.armR.el.rotation.x = -1.85 + Math.sin(amb * 1.8) * 0.05;
    c.head.rotation.x = 0.22;
    c.head.rotation.y = 0.18;
  },
  // gesturing while speaking
  gesture: function (c, amb) {
    c.armR.sh.rotation.x = -0.52 + Math.sin(amb * 2.2) * 0.17;
    c.armR.sh.rotation.z = 0.30;
    c.armR.el.rotation.x = -0.72 + Math.cos(amb * 1.9) * 0.20;
  }
};

