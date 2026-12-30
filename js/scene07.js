"use strict";
/* ================= Scene07 — কাদেরের কাছে সাহায্য =================
   Composition + timeline only, same pattern as Scene05. Amena asks Kader for a loan at his gate; refused, she leaves with dignity as the gate closes. 90s. */
var Scene07 = (function () {
  var DURATION = 45.44;
  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xf3cf9f, 16, 62);
  var camera = new THREE.PerspectiveCamera(46, 9 / 16, 0.1, 220);
  var animated = [];
  function add(comp, x, y, z, rotY, scale) {
    if (x != null) comp.group.position.set(x, y || 0, z || 0);
    if (rotY) comp.group.rotation.y = rotY;
    if (scale) comp.group.scale.setScalar(scale);
    scene.add(comp.group);
    if (comp.update) animated.push(comp.update);
    return comp;
  }
  function box(w, h, d, color, x, y, z, rough) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color: color, roughness: rough == null ? 0.9 : rough }));
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function cyl(rt, rb, h, color, x, y, z, rough) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 16),
      new THREE.MeshStandardMaterial({ color: color, roughness: rough == null ? 0.85 : rough }));
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function sph(r, color, x, y, z, rough) {
    var m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10),
      new THREE.MeshStandardMaterial({ color: color, roughness: rough == null ? 0.9 : rough }));
    m.position.set(x, y, z); m.castShadow = true;
    return m;
  }
  function skyDome(top, low) {
    var sky = new THREE.Mesh(new THREE.SphereGeometry(95, 24, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        uniforms: { top: { value: new THREE.Color(top) }, low: { value: new THREE.Color(low) } },
        vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "varying vec3 vDir; uniform vec3 top; uniform vec3 low;" +
          "void main(){ float h = clamp(vDir.y, 0.0, 1.0);" +
          " gl_FragColor = vec4(mix(low, top, smoothstep(0.0, 0.55, h)), 1.0); }"
      }));
    scene.add(sky);
    return sky;
  }
  /* mud-house room cutaway (Scene05 pattern), window glow colour varies */
  function roomSet(winColor) {
    var room = new THREE.Group(); scene.add(room);
    var mudMat = new THREE.MeshStandardMaterial({ color: 0xa37e58, roughness: 1 });
    var floor = box(11, 0.12, 9, 0x6e543c, 0, -0.06, 0, 1); room.add(floor);
    var back = box(11, 3.6, 0.25, 0x8a6a4a, 0, 1.8, -3.4, 1); back.material = mudMat; room.add(back);
    [-4.4, 4.4].forEach(function (x) {
      var side = box(0.25, 3.6, 7.4, 0x7d6044, x, 1.8, -0.1, 1); side.material = mudMat; room.add(side);
    });
    var winGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.35),
      new THREE.MeshBasicMaterial({ color: winColor }));
    winGlow.position.set(-2.9, 2.05, -3.26); room.add(winGlow);
    [[-2.9, 2.76], [-2.9, 1.34]].forEach(function (p) { room.add(box(1.45, 0.1, 0.08, 0x4a3826, p[0], p[1], -3.24)); });
    [-3.58, -2.22].forEach(function (x) { room.add(box(0.1, 1.5, 0.08, 0x4a3826, x, 2.05, -3.24)); });
    room.add(box(0.06, 1.35, 0.06, 0x4a3826, -2.9, 2.05, -3.24));
    var tinMat = new THREE.MeshStandardMaterial({ color: 0x5c6672, roughness: 0.55, metalness: 0.55, side: THREE.DoubleSide });
    [-1, 1].forEach(function (s) {
      var sheet = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.05, 5.2), tinMat);
      sheet.position.set(s * 2.45, 4.05, -1.1); sheet.rotation.z = -s * 0.42;
      sheet.castShadow = true; room.add(sheet);
    });
    room.add(box(0.18, 0.18, 5.4, 0x4a3826, 0, 4.62, -1.1));
    var mat = box(4.8, 0.045, 3.2, 0xa8834f, 0, 0.025, 0.15, 1); room.add(mat);
    [-1.6, -0.55, 0.55, 1.6].forEach(function (x) { room.add(box(0.16, 0.05, 3.2, 0x8f6f3e, x, 0.03, 0.15, 1)); });
    room.add(box(2.2, 0.07, 0.4, 0x5a4230, 2.6, 2.15, -3.15));
    [[1.85, 0.42], [2.45, 0.55], [3.1, 0.38]].forEach(function (p) { add(Props.ClayPot({ scale: p[1] }), p[0], 2.19, -3.15); });
    room.add(box(0.5, 1.05, 0.04, 0x3f7a4e, -0.9, 2.0, -3.24, 1));
    room.add(box(0.5, 0.16, 0.045, 0xd84a5c, -0.9, 1.55, -3.24, 1));
    return { group: room, winGlow: winGlow };
  }
  /* low table + kerosene lamp (Scene05 pattern) */
  function lampTable(x, z) {
    var table = new THREE.Group(); table.position.set(x, 0, z); scene.add(table);
    table.add(box(1.7, 0.07, 0.95, 0x6b4a30, 0, 0.42, 0));
    [[-0.75, -0.38], [0.75, -0.38], [-0.75, 0.38], [0.75, 0.38]].forEach(function (p) {
      table.add(box(0.09, 0.42, 0.09, 0x54381f, p[0], 0.21, p[1]));
    });
    var lampBase = cyl(0.09, 0.12, 0.16, 0x8a6a2a, 0.05, 0.54, 0, 0.4); table.add(lampBase);
    var flame = sph(0.045, 0xffd98a, 0.05, 0.70, 0, 0.2);
    flame.material = new THREE.MeshBasicMaterial({ color: 0xffd98a });
    flame.scale.set(0.8, 1.9, 0.8); table.add(flame);
    var glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: softTex, color: 0xffbe78, transparent: true, opacity: 0.72, depthWrite: false }));
    glow.scale.set(0.85, 0.85, 1); glow.position.copy(flame.position); table.add(glow);
    var light = new THREE.PointLight(0xffb45e, 3.4, 10, 1.6);
    light.position.set(x + 0.05, 1.05, z); light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024); light.shadow.bias = -0.004;
    scene.add(light);
    return { group: table, flame: flame, glow: glow, light: light };
  }
  function flickerLamp(L, amb, base) {
    var f = Math.sin(amb * 7.3) * 0.10 + Math.sin(amb * 13.1) * 0.06 + Math.sin(amb * 2.1) * 0.05;
    L.light.intensity = base + f * 1.7;
    L.flame.scale.set(0.8 + f * 0.25, 1.9 + f * 0.7, 0.8);
    L.glow.material.opacity = 0.70 + f * 0.5;
  }
  /* modern gate (Scene02/03 pattern), leaves returned for animation */
  function modernGate() {
    var g = new THREE.Group();
    var pillarMat = new THREE.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 0.9 });
    var trimMat = new THREE.MeshStandardMaterial({ color: 0xb5533c, roughness: 0.85 });
    var steelMat = new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: 0.4, metalness: 0.7 });
    [-1.55, 1.55].forEach(function (x) {
      var pillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.5, 0.42), pillarMat);
      pillar.position.set(x, 1.25, 0); pillar.castShadow = true; pillar.receiveShadow = true; g.add(pillar);
      var cap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.56), trimMat);
      cap.position.set(x, 2.58, 0); cap.castShadow = true; g.add(cap);
      var lamp = sph(0.13, 0xfff2cf, x, 2.82, 0, 0.35);
      lamp.material.emissive = new THREE.Color(0x554411); g.add(lamp);
      var wall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.15, 0.18), pillarMat);
      wall.position.set(x + (x < 0 ? -1.9 : 1.9), 0.58, 0);
      wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
      var wallTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.10, 0.28), trimMat);
      wallTop.position.set(x + (x < 0 ? -1.9 : 1.9), 1.20, 0); g.add(wallTop);
    });
    var leaves = [];
    [-1, 1].forEach(function (side) {
      var leaf = new THREE.Group(); leaf.position.set(side * 1.34, 0, 0);
      for (var i = 0; i < 6; i++) {
        var bar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.85, 0.055), steelMat);
        bar.position.set(-side * (0.14 + i * 0.22), 1.08, 0); bar.castShadow = true; leaf.add(bar);
      }
      [0.32, 1.08, 1.92].forEach(function (y) {
        var rail = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.07, 0.06), steelMat);
        rail.position.set(-side * 0.67, y, 0); leaf.add(rail);
      });
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.035, 8, 24), steelMat);
      ring.position.set(-side * 0.67, 1.45, 0.02); leaf.add(ring);
      g.add(leaf); leaves.push(leaf);
    });
    return { group: g, leafL: leaves[0], leafR: leaves[1] };
  }
  /* small feast table with plates (compact Scene03 table) */
  function feastTable(len) {
    var g = new THREE.Group();
    g.add(box(len, 0.09, 1.05, 0x765033, 0, 0.70, 0));
    g.add(box(len + 0.12, 0.06, 1.14, 0xf1e7d2, 0, 0.78, 0, 0.98));
    [-1, 1].forEach(function (s) { g.add(box(len + 0.08, 0.32, 0.035, 0x9d3c3a, 0, 0.55, s * 0.56, 0.98)); });
    [-len / 2 + 0.25, len / 2 - 0.25].forEach(function (x) {
      [-0.4, 0.4].forEach(function (z) { g.add(box(0.1, 0.7, 0.1, 0x62432d, x, 0.35, z)); });
    });
    var cols = [0xc96a1e, 0x9c3d1a, 0x718b2c, 0xb5533c];
    for (var i = 0; i < 4; i++) {
      var x = -len / 2 + 0.45 + i * (len - 0.9) / 3;
      [-0.3, 0.3].forEach(function (z, zi) {
        g.add(cyl(0.17, 0.14, 0.035, 0xf7f1e4, x, 0.83, z, 0.32));
        var rice = sph(0.105, 0xfff7df, x - 0.02, 0.86, z, 0.98); rice.scale.set(1, 0.43, 0.78); g.add(rice);
        var curry = sph(0.05, cols[(i + zi) % 4], x + 0.08, 0.865, z + 0.04, 0.7); curry.scale.y = 0.5; g.add(curry);
      });
    }
    return { group: g };
  }
  function char(key, over) {
    var cfg = over ? Object.assign({}, CHARACTERS[key], over) : CHARACTERS[key];
    var c = CharacterTemplate.create(cfg);
    scene.add(c.group);
    return c;
  }
  function speakerAt(t) {
    for (var i = 0; i < SUBS_OLD.length; i++) if (t >= SUBS_OLD[i].a && t <= SUBS_OLD[i].b) return SUBS_OLD[i].sp;
    return null;
  }
  function poseCast(c, amb, ph, spk, sp, seatedFlag) {
    Pose.idle(c, amb, ph);
    if (seatedFlag) Pose.seated(c);
    Pose.breathe(c, amb, ph, seatedFlag ? 0.54 : 0.92, 1.35);
    Pose.talk(c, spk === sp, amb, ph);
  }
  /* move along [t,x,z,rotY] keys; walk cycle while a segment moves */
  function mover(c, t, keys, baseY) {
    var i = 0;
    while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    var k0 = keys[i], k1 = keys[i + 1];
    var u = clamp((t - k0[0]) / Math.max(0.001, k1[0] - k0[0]), 0, 1);
    var su = u * u * (3 - 2 * u);
    var x = lerp(k0[1], k1[1], su), z = lerp(k0[2], k1[2], su);
    var dist = Math.hypot(k1[1] - k0[1], k1[2] - k0[2]);
    var amt = dist > 0.05 ? Math.sin(Math.PI * clamp(u, 0.02, 0.98)) : 0;
    amt = clamp(amt * 1.6, 0, 1);
    var bob = 0;
    if (amt > 0.03) bob = Pose.walk(c, Pose.gait(c, dist * su + i * 2.7), amt);
    c.group.position.set(x, (baseY || 0) + bob, z);
    c.group.rotation.y = Utils.blendAngle(k0[3], k1[3], su);
    return amt;
  }
  function visemes(castMap, t) {
    SUBS_OLD.forEach(function (sub) {
      if (t >= sub.a && t <= sub.b && castMap[sub.sp]) Pose.viseme(castMap[sub.sp], sub, t);
    });
  }
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
  function sampleCamera(keys, t, field, out) {
    var i = 0;
    while (i < keys.length - 2 && t > keys[i + 1].t) i++;
    var k0 = keys[i], k1 = keys[i + 1];
    var prev = keys[Math.max(0, i - 1)], next = keys[Math.min(keys.length - 1, i + 2)];
    var dt = Math.max(0.0001, k1.t - k0.t);
    var u = clamp((t - k0.t) / dt, 0, 1);
    function tangent(left, right, ta, tb, axis) {
      return (right[field][axis] - left[field][axis]) / Math.max(0.0001, tb - ta);
    }
    for (var axis = 0; axis < 3; axis++) {
      var m0 = i === 0 ? tangent(k0, k1, k0.t, k1.t, axis) : tangent(prev, k1, prev.t, k1.t, axis);
      var m1 = i + 1 === keys.length - 1 ? tangent(k0, k1, k0.t, k1.t, axis) : tangent(k0, next, k0.t, next.t, axis);
      var p0 = k0[field][axis], p1 = k1[field][axis];
      var u2 = u * u, u3 = u2 * u;
      out.setComponent(axis, (2*u3 - 3*u2 + 1) * p0 + (u3 - 2*u2 + u) * dt * m0
        + (-2*u3 + 3*u2) * p1 + (u3 - u2) * dt * m1);
    }
    return out;
  }
  function updateCamera(keys, t) {
    sampleCamera(keys, t, "p", camPos);
    sampleCamera(keys, t, "l", camLook);
    if (!reduced) {
      camPos.x += Math.sin(t * 0.43) * 0.012;
      camPos.y += Math.sin(t * 0.57 + 1.3) * 0.009;
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }


  add(Props.SkySun());
  add(Props.Lighting());
  add(Props.Ground({ courtyard: true }));
  add(Props.RichHouse(), 2.2, 0, -8.2, -0.04);
  add(Props.Motorcycle(), 3.9, 0, -3.4, 0.8);
  add(Props.MangoTree({ scale: 1.1 }), -5.2, 0, -4.6);
  add(Props.PalmTree({ height: 7.6, lean: 0.45 }), 5.8, 0, -5.6, 0.6);
  add(Props.BambooFence([{ from: [-7.5, 2.6], to: [-4.2, 2.6] }, { from: [4.2, 2.6], to: [7.5, 2.6] }]));
  var gate = modernGate(); gate.group.position.set(0, 0, 2.4); scene.add(gate.group);
  var path = box(1.9, 0.03, 9.5, 0x9a7148, 0, 0.016, 2.2, 1); scene.add(path);
  [[-2.6, -1.8], [2.9, -0.6], [-3.1, 0.9]].forEach(function (p) { add(Props.ClayPot({ scale: 0.55 }), p[0], 0, p[1]); });

  var amena = char("amena"), kader = char("kader"), rafik = char("rafik");
  var wife = char("amena", { topColor: 0x5a4a8a, sleeveColor: 0x5a4a8a, bottomColor: 0x8a5a7a, hemColor: 0xd8cdb4 });
  kader.group.position.set(0.85, 0, -1.15); kader.group.rotation.y = 0.25;
  rafik.group.position.set(2.15, 0, -1.7); rafik.group.rotation.y = -0.15;
  wife.group.position.set(2.95, 0, -5.15); wife.group.rotation.y = 0.35;

  var SUBS = [
    { who: "আমেনা", color: "#7fe3d0", text: "ভাইজান, একটু সাহায্য চাইতে এসেছি। ওর জ্বর, ছেলের ফরমের টাকাও বাকি।", a: 3.5, b: 9.14, sp: "amena" },
    { who: "কাদের", color: "#ffb27f", text: "আমার কাছে টাকা চাইতে এসেছ? আমারও খরচ কম না।", a: 10.7, b: 14.9, sp: "kader" },
    { who: "রফিক", color: "#9fd8ff", text: "চাচি, সবসময় আপনাদেরই সমস্যা। নিজেদের ব্যবস্থা নিজেরা করুন।", a: 16.58, b: 21.58, sp: "rafik" },
    { who: "আমেনা", color: "#7fe3d0", text: "ফিরিয়ে দেব ভাইজান, কথা দিচ্ছি...", a: 23.38, b: 26.23, sp: "amena" },
    { who: "কাদের", color: "#ffb27f", text: "হবে না। যাও এখন।", a: 27.79, b: 29.6, sp: "kader" },
    { who: "আমেনা", color: "#7fe3d0", text: "ঠিক আছে ভাইজান। আল্লাহ ভরসা।", a: 31.4, b: 34.01, sp: "amena" },
    { who: "ধারাভাষ্য", color: "#d8e6ff", text: "সেদিন আমেনা বুঝেছিল, বড় বাড়ি থাকলেই মন বড় হয় না।", a: 35.81, b: 40.94, sp: "narrator" }
  ];
  var CAM_KEYS = [
    { t: 0,  p: [-3.4, 2.6, 9.2],  l: [0.3, 1.2, -1.5] },
    { t: 11, p: [-2.6, 2.1, 5.6],  l: [0.1, 1.05, 0.2] },
    { t: 16, p: [-2.4, 1.95, 1.9], l: [0.1, 1.0, -0.3] },
    { t: 25, p: [2.5, 2.0, 1.8],   l: [0.4, 1.05, -0.8] },
    { t: 35, p: [3.1, 1.95, 1.6],  l: [1.2, 1.05, -1.2] },
    { t: 46, p: [-2.4, 1.9, 1.9],  l: [0.1, 1.0, -0.3] },
    { t: 55, p: [2.4, 2.05, 1.9],  l: [0.5, 1.05, -0.7] },
    { t: 67, p: [-2.7, 2.0, 5.2],  l: [-0.1, 1.0, 0.8] },
    { t: 80, p: [-3.8, 2.9, 9.6],  l: [0.3, 1.25, -1.2] },
    { t: 90, p: [-4.2, 3.4, 11.0], l: [0.4, 1.35, -1.8] }
  ];
  var CAST = { amena: amena, kader: kader, rafik: rafik, wife: wife };

    var SUBS_OLD = [{a:12.0,b:18.0,sp:"amena",text:"ভাইজান, একটু সাহায্য চাইতে এসেছি। ওর জ্বর, ছেলের ফরমের টাকাও বাকি।"},{a:22.0,b:27.0,sp:"kader",text:"আমার কাছে টাকা চাইতে এসেছ? আমারও খরচ কম না।"},{a:32.0,b:37.0,sp:"rafik",text:"চাচি, সবসময় আপনাদেরই সমস্যা। নিজেদের ব্যবস্থা নিজেরা করুন।"},{a:44.0,b:48.0,sp:"amena",text:"ফিরিয়ে দেব ভাইজান, কথা দিচ্ছি..."},{a:52.0,b:57.0,sp:"kader",text:"হবে না। যাও এখন।"},{a:64.0,b:69.0,sp:"amena",text:"ঠিক আছে ভাইজান। আল্লাহ ভরসা।"},{a:76.0,b:83.0,sp:"narrator",text:"সেদিন আমেনা বুঝেছিল, বড় বাড়ি থাকলেই মন বড় হয় না।"}];
  var MAP_OLD = [0.0, 12.0, 18.0, 22.0, 27.0, 32.0, 37.0, 44.0, 48.0, 52.0, 57.0, 64.0, 69.0, 76.0, 83.0, 90.0], MAP_NEW = [0.0, 3.5, 9.14, 10.7, 14.9, 16.58, 21.58, 23.38, 26.23, 27.79, 29.6, 31.4, 34.01, 35.81, 40.94, 45.44];
  function mapT(t) { // tight cut: no dead gaps, 90.0s story in 45.44s
    if (t <= 0) return 0;
    for (var i = 1; i < MAP_NEW.length; i++) if (t <= MAP_NEW[i]) {
      var u = (t - MAP_NEW[i-1]) / (MAP_NEW[i] - MAP_NEW[i-1]);
      return MAP_OLD[i-1] + u * (MAP_OLD[i] - MAP_OLD[i-1]);
    }
    return MAP_OLD[MAP_OLD.length - 1];
  }
  function update(tRaw, amb) {
    var t = mapT(Math.min(tRaw, DURATION));
    var spk = speakerAt(t);
    /* Amena: walks in, pleads with folded hands, leaves with dignity */
    poseCast(amena, amb, 5.2, spk, "amena", false);
    var aAmt = mover(amena, t, [
      [0, -0.25, 7.6, 3.05], [11, -0.25, 0.55, 3.05], [62, -0.25, 0.55, 3.05],
      [64, -0.25, 0.55, 3.05], [78, -0.25, 6.6, 0.05], [90, -0.25, 6.9, 0.05]
    ], 0);
    var plead = seg(t, 11, 12.5) * (1 - seg(t, 60, 62.5));
    if (plead > 0.01 && aAmt < 0.05) {
      Pose.handsFront(amena);
      amena.torso.rotation.x = 0.13 * plead;
      amena.head.rotation.x = 0.20 * plead;
    }
    if (t >= 64 && t < 70) { amena.head.rotation.x = -0.04; amena.torso.rotation.x = 0.02; }
    Pose.face(amena, amb, 5.2, 0.2, -0.2, -0.65 + seg(t, 64, 78) * 0.45);

    poseCast(kader, amb, 1.0, spk, "kader", false);
    kader.group.rotation.y = 0.25 - seg(t, 57, 60) * 0.85; /* turns away */
    var dismiss = seg(t, 51, 52.5) * (1 - seg(t, 57, 59));
    if (spk === "kader") Pose.gesture(kader, amb);
    if (dismiss > 0.01) { /* shooing wave: go now */
      kader.armR.sh.rotation.x = -1.15 * dismiss;
      kader.armR.sh.rotation.z = 0.55 * dismiss + Math.sin(amb * 7) * 0.22 * dismiss;
      kader.armR.el.rotation.x = -0.35 * dismiss;
    }
    kader.head.rotation.x = -0.06;
    Pose.face(kader, amb, 1.0, -0.3, 0.1, -0.35);

    poseCast(rafik, amb, 2.0, spk, "rafik", false);
    if (spk === "rafik") {
      rafik.armL.sh.rotation.x = -0.6; rafik.armL.el.rotation.x = -0.7;
      rafik.head.rotation.x = 0.05;
    } else Pose.phonePose(rafik, amb);
    Pose.face(rafik, amb, 2.0, -0.4, -0.1, -0.3);

    /* Kader's wife: silent in the doorway, eyes down the whole scene */
    poseCast(wife, amb, 7.3, spk, "wife", false);
    wife.head.rotation.x = 0.34;
    wife.torso.rotation.x = 0.07;
    Pose.handsFront(wife);
    Pose.face(wife, amb, 7.3, 0, -0.6, -0.7);

    /* gate: open as she comes, closes behind her as she leaves */
    var open = seg(t, 4, 8) * (1 - seg(t, 69, 79));
    gate.leafL.rotation.y = 0.95 * open;
    gate.leafR.rotation.y = -0.95 * open;
    visemes(CAST, t);
    updateCamera(CAM_KEYS, t);
    animated.forEach(function (fn) { fn(amb); });
  }

  return { scene: scene, camera: camera, cast: CAST, SUBS: SUBS, DURATION: DURATION, update: update, mapT: mapT };
})();
