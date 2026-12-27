"use strict";
/* ================= 2. Props — each prop its own component ================= */
var Props = {};

/* ---- Props.SkySun : dawn sky dome, sun glow, drifting clouds ---- */
Props.SkySun = function (opts) {
  opts = opts || {};
  var group = new THREE.Group();
  var sky = new THREE.Mesh(
    new THREE.SphereGeometry(opts.radius || 110, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color(0x7fb2d9) },
        mid: { value: new THREE.Color(0xf6d9a8) },
        low: { value: new THREE.Color(0xf7b978) },
        sunDir: { value: new THREE.Vector3(0.62, 0.30, -0.45).normalize() }
      },
      vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: [
        "varying vec3 vDir; uniform vec3 top; uniform vec3 mid; uniform vec3 low; uniform vec3 sunDir;",
        "void main(){ float h = clamp(vDir.y, -0.08, 1.0);",
        " vec3 col = mix(low, mid, smoothstep(0.0, 0.22, h));",
        " col = mix(col, top, smoothstep(0.18, 0.65, h));",
        " float s = max(dot(normalize(vDir), sunDir), 0.0);",
        " col += vec3(1.0, 0.72, 0.38) * pow(s, 90.0) * 0.85;",
        " col += vec3(1.0, 0.62, 0.30) * pow(s, 7.0) * 0.28;",
        " gl_FragColor = vec4(col, 1.0); }"
      ].join("\n")
    })
  );
  group.add(sky);
  var sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0xffd9a0, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
  sunGlow.position.set(34, 16.5, -25);
  sunGlow.scale.set(17, 17, 1);
  group.add(sunGlow);
  var sunCore = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0xfff3d0, transparent: true, opacity: 1, depthWrite: false, fog: false }));
  sunCore.position.copy(sunGlow.position);
  sunCore.scale.set(6.5, 6.5, 1);
  group.add(sunCore);
  var clouds = [];
  for (var cl = 0; cl < 6; cl++) {
    var cg = new THREE.Group();
    var cm = new THREE.MeshStandardMaterial({ color: 0xfff6e6, roughness: 1, transparent: true, opacity: 0.55, fog: false, emissive: 0xffdfae, emissiveIntensity: 0.35 });
    for (var cb = 0; cb < 4; cb++) {
      var puff = new THREE.Mesh(new THREE.SphereGeometry(1.6 + rand() * 1.8, 12, 9), cm);
      puff.position.set(cb * 2.1 - 3 + rand(), rand() * 0.7, rand() * 1.4);
      puff.scale.y = 0.42;
      cg.add(puff);
    }
    cg.position.set(-34 + cl * 13 + rand() * 5, 17 + rand() * 6, -38 - rand() * 14);
    group.add(cg);
    clouds.push(cg);
  }
  return {
    group: group,
    update: function () {
      clouds.forEach(function (c, i) {
        c.position.x += 0.0035 + i * 0.0006;
        if (c.position.x > 46) c.position.x = -46;
      });
    }
  };
};

/* ---- Props.Lighting : hemisphere + warm sun + cool fill ---- */
Props.Lighting = function () {
  var group = new THREE.Group();
  group.add(new THREE.HemisphereLight(0xffe6c2, 0x5d6b3c, 0.95));
  var sun = new THREE.DirectionalLight(0xffc98a, 2.5);
  sun.position.set(15, 11, -4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -17; sun.shadow.camera.right = 17;
  sun.shadow.camera.top = 17; sun.shadow.camera.bottom = -17;
  sun.shadow.camera.near = 2; sun.shadow.camera.far = 45;
  sun.shadow.bias = -0.0006;
  group.add(sun);
  var fill = new THREE.DirectionalLight(0xbcd4e8, 0.45);
  fill.position.set(-9, 8, 12);
  group.add(fill);
  return { group: group };
};

/* ---- Props.Ground : grass disc + optional mud courtyard ---- */
Props.Ground = function (opts) {
  opts = opts || {};
  var group = new THREE.Group();
  var groundTex = canvasTex(256, 256, function (g, w, h) {
    g.fillStyle = "#6d8f3e"; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 2600; i++) {
      g.fillStyle = ["#5d7f34", "#7ba047", "#86ab52", "#678a3a"][i % 4];
      g.fillRect(rand() * w, rand() * h, 2.5, 5 + rand() * 6);
    }
  }, 26, 26);
  var ground = new THREE.Mesh(new THREE.CircleGeometry(opts.radius || 70, 40),
    new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);
  if (opts.courtyard) {
    var mudTex = canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = "#9a7148"; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 1800; i++) {
        g.fillStyle = ["#8a623c", "#a97f52", "#7d5836", "#b28a5c"][i % 4];
        g.beginPath(); g.arc(rand() * w, rand() * h, 1 + rand() * 4, 0, 7); g.fill();
      }
    }, 5, 5);
    var courtyard = new THREE.Mesh(new THREE.CircleGeometry(6.4, 36),
      new THREE.MeshStandardMaterial({ map: mudTex, roughness: 1 }));
    courtyard.rotation.x = -Math.PI / 2;
    courtyard.position.set(-0.4, 0.015, -3.4);
    courtyard.scale.set(1.15, 0.92, 1);
    courtyard.receiveShadow = true;
    group.add(courtyard);
  }
  return { group: group };
};

/* ---- Props.MudPath : ribbon along a curve ---- */
Props.MudPath = function (curve, width) {
  var pts = curve.getSpacedPoints(70);
  var pos = [], uv = [], idx = [];
  for (var i = 0; i < pts.length; i++) {
    var p = pts[i];
    var q = pts[Math.min(i + 1, pts.length - 1)], r = pts[Math.max(i - 1, 0)];
    var dx = q.x - r.x, dz = q.z - r.z, len = Math.hypot(dx, dz) || 1;
    var nx = -dz / len, nz = dx / len, wdt = width || 0.62;
    pos.push(p.x + nx * wdt, 0.03, p.z + nz * wdt, p.x - nx * wdt, 0.03, p.z - nz * wdt);
    uv.push(0, i * 0.35, 1, i * 0.35);
    if (i > 0) { var a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  var pathTex = canvasTex(128, 128, function (g, w, h) {
    g.fillStyle = "#8f6a42"; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 900; i++) {
      g.fillStyle = ["#7e5c38", "#9d774e", "#75522f"][i % 3];
      g.beginPath(); g.arc(rand() * w, rand() * h, 1 + rand() * 3.4, 0, 7); g.fill();
    }
    g.fillStyle = "rgba(90,64,36,.55)"; g.fillRect(0, 0, 7, h); g.fillRect(w - 7, 0, 7, h);
  }, 1, 1);
  var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: pathTex, roughness: 1 }));
  mesh.receiveShadow = true;
  var group = new THREE.Group();
  group.add(mesh);
  return { group: group, curve: curve };
};

