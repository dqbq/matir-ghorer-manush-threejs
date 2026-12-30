"use strict";
/* ================= Scene04 — অপমান =================
   Evening road home from Kader's gate. This file owns its staging, acting
   and camera (director.js only supplies lip sync and the toon pass).
   37s; SUBS times match audio/scene04-full.mp3, so keep them. */
var Scene04 = (function () {
  var DURATION = 37;
  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x2c3350, 20, 62);
  var camera = new THREE.PerspectiveCamera(46, 9 / 16, 0.1, 240);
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
      new THREE.MeshStandardMaterial({ color: color, roughness: rough == null ? 0.85 : rough }));
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  /* ---- dusk sky: indigo dome, last orange at the horizon, moon, stars ---- */
  function DuskSky() {
    var g = new THREE.Group();
    var sky = new THREE.Mesh(
      new THREE.SphereGeometry(115, 24, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        uniforms: {
          top: { value: new THREE.Color(0x1d2447) },
          mid: { value: new THREE.Color(0x4a4470) },
          low: { value: new THREE.Color(0xb96a44) },
          sunDir: { value: new THREE.Vector3(0.55, 0.06, 0.8).normalize() }
        },
        vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: [
          "varying vec3 vDir; uniform vec3 top; uniform vec3 mid; uniform vec3 low; uniform vec3 sunDir;",
          "void main(){ float h = clamp(vDir.y, -0.08, 1.0);",
          " vec3 col = mix(low, mid, smoothstep(0.0, 0.20, h));",
          " col = mix(col, top, smoothstep(0.16, 0.62, h));",
          " float s = max(dot(normalize(vDir), sunDir), 0.0);",
          " col += vec3(1.0, 0.55, 0.25) * pow(s, 6.0) * 0.35;",
          " gl_FragColor = vec4(col, 1.0); }"
        ].join("\n")
      }));
    g.add(sky);
    var moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: softTex, color: 0xdfe8ff, transparent: true, opacity: 0.55, depthWrite: false, fog: false }));
    moonGlow.position.set(-26, 30, -52); moonGlow.scale.set(15, 15, 1); g.add(moonGlow);
    var moon = new THREE.Mesh(new THREE.CircleGeometry(2.1, 28),
      new THREE.MeshBasicMaterial({ color: 0xf4f0dc, fog: false }));
    moon.position.copy(moonGlow.position); moon.lookAt(0, 2, 0); g.add(moon);
    var starPos = [];
    for (var i = 0; i < 260; i++) {
      var a = rand() * Math.PI * 2, e = 0.25 + rand() * 1.15, r = 105;
      starPos.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
    }
    var starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
    g.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
      color: 0xe8eeff, size: 0.55, sizeAttenuation: true, transparent: true, opacity: 0.8, fog: false })));
    return { group: g };
  }
  function DuskLighting() {
    var g = new THREE.Group();
    g.add(new THREE.HemisphereLight(0x9db0e0, 0x44402e, 1.05));
    var dusk = new THREE.DirectionalLight(0xff9a55, 1.15); // last light, from the gate side
    dusk.position.set(10, 5, 14);
    dusk.castShadow = true;
    dusk.shadow.mapSize.set(2048, 2048);
    dusk.shadow.camera.left = -18; dusk.shadow.camera.right = 18;
    dusk.shadow.camera.top = 18; dusk.shadow.camera.bottom = -18;
    dusk.shadow.camera.near = 2; dusk.shadow.camera.far = 50;
    dusk.shadow.bias = -0.0006;
    g.add(dusk);
    var moonFill = new THREE.DirectionalLight(0xaec4ee, 0.55);
    moonFill.position.set(-9, 12, -10);
    g.add(moonFill);
    return { group: g };
  }
  /* fireflies drifting over the fields and pond edge */
  function Fireflies() {
    var g = new THREE.Group(), n = 42, pos = new Float32Array(n * 3), base = [];
    for (var i = 0; i < n; i++) {
      base.push([-9 + rand() * 18, 0.4 + rand() * 1.6, -11 + rand() * 20, rand() * 9]);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    var pts = new THREE.Points(geo, new THREE.PointsMaterial({
      color: 0xffe28a, size: 0.09, transparent: true, opacity: 0.9, depthWrite: false }));
    g.add(pts);
    return { group: g, update: function (amb) {
      for (var j = 0; j < n; j++) {
        var b = base[j];
        pos[j * 3] = b[0] + Math.sin(amb * 0.4 + b[3]) * 0.7;
        pos[j * 3 + 1] = b[1] + Math.sin(amb * 0.9 + b[3] * 2) * 0.25;
        pos[j * 3 + 2] = b[2] + Math.cos(amb * 0.33 + b[3]) * 0.7;
      }
      geo.attributes.position.needsUpdate = true;
      pts.material.opacity = 0.55 + 0.4 * Math.sin(amb * 2.2);
    } };
  }

  /* ---- modern gate behind them (same as Scene02/03, leaves closing) ---- */
  function ModernGate() {
    var g = new THREE.Group();
    var pillarMat = new THREE.MeshStandardMaterial({ color: 0xd9cbae, roughness: 0.9 });
    var trimMat = new THREE.MeshStandardMaterial({ color: 0xa04a36, roughness: 0.85 });
    var steelMat = new THREE.MeshStandardMaterial({ color: 0x32373e, roughness: 0.4, metalness: 0.7 });
    [-1.55, 1.55].forEach(function (x) {
      var pillar = box(0.42, 2.5, 0.42, 0xd9cbae, x, 1.25, 0, 0.9);
      pillar.material = pillarMat; g.add(pillar);
      var cap = box(0.56, 0.16, 0.56, 0xa04a36, x, 2.58, 0, 0.85);
      cap.material = trimMat; g.add(cap);
      var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10),
        new THREE.MeshStandardMaterial({ color: 0xffe9b8, roughness: 0.35,
          emissive: 0xffc266, emissiveIntensity: 0.9 }));
      lamp.position.set(x, 2.82, 0); g.add(lamp);
      var glow = new THREE.PointLight(0xffbe78, 0.7, 5.5, 2);
      glow.position.set(x, 2.8, -0.3); g.add(glow);
      var wall = box(3.4, 1.15, 0.18, 0xd9cbae, x + (x < 0 ? -1.9 : 1.9), 0.58, 0, 0.9);
      wall.material = pillarMat; g.add(wall);
      var wallTop = box(3.4, 0.10, 0.28, 0xa04a36, x + (x < 0 ? -1.9 : 1.9), 1.20, 0, 0.85);
      wallTop.material = trimMat; g.add(wallTop);
    });
    [-1, 1].forEach(function (side) {
      var leaf = new THREE.Group();
      leaf.position.set(side * 1.34, 0, 0);
      for (var i = 0; i < 6; i++) {
        var bar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.85, 0.055), steelMat);
        bar.position.set(-side * (0.14 + i * 0.22), 1.08, 0);
        bar.castShadow = true; leaf.add(bar);
      }
      [0.32, 1.08, 1.92].forEach(function (y) {
        var rail = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.07, 0.06), steelMat);
        rail.position.set(-side * 0.67, y, 0); leaf.add(rail);
      });
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.035, 8, 24), steelMat);
      ring.position.set(-side * 0.67, 1.45, 0.02); leaf.add(ring);
      leaf.rotation.y = side < 0 ? 0.18 : -0.18; // nearly shut behind them
      g.add(leaf);
    });
    return { group: g };
  }

  /* ---- environment: gate -> road -> pond/fields -> mud house ---- */
  add(DuskSky());
  add(DuskLighting());
  add(Props.Ground());
  var roadCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(3.4, 0, 11.0), new THREE.Vector3(2.6, 0, 7.5),
    new THREE.Vector3(1.6, 0, 4.5), new THREE.Vector3(0.7, 0, 1.8),
    new THREE.Vector3(0.0, 0, -1.5), new THREE.Vector3(-0.5, 0, -5.0),
    new THREE.Vector3(-0.8, 0, -8.5)
  ]);
  add(Props.MudPath(roadCurve, 0.8));
  add(Props.PaddyField({
    count: 1100,
    sheen: [[-11, 4, 7, 4.5], [11, 2, 8, 5], [10, -7, 7, 5], [-12, -8, 8, 5], [2, -16, 16, 6]],
    exclude: function (x, z) {
      if (x > -4.5 && x < 2.5 && z > -14.5 && z < -8) return true; // mud house yard
      if (Math.hypot(x + 6.2, z + 1.5) < 4.2) return true;          // pond
      for (var k = 0; k <= 14; k++) {
        var pp = roadCurve.getPoint(k / 14);
        if (Math.hypot(x - pp.x, z - pp.z) < 2.3) return true;
      }
      return false;
    }
  }));
  add(Props.RichHouse(), 5.2, 0, 15.5, Math.PI - 0.05);
  add(ModernGate(), 3.6, 0, 11.6, 0.22);
  add(Props.Pond({ radius: 3.0, ducks: 1 }), -6.2, 0, -1.5);
  add(Props.MudHouse(), -1.2, 0, -11.6, 0.06);
  // warm window light spilling from the mud house — home
  var winGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.95),
    new THREE.MeshBasicMaterial({ color: 0xffc978, transparent: true, opacity: 0.92 }));
  winGlow.position.set(-2.35, 1.45, -9.78); winGlow.rotation.y = 0.06;
  scene.add(winGlow);
  var winLight = new THREE.PointLight(0xffb45e, 1.5, 8, 2);
  winLight.position.set(-2.2, 1.5, -9.2); scene.add(winLight);
  add(Props.BambooFence([
    { from: [-4.6, -8.2], to: [-4.6, -13.5] },
    { from: [2.2, -8.4], to: [2.2, -13.2] },
    { from: [5.6, 6.5], to: [6.4, 1.0] }
  ]));
  [[-5.2, 6.8, 6.8, 0.6, 0.4], [7.6, 4.2, 7.2, -0.5, 2.0], [-8.6, -6.5, 7.4, 0.4, 2.8],
   [8.8, -4.5, 6.6, -0.6, 0.3], [-4.4, -9.6, 6.0, 0.5, 1.1], [5.4, -9.8, 6.8, -0.4, 1.7]
  ].forEach(function (p) {
    add(Props.PalmTree({ height: p[2], lean: p[3] }), p[0], 0, p[1], p[4]);
  });
  add(Props.MangoTree({ scale: 1.15 }), 4.9, 0, -1.8);
  add(Props.MangoTree({ scale: 0.95 }), -5.8, 0, 3.8);
  add(Props.MangoTree({ scale: 1.05 }), 3.6, 0, -7.6);
  add(Props.FarScenery());
  [[-3.4, -8.9, 0.7], [-3.75, -8.45, 0.5], [1.5, -8.8, 0.55]].forEach(function (p) {
    add(Props.ClayPot({ scale: p[2] }), p[0], 0, p[1]);
  });
  add(Fireflies());

  /* ---- characters ---- */
  var rahim = CharacterTemplate.create(CHARACTERS.rahim);
  var amena = CharacterTemplate.create(CHARACTERS.amena);
  var mitu = CharacterTemplate.create(CHARACTERS.mitu);
  [rahim, amena, mitu].forEach(function (c) { scene.add(c.group); });

  /* ---- dialogue / subtitles ---- */
  var SUBS = [
    { who: "মিতু", color: "#ffb3c1", text: "বাবা, আমরা কি গরিব বলে আমাদের খেতে দিল না?", a: 3, b: 5.46, sp: "mitu" },
    { who: "রহিম", color: "#ffd27f", text: "মা, টাকা কম থাকলেও মানুষের সম্মান কম হয় না।", a: 6.7, b: 11.09, sp: "rahim" },
    { who: "আমেনা", color: "#7fe3d0", text: "ও শুধু খেতে চেয়েছিল...", a: 12.3, b: 14.3, sp: "amena" },
    { who: "রহিম", color: "#ffd27f", text: "আমি জানি। কিন্তু অপমানের খাবারের চেয়ে না খেয়ে ফেরা ভালো।", a: 15.5, b: 20.34, sp: "rahim" },
    { who: "মিতু", color: "#ffb3c1", text: "বাবা, আমি বড় হয়ে তোমাকে অনেক খাবার কিনে দেব।", a: 21.6, b: 24.12, sp: "mitu" },
    { who: "রহিম", color: "#ffd27f", text: "তুই মানুষ হ মা, সেটাই আমার সবচেয়ে বড় পাওয়া।", a: 25.3, b: 28.9, sp: "rahim" },
    { who: "ধারাভাষ্য", color: "#d8e6ff", text: "সেদিন মিতু বুঝেছিল, গরিব হওয়া অপরাধ নয়।", a: 30.1, b: 34.31, sp: "narrator" }
  ];

  /* ---- blocking: every position is relative to the spot where they stop ---- */
  var STOP_U = 0.47, END_U = 0.70;
  var STOP = roadCurve.getPointAt(STOP_U);
  var FWD = roadCurve.getTangentAt(STOP_U).setY(0).normalize();    // toward home
  var SIDE = new THREE.Vector3().crossVectors(FWD, new THREE.Vector3(0, 1, 0)).normalize(); // camera side
  var YAW = Math.atan2(FWD.x, FWD.z);
  function at(f, s, y) {
    return new THREE.Vector3(STOP.x, y || 0, STOP.z).addScaledVector(FWD, f).addScaledVector(SIDE, s);
  }
  function yawTo(from, to) { return Math.atan2(to.x - from.x, to.z - from.z); }

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var L = Utils.lerp, mix = Utils.blendAngle;
  function ramp(t, a, b) { var x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  function span(t, a, b, c, d) { return ramp(t, a, b) * (1 - ramp(t, c, d)); }

  /* a warm key and a cool rim so faces read against the dusk */
  var key = new THREE.PointLight(0xffc08a, 2.2, 5.5, 2);
  key.position.copy(at(0.9, 1.5, 1.9)); scene.add(key);
  var rim = new THREE.PointLight(0x8fb0ff, 2.4, 5, 2);
  rim.position.copy(at(-0.2, -1.5, 2.1)); scene.add(rim);

  var tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  function hand(c, side, target, w) { // IK reach; elbow hangs down, out and back
    if (w < 0.01) return;
    var sx = side === "L" ? -1 : 1;
    c.group.updateMatrixWorld(true);
    var pole = c.group.localToWorld(tmpB.set(sx * 0.75, 0.6, -0.35));
    Rig2.armIK(c, side, target, w, pole);
  }

  function place(c, pos, yaw) {
    c.group.position.copy(pos);
    c.group.rotation.y = yaw;
  }
  function walkCycle(c, dist, amt) {
    if (amt < 0.01) return;
    c.group.updateMatrixWorld(true);
    var bob = Pose.walk(c, Pose.gait(c, dist), amt);
    c.group.position.y += bob;
  }
  /* one knee down (right), left foot planted in front */
  function kneelLegs(c, k) {
    if (k < 0.001) return;
    c.group.position.y = -0.40 * c.group.scale.y * k;
    c.group.updateMatrixWorld(true);
    var drop = 0.40 * k; // local lift needed to keep ankles at ground height
    [["L", -1, 0.035, 0.36, 0.5, 0.9], ["R", 1, 0.09, -0.43, -0.6, 0.7]].forEach(function (d) {
      var ankle = c.group.localToWorld(tmpA.set(d[1] * 0.13, L(0.035, d[2], k) + drop, d[3] * k));
      var pole = c.group.localToWorld(tmpB.set(d[1] * 0.14, d[4] + drop, d[5]));
      Rig2.legIK3D(c, d[0], ankle, { poleWorld: pole, pitch: d[0] === "R" ? 0.9 * k : 0 });
    });
    if (c.skirt) {
      c.skirt.scale.set(1 + 0.04 * k, 1 - 0.36 * k, 1 + 0.25 * k);
      c.skirt.rotation.x = -0.18 * k;
    }
  }

  /* ---- camera: one composed shot per beat ----
     [start, camFrom, camTo, lookFrom, lookTo, fov]; points are [forward, side, height] */
  var SHOTS = [
    // they come up the road toward us, Kader's lit gate behind them
    [0,    [3.5, 0.9, 0.75], [2.7, 1.1, 1.05], [-1.2, 0.1, 1.55], [0, 0.1, 1.35], 40],
    // Mitu asks, seen past her father's side
    [2.95, [-0.95, 1.55, 1.38], [-0.7, 1.36, 1.3], [0.55, 0.05, 0.98], [0.56, 0.03, 1.0], 30],
    // he sinks to one knee: hold the profile two-shot
    [5.65, [0.55, 4.1, 1.15], [0.45, 3.5, 1.0], [0.24, 0, 0.72], [0.24, 0, 0.64], 34],
    // his answer, past her shoulder
    [8.3,  [1.62, 1.22, 1.3], [1.42, 1.05, 1.27], [0.1, 0, 1.12], [0.09, 0, 1.14], 30],
    // Amena, silent hurt, then her line
    [11.55, [0.95, 0.35, 1.5], [0.6, 0.2, 1.55], [-0.35, -0.85, 1.38], [-0.35, -0.85, 1.43], 30],
    [15.2, [1.25, 0.95, 1.12], [1.05, 0.82, 1.17], [0.09, 0, 1.14], [0.09, 0, 1.18], 29],
    // "better to go hungry": the house that turned them away glows behind him
    [17.9, null, null, null, null, 40],
    [20.4, [0.45, 0.45, 1.66], [0.3, 0.33, 1.64], [-0.35, -0.85, 1.52], [-0.35, -0.85, 1.52], 27],
    // the promise
    [21.55, [-0.62, 1.34, 1.3], [-0.42, 1.12, 1.22], [0.47, 0.03, 1.0], [0.46, 0.02, 1.02], 29],
    // "be a good human": slow push on the two of them
    [24.6, [1.0, 3.7, 1.35], [0.75, 2.9, 1.25], [0.25, 0, 0.82], [0.23, 0, 0.88], 32],
    [29.1, [0.1, 3.3, 1.2], [-0.9, 2.9, 1.45], [0.2, 0, 0.95], [0.4, 0, 1.0], 36]
  ];
  var CUT_HOME = 30.7;
  function sampleShot(t) {
    var i = 0;
    while (i < SHOTS.length - 1 && t >= SHOTS[i + 1][0]) i++;
    var s = SHOTS[i], end = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : CUT_HOME;
    var x = clamp((t - s[0]) / (end - s[0]), 0, 1);
    var u = reduced ? 0.5 : 0.35 * x + 0.65 * x * x * (3 - 2 * x);
    if (!s[1]) { // low angle past him to the house that turned them away
      tmpA.set(STOP.x - 5.2, 0, STOP.z - 15.5).normalize();
      camera.position.set(STOP.x, L(0.5, 0.4, u), STOP.z).addScaledVector(tmpA, L(3.4, 4.0, u)).addScaledVector(SIDE, 1.15);
      camera.lookAt(STOP.x - tmpA.x * 1.5, L(1.25, 1.55, u), STOP.z - tmpA.z * 1.5);
      return s[5];
    }
    camera.position.copy(at(L(s[1][0], s[2][0], u), L(s[1][1], s[2][1], u), L(s[1][2], s[2][2], u)));
    camera.lookAt(at(L(s[3][0], s[4][0], u), L(s[3][1], s[4][1], u), L(s[3][2], s[4][2], u)));
    return s[5];
  }
  var houseLook = new THREE.Vector3(-1.4, 1.5, -10.5), famMid = new THREE.Vector3();
  function updateCamera(t, centre) {
    var fov;
    if (t < CUT_HOME) fov = sampleShot(t);
    else { // walking home: rise from behind them to the house, moon and stars
      var u = ramp(t, CUT_HOME, 36.8);
      famMid.set(centre.x, 1.0, centre.z);
      camera.position.copy(famMid).addScaledVector(FWD, -L(4.2, 6.4, u)).addScaledVector(SIDE, L(0.7, 0.2, u));
      camera.position.y = L(1.5, 3.6, u);
      famMid.y = 1.05;
      camera.lookAt(famMid.lerp(houseLook, L(0.1, 0.45, u)).setY(L(0.3, 0.75, u)));
      fov = L(42, 46, u);
    }
    if (!reduced) {
      camera.position.x += Math.sin(t * 0.43) * 0.008;
      camera.position.y += Math.sin(t * 0.57 + 1.3) * 0.006;
    }
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  }

  /* ---- timeline ---- */
  var castBy = { rahim: rahim, amena: amena, mitu: mitu };
  var pHandR = new THREE.Vector3(), pHandM = new THREE.Vector3(), head = new THREE.Vector3();
  function update(t, amb) {
    Rig2.exact = true; // accurate IK for this scene; the others keep their tuned motion
    var speaker = null;
    SUBS.forEach(function (sub) { if (t >= sub.a && t <= sub.b) speaker = sub.sp; });

    var u = track(t, [[0, 0.385], [2.6, STOP_U], [29.9, STOP_U], [37, END_U]]);
    var centre = roadCurve.getPointAt(u);
    var dist = roadCurve.getLength() * u;
    var walkIn = 1 - ramp(t, 2.1, 2.7);
    var walkOut = ramp(t, 29.9, 30.5);
    var walk = walkIn + walkOut;
    var walkYaw = Utils.curveYaw(roadCurve, u);

    var turnMitu = span(t, 2.35, 3.05, 29.2, 30.0);    // she comes round to face him
    var kneel = span(t, 5.7, 7.0, 29.0, 30.0);
    var closer = span(t, 21.2, 22.0, 28.9, 29.6);      // her small step in
    var stopped = span(t, 2.4, 3.1, 29.3, 30.0);

    [rahim, mitu, amena].forEach(function (c, i) {
      Pose.idle(c, amb, 4 + i);
      c.torso.rotation.x = 0; c.head.rotation.set(0, 0, 0);
      if (c.skirt) c.skirt.scale.set(1, 1, 1);
    });

    /* where everyone stands */
    var onRoad = walk > 0.5 ? centre : STOP;
    var mituSide = new THREE.Vector3(onRoad.x + 0.56, 0, onRoad.z + 0.08);
    var mituFront = at(0.64 - 0.13 * closer, 0.02);
    var mituPos = mituSide.lerp(mituFront, turnMitu);
    place(mitu, mituPos, mix(walkYaw, YAW + Math.PI, turnMitu));
    place(rahim, new THREE.Vector3(centre.x, 0, centre.z), mix(walkYaw, YAW, stopped));
    var amenaStop = at(-0.35, -0.85);
    var amenaWalk = new THREE.Vector3(centre.x - 0.62, 0, centre.z + 0.32);
    var aPos = amenaWalk.lerp(amenaStop, stopped);
    place(amena, aPos, mix(walkYaw, yawTo(amenaStop, at(0.45, 0.1)), stopped));

    /* legs */
    var mituStep = Math.max(span(t, 2.35, 2.55, 2.85, 3.05), span(t, 29.2, 29.4, 29.8, 30.0));
    walkCycle(rahim, dist, walk);
    walkCycle(amena, dist + 0.3, walk);
    walkCycle(mitu, dist + turnMitu * 0.8, Math.max(walk, mituStep));
    if (rahim.skirt) rahim.skirt.scale.set(1 + 0.08 * walk, 1, 1 + 0.38 * walk); // room for his stride
    kneelLegs(rahim, kneel);
    rahim.torso.rotation.x += 0.13 * kneel;

    [rahim, mitu, amena].forEach(function (c, i) { Pose.breathe(c, amb, 4 + i, 0.92, 1.3); });

    /* head poses: eyelines first, then each beat's gesture */
    var ask = span(t, 2.8, 3.4, 5.4, 6.0);
    var promise = span(t, 21.3, 22.0, 24.2, 24.9);
    var pat = span(t, 25.2, 26.0, 28.5, 29.1);
    var chest = span(t, 11.7, 12.5, 14.4, 15.2);
    var wipe = span(t, 20.35, 20.8, 21.2, 21.55);
    var shame = span(t, 3.6, 4.6, 6.2, 7.2);            // the question lands on him

    rahim.head.rotation.x = L(0.2, 0.12, kneel) + 0.22 * ask + 0.14 * shame - 0.1 * promise - 0.22 * walkOut;
    mitu.head.rotation.x = L(0.22, -0.12, stopped) - 0.3 * ask + 0.06 * pat
      - 0.1 * promise + Math.sin(amb * 2.8) * 0.03 * promise - 0.2 * walkOut;
    mitu.head.rotation.z = 0.1 * ask + 0.08 * pat;
    amena.head.rotation.x = 0.12 + 0.2 * chest + 0.24 * wipe - 0.14 * walkOut;
    amena.head.rotation.z = -0.1 * chest;
    rahim.head.rotation.y = -0.16 * span(t, 15.3, 15.9, 17.4, 17.9) + 0.3 * walkOut * span(t, 33, 34, 35.5, 36.4);

    /* hands */
    var holdRoad = Math.max(1 - ramp(t, 2.3, 2.8), ramp(t, 30.1, 30.8));
    if (holdRoad > 0.01) {
      pHandR.set(rahim.group.position.x + 0.31, 0.72, rahim.group.position.z + 0.04);
      hand(rahim, "L", pHandR, holdRoad);
      hand(mitu, "R", pHandR, holdRoad);
    }
    /* he takes both her hands */
    var both = span(t, 6.7, 7.6, 20.9, 21.5);
    [-1, 1].forEach(function (sx) {
      pHandM.copy(at(0.36, sx * 0.07, 0.66));
      hand(rahim, sx < 0 ? "R" : "L", pHandM, both); // Rahim faces forward
      hand(mitu, sx < 0 ? "L" : "R", pHandM, both);  // Mitu faces him, so mirrored
    });
    if (ask > 0.01) hand(mitu, "R", at(0.24, 0.24, 0.74), ask * (1 - both)); // tugs at him
    /* her promise: hand on his chest, his hand over hers */
    var onChest = span(t, 21.4, 22.2, 24.3, 25.0);
    if (onChest > 0.01) {
      hand(mitu, "R", at(0.2, -0.05, 0.86), onChest);
      hand(rahim, "L", at(0.22, -0.06, 0.88), onChest);
    }
    /* blessing: his palm rests on her head */
    if (pat > 0.01) {
      mitu.group.updateMatrixWorld(true);
      mitu.headInner.getWorldPosition(head);
      head.y += 0.25 + Math.sin(amb * 3.2) * 0.008;
      hand(rahim, "L", head, pat);
    }
    /* Amena: hand to her heart, then the corner of her eye */
    if (chest > 0.01) {
      amena.group.updateMatrixWorld(true);
      hand(amena, "R", amena.group.localToWorld(head.set(0.03, 1.22, 0.2)), chest);
    }
    if (wipe > 0.01) {
      amena.group.updateMatrixWorld(true);
      amena.headInner.getWorldPosition(head);
      amena.group.getWorldDirection(tmpA);
      head.addScaledVector(tmpA, 0.2); head.y += 0.08 + Math.sin(amb * 6) * 0.006;
      head.x += tmpA.z * 0.1; head.z -= tmpA.x * 0.1; // at the eye's outer corner, face stays visible
      hand(amena, "R", head, wipe);
    }

    /* faces and mouths */
    var warm = ramp(t, 21.6, 25.5);
    var lookUp = stopped * (1 - kneel);
    Pose.face(mitu, amb, 6.1, 0, lookUp * 0.8, -0.75 + warm * 1.35);
    Pose.face(amena, amb, 5.2, 0.15, -0.3 * chest, -0.65 + warm * 0.95);
    Pose.face(rahim, amb, 4.0, 0, -0.35 * ask, -0.55 + warm * 1.15);
    if (wipe > 0.4) amena.rig.blink = 1;
    Object.keys(castBy).forEach(function (n) { Pose.talk(castBy[n], false, amb, 0); });
    SUBS.forEach(function (sub) {
      if (t >= sub.a && t <= sub.b && castBy[sub.sp]) Pose.viseme(castBy[sub.sp], sub, t);
    });

    winLight.intensity = 1.45 + Math.sin(amb * 7.3) * 0.10 + Math.sin(amb * 13.1) * 0.06; // lamp flicker
    var talkGlow = speaker === "narrator" ? 0.4 : 1;
    key.intensity = 2.2 * talkGlow * (1 - walkOut);
    rim.intensity = 2.4 * (1 - walkOut);
    updateCamera(t, centre);
    animated.forEach(function (fn) { fn(amb); });
    Rig2.exact = false;
  }

  return { scene: scene, camera: camera, cast: castBy, SUBS: SUBS, DURATION: DURATION, update: update };
})();
