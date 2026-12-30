"use strict";
/* ================= Rig2 — premium IK/FK rig extensions =================
   Full 3D two-bone IK with pole directions (knees forward, elbows out-back),
   heel-toe foot roll for the walk cycle, and wrist-aimed hand IK.
   Plain-script, quaternion based. Every helper writes complete rotations for
   the joints it owns, so it can not pile up on the Euler FK poses.

   Limb convention (same as CharacterTemplate): a limb hangs down local -Y.
   twoBoneIK therefore aims local -Y along hip->knee (basis Y = -dir) and puts
   the bend pole on local -Z, so the mid joint rotates by (alpha - PI) around
   local X, where alpha is the interior angle at the mid joint (PI = straight).
   Verified: straight leg  -> knee rotation 0; bent leg -> shin points from the
   knee exactly at the target.                                        */
var Rig2 = (function () {
  var V = function () { return new THREE.Vector3(); };
  var _a = V(), _b = V(), _n = V(), _d = V(), _x = V(), _yv = V(), _z = V();
  var _m = new THREE.Matrix4(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _qt = new THREE.Quaternion();

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* Rotation whose local -Y points along `dir` and whose local -Z leans toward `pole`. */
  function aim(dir, pole, out, front) { // front: local +Z (not -Z) faces the pole, so toes point forward
    _yv.copy(dir).multiplyScalar(-1);               // basis Y = -dir  =>  local -Y = dir
    if (api.exact) _yv.normalize();                  // without this the limb misses its target
    _n.copy(pole).addScaledVector(_yv, -pole.dot(_yv));
    if (_n.lengthSq() < 1e-8) _n.set(0, 0, 1).addScaledVector(_yv, -_yv.z);
    _n.normalize();
    if (front) _x.crossVectors(_yv, _n).normalize(); else _x.crossVectors(_n, _yv).normalize();           // right axis
    _z.crossVectors(_x, _yv).normalize();           // local +Z = anti-pole
    _m.makeBasis(_x, _yv, _z);
    out.setFromRotationMatrix(_m);
    return out;
  }

  /* Two-bone IK in the root joint's PARENT space.
     hip/knee: joint Groups; lengths a (hip->knee) and b (knee->end) read from
     userData or the defaults of this character rig. roll: twist around the limb. */
  function twoBoneIK(hip, knee, target, pole, roll) {
    var a = hip.userData._lenA || 0.44, b = knee.userData._lenB || 0.445;
    _d.copy(target);
    var d = clamp(_d.length(), Math.abs(a - b) + 1e-4, a + b - 1e-4);
    _d.multiplyScalar(1 / d);
    var cosHip = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);   // angle at the hip
    var alpha = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1)); // interior angle at the knee (PI = straight)
    // hip->knee: along the target, lifted toward the pole
    _a.copy(_d).multiplyScalar(a * cosHip);
    _b.copy(pole).addScaledVector(_d, -pole.dot(_d));
    if (_b.lengthSq() < 1e-8) _b.set(0, 0, 1).addScaledVector(_d, -_d.z);
    _b.normalize().multiplyScalar(a * Math.sqrt(Math.max(0, 1 - cosHip * cosHip)));
    _a.add(_b);
    aim(_a, _b, _q1, true);                               // local -Y follows hip->knee
    if (roll) _q1.multiply(_qt.setFromAxisAngle(_yv.set(0, 1, 0), roll));
    hip.quaternion.copy(_q1);
    knee.quaternion.setFromAxisAngle(_x.set(1, 0, 0), Math.PI - alpha); // bend toward the pole
    return alpha;
  }

  /* Full 3D leg IK in WORLD space: the ankle lands on `ankleWorld`, the knee
     pushes toward `poleWorld` (or the character's forward), foot pitch/yaw applied. */
  var _inv = new THREE.Matrix4(), _targetP = V(), _poleP = V();
  function legIK3D(c, side, ankleWorld, opts) {
    opts = opts || {};
    var hip = side === "L" ? c.legL : c.legR;
    var knee = hip.userData.knee, foot = hip.userData.foot;
    hip.parent.updateMatrixWorld(true);
    _inv.copy(hip.parent.matrixWorld).invert();
    _targetP.copy(ankleWorld).applyMatrix4(_inv).sub(hip.position);
    if (opts.poleWorld) _poleP.copy(opts.poleWorld).applyMatrix4(_inv).sub(hip.position);
    else _poleP.set(0, 0, 1.4);                     // knees bend forward in the character's space
    var bend = twoBoneIK(hip, knee, _targetP, _poleP, 0);
    // keep the sole flat (compensate hip+knee pitch), then add the requested heel/toe roll
    foot.rotation.set(-(hip.rotation.x + knee.rotation.x) + (opts.pitch || 0), opts.yaw || 0, 0);
    return bend;
  }

  /* Arm IK blended over the current FK pose (w = 0 keeps FK, 1 = exact reach).
     poleWorld keeps the elbow out/down; handQuat optionally orients the palm. */
  var _shInv = new THREE.Matrix4(), _tP = V(), _poleP2 = V();
  function armIK(c, side, targetWorld, w, poleWorld, handQuat) {
    var arm = side === "L" ? c.armL : c.armR;
    var sh = arm.sh, el = arm.el, a = 0.40, b = 0.335;
    c.group.updateMatrixWorld(true);
    _shInv.copy(sh.parent.matrixWorld).invert();
    _tP.copy(targetWorld).applyMatrix4(_shInv).sub(sh.position);
    var d = clamp(_tP.length(), 0.16, a + b - 0.001);
    _d.copy(_tP).multiplyScalar(1 / d);
    var cosHip = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
    var alpha = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
    _poleP2.set(side < 0 ? -0.8 : 0.8, -0.7, 0.6);  // elbows stay out and back
    if (poleWorld) _poleP2.copy(poleWorld).applyMatrix4(_shInv).sub(sh.position);
    _a.copy(_d).multiplyScalar(a * cosHip);
    _b.copy(_poleP2).addScaledVector(_d, -_poleP2.dot(_d));
    if (_b.lengthSq() < 1e-8) _b.set(0, 0, 1).addScaledVector(_d, -_d.z);
    _b.normalize().multiplyScalar(a * Math.sqrt(Math.max(0, 1 - cosHip * cosHip)));
    _a.add(_b);
    aim(_a, _b, _q2);
    _q1.setFromEuler(sh.rotation);                  // current FK orientation
    _q1.slerp(_q2, clamp(w, 0, 1));
    sh.quaternion.copy(_q1);
    var bend = alpha - Math.PI;
    el.quaternion.setFromAxisAngle(_x.set(1, 0, 0), bend * clamp(w, 0, 1) + el.rotation.x * (1 - clamp(w, 0, 1)));
    if (handQuat && arm.hand) arm.hand.quaternion.slerp(handQuat, clamp(w, 0, 1) * 0.7);
    return alpha;
  }

  /* Walk-cycle foot path for one leg. phase in [0,1) (0.5 offset per leg).
     Stance half: foot pinned to the ground, moving back in local space (no slide
     when the caller moves the group by `stride` per cycle). Swing half: eased
     cycloid step forward with heel-strike / toe-off roll. */
  function footTarget(phase, amt, stride, liftH) {
    var q = ((phase % 1) + 1) % 1;
    var swing = q >= 0.5;
    var s = swing ? (q - 0.5) * 2 : q * 2 + 1;
    var z = swing ? lerp(-stride / 2, stride / 2, s * s * (3 - 2 * s)) : lerp(stride / 2, -stride / 2, s);
    var lift = swing ? Math.sin(Math.PI * s) * liftH : 0;
    var roll = swing
      ? (s < 0.14 ? (0.14 - s) * 2.6 : s > 0.86 ? -(s - 0.86) * 2.6 : 0)   // heel strike then toe off
      : (s > 0.88 ? (s - 0.88) * 2.2 : 0);                                  // push-off at the end of stance
    return { y: lift * amt, z: z * amt, roll: roll * amt * 0.6, swing: swing };
  }

  /* Distribute a bend over torso + head so reactions stay smooth. */
  function spineBend(c, pitch, roll, yaw, headShare) {
    var h = headShare == null ? 0.42 : headShare;
    c.torso.rotation.x += pitch * (1 - h);
    c.torso.rotation.z += roll * (1 - h);
    c.torso.rotation.y += yaw * (1 - h);
    c.head.rotation.x += pitch * h;
    c.head.rotation.z += roll * h;
    c.head.rotation.y += yaw * h;
  }

  var api = { exact: false, aim: aim, twoBoneIK: twoBoneIK, legIK3D: legIK3D, armIK: armIK, footTarget: footTarget, spineBend: spineBend };
  return api;
})();