/* ---- Props.PaddyField : water sheen + instanced rice tufts ---- */
Props.PaddyField = function (opts) {
  opts = opts || {};
  var group = new THREE.Group();
  var sheenMat = new THREE.MeshStandardMaterial({ color: 0xc4dcc4, roughness: 0.14, metalness: 0.25, transparent: true, opacity: 0.75 });
  (opts.sheen || []).forEach(function (s) {
    var m = new THREE.Mesh(new THREE.CircleGeometry(1, 26), sheenMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(s[0], 0.02, s[1]);
    m.scale.set(s[2], s[3], 1);
    group.add(m);
  });
  var tuft = new THREE.ConeGeometry(0.13, 0.62, 6);
  tuft.translate(0, 0.3, 0);
  var count = opts.count || 1500;
  var inst = new THREE.InstancedMesh(tuft, new THREE.MeshStandardMaterial({ roughness: 0.95 }), count);
  var dummy = new THREE.Object3D();
  var col = new THREE.Color();
  var area = opts.area || { x: 56, z: 46, cz: -2 };
  var placed = 0, guard = 0;
  while (placed < count && guard++ < 30000) {
    var x = (rand() - 0.5) * area.x, z = (rand() - 0.5) * area.z + area.cz;
    if (opts.exclude && opts.exclude(x, z)) continue;
    dummy.position.set(x, 0, z);
    dummy.rotation.set((rand() - 0.5) * 0.22, rand() * Math.PI, (rand() - 0.5) * 0.22);
    var s = 0.75 + rand() * 0.85;
    dummy.scale.set(s, s * (0.85 + rand() * 0.5), s);
    dummy.updateMatrix();
    inst.setMatrixAt(placed, dummy.matrix);
    col.setHSL(0.26 + rand() * 0.045, 0.52, 0.30 + rand() * 0.14);
    inst.setColorAt(placed, col);
    placed++;
  }
  inst.count = placed;
  group.add(inst);
  return { group: group };
};

/* ---- Props.Duck : one duck (used by Pond) ---- */
Props.Duck = function (bodyColor, headColor) {
  var g = new THREE.Group();
  var body = new THREE.Mesh(new THREE.SphereGeometry(0.30, 16, 12), mat(bodyColor, 0.9));
  body.scale.set(1.25, 0.82, 0.92);
  body.castShadow = true;
  g.add(body);
  var tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 8), mat(bodyColor, 0.9));
  tail.position.set(-0.36, 0.10, 0);
  tail.rotation.z = 1.15;
  g.add(tail);
  var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.30, 10), mat(headColor, 0.9));
  neck.position.set(0.30, 0.22, 0);
  neck.rotation.z = -0.35;
  g.add(neck);
  var head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), mat(headColor, 0.9));
  head.position.set(0.40, 0.40, 0);
  head.castShadow = true;
  g.add(head);
  var beak = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 8), mat(0xe89b2e, 0.7));
  beak.position.set(0.58, 0.37, 0);
  beak.rotation.z = -Math.PI / 2;
  beak.scale.set(1, 1, 0.55);
  g.add(beak);
  [-1, 1].forEach(function (sd) {
    var eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), mat(0x1a120a, 0.5));
    eye.position.set(0.47, 0.45, sd * 0.105);
    g.add(eye);
  });
  return { group: g };
};

/* ---- Props.Pond : water, mud rim, lilies, swimming ducks ---- */
Props.Pond = function (opts) {
  opts = opts || {};
  var radius = opts.radius || 3.1;
  var group = new THREE.Group();
  var pond = new THREE.Mesh(new THREE.CircleGeometry(radius, 34),
    new THREE.MeshStandardMaterial({ color: 0x4f8a8c, roughness: 0.1, metalness: 0.35 }));
  pond.rotation.x = -Math.PI / 2;
  pond.position.y = 0.045;
  pond.scale.set(1.12, 0.88, 1);
  pond.receiveShadow = true;
  group.add(pond);
  var rim = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.02, 0.24, 8, 36), mat(0x8a6844, 1));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.02;
  rim.scale.set(1.12, 0.88, 0.55);
  rim.receiveShadow = true;
  group.add(rim);
  var lilyMat = mat(0x3f7a3a, 0.8);
  for (var li = 0; li < 9; li++) {
    var lily = new THREE.Mesh(new THREE.CircleGeometry(0.22 + rand() * 0.2, 12), lilyMat);
    lily.rotation.x = -Math.PI / 2;
    var la = rand() * Math.PI * 2, lr = (0.7 + rand() * 1.9) * radius / 3.1;
    lily.position.set(Math.cos(la) * lr * 1.1, 0.065, Math.sin(la) * lr * 0.85);
    group.add(lily);
    if (li % 3 === 0) {
      var lotus = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 8), mat(0xe88bb0, 0.6));
      lotus.position.set(lily.position.x, 0.16, lily.position.z);
      group.add(lotus);
    }
  }
  var duckDefs = [
    { body: 0xf2ead8, head: 0x2e7a52, r: 1.55, sp: 0.16, ph: 0.0 },
    { body: 0xb08a5e, head: 0x8a6238, r: 2.05, sp: -0.12, ph: 2.4 },
    { body: 0xe6dcc4, head: 0x3a3a3a, r: 1.05, sp: 0.21, ph: 4.6 }
  ].slice(0, opts.ducks == null ? 3 : opts.ducks);
  var ducks = duckDefs.map(function (d) {
    var duck = Props.Duck(d.body, d.head);
    group.add(duck.group);
    return { g: duck.group, r: d.r * radius / 3.1, sp: d.sp, ph: d.ph };
  });
  return {
    group: group,
    update: function (amb) {
      ducks.forEach(function (d) {
        var a = amb * d.sp + d.ph;
        d.g.position.set(Math.cos(a) * d.r * 1.1, 0.10 + Math.sin(amb * 2.1 + d.ph * 3) * 0.022, Math.sin(a) * d.r * 0.85);
        var vx = -Math.sin(a) * Math.sign(d.sp), vz = Math.cos(a) * Math.sign(d.sp) * 0.8;
        d.g.rotation.y = Math.atan2(vx, vz) - Math.PI / 2 + Math.PI;
        d.g.rotation.z = Math.sin(amb * 1.7 + d.ph) * 0.05;
      });
    }
  };
};

