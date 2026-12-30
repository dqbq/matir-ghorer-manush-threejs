"use strict";
/* ================= Scene10 — আসল আত্মীয় কে? =================
   Composition + timeline only, same pattern as Scene05. Finale: repaired house, Kader apologises at the gate, Kashem honoured at the family table, golden wide. 95s. */
var Scene10 = (function () {
  var DURATION = 49.78;
  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xf6d9a8, 16, 62);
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
  add(Props.MudHouse(), -0.6, 0, -7.4, 0.05);
  /* bright new tin roof + fresh paint band: the house is repaired */
  var newRoof = new THREE.Group(); newRoof.position.set(-0.6, 0, -7.4); newRoof.rotation.y = 0.05; scene.add(newRoof);
  var tinMat = new THREE.MeshStandardMaterial({ color: 0xa8b4c0, roughness: 0.32, metalness: 0.72, side: THREE.DoubleSide, emissive: 0x2c333c });
  [-1, 1].forEach(function (s) {
    var sheet = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.05, 3.0), tinMat);
    sheet.position.set(s * 1.22, 3.38, 0); sheet.rotation.z = -s * 0.40;
    sheet.castShadow = true; newRoof.add(sheet);
  });
  scene.add(box(5.2, 0.35, 0.1, 0xf2e3c2, -0.6, 0.55, -5.35, 1));
  add(Props.MangoTree({ scale: 1.15 }), -5.4, 0, -3.6);
  add(Props.PalmTree({ height: 7.6, lean: 0.45 }), 5.6, 0, -4.8, 0.6);
  add(Props.BambooFence([{ from: [-7.5, 3.4], to: [-3.4, 3.4] }, { from: [3.4, 3.4], to: [7.5, 3.4] }]));
  add(Props.PaddyField({ count: 900, area: { x: 44, z: 30, cz: -12 }, exclude: function (x, z) { return Math.abs(x) < 7.5 && z > -14; } }));
  var gate = modernGate(); gate.group.position.set(0, 0, 3.4); scene.add(gate.group);
  gate.leafL.rotation.y = 0.9; gate.leafR.rotation.y = -0.9;
  var path = box(1.9, 0.03, 8.5, 0x9a7148, 0, 0.016, 1.8, 1); scene.add(path);
  var table = feastTable(2.6); table.group.position.set(-1.9, 0, -2.6); table.group.rotation.y = 0.35; scene.add(table.group);
  [[-3.2, -1.6], [2.8, -2.2]].forEach(function (p) { add(Props.ClayPot({ scale: 0.6 }), p[0], 0, p[1]); });
  var golden = new THREE.PointLight(0xffc98a, 0.5, 16, 1.4);
  golden.position.set(0, 3.2, 2.5); scene.add(golden);

  var rahim = char("rahim"), amena = char("amena"), sojib = char("sojib"),
      mitu = char("mitu"), kader = char("kader"), kashem = char("kashem");
  amena.group.position.set(-2.9, 0, -1.7); amena.group.rotation.y = 0.9;
  sojib.group.position.set(-1.2, 0, -3.9); sojib.group.rotation.y = 0.5;
  mitu.group.position.set(-0.35, 0, -2.0); mitu.group.rotation.y = -0.4;

  var SUBS = [
    { who: "কাদের", color: "#ffb27f", text: "রহিম, শুনলাম সজীব অনেক বড় হয়েছে। আমাদের কথা মনে রাখিস।", a: 3.5, b: 8.62, sp: "kader" },
    { who: "রহিম", color: "#ffd27f", text: "ভাই, সেদিন দাওয়াতে আমার মেয়েটা না খেয়ে ফিরেছিল, মনে আছে?", a: 10.18, b: 15.26, sp: "rahim" },
    { who: "কাদের", color: "#ffb27f", text: "ভুল হয়ে গেছে রে। আমাকে ক্ষমা করে দে।", a: 17.06, b: 20.41, sp: "kader" },
    { who: "রহিম", color: "#ffd27f", text: "ক্ষমা করলাম ভাই। কিন্তু আসল আত্মীয় কে, সেটা আমি সেদিনই বুঝেছিলাম।", a: 22.09, b: 27.81, sp: "rahim" },
    { who: "কাশেম", color: "#c9a86a", text: "রহিম, ডাকলি কেন? সব ঠিক আছে তো?", a: 29.61, b: 32.77, sp: "kashem" },
    { who: "রহিম", color: "#ffd27f", text: "কাশেম, তুই আমার ভাই। আজ থেকে তুই এই বাড়িরই মানুষ।", a: 34.21, b: 38.92, sp: "rahim" },
    { who: "ধারাভাষ্য", color: "#d8e6ff", text: "মানুষের মূল্য তার সম্পদে নয়, তার মানবিকতায়।", a: 40.72, b: 45.28, sp: "narrator" }
  ];
  var CAM_KEYS = [
    { t: 0,  p: [0.3, 2.7, 8.6],   l: [-0.4, 1.2, -2.0] },
    { t: 12, p: [-2.9, 2.1, 5.2],  l: [0.2, 1.05, 0.6] },
    { t: 18, p: [2.6, 2.0, 2.7],   l: [0.4, 1.05, 1.0] },
    { t: 28, p: [-2.6, 1.95, 2.7], l: [0.3, 1.0, 0.9] },
    { t: 39, p: [3.1, 2.0, 3.1],   l: [0.3, 1.0, 1.1] },
    { t: 50, p: [-2.6, 2.0, 2.8],  l: [0.25, 1.0, 0.8] },
    { t: 61, p: [3.0, 2.1, 4.6],   l: [0.6, 1.05, 0.8] },
    { t: 70, p: [-3.0, 2.1, 3.4],  l: [-0.6, 1.0, -0.6] },
    { t: 82, p: [0.2, 2.8, 8.8],   l: [-0.5, 1.25, -1.8] },
    { t: 95, p: [0.2, 3.6, 11.5],  l: [-0.5, 1.4, -2.6] }
  ];
  var CAST = { rahim: rahim, amena: amena, sojib: sojib, mitu: mitu, kader: kader, kashem: kashem };

    var SUBS_OLD = [{a:14.0,b:20.0,sp:"kader",text:"রহিম, শুনলাম সজীব অনেক বড় হয়েছে। আমাদের কথা মনে রাখিস।"},{a:24.0,b:30.0,sp:"rahim",text:"ভাই, সেদিন দাওয়াতে আমার মেয়েটা না খেয়ে ফিরেছিল, মনে আছে?"},{a:36.0,b:41.0,sp:"kader",text:"ভুল হয়ে গেছে রে। আমাকে ক্ষমা করে দে।"},{a:46.0,b:52.0,sp:"rahim",text:"ক্ষমা করলাম ভাই। কিন্তু আসল আত্মীয় কে, সেটা আমি সেদিনই বুঝেছিলাম।"},{a:58.0,b:63.0,sp:"kashem",text:"রহিম, ডাকলি কেন? সব ঠিক আছে তো?"},{a:66.0,b:72.0,sp:"rahim",text:"কাশেম, তুই আমার ভাই। আজ থেকে তুই এই বাড়িরই মানুষ।"},{a:80.0,b:87.0,sp:"narrator",text:"মানুষের মূল্য তার সম্পদে নয়, তার মানবিকতায়।"}];
  var MAP_OLD = [0.0, 14.0, 20.0, 24.0, 30.0, 36.0, 41.0, 46.0, 52.0, 58.0, 63.0, 66.0, 72.0, 80.0, 87.0, 95.0], MAP_NEW = [0.0, 3.5, 8.62, 10.18, 15.26, 17.06, 20.41, 22.09, 27.81, 29.61, 32.77, 34.21, 38.92, 40.72, 45.28, 49.78];
  function mapT(t) { // tight cut: no dead gaps, 95.0s story in 49.78s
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
    /* Rahim: calm at the gate, forgives, then honours Kashem */
    poseCast(rahim, amb, 4.0, spk, "rahim", false);
    mover(rahim, t, [
      [0, -0.7, -1.2, 0.5], [10, -0.7, -1.2, 0.5],
      [14, 0.15, 1.15, 0.25], [54, 0.15, 1.15, 0.25],
      [58, -0.5, 0.2, 0.9], [74, -0.5, 0.2, 0.9],
      [78, -1.55, -1.55, 0.55], [95, -1.55, -1.55, 0.55]
    ], 0);
    if (spk === "rahim" && t < 54) { rahim.head.rotation.x = 0.08; rahim.torso.rotation.x = 0.05; }
    var forgive = seg(t, 45, 46.5) * (1 - seg(t, 53, 55));
    if (forgive > 0.01) { /* hand on Kader's shoulder */
      rahim.armR.sh.rotation.x = -0.85 * forgive;
      rahim.armR.el.rotation.x = -0.30 * forgive;
    }
    var honour = seg(t, 65, 66.5) * (1 - seg(t, 73, 75));
    if (honour > 0.01) { /* arm around Kashem, guiding him in */
      rahim.armL.sh.rotation.x = -0.55 * honour;
      rahim.armL.sh.rotation.z = -0.85 * honour;
      rahim.armL.el.rotation.x = -0.45 * honour;
    }
    Pose.face(rahim, amb, 4.0, 0.3, 0, -0.1 + seg(t, 46, 80) * 0.95);

    /* Kader: arrives humbled, bows for forgiveness, stays quiet */
    poseCast(kader, amb, 1.0, spk, "kader", false);
    mover(kader, t, [
      [0, 0.4, 8.6, 3.1], [13, 0.55, 2.15, 3.05], [95, 0.55, 2.15, 3.05]
    ], 0);
    var bow = seg(t, 34, 36) * (1 - seg(t, 44, 47));
    kader.torso.rotation.x = 0.06 + bow * 0.34;
    kader.head.rotation.x = 0.10 + bow * 0.30;
    if (bow > 0.01) Pose.handsFront(kader);
    Pose.face(kader, amb, 1.0, -0.2, -0.3, -0.55 + seg(t, 46, 80) * 0.75);

    /* Kashem: called in, honoured at the family table */
    poseCast(kashem, amb, 1.4, spk, "kashem", false);
    mover(kashem, t, [
      [0, 5.6, 4.6, -2.2], [55, 5.6, 4.6, -2.2],
      [60, 1.15, 0.9, -1.6], [72, 1.15, 0.9, -1.6],
      [77, -2.55, -2.15, 1.15], [95, -2.55, -2.15, 1.15]
    ], 0);
    var seated = seg(t, 77, 79);
    if (seated > 0.01) {
      kashem.group.position.y = -0.30 * seated;
      Pose.seated(kashem);
      Pose.breathe(kashem, amb, 1.4, lerp(0.92, 0.54, seated), 1.3);
      kashem.armR.sh.rotation.x = -0.62 * seated;
      kashem.armR.el.rotation.x = -0.55 * seated + Math.sin(amb * 2.2) * 0.12 * seated;
    }
    Pose.face(kashem, amb, 1.4, -0.3, 0, 0.05 + seg(t, 66, 84) * 0.85);

    poseCast(amena, amb, 5.2, spk, "amena", false);
    amena.head.rotation.x = 0.06;
    Pose.face(amena, amb, 5.2, 0.4, 0, 0.35 + seg(t, 60, 85) * 0.55);
    poseCast(sojib, amb, 2.6, spk, "sojib", false);
    Pose.face(sojib, amb, 2.6, 0.3, 0, 0.4 + seg(t, 60, 85) * 0.5);
    poseCast(mitu, amb, 6.1, spk, "mitu", false);
    var mJoy = seg(t, 78, 82);
    mitu.group.position.y = Math.abs(Math.sin(amb * 5.6)) * 0.07 * mJoy;
    Pose.face(mitu, amb, 6.1, 0.3, 0.1, 0.45 + mJoy * 0.55);

    golden.intensity = 0.5 + seg(t, 74, 92) * 1.6;
    visemes(CAST, t);
    updateCamera(CAM_KEYS, t);
    animated.forEach(function (fn) { fn(amb); });
  }

  return { scene: scene, camera: camera, cast: CAST, SUBS: SUBS, DURATION: DURATION, update: update, mapT: mapT };
})();
