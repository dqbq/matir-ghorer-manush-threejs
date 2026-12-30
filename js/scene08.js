"use strict";
/* ================= Scene08 — ছেলের সিদ্ধান্ত =================
   Composition + timeline only, same pattern as Scene05. Night lamp room: Sojib offers to quit study, recovering Rahim refuses firmly, dawn breaks at the window. 90s. */
var Scene08 = (function () {
  var DURATION = 51.17;
  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x2a3049, 16, 62);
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


  skyDome(0x141c2e, 0x3a4460);
  scene.add(new THREE.HemisphereLight(0x8fa5cc, 0x3a332a, 1.15));
  var moonFill = new THREE.DirectionalLight(0x93a9d4, 0.45);
  moonFill.position.set(-6, 9, -8); scene.add(moonFill);
  var dawn = new THREE.DirectionalLight(0xffc98a, 0);
  dawn.position.set(-7, 4, -6); scene.add(dawn);
  var room = roomSet(0x33415c);
  var lamp = lampTable(0.1, 0.55);
  /* book + form on the table */
  lamp.group.add(box(0.34, 0.055, 0.46, 0x2e5a8a, -0.58, 0.485, -0.24, 0.8));
  lamp.group.add(box(0.42, 0.012, 0.58, 0xf2efe2, 0.55, 0.465, 0.1, 0.9));
  /* Rahim's recovery bedding behind him */
  scene.add(box(2.2, 0.15, 1.1, 0x5d6e8a, 0.85, 0.09, -1.55, 1));
  scene.add(box(0.55, 0.14, 0.4, 0xd8cdb4, 0.05, 0.20, -1.55, 1));
  scene.add(box(1.5, 0.09, 1.0, 0x7a9a5c, 1.15, 0.20, -1.55, 1));
  add(Props.PalmTree({ height: 7.2, lean: 0.5 }), -5.8, 0, -5.5, 0.7);

  var rahim = char("rahim"), amena = char("amena"), sojib = char("sojib"), mitu = char("mitu");
  rahim.group.position.set(0.75, -0.30, -0.75); rahim.group.rotation.y = 0.85;
  amena.group.position.set(1.7, -0.30, 0.7); amena.group.rotation.y = -1.1;
  sojib.group.position.set(-1.15, 0, 0.85); sojib.group.rotation.y = 1.95;
  mitu.group.position.set(3.3, 0.30, -2.35);
  mitu.group.rotation.set(0, -0.25, Math.PI / 2 - 0.12);

  var SUBS = [
    { who: "সজীব", color: "#a8e6a1", text: "বাবা, আমি পড়া ছেড়ে কাজে যাব। তোমার কষ্ট আর দেখতে পারি না।", a: 3.5, b: 8.45, sp: "sojib" },
    { who: "রহিম", color: "#ffd27f", text: "না! তুই পড়বি। আমার কষ্টের দাম তোর ভবিষ্যৎ দিয়ে শোধ হবে।", a: 10.01, b: 15.0, sp: "rahim" },
    { who: "সজীব", color: "#a8e6a1", text: "কিন্তু বাবা, টাকা ছাড়া...", a: 16.8, b: 19.83, sp: "sojib" },
    { who: "রহিম", color: "#ffd27f", text: "টাকার জন্য কারো কাছে মাথা নিচু করবি না। মানুষের জন্য কিছু করবি, এটাই আমার স্বপ্ন।", a: 21.39, b: 27.93, sp: "rahim" },
    { who: "আমেনা", color: "#7fe3d0", text: "তোর বাবা ঠিক বলেছে বাবা। আমরা আছি তোর পাশে।", a: 29.73, b: 33.69, sp: "amena" },
    { who: "সজীব", color: "#a8e6a1", text: "ঠিক আছে বাবা। আমি পড়ব, আর একদিন তোমাদের মুখে হাসি ফোটাব।", a: 35.37, b: 40.08, sp: "sojib" },
    { who: "ধারাভাষ্য", color: "#d8e6ff", text: "সেই রাত থেকে সজীবের চোখে জ্বলে উঠল নতুন আগুন।", a: 41.88, b: 46.67, sp: "narrator" }
  ];
  var CAM_KEYS = [
    { t: 0,  p: [0.4, 2.8, 7.4],   l: [-0.4, 1.05, -0.6] },
    { t: 14, p: [-2.6, 1.95, 5.4], l: [-0.7, 0.95, 0.4] },
    { t: 25, p: [2.5, 1.9, 5.3],   l: [0.55, 0.85, -0.2] },
    { t: 36, p: [-2.4, 1.9, 5.5],  l: [-0.7, 0.9, 0.4] },
    { t: 46, p: [2.2, 1.85, 5.5],  l: [0.4, 0.85, -0.1] },
    { t: 58, p: [3.4, 1.9, 5.0],   l: [1.3, 0.85, 0.4] },
    { t: 69, p: [-2.2, 1.9, 5.6],  l: [-0.6, 0.95, 0.35] },
    { t: 90, p: [0.1, 2.9, 7.6],   l: [-0.6, 1.15, -0.9] }
  ];
  var CAST = { rahim: rahim, amena: amena, sojib: sojib, mitu: mitu };
  var nightCol = new THREE.Color(0x33415c), dawnCol = new THREE.Color(0xf2b978);

    var SUBS_OLD = [{a:12.0,b:18.0,sp:"sojib",text:"বাবা, আমি পড়া ছেড়ে কাজে যাব। তোমার কষ্ট আর দেখতে পারি না।"},{a:22.0,b:28.0,sp:"rahim",text:"না! তুই পড়বি। আমার কষ্টের দাম তোর ভবিষ্যৎ দিয়ে শোধ হবে।"},{a:34.0,b:38.0,sp:"sojib",text:"কিন্তু বাবা, টাকা ছাড়া..."},{a:42.0,b:49.0,sp:"rahim",text:"টাকার জন্য কারো কাছে মাথা নিচু করবি না। মানুষের জন্য কিছু করবি, এটাই আমার স্বপ্ন।"},{a:56.0,b:61.0,sp:"amena",text:"তোর বাবা ঠিক বলেছে বাবা। আমরা আছি তোর পাশে।"},{a:66.0,b:71.0,sp:"sojib",text:"ঠিক আছে বাবা। আমি পড়ব, আর একদিন তোমাদের মুখে হাসি ফোটাব।"},{a:78.0,b:84.0,sp:"narrator",text:"সেই রাত থেকে সজীবের চোখে জ্বলে উঠল নতুন আগুন।"}];
  var MAP_OLD = [0.0, 12.0, 18.0, 22.0, 28.0, 34.0, 38.0, 42.0, 49.0, 56.0, 61.0, 66.0, 71.0, 78.0, 84.0, 90.0], MAP_NEW = [0.0, 3.5, 8.45, 10.01, 15.0, 16.8, 19.83, 21.39, 27.93, 29.73, 33.69, 35.37, 40.08, 41.88, 46.67, 51.17];
  function mapT(t) { // tight cut: no dead gaps, 90.0s story in 51.17s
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
    poseCast(rahim, amb, 4.0, spk, "rahim", true);
    var firm = seg(t, 21, 22.5) * (1 - seg(t, 52, 55));
    rahim.torso.rotation.x = 0.05 + firm * 0.10;
    rahim.head.rotation.x = 0.10 - firm * 0.14;
    if (spk === "rahim") Pose.gesture(rahim, amb);
    var shoulder = seg(t, 64, 66);
    if (shoulder > 0.01) { /* hand toward Sojib's shoulder */
      rahim.armL.sh.rotation.x = -0.92 * shoulder;
      rahim.armL.sh.rotation.z = -0.62 * shoulder;
      rahim.armL.el.rotation.x = -0.30 * shoulder;
      rahim.torso.rotation.x = 0.05 + 0.10 * shoulder;
    }
    Pose.face(rahim, amb, 4.0, -0.35, 0, -0.15 + seg(t, 62, 84) * 0.95);

    poseCast(amena, amb, 5.2, spk, "amena", true);
    amena.torso.rotation.x = 0.08;
    amena.head.rotation.x = 0.14 - seg(t, 55, 57) * 0.12;
    if (spk === "amena") { amena.armR.sh.rotation.x = -0.55; amena.armR.el.rotation.x = -0.6; }
    Pose.face(amena, amb, 5.2, -0.4, -0.1, -0.45 + seg(t, 60, 84) * 1.05);

    poseCast(sojib, amb, 2.6, spk, "sojib", false);
    var bow = seg(t, 10, 12) * (1 - seg(t, 64, 66.5));
    sojib.torso.rotation.x = 0.20 * bow;
    sojib.head.rotation.x = 0.30 * bow - seg(t, 66, 68) * 0.06;
    if (spk === "sojib" && t < 40) Pose.handsFront(sojib);
    var resolve = seg(t, 65, 67);
    if (resolve > 0.01) { /* book held to chest, standing straight */
      Pose.handsFront(sojib);
      sojib.torso.rotation.x = 0.02;
    }
    Pose.face(sojib, amb, 2.6, 0.35, -0.1, -0.7 + seg(t, 64, 82) * 1.45);

    Pose.idle(mitu, amb * 0.4, 6.1);
    Pose.breathe(mitu, amb, 6.1, 0.54, 0.7);
    Pose.face(mitu, amb, 6.1, 0, -0.4, 0.1);

    /* dawn breaks through the window as the decision lands */
    var dawnAmt = seg(t, 68, 88);
    room.winGlow.material.color.copy(nightCol).lerp(dawnCol, dawnAmt);
    dawn.intensity = dawnAmt * 1.6;
    flickerLamp(lamp, amb, 3.4 - dawnAmt * 1.6);
    visemes(CAST, t);
    updateCamera(CAM_KEYS, t);
    animated.forEach(function (fn) { fn(amb); });
  }

  return { scene: scene, camera: camera, cast: CAST, SUBS: SUBS, DURATION: DURATION, update: update, mapT: mapT };
})();