/* ---- Props.MudHouse : mud walls, rusted tin roof, door, lantern, roof leak ---- */
Props.MudHouse = function () {
  var house = new THREE.Group();
  var bambooMat = mat(0xb99c5e, 0.85);
  var wallTex = canvasTex(256, 256, function (g, w, h) {
    g.fillStyle = "#a67c52"; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 1500; i++) {
      g.fillStyle = ["#97703f", "#b3895e", "#8a6438", "#bd9668"][i % 4];
      g.beginPath(); g.arc(rand() * w, rand() * h, 1 + rand() * 5, 0, 7); g.fill();
    }
    g.strokeStyle = "rgba(110,78,44,.5)"; g.lineWidth = 2;
    for (var y = 30; y < h; y += 42) { g.beginPath(); g.moveTo(0, y + rand() * 4); g.lineTo(w, y + rand() * 4); g.stroke(); }
    for (var s = 0; s < 260; s++) {
      g.strokeStyle = "rgba(214,178,110,.65)"; g.lineWidth = 1.2;
      var sx = rand() * w, sy = rand() * h;
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 6 - rand() * 12, sy + 3); g.stroke();
    }
  }, 2.2, 1.1);
  var wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 1 });
  var plinth = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.42, 3.9), mat(0x8a6844, 1));
  plinth.position.y = 0.21; plinth.receiveShadow = true; plinth.castShadow = true;
  house.add(plinth);
  var walls = new THREE.Mesh(new THREE.BoxGeometry(4.7, 2.25, 3.5), wallMat);
  walls.position.y = 0.42 + 1.125;
  walls.castShadow = true; walls.receiveShadow = true;
  house.add(walls);
  [-2.34, 2.34].forEach(function (gx) {
    var shape = new THREE.Shape();
    shape.moveTo(-1.75, 0); shape.lineTo(1.75, 0); shape.lineTo(0, 1.06); shape.closePath();
    var gable = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: false }), wallMat);
    gable.rotation.y = Math.PI / 2;
    gable.position.set(gx, 2.67, 0);
    gable.castShadow = true;
    house.add(gable);
  });
  var tinTex = canvasTex(256, 256, function (g, w, h) {
    g.fillStyle = "#9aa3a6"; g.fillRect(0, 0, w, h);
    for (var x = 0; x < w; x += 16) {
      var grad = g.createLinearGradient(x, 0, x + 16, 0);
      grad.addColorStop(0, "#7e888c"); grad.addColorStop(0.5, "#bcc4c6"); grad.addColorStop(1, "#7e888c");
      g.fillStyle = grad; g.fillRect(x, 0, 16, h);
    }
    for (var i = 0; i < 46; i++) {
      g.fillStyle = "rgba(150,84,44," + (0.14 + rand() * 0.3) + ")";
      g.fillRect(rand() * w, rand() * h, 3 + rand() * 7, 22 + rand() * 90);
    }
    g.fillStyle = "rgba(70,76,78,.6)"; g.fillRect(0, 0, w, 3); g.fillRect(0, h / 2, w, 3);
  }, 3, 1);
  var tinMat = new THREE.MeshStandardMaterial({ map: tinTex, roughness: 0.55, metalness: 0.55 });
  var roofAngle = Math.atan2(1.12, 2.15);
  [1, -1].forEach(function (sd) {
    var slab = new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.07, 2.62), tinMat);
    slab.position.set(0, 3.16, sd * 1.06);
    slab.rotation.x = -sd * roofAngle;
    slab.castShadow = true; slab.receiveShadow = true;
    house.add(slab);
  });
  var ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 5.6, 10), mat(0x848e91, 0.5, 0.6));
  ridge.rotation.z = Math.PI / 2;
  ridge.position.y = 3.76;
  ridge.castShadow = true;
  house.add(ridge);
  var leakHole = new THREE.Mesh(new THREE.CircleGeometry(0.17, 14), mat(0x3d2a18, 1));
  leakHole.position.set(1.55, 3.02, 1.52);
  leakHole.rotation.x = -Math.PI / 2 + roofAngle;
  house.add(leakHole);
  var leakRing = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.30, 14),
    new THREE.MeshStandardMaterial({ color: 0x9a5a30, roughness: 1, transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
  leakRing.position.copy(leakHole.position);
  leakRing.rotation.copy(leakHole.rotation);
  house.add(leakRing);
  [2.02, -2.02].forEach(function (pz) {
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 5.4, 8), bambooMat);
    pole.rotation.z = Math.PI / 2;
    pole.position.set(0, 2.60, pz);
    house.add(pole);
  });
  // door on a pivot (scene timeline opens it) + dark interior
  var doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.14, 2.06, 0.09), mat(0x6e4c2a, 0.9));
  doorFrame.position.set(0.1, 1.42, 1.74);
  house.add(doorFrame);
  var doorDark = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.9), mat(0x1c1108, 1));
  doorDark.position.set(0.1, 1.38, 1.795);
  house.add(doorDark);
  var doorPivot = new THREE.Group();
  doorPivot.position.set(-0.38, 0.42, 1.80);
  house.add(doorPivot);
  var doorTex = canvasTex(128, 256, function (g, w, h) {
    g.fillStyle = "#7a5636"; g.fillRect(0, 0, w, h);
    for (var x = 0; x < w; x += 26) {
      g.fillStyle = x % 52 ? "#835f3c" : "#6f4e2e"; g.fillRect(x, 0, 24, h);
      g.fillStyle = "rgba(40,24,10,.7)"; g.fillRect(x + 24, 0, 2, h);
    }
    g.fillStyle = "rgba(52,34,16,.85)"; g.fillRect(0, 26, w, 12); g.fillRect(0, h - 40, w, 12);
  }, 1, 1);
  var door = new THREE.Mesh(new THREE.BoxGeometry(0.94, 1.9, 0.055),
    new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.95 }));
  door.position.set(0.47, 0.95, 0);
  door.castShadow = true;
  doorPivot.add(door);
  // window with bamboo bars + warm interior glow
  var winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.06, 0.08), mat(0x6e4c2a, 0.9));
  winFrame.position.set(-1.55, 1.85, 1.73);
  house.add(winFrame);
  var winGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.92),
    new THREE.MeshStandardMaterial({ color: 0x54381c, emissive: 0xff9c3c, emissiveIntensity: 0.35, roughness: 1 }));
  winGlow.position.set(-1.55, 1.85, 1.778);
  house.add(winGlow);
  for (var wb = -1; wb <= 1; wb++) {
    var bar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.95, 7), bambooMat);
    bar.position.set(-1.55 + wb * 0.27, 1.85, 1.80);
    house.add(bar);
  }
  var step = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 0.62), mat(0x96754e, 1));
  step.position.set(0.1, 0.09, 2.12);
  step.receiveShadow = true; step.castShadow = true;
  house.add(step);
  // hanging lantern
  var lantern = new THREE.Group();
  lantern.position.set(1.85, 2.55, 1.95);
  var lampGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.24, 10),
    new THREE.MeshStandardMaterial({ color: 0xffc978, emissive: 0xffa63e, emissiveIntensity: 1.6, transparent: true, opacity: 0.92 }));
  lampGlass.position.y = -0.30;
  lantern.add(lampGlass);
  var lampTop = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.13, 10), mat(0x4a4a4a, 0.5, 0.6));
  lampTop.position.y = -0.12;
  lantern.add(lampTop);
  var lampWire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 5), mat(0x333333, 0.7));
  lampWire.position.y = 0.02;
  lantern.add(lampWire);
  var lampLight = new THREE.PointLight(0xffb45e, 5, 6.5, 1.8);
  lampLight.position.y = -0.3;
  lantern.add(lampLight);
  house.add(lantern);
  return {
    group: house, doorPivot: doorPivot, lantern: lantern,
    update: function (amb) {
      lantern.rotation.z = Math.sin(amb * 1.3) * 0.055;
      lampLight.intensity = 4.6 + Math.sin(amb * 9) * 0.5;
    }
  };
};

