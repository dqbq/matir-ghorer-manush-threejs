"use strict";
/* ================= 5. Scene01 — composition + timeline only =================
   Assembles Props + CharacterTemplate instances; builds no geometry inline.
   Timeline, camera and subtitles live here and nowhere else.              */
var Scene01 = (function () {
  var DURATION = 42.01;
  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xf3cf9f, 20, 58);
  var camera = new THREE.PerspectiveCamera(46, 9 / 16, 0.1, 220);
  var animated = []; // component update(amb) callbacks
  function add(comp, x, y, z, rotY) {
    if (x != null) comp.group.position.set(x, y || 0, z || 0);
    if (rotY) comp.group.rotation.y = rotY;
    scene.add(comp.group);
    if (comp.update) animated.push(comp.update);
    return comp;
  }

  /* ---- environment components ---- */
  add(Props.SkySun());
  add(Props.Lighting());
  add(Props.Ground({ courtyard: true }));
  var pathCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(9.5, 0, 13.5), new THREE.Vector3(6.2, 0, 8.2),
    new THREE.Vector3(4.0, 0, 4.0), new THREE.Vector3(2.2, 0, 0.6),
    new THREE.Vector3(0.6, 0, -1.8), new THREE.Vector3(-0.9, 0, -3.4),
    new THREE.Vector3(-1.8, 0, -4.5)
  ]);
  add(Props.MudPath(pathCurve, 0.62));
  add(Props.PaddyField({
    count: 1500,
    sheen: [[-11, -2, 7, 4.5], [11.5, -4, 8, 5], [10, 6, 7, 5], [-12, 7, 8, 5],
            [0, -14, 16, 6], [-16, -10, 9, 6], [17, 2, 8, 6]],
    exclude: function (x, z) {
      if (Math.abs(x + 0.4) < 7.4 && z > -10.5 && z < 3.2) return true;   // courtyard + house
      if (Math.hypot(x + 7.2, z - 3.4) < 3.6) return true;                 // pond
      for (var k = 0; k <= 10; k++) {
        var pp = pathCurve.getPoint(k / 10);
        if (Math.hypot(x - pp.x, z - pp.z) < 1.15) return true;            // path
      }
      return false;
    }
  }));
  add(Props.Pond({ radius: 3.1, ducks: 3 }), -7.4, 0, 3.6);
  var house = add(Props.MudHouse(), -1.9, 0, -6.6);
  add(Props.BambooFence([
    { from: [-5.6, 0.8], to: [-5.6, -4.6] },
    { from: [5.9, -0.6], to: [5.9, -4.8] },
    { from: [-5.6, 0.8], to: [-1.6, 1.5] },
    { from: [3.4, 1.7], to: [5.9, -0.6] }
  ]));
  var clothesA = new THREE.Vector3(4.9, 2.75, -4.9); clothesA.pole = false; // tied to mango tree
  add(Props.Clothesline(clothesA, new THREE.Vector3(-4.9, 2.6, -4.1)));
  [[-6.8, -5.5, 6.4, 0.7, 0.4], [6.9, -6.8, 7.2, -0.55, 2.1], [-10.5, 0.5, 5.6, 0.5, 1.2],
   [11.5, 1.5, 6.8, -0.7, 0.2], [-4.5, -13, 7.6, 0.4, 2.8], [8.5, -13.5, 6.2, -0.4, 1.6],
   [14, -9, 7.4, -0.6, 0.9]].forEach(function (p) {
    add(Props.PalmTree({ height: p[2], lean: p[3] }), p[0], 0, p[1], p[4]);
  });
  add(Props.MangoTree({ scale: 1.0 }), 5.4, 0, -5.2);
  add(Props.MangoTree({ scale: 1.25 }), -9.5, 0, -9.5);
  add(Props.MangoTree({ scale: 1.1 }), 13, 0, -3);
  add(Props.FarScenery());
  [[-4.1, -4.35, 0.85], [-3.55, -4.15, 0.62], [0.75, -4.5, 0.72],
   [2.85, -2.75, 0.55], [-4.45, -3.7, 0.5], [1.8, -2.75, 0.34]].forEach(function (p) {
    add(Props.ClayPot({ scale: p[2] }), p[0], 0, p[1]);
  });
  var dripPot = add(Props.DripPot(), -0.35, 0, -4.35);
  var stove = add(Props.ClayStove(), 0.95, 0, -2.05);
  add(Props.Birds());
  add(Props.DustMotes());

  /* ---- characters (template values) ---- */
  var amena = CharacterTemplate.create(CHARACTERS.amena);
  var mitu = CharacterTemplate.create(CHARACTERS.mitu);
  var rahim = CharacterTemplate.create(CHARACTERS.rahim);
  scene.add(amena.group); scene.add(mitu.group); scene.add(rahim.group);
  Pose.seated(amena);
  amena.group.position.set(0.32, 0, -2.80);
  var spoon = Props.Spoon();
  spoon.group.rotation.x = 0.5;
  spoon.group.position.y = -0.33;
  amena.armR.el.add(spoon.group);
  var plate = Props.RicePlate();
  plate.group.visible = false;
  scene.add(plate.group);

  /* ---- dialogue / subtitles ---- */
  var SUBS = [
    { who: "মিতু", color: "#ffb3c1", text: "মা, আজকে কী রান্না করছ?", a: 3.5, b: 5.1, sp: "mitu" },
    { who: "আমেনা", color: "#7fe3d0", text: "ভাত রান্না করছি মা। আর একটু আলু ভর্তা।", a: 5.45, b: 8.71, sp: "amena" },
    { who: "মিতু", color: "#ffb3c1", text: "মা, ডিম নেই?", a: 9.06, b: 10.66, sp: "mitu" },
    { who: "আমেনা", color: "#7fe3d0", text: "আজকে নেই মা। তোর বাবা টাকা নিয়ে এলে কিনে দেব।", a: 12.07, b: 15.84, sp: "amena" },
    { who: "মিতু", color: "#ffb3c1", text: "আচ্ছা মা।", a: 16.19, b: 17.69, sp: "mitu" },
    { who: "রহিম", color: "#ffd27f", text: "আমেনা, ভাত দাও। মাঠে যেতে হবে।", a: 19.12, b: 21.81, sp: "rahim" },
    { who: "আমেনা", color: "#7fe3d0", text: "এই যে দিচ্ছি। আর শোনো, ঘরের চালটা আবার ফুটো হয়েছে। বৃষ্টি হলে পানি পড়ে।", a: 23.1, b: 27.44, sp: "amena" },
    { who: "রহিম", color: "#ffd27f", text: "জানি। এই সপ্তাহে কিছু টাকা জমাতে পারলে ঠিক করব।", a: 27.79, b: 30.49, sp: "rahim" },
    { who: "আমেনা", color: "#7fe3d0", text: "তোমার কথায় তো সপ্তাহ শেষ হয়ে মাস হয়ে যায়।", a: 30.84, b: 33.96, sp: "amena" },
    { who: "রহিম", color: "#ffd27f", text: "অভাবের সংসারে সময়ও বড় ধীরে চলে গো।", a: 34.31, b: 37.51, sp: "rahim" }
  ];

  /* ---- movement curves + camera track ---- */
  // she plays in the yard from the first frame, then comes to her mother
  var mituCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.10, 0, -2.60), new THREE.Vector3(-2.75, 0, -1.00),
    new THREE.Vector3(-1.60, 0, -0.20), new THREE.Vector3(-0.55, 0, -0.55),
    new THREE.Vector3(-0.30, 0, -1.20), new THREE.Vector3(-0.55, 0, -1.65)
  ]);
  var rahimInCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.80, 0, -4.55), new THREE.Vector3(-1.60, 0, -3.70),
    new THREE.Vector3(-1.30, 0, -3.15), new THREE.Vector3(-1.35, 0, -2.85)
  ]);
  var rahimOutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.35, 0, -2.85), new THREE.Vector3(-0.70, 0, -1.45),
    new THREE.Vector3(0.90, 0, -0.15), new THREE.Vector3(2.70, 0, 2.00),
    new THREE.Vector3(4.50, 0, 5.10), new THREE.Vector3(6.40, 0, 8.60)
  ]);
  var CAM_KEYS = [
    { t: 0,    p: [-11.0, 3.8, 10.0], l: [-1.2, 1.7, -4.8] },
    { t: 4,    p: [-6.0, 3.2, 10.2],  l: [-0.2, 1.5, -4.0] },
    { t: 8,    p: [4.4, 2.7, 5.4],    l: [0.1, 1.1, -2.7] },
    { t: 13,   p: [3.15, 2.3, 3.35],  l: [0.35, 0.95, -2.5] },
    { t: 24,   p: [3.0, 2.2, 3.05],   l: [0.3, 0.95, -2.55] },
    { t: 30,   p: [4.2, 2.55, 5.0],   l: [-0.1, 1.1, -2.8] },
    { t: 37,   p: [3.2, 2.3, 3.3],    l: [0.15, 1.0, -2.6] },
    { t: 47,   p: [3.05, 2.2, 3.0],   l: [0.2, 1.0, -2.6] },
    { t: 52,   p: [5.0, 2.9, 6.6],    l: [0.7, 1.05, -1.6] },
    { t: 55,   p: [4.4, 3.7, 4.2],    l: [-0.25, 2.1, -4.4] },
    { t: 57.5, p: [3.0, 4.35, 1.5],   l: [-0.5, 2.5, -5.0] },
    { t: 60,   p: [2.65, 4.2, 0.85],  l: [-0.42, 2.25, -4.85] }
  ];
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
  function updateCamera(t, amb) {
    var i = 1;
    while (i < CAM_KEYS.length - 1 && t > CAM_KEYS[i].t) i++;
    var a = CAM_KEYS[i - 1], b = CAM_KEYS[i];
    var u = easeIO(clamp((t - a.t) / (b.t - a.t), 0, 1));
    camPos.set(lerp(a.p[0], b.p[0], u), lerp(a.p[1], b.p[1], u), lerp(a.p[2], b.p[2], u));
    camLook.set(lerp(a.l[0], b.l[0], u), lerp(a.l[1], b.l[1], u), lerp(a.l[2], b.l[2], u));
    if (!reduced) {
      camPos.x += Math.sin(amb * 0.45) * 0.035;
      camPos.y += Math.sin(amb * 0.62 + 1.3) * 0.025;
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }

  /* ---- timeline: poses driven through the Pose API ---- */
    var SUBS_OLD = [{a:11.6,b:14.4,sp:"mitu",text:"মা, আজকে কী রান্না করছ?"},{a:14.6,b:18.4,sp:"amena",text:"ভাত রান্না করছি মা। আর একটু আলু ভর্তা।"},{a:18.6,b:20.4,sp:"mitu",text:"মা, ডিম নেই?"},{a:23.2,b:27.0,sp:"amena",text:"আজকে নেই মা। তোর বাবা টাকা নিয়ে এলে কিনে দেব।"},{a:27.2,b:28.7,sp:"mitu",text:"আচ্ছা মা।"},{a:31.6,b:34.4,sp:"rahim",text:"আমেনা, ভাত দাও। মাঠে যেতে হবে।"},{a:36.2,b:42.2,sp:"amena",text:"এই যে দিচ্ছি। আর শোনো, ঘরের চালটা আবার ফুটো হয়েছে। বৃষ্টি হলে পানি পড়ে।"},{a:42.3,b:45.0,sp:"rahim",text:"জানি। এই সপ্তাহে কিছু টাকা জমাতে পারলে ঠিক করব।"},{a:45.1,b:48.3,sp:"amena",text:"তোমার কথায় তো সপ্তাহ শেষ হয়ে মাস হয়ে যায়।"},{a:48.4,b:51.6,sp:"rahim",text:"অভাবের সংসারে সময়ও বড় ধীরে চলে গো।"}];
  var MAP_OLD = [0.0, 11.6, 14.4, 14.6, 18.4, 18.6, 20.4, 23.2, 27.0, 27.2, 28.7, 31.6, 34.4, 36.2, 42.2, 42.3, 45.0, 45.1, 48.3, 48.4, 51.6, 60.0], MAP_NEW = [0.0, 3.5, 5.1, 5.45, 8.71, 9.06, 10.66, 12.07, 15.84, 16.19, 17.69, 19.12, 21.81, 23.1, 27.44, 27.79, 30.49, 30.84, 33.96, 34.31, 37.51, 42.01];
  function mapT(t) { // tight cut: no dead gaps, 60.0s story in 42.01s
    if (t <= 0) return 0;
    for (var i = 1; i < MAP_NEW.length; i++) if (t <= MAP_NEW[i]) {
      var u = (t - MAP_NEW[i-1]) / (MAP_NEW[i] - MAP_NEW[i-1]);
      return MAP_OLD[i-1] + u * (MAP_OLD[i] - MAP_OLD[i-1]);
    }
    return MAP_OLD[MAP_OLD.length - 1];
  }
  function update(tRaw, amb) {
    var t = mapT(Math.min(tRaw, DURATION));
    var speakerNow = null;
    for (var si = 0; si < SUBS_OLD.length; si++) {
      if (t >= SUBS_OLD[si].a && t <= SUBS_OLD[si].b) { speakerNow = SUBS_OLD[si].sp; break; }
    }

    /* Amina — seated at the stove, stirring */
    var stirAmt = track(t, [[0, 1], [20.3, 1], [21.0, 0.12], [23.0, 0.35], [27.5, 0.8], [34.2, 0.8],
                            [34.8, 0], [36.8, 0], [37.6, 0.55], [51.5, 0.55], [53.0, 0], [60, 0]]);
    var handOver = seg(t, 34.4, 35.2) * (1 - seg(t, 36.2, 37.0));
    amena.group.rotation.y = track(t, [[0, 0.15], [31, 0.15], [32.5, -0.22], [51, -0.22], [54.5, 0.30], [60, 0.34]]);
    Pose.breathe(amena, amb, 0, 0.54, 1.55);
    amena.torso.rotation.x = 0.17 - handOver * 0.06 + (speakerNow === "amena" ? Math.sin(amb * 2.4) * 0.018 : 0);
    amena.torso.rotation.z = Math.sin(amb * 0.9) * 0.012;
    Pose.stir(amena, stirAmt, amb, handOver);
    amena.armL.sh.rotation.set(-0.52 + (speakerNow === "amena" ? Math.sin(amb * 2.1) * 0.07 : 0), 0, -0.38);
    amena.armL.el.rotation.x = -0.58;
    amena.head.rotation.y = track(t, [[0, 0.2], [8, 0.25], [11.6, -0.55], [18.4, -0.3], [20.6, -0.6],
                                      [27, -0.55], [31.6, -0.85], [40.6, -0.8], [47.6, -0.85], [51.6, -0.4],
                                      [54, 0.25], [56.5, 0.55], [60, 0.55]]);
    amena.head.rotation.x = track(t, [[0, 0.30], [11.6, 0.12], [14.6, 0.04], [18.6, 0.28], [20.6, 0.10],
                                      [23.2, 0.02], [28.7, 0.30], [31.6, 0.05], [34.6, 0.30], [36.2, 0.02],
                                      [44.4, 0.02], [47.8, 0.10], [52, 0.0], [60, 0.0]])
      + (speakerNow === "amena" ? Math.sin(amb * 2.8) * 0.028 : 0);
    Pose.talk(amena, speakerNow === "amena", amb, 0);
    Pose.face(amena, amb, 0, speakerNow === "mitu" ? -0.7 : (speakerNow === "rahim" ? -0.9 : -0.25),
      stirAmt > 0.5 ? -0.55 : 0.1, speakerNow === "amena" ? 0.55 : 0.05);

    /* Mitu — walks in, asks, bows her head */
    var mituU = track(t, [[0, 0], [3, 0.34], [5.6, 0.42], [8, 0.68], [11.5, 1]]);
    var reach = seg(t, 3.0, 3.7) * (1 - seg(t, 5.0, 5.7)); // stops to reach for a butterfly
    var mituPos = mituCurve.getPointAt(mituU);
    var mituWalkAmt = (1 - reach * 0.97) * (1 - seg(t, 10.8, 11.5));
    var mituBob = 0;
    Pose.idle(mitu, amb, 2.1);
    if (mituWalkAmt > 0.01) mituBob = Pose.walk(mitu, Pose.gait(mitu, mituCurve.getLength() * mituU), mituWalkAmt);
    var skip = (1 - seg(t, 6.8, 8)) * (1 - reach);
    var hop = Math.abs(Math.sin(Pose.gait(mitu, mituCurve.getLength() * mituU))) * 0.07 * skip;
    mitu.group.position.set(mituPos.x, mituBob + hop, mituPos.z);
    if (skip > 0.05) { // happy swinging arms
      mitu.armL.sh.rotation.z = -0.11 - 0.55 * skip;
      mitu.armR.sh.rotation.z = 0.11 + 0.55 * skip;
    }
    if (reach > 0.01) Pose.raiseArm(mitu, "R", reach * 0.85, amb, true);
    if (t < 11.5) mitu.group.rotation.y = Utils.blendAngle(Utils.curveYaw(mituCurve, mituU), 2.50, seg(t, 10.6, 11.5));
    else mitu.group.rotation.y = track(t, [[11.5, 2.50], [51.5, 2.50], [54.5, 1.40], [57, 0.55], [60, 0.55]]);
    var sadAmt = seg(t, 20.4, 21.2) * (1 - seg(t, 27.2, 28.8));
    Pose.breathe(mitu, amb, 1, 0.92 - sadAmt * 0.035, 1.9);
    if (mituWalkAmt <= 0.01) {
      mitu.torso.rotation.x = 0;
      mitu.torso.rotation.z = Math.sin(amb * 1.1 + 2) * 0.014;
      if (sadAmt > 0.05) Pose.moodSad(mitu, sadAmt);
      if (speakerNow === "mitu") {
        mitu.armR.sh.rotation.x = -0.38 + Math.sin(amb * 2.6) * 0.09;
        mitu.armR.el.rotation.x = -0.55;
      }
    }
    mitu.head.rotation.x = track(t, [[0, 0.05], [18.6, 0.02], [20.5, 0.52], [27.0, 0.50],
                                     [28.8, 0.16], [34, 0.05], [60, 0.05]])
      + (speakerNow === "mitu" ? Math.sin(amb * 3.0) * 0.03 : 0) - reach * 0.32;
    mitu.head.rotation.y = Math.sin(amb * 0.7 + 1.4) * 0.06 * (1 - sadAmt);
    Pose.talk(mitu, speakerNow === "mitu", amb, 2.2);
    Pose.face(mitu, amb, 2.2, sadAmt > 0.4 ? 0 : 0.55, sadAmt > 0.4 ? -0.8 : 0.25,
      sadAmt > 0.4 ? -0.9 : (speakerNow === "mitu" ? 0.7 : 0.15));

    /* Rahim — door opens, he comes out, takes the plate, leaves for the field */
    rahim.group.visible = t >= 28.65;
    var doorOpen = 0.35 + seg(t, 28.6, 29.4) * 1.5 - seg(t, 33.5, 35.5) * 1.55;
    house.doorPivot.rotation.y = -clamp(doorOpen, 0.18, 1.9);
    var rahimBob = 0;
    Pose.idle(rahim, amb, 4.0);
    var holdAmt = seg(t, 35.5, 36.3);
    if (t < 51.5) {
      // Start the path on the exact frame Rahim appears. Previously he was
      // visible at the origin for 0.35s, then slid along the path while his
      // walk cycle ran for only 0.6s — the result looked like standing/gliding.
      var inU = seg(t, 28.65, 31.5);
      var inPos = rahimInCurve.getPointAt(inU);
      var inWalk = seg(t, 28.65, 28.9) * (1 - seg(t, 31.0, 31.5));
      if (inWalk > 0.01) rahimBob = Pose.walk(rahim, Pose.gait(rahim, rahimInCurve.getLength() * inU), inWalk);
      rahim.group.position.set(inPos.x, rahimBob, inPos.z);
      rahim.group.rotation.y = t < 29 ? 0.3
        : Utils.blendAngle(Utils.curveYaw(rahimInCurve, inU), 1.54, seg(t, 30.7, 31.5));
      if (inWalk <= 0.01 && t >= 31.5) {
        rahim.torso.rotation.x = 0.03;
        rahim.torso.rotation.z = Math.sin(amb * 0.85 + 3) * 0.013;
        if (speakerNow === "rahim") Pose.gesture(rahim, amb);
      }
    } else {
      var outU = seg(t, 51.5, 58.4);
      var outPos = rahimOutCurve.getPointAt(outU);
      var outWalk = seg(t, 51.5, 52.2) * (1 - seg(t, 57.8, 58.4));
      rahimBob = Pose.walk(rahim, Pose.gait(rahim, rahimOutCurve.getLength() * outU), Math.max(outWalk, 0.001), { holdPlate: true });
      rahim.group.position.set(outPos.x, rahimBob, outPos.z);
      rahim.group.rotation.y = Utils.blendAngle(1.54, Utils.curveYaw(rahimOutCurve, outU), seg(t, 51.5, 52.4));
    }
    if (holdAmt > 0.01) Pose.holdPlateArm(rahim, holdAmt);
    Pose.breathe(rahim, amb, 3, 0.92, 1.45);
    rahim.head.rotation.x = track(t, [[0, 0.04], [47.8, 0.04], [49.2, 0.17], [51.6, 0.06], [60, 0.06]])
      + (speakerNow === "rahim" ? Math.sin(amb * 2.5) * 0.026 : 0);
    rahim.head.rotation.y = Math.sin(amb * 0.6 + 4) * 0.05;
    Pose.talk(rahim, speakerNow === "rahim", amb, 4.1);
    Pose.face(rahim, amb, 4.1, speakerNow === "amena" ? 0.75 : 0.3, -0.05,
      speakerNow === "rahim" ? 0.35 : -0.05);

    /* plate hand-over */
    plate.group.visible = t >= 34.4;
    if (plate.group.visible) {
      var yaw = rahim.group.rotation.y;
      var handWorld = new THREE.Vector3(-0.36, 1.04, 0.54)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).add(rahim.group.position);
      var pu = seg(t, 34.6, 36.1);
      plate.group.position.lerpVectors(new THREE.Vector3(0.68, 1.05, -2.30), handWorld, pu);
      plate.group.position.y += Math.sin(pu * Math.PI) * 0.10;
      plate.group.rotation.y = yaw;
      plate.group.rotation.z = Math.sin(amb * 1.8) * 0.02 * holdAmt;
    }

    if (plate.group.visible) {
      var grip = plate.group.position.clone(); grip.y -= 0.03;
      if (handOver > 0.01) Pose.reach(amena, "R", grip, handOver);
      if (holdAmt > 0.01) Pose.reach(rahim, "L", grip, holdAmt);
    }
    SUBS_OLD.forEach(function (sub) {
      if (t >= sub.a && t <= sub.b) Pose.viseme({ mitu: mitu, amena: amena, rahim: rahim }[sub.sp], sub, t);
    });

    /* roof drip into the pot */
    dripPot.updateDrops(t, [56.3, 57.9], 2.56, -0.17);

    updateCamera(t, amb);
    animated.forEach(function (fn) { fn(amb); });
  }

  return { scene: scene, camera: camera, cast: { amena: amena, mitu: mitu, rahim: rahim }, SUBS: SUBS, DURATION: DURATION, update: update, mapT: mapT };
})();