/* ---- Props.RichHouse : concrete house, veranda, glass windows, water tank ---- */
Props.RichHouse = function () {
  var house = new THREE.Group();
  var wallMat = mat(0xe9dcc0, 0.92);
  var trimMat = mat(0xb5533c, 0.85);
  var plinth = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.34, 4.0), mat(0x9a958c, 1));
  plinth.position.y = 0.17; plinth.castShadow = true; plinth.receiveShadow = true;
  house.add(plinth);
  var walls = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.85, 3.4), wallMat);
  walls.position.y = 0.34 + 1.425;
  walls.castShadow = true; walls.receiveShadow = true;
  house.add(walls);
  var band = new THREE.Mesh(new THREE.BoxGeometry(4.66, 0.16, 3.46), trimMat);
  band.position.y = 3.02;
  house.add(band);
  var roof = new THREE.Mesh(new THREE.BoxGeometry(5.15, 0.18, 3.95), mat(0x8d8a84, 0.95));
  roof.position.y = 3.28;
  roof.castShadow = true;
  house.add(roof);
  // parapet + rooftop water tank
  [[0, 1.92, 5.15, 0.12], [0, -1.92, 5.15, 0.12]].forEach(function (p) {
    var par = new THREE.Mesh(new THREE.BoxGeometry(p[2], 0.34, p[3]), wallMat);
    par.position.set(p[0], 3.52, p[1]);
    house.add(par);
  });
  [[-2.52], [2.52]].forEach(function (p) {
    var par = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 3.95), wallMat);
    par.position.set(p[0], 3.52, 0);
    house.add(par);
  });
  var tank = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.85, 18), mat(0x2e3438, 0.7));
  tank.position.set(-1.55, 3.80, -0.7);
  tank.castShadow = true;
  house.add(tank);
  var tankLid = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.09, 18), mat(0x22282c, 0.7));
  tankLid.position.set(-1.55, 4.26, -0.7);
  house.add(tankLid);
  // veranda: slab on columns, railing, steps
  var verandaRoof = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.13, 1.25), mat(0x9c978e, 0.95));
  verandaRoof.position.set(0, 2.62, 2.28);
  verandaRoof.castShadow = true;
  house.add(verandaRoof);
  [-2.25, -0.75, 0.75, 2.25].forEach(function (cx) {
    var col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 2.28, 12), mat(0xf2e8d2, 0.9));
    col.position.set(cx, 1.48, 2.80);
    col.castShadow = true;
    house.add(col);
  });
  var rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 4.5, 8), mat(0x5a5a5e, 0.5, 0.6));
  rail.rotation.z = Math.PI / 2;
  rail.position.set(0, 1.02, 2.80);
  house.add(rail);
  for (var rb = -8; rb <= 8; rb++) {
    if (Math.abs(rb) < 2) continue;
    var bal = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.68, 6), mat(0x5a5a5e, 0.5, 0.6));
    bal.position.set(rb * 0.27, 0.68, 2.80);
    house.add(bal);
  }
  [0, 1].forEach(function (si) {
    var step = new THREE.Mesh(new THREE.BoxGeometry(1.5 - si * 0.3, 0.17, 0.42), mat(0xa8a29a, 1));
    step.position.set(0, 0.085 + si * 0.17, 3.28 - si * 0.34);
    step.castShadow = true; step.receiveShadow = true;
    house.add(step);
  });
  // door + glass windows
  var door = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.05, 0.08), mat(0x5e3d22, 0.85));
  door.position.set(0, 1.37, 1.72);
  house.add(door);
  var knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 9, 8), mat(0xd8a83c, 0.35, 0.8));
  knob.position.set(0.36, 1.32, 1.79);
  house.add(knob);
  function windowUnit(x, y, z, rotY) {
    var wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = rotY || 0;
    var frame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.26, 0.09), mat(0xf6efdd, 0.85));
    wg.add(frame);
    var glass = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.12),
      new THREE.MeshStandardMaterial({ color: 0x7fb6c9, roughness: 0.12, metalness: 0.45, emissive: 0xffc978, emissiveIntensity: 0.18 }));
    glass.position.z = 0.055;
    wg.add(glass);
    var mullV = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.12, 0.03), mat(0xf6efdd, 0.85));
    mullV.position.z = 0.065;
    wg.add(mullV);
    var mullH = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.045, 0.03), mat(0xf6efdd, 0.85));
    mullH.position.z = 0.065;
    wg.add(mullH);
    house.add(wg);
  }
  windowUnit(-1.55, 1.95, 1.72);
  windowUnit(1.55, 1.95, 1.72);
  windowUnit(2.32, 1.95, 0, Math.PI / 2);
  windowUnit(-2.32, 1.95, -0.4, -Math.PI / 2);
  // AC unit on the front wall
  var ac = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.55, 0.28), mat(0xdcd8d0, 0.7));
  ac.position.set(1.55, 2.95, 1.82);
  ac.castShadow = true;
  house.add(ac);
  var acFan = new THREE.Mesh(new THREE.CircleGeometry(0.20, 18), mat(0x8a8a8a, 0.7));
  acFan.position.set(1.55, 2.95, 1.965);
  house.add(acFan);
  return { group: house };
};

/* ---- Props.ClayStove : clay stove, animated flame + steam, rice pot ---- */
Props.ClayStove = function () {
  var stove = new THREE.Group();
  var body = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.58, 0.52, 16), mat(0x9c6b42, 1));
  body.position.y = 0.26;
  body.castShadow = true; body.receiveShadow = true;
  stove.add(body);
  var top = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.11, 10, 20), mat(0x8a5c36, 1));
  top.rotation.x = Math.PI / 2;
  top.position.y = 0.54;
  top.castShadow = true;
  stove.add(top);
  var fireHole = new THREE.Mesh(new THREE.CircleGeometry(0.175, 16),
    new THREE.MeshStandardMaterial({ color: 0x2a1608, emissive: 0xff6a1e, emissiveIntensity: 0.5, roughness: 1 }));
  fireHole.position.set(0, 0.24, 0.545);
  stove.add(fireHole);
  for (var fw = 0; fw < 4; fw++) {
    var log = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.62, 7), mat(0x6e4a28, 1));
    log.position.set(0.66 + rand() * 0.14, 0.05 + (fw > 1 ? 0.085 : 0), 0.30 + (fw % 2) * 0.12);
    log.rotation.set(Math.PI / 2, 0, 0.12 + rand() * 0.15);
    log.castShadow = true;
    stove.add(log);
  }
  var flames = [];
  [[0.145, 0.42, 0xff7a26, 0.85], [0.10, 0.33, 0xffa63e, 0.95], [0.06, 0.23, 0xffd76e, 1]].forEach(function (f) {
    var flame = new THREE.Mesh(new THREE.ConeGeometry(f[0], f[1], 9),
      new THREE.MeshStandardMaterial({ color: f[2], emissive: f[2], emissiveIntensity: 2.2, transparent: true, opacity: f[3], roughness: 1 }));
    flame.position.set(0, 0.26, 0.50);
    flame.rotation.x = 0.18;
    stove.add(flame);
    flames.push(flame);
  });
  var fireLight = new THREE.PointLight(0xff8c3a, 6, 5.5, 1.9);
  fireLight.position.set(0, 0.55, 0.45);
  stove.add(fireLight);
  var cookPotPts = [[0.001, 0], [0.26, 0.01], [0.38, 0.16], [0.40, 0.34], [0.35, 0.46], [0.37, 0.50]]
    .map(function (p) { return new THREE.Vector2(p[0], p[1]); });
  var cookPot = new THREE.Mesh(new THREE.LatheGeometry(cookPotPts, 22), mat(0x4c4c52, 0.45, 0.75));
  cookPot.position.set(0, 0.52, 0);
  cookPot.castShadow = true;
  stove.add(cookPot);
  var riceTop = new THREE.Mesh(new THREE.CircleGeometry(0.335, 20), mat(0xf6efdd, 0.95));
  riceTop.rotation.x = -Math.PI / 2;
  riceTop.position.y = 0.985;
  stove.add(riceTop);
  var lid = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.36, 0.07, 20), mat(0x5a5a62, 0.4, 0.8));
  lid.position.set(0.30, 1.03, -0.18);
  lid.rotation.z = 0.42;
  lid.castShadow = true;
  stove.add(lid);
  var steam = [];
  for (var st = 0; st < 16; st++) {
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
    sp.userData.ph = st / 16;
    stove.add(sp);
    steam.push(sp);
  }
  return {
    group: stove,
    update: function (amb) {
      flames.forEach(function (f, i) {
        var fl = 1 + Math.sin(amb * 11 + i * 2.2) * 0.16 + Math.sin(amb * 23 + i) * 0.08;
        f.scale.set(fl, 1 + Math.sin(amb * 13 + i * 1.7) * 0.22, fl);
        f.rotation.z = Math.sin(amb * 7 + i * 2) * 0.10;
      });
      fireLight.intensity = 5.6 + Math.sin(amb * 12) * 1.1 + Math.sin(amb * 27) * 0.6;
      steam.forEach(function (sp) {
        var u = (amb * 0.13 + sp.userData.ph) % 1;
        sp.position.set(
          Math.sin(amb * 1.4 + sp.userData.ph * 9) * 0.10 * u + u * 0.22,
          1.08 + u * 1.55,
          Math.cos(amb * 1.1 + sp.userData.ph * 7) * 0.07 * u
        );
        var s = 0.28 + u * 0.95;
        sp.scale.set(s, s, 1);
        sp.material.opacity = Math.sin(u * Math.PI) * 0.30;
      });
    }
  };
};

/* ---- Props.PalmTree : leaning trunk, swaying crown ---- */
Props.PalmTree = function (opts) {
  opts = opts || {};
  var hgt = opts.height || 6.4, lean = opts.lean || 0.6;
  var g = new THREE.Group();
  var trunkMat = mat(0x8a7355, 1);
  var segs = 7, px = 0, py = 0;
  for (var i = 0; i < segs; i++) {
    var segH = hgt / segs;
    var segMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.13 - i * 0.008, 0.16 - i * 0.008, segH + 0.06, 8), trunkMat);
    px += lean * (i / segs) * 0.55;
    segMesh.position.set(px, py + segH / 2, 0);
    segMesh.rotation.z = -lean * 0.16;
    segMesh.castShadow = true;
    g.add(segMesh);
    py += segH;
  }
  var crown = new THREE.Group();
  crown.position.set(px + lean * 0.35, py + 0.05, 0);
  g.add(crown);
  var frondMat = mat(0x4a7d33, 0.9), frondMat2 = mat(0x5d9040, 0.9);
  for (var f = 0; f < 11; f++) {
    var frond = new THREE.Mesh(new THREE.ConeGeometry(0.21, 2.9, 5), f % 2 ? frondMat : frondMat2);
    frond.scale.set(1, 1, 0.14);
    var holder = new THREE.Group();
    holder.rotation.y = (f / 11) * Math.PI * 2 + rand() * 0.3;
    frond.position.set(1.18, 0.30, 0);
    frond.rotation.z = -2.08 - rand() * 0.38;
    frond.castShadow = true;
    holder.add(frond);
    crown.add(holder);
  }
  for (var cn = 0; cn < 5; cn++) {
    var nut = new THREE.Mesh(new THREE.SphereGeometry(0.13, 9, 8), mat(0x7a5c2e, 0.9));
    nut.position.set((rand() - 0.5) * 0.4, -0.22, (rand() - 0.5) * 0.4);
    crown.add(nut);
  }
  var phase = rand() * 6;
  return {
    group: g, crown: crown,
    update: function (amb) {
      crown.rotation.z = Math.sin(amb * 0.9 + phase) * 0.028;
      crown.rotation.x = Math.cos(amb * 0.7 + phase) * 0.02;
    }
  };
};

/* ---- Props.MangoTree : trunk, branches, canopy blobs, fruit ---- */
Props.MangoTree = function (opts) {
  opts = opts || {};
  var g = new THREE.Group();
  var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 2.1, 9), mat(0x5e4630, 1));
  trunk.position.y = 1.05;
  trunk.castShadow = true;
  g.add(trunk);
  [[0.7, 2.3, 0.2, 0.8], [-0.65, 2.4, -0.15, -0.75], [0.1, 2.6, 0.55, 0.2]].forEach(function (b) {
    var branch = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.17, 1.5, 8), mat(0x5e4630, 1));
    branch.position.set(b[0] * 0.6, b[1], b[2] * 0.6);
    branch.rotation.z = b[3];
    branch.castShadow = true;
    g.add(branch);
  });
  var canopyMat = mat(0x3d6b2e, 0.95), canopyMat2 = mat(0x4c7d38, 0.95);
  [[0, 3.6, 0, 1.85], [1.25, 3.15, 0.4, 1.3], [-1.25, 3.25, -0.3, 1.35],
   [0.4, 3.2, 1.1, 1.2], [-0.5, 3.35, -1.05, 1.15], [0.2, 4.35, 0.1, 1.25]].forEach(function (c, i) {
    var blob = new THREE.Mesh(new THREE.SphereGeometry(c[3], 14, 11), i % 2 ? canopyMat : canopyMat2);
    blob.position.set(c[0], c[1], c[2]);
    blob.scale.y = 0.78;
    blob.castShadow = true;
    g.add(blob);
  });
  for (var mf = 0; mf < 16; mf++) {
    var fruit = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), mat(mf % 3 ? 0xe8a83c : 0x9ab84e, 0.7));
    var fa = rand() * Math.PI * 2;
    fruit.position.set(Math.cos(fa) * (1.1 + rand() * 0.9), 2.7 + rand() * 1.1, Math.sin(fa) * (1.1 + rand() * 0.9));
    g.add(fruit);
  }
  if (opts.scale) g.scale.setScalar(opts.scale);
  return { group: g };
};

/* ---- Props.FarScenery : hazy tree line + distant houses ---- */
Props.FarScenery = function () {
  var group = new THREE.Group();
  var farMat = mat(0x55703e, 1);
  for (var ft = 0; ft < 26; ft++) {
    var ang = (ft / 26) * Math.PI * 2 + rand() * 0.2;
    if (Math.sin(ang) > 0.55) continue;
    var fr = 34 + rand() * 14;
    var blob = new THREE.Mesh(new THREE.SphereGeometry(3 + rand() * 3.4, 10, 8), farMat);
    blob.position.set(Math.cos(ang) * fr, 2.4 + rand() * 1.6, Math.sin(ang) * fr - 6);
    blob.scale.y = 0.72;
    group.add(blob);
  }
  [[-19, -17, 0.4], [18, -19, -0.3], [-26, -6, 0.9]].forEach(function (fh) {
    var hg = new THREE.Group();
    hg.position.set(fh[0], 0, fh[1]);
    hg.rotation.y = fh[2];
    var hw = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 3.2), mat(0xa8845e, 1));
    hw.position.y = 1.1;
    hg.add(hw);
    var hr = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.5, 4), mat(0x8d9294, 0.7, 0.3));
    hr.position.y = 2.95;
    hr.rotation.y = Math.PI / 4;
    hr.scale.set(1.15, 1, 0.85);
    hg.add(hr);
    group.add(hg);
  });
  return { group: group };
};

/* ---- Props.BambooFence : instanced poles + rails along runs ---- */
Props.BambooFence = function (runs) {
  var group = new THREE.Group();
  var bambooMat = mat(0xb99c5e, 0.85);
  var positions = [];
  runs.forEach(function (run) {
    var dx = run.to[0] - run.from[0], dz = run.to[1] - run.from[1];
    var len = Math.hypot(dx, dz), n = Math.floor(len / 0.24);
    for (var i = 0; i <= n; i++) positions.push([run.from[0] + dx * i / n, run.from[1] + dz * i / n]);
    [0.45, 0.95].forEach(function (ry) {
      var rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, len, 7), bambooMat);
      rail.position.set((run.from[0] + run.to[0]) / 2, ry, (run.from[1] + run.to[1]) / 2);
      rail.rotation.z = Math.PI / 2;
      rail.rotation.y = -Math.atan2(dz, dx);
      rail.castShadow = true;
      group.add(rail);
    });
  });
  var inst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.04, 1.25, 7), mat(0xa8894e, 0.95), positions.length);
  var dummy = new THREE.Object3D();
  positions.forEach(function (p, i) {
    dummy.position.set(p[0], 0.6 + (rand() - 0.5) * 0.08, p[1]);
    dummy.rotation.set((rand() - 0.5) * 0.06, 0, (rand() - 0.5) * 0.06);
    dummy.scale.set(1, 0.92 + rand() * 0.18, 1);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  });
  inst.castShadow = true;
  group.add(inst);
  return { group: group };
};

/* ---- Props.Clothesline : sagging rope + waving cloth pieces ---- */
Props.Clothesline = function (a, b, defs) {
  var group = new THREE.Group();
  var bambooMat = mat(0xb99c5e, 0.85);
  [a, b].forEach(function (end) {
    if (end.pole === false) return;
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, end.y + 0.1, 8), bambooMat);
    pole.position.set(end.x, (end.y + 0.1) / 2, end.z);
    pole.castShadow = true;
    group.add(pole);
  });
  var mid = a.clone().add(b).multiplyScalar(0.5); mid.y -= 0.34;
  var curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  var rope = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.014, 5), mat(0x6b5636, 1));
  group.add(rope);
  var clothDefs = defs || [
    { u: 0.16, w: 1.15, h: 1.35, color: 0xc93b4e, stripe: 0xf2c14e },
    { u: 0.38, w: 0.72, h: 0.85, color: 0xe8e2d2, stripe: 0x7a9bb5 },
    { u: 0.55, w: 0.95, h: 1.1, color: 0x2e7f86, stripe: 0xf2c14e },
    { u: 0.74, w: 0.62, h: 0.78, color: 0xe08a3c, stripe: 0xfff0d8 },
    { u: 0.89, w: 0.8, h: 0.95, color: 0x5d7fa8, stripe: 0xd8e4f0 }
  ];
  var pieces = [];
  clothDefs.forEach(function (def) {
    var tex = canvasTex(96, 128, function (g, w, h) {
      g.fillStyle = "#" + def.color.toString(16).padStart(6, "0");
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#" + def.stripe.toString(16).padStart(6, "0");
      g.fillRect(0, h - 16, w, 7);
      g.fillRect(0, h - 30, w, 3);
      g.globalAlpha = 0.25;
      for (var i = 0; i < 7; i++) g.fillRect(i * 15, 0, 3, h);
      g.globalAlpha = 1;
    }, 1, 1);
    var geo = new THREE.PlaneGeometry(def.w, def.h, 8, 6);
    var cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.95 }));
    var p = curve.getPoint(def.u);
    cloth.position.set(p.x, p.y - def.h / 2 + 0.02, p.z);
    var tangent = curve.getTangent(def.u);
    cloth.rotation.y = Math.atan2(tangent.x, tangent.z) + Math.PI / 2;
    cloth.castShadow = true;
    cloth.userData.base = geo.attributes.position.array.slice();
    cloth.userData.phase = rand() * 6;
    group.add(cloth);
    pieces.push(cloth);
    simCloth(cloth, 2.4);
  });
  return {
    group: group,
    update: function () {}
  };
};

/* ---- Props.ClayPot : lathe-turned earthen pot ---- */
Props.ClayPot = function (opts) {
  opts = opts || {};
  var pts = [[0.001, 0], [0.20, 0.01], [0.34, 0.14], [0.40, 0.34], [0.36, 0.55],
             [0.24, 0.70], [0.20, 0.80], [0.26, 0.88], [0.27, 0.94]]
    .map(function (p) { return new THREE.Vector2(p[0], p[1]); });
  var pot = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), mat(opts.color || 0xa85f38, 0.92));
  pot.scale.setScalar(opts.scale || 1);
  pot.castShadow = true; pot.receiveShadow = true;
  var group = new THREE.Group();
  group.add(pot);
  return { group: group };
};

/* ---- Props.Bucket : plastic bucket with handle and water ---- */
Props.Bucket = function (opts) {
  opts = opts || {};
  var group = new THREE.Group();
  var color = opts.color || 0x2e7f86;
  var body = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.23, 0.46, 20, 1, true),
    new THREE.MeshStandardMaterial({ color: color, roughness: 0.55, side: THREE.DoubleSide }));
  body.position.y = 0.23;
  body.castShadow = true;
  group.add(body);
  var bottom = new THREE.Mesh(new THREE.CircleGeometry(0.23, 20), mat(color, 0.55));
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = 0.012;
  group.add(bottom);
  var rim = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.028, 8, 24), mat(color, 0.5));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.46;
  group.add(rim);
  var water = new THREE.Mesh(new THREE.CircleGeometry(0.27, 20),
    new THREE.MeshStandardMaterial({ color: 0x6fa8b5, roughness: 0.08, metalness: 0.35 }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.40;
  group.add(water);
  var handle = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.02, 7, 22, Math.PI), mat(0x3a3f44, 0.5, 0.6));
  handle.position.y = 0.46;
  handle.rotation.z = 0.35;
  group.add(handle);
  if (opts.scale) group.scale.setScalar(opts.scale);
  return { group: group };
};

/* ---- Props.Motorcycle : wheels, tank, seat, handlebar, headlight ---- */
Props.Motorcycle = function (opts) {
  opts = opts || {};
  var group = new THREE.Group();
  var paint = mat(opts.color || 0xb02a30, 0.35, 0.35);
  var black = mat(0x232326, 0.8);
  var chrome = mat(0xc9ced2, 0.3, 0.85);
  function wheel(x) {
    var w = new THREE.Group();
    w.position.set(x, 0.34, 0);
    var tire = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.075, 10, 26), black);
    tire.castShadow = true;
    w.add(tire);
    var hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.09, 12), chrome);
    hub.rotation.x = Math.PI / 2;
    w.add(hub);
    for (var s = 0; s < 6; s++) {
      var spoke = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.022, 0.022), chrome);
      spoke.rotation.z = s * Math.PI / 6;
      w.add(spoke);
    }
    group.add(w);
    return w;
  }
  wheel(0.66);
  wheel(-0.66);
  var engine = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.30), mat(0x6a6e72, 0.45, 0.7));
  engine.position.set(-0.02, 0.40, 0);
  engine.castShadow = true;
  group.add(engine);
  group.add(Utils.tube(new THREE.Vector3(-0.66, 0.34, 0), new THREE.Vector3(-0.18, 0.78, 0), 0.035, paint));
  group.add(Utils.tube(new THREE.Vector3(-0.10, 0.52, 0), new THREE.Vector3(0.44, 0.92, 0), 0.04, paint));
  group.add(Utils.tube(new THREE.Vector3(0.66, 0.34, 0.05), new THREE.Vector3(0.46, 1.00, 0.05), 0.032, chrome));
  group.add(Utils.tube(new THREE.Vector3(0.66, 0.34, -0.05), new THREE.Vector3(0.46, 1.00, -0.05), 0.032, chrome));
  var tank = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 13), paint);
  tank.position.set(0.14, 0.82, 0);
  tank.scale.set(1.55, 0.78, 0.78);
  tank.castShadow = true;
  group.add(tank);
  var seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.10, 0.27), black);
  seat.position.set(-0.36, 0.84, 0);
  seat.castShadow = true;
  group.add(seat);
  var sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.26, 0.30), paint);
  sidePanel.position.set(-0.34, 0.62, 0);
  group.add(sidePanel);
  var handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 8), chrome);
  handlebar.rotation.x = Math.PI / 2;
  handlebar.position.set(0.42, 1.06, 0);
  group.add(handlebar);
  [-1, 1].forEach(function (sd) {
    var grip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 8), black);
    grip.rotation.x = Math.PI / 2;
    grip.position.set(0.42, 1.06, sd * 0.30);
    group.add(grip);
    var mirrorStem = Utils.tube(new THREE.Vector3(0.42, 1.06, sd * 0.22), new THREE.Vector3(0.38, 1.28, sd * 0.34), 0.014, chrome);
    group.add(mirrorStem);
    var mirror = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), chrome);
    mirror.position.set(0.38, 1.30, sd * 0.35);
    mirror.rotation.y = -Math.PI / 2 + sd * 0.3;
    group.add(mirror);
  });
  var headlight = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.13, 14), chrome);
  headlight.rotation.z = Math.PI / 2;
  headlight.position.set(0.56, 0.94, 0);
  group.add(headlight);
  var lampFace = new THREE.Mesh(new THREE.CircleGeometry(0.095, 14),
    new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xffd98a, emissiveIntensity: 0.7, roughness: 0.3 }));
  lampFace.position.set(0.63, 0.94, 0);
  lampFace.rotation.y = Math.PI / 2;
  group.add(lampFace);
  var exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.72, 10), chrome);
  exhaust.rotation.z = Math.PI / 2 - 0.08;
  exhaust.position.set(-0.38, 0.30, 0.19);
  group.add(exhaust);
  var rearFender = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.045, 7, 16, Math.PI * 0.7), paint);
  rearFender.position.set(-0.66, 0.34, 0);
  rearFender.rotation.z = Math.PI * 0.45;
  group.add(rearFender);
  var frontFender = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.045, 7, 16, Math.PI * 0.6), paint);
  frontFender.position.set(0.66, 0.34, 0);
  frontFender.rotation.z = Math.PI * 0.35;
  group.add(frontFender);
  group.add(Utils.tube(new THREE.Vector3(-0.05, 0.30, 0.10), new THREE.Vector3(-0.22, 0.02, 0.34), 0.022, black));
  if (opts.scale) group.scale.setScalar(opts.scale);
  return { group: group };
};

/* ---- Props.RicePlate : steel plate, rice mound, alu bharta, chili ---- */
Props.RicePlate = function () {
  var plate = new THREE.Group();
  var dish = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.13, 0.045, 20), mat(0xd8dde0, 0.35, 0.7));
  dish.castShadow = true;
  plate.add(dish);
  var rice = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 11), mat(0xf8f1de, 0.95));
  rice.position.y = 0.035;
  rice.scale.y = 0.5;
  plate.add(rice);
  var bharta = new THREE.Mesh(new THREE.SphereGeometry(0.065, 11, 9), mat(0xd8a84e, 0.9));
  bharta.position.set(0.11, 0.05, 0.07);
  bharta.scale.y = 0.62;
  plate.add(bharta);
  var chili = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.11, 7), mat(0x3f8a3a, 0.8));
  chili.position.set(-0.1, 0.07, -0.05);
  chili.rotation.z = 1.2;
  plate.add(chili);
  return { group: plate };
};

/* ---- Props.Spoon : wooden stirring spoon (attaches to a hand) ---- */
Props.Spoon = function () {
  var spoon = new THREE.Group();
  var handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.52, 7), mat(0x8a6238, 0.9));
  handle.position.y = -0.2;
  spoon.add(handle);
  var head = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), mat(0x9a7040, 0.9));
  head.position.y = -0.48;
  head.scale.set(1, 0.45, 1.35);
  spoon.add(head);
  return { group: spoon };
};

/* ---- Props.Birds : V-formation flock crossing the sky ---- */
Props.Birds = function (opts) {
  opts = opts || {};
  var flock = new THREE.Group();
  var birds = [];
  var birdMat = new THREE.MeshBasicMaterial({ color: 0x3a3f4a, side: THREE.DoubleSide });
  var count = opts.count || 7;
  for (var bd = 0; bd < count; bd++) {
    var bird = new THREE.Group();
    var wingGeo = new THREE.PlaneGeometry(0.85, 0.26);
    wingGeo.translate(0.42, 0, 0);
    var wl = new THREE.Mesh(wingGeo, birdMat);
    var wr = new THREE.Mesh(wingGeo, birdMat);
    wr.rotation.y = Math.PI;
    bird.add(wl); bird.add(wr);
    var row = Math.ceil(bd / 2), side = bd === 0 ? 0 : (bd % 2 ? 1 : -1);
    bird.position.set(-row * 1.15, -row * 0.14, side * row * 1.05);
    bird.userData = { wl: wl, wr: wr, ph: bd * 0.7 };
    flock.add(bird);
    birds.push(bird);
  }
  var span = opts.span || 68, height = opts.height || 13.2, depth = opts.depth == null ? -19 : opts.depth;
  return {
    group: flock,
    update: function (amb) {
      var u = (amb % 30) / 30;
      flock.position.set(lerp(-span / 2, span / 2, u), height + Math.sin(amb * 0.5) * 0.9, depth - Math.sin(u * Math.PI) * 3);
      flock.rotation.y = Math.PI / 2;
      birds.forEach(function (b) {
        var flap = Math.sin(amb * 8.5 + b.userData.ph) * 0.6;
        b.userData.wl.rotation.set(-1.25, 0, flap);
        b.userData.wr.rotation.set(-1.25, Math.PI, -flap);
      });
    }
  };
};

/* ---- Props.DustMotes : drifting specks in the morning light ---- */
Props.DustMotes = function () {
  var n = 90, posArr = new Float32Array(n * 3);
  for (var i = 0; i < n; i++) {
    posArr[i * 3] = (rand() - 0.5) * 16;
    posArr[i * 3 + 1] = 0.4 + rand() * 3.2;
    posArr[i * 3 + 2] = -6 + rand() * 10;
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
  var pts = new THREE.Points(geo, new THREE.PointsMaterial({
    map: softTex, color: 0xffe2ae, size: 0.09, transparent: true, opacity: 0.55,
    depthWrite: false, blending: THREE.AdditiveBlending
  }));
  return {
    group: pts,
    update: function (amb) {
      pts.rotation.y = amb * 0.008;
      pts.position.y = Math.sin(amb * 0.4) * 0.12;
    }
  };
};

/* ---- Props.DripPot : pot under the leaking eave, droplet + ripples ---- */
Props.DripPot = function () {
  var group = new THREE.Group();
  var pot = Props.ClayPot({ scale: 0.78, color: 0x9a5632 });
  group.add(pot.group);
  var water = new THREE.Mesh(new THREE.CircleGeometry(0.185, 18),
    new THREE.MeshStandardMaterial({ color: 0x5d8a8c, roughness: 0.08, metalness: 0.4 }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.66;
  group.add(water);
  var ripples = [];
  for (var rp = 0; rp < 3; rp++) {
    var ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.0, 26),
      new THREE.MeshBasicMaterial({ color: 0xeaf6f2, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.675;
    ring.scale.setScalar(0.02);
    group.add(ring);
    ripples.push(ring);
  }
  var droplet = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xbfe0e8, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.92 }));
  droplet.scale.set(0.75, 1.7, 0.75);
  droplet.visible = false;
  group.add(droplet);
  return {
    group: group,
    // timeline-driven: drops fall at the given scene times from eave height
    updateDrops: function (t, dropTimes, fromY, fromZ) {
      droplet.visible = false;
      ripples.forEach(function (r) { r.material.opacity = 0; });
      dropTimes.forEach(function (dropT) {
        var fallU = (t - dropT) / 0.55;
        if (fallU >= 0 && fallU <= 1) {
          droplet.visible = true;
          droplet.position.set(0, lerp(fromY, 0.70, fallU * fallU), lerp(fromZ, 0, fallU));
          droplet.scale.set(0.75, 1.7 + fallU * 0.9, 0.75);
        }
        var landT = dropT + 0.55;
        ripples.forEach(function (ring, ri) {
          var ru = (t - landT - ri * 0.30) / 1.15;
          if (ru >= 0 && ru <= 1) {
            ring.scale.setScalar(0.03 + ru * 0.145);
            ring.material.opacity = Math.max(ring.material.opacity, (1 - ru) * 0.85);
          }
        });
      });
    }
  };
};

