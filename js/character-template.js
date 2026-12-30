"use strict";
/* ================= 3. CharacterTemplate =================
   One reusable template. A character is only config values:
     palette : skin, hairColor, topColor, sleeveColor, bottomColor, hemColor, legColor
     body    : height (overall scale), build (width factor), belly
     outfit  : "sari" | "dress" | "shirt-lungi" | "panjabi" | "shirt-pant" | "school-uniform"
     hair    : "bun" | "braid" | "short" | "balding" | "styled" | "grey"
     accessories: beard / greyBeard, glasses, gamcha, bangles, hairClip,
                  phone, book, nosePin, bindi, shoes
   Returns rig refs { group, torso, head, headInner, mouth, lips, eyes, brows,
   armL/armR {sh,el,hand}, legL, legR, skirt, hem, braid, contactShadow }
   for the Pose API. Never adds itself to a scene.                          */
var CharacterTemplate = (function () {
  function shade(color, f) {
    var c = new THREE.Color(color);
    if (f < 1) c.multiplyScalar(f);
    else c.lerp(new THREE.Color(0xffffff), Math.min(0.55, f - 1));
    return c;
  }
  // tapered limb segment hanging from y0 down to y1
  function limb(parent, r0, r1, y0, y1, material) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, y0 - y1, 16, 1, true), material);
    m.position.y = (y0 + y1) / 2; m.castShadow = true; parent.add(m); return m;
  }
  // flat cloth strip bent by fn(u, v) -> [x, y, z]
  function ribbon(parent, material, su, sv, fn) {
    var geo = new THREE.PlaneGeometry(1, 1, su, sv), p = geo.attributes.position;
    for (var i = 0; i < p.count; i++) { var q = fn(p.getX(i) + 0.5, p.getY(i) + 0.5); p.setXYZ(i, q[0], q[1], q[2]); }
    geo.computeVertexNormals();
    var mm = material.clone(); mm.side = THREE.DoubleSide;
    var m = new THREE.Mesh(geo, mm); m.castShadow = true; parent.add(m); return m;
  }
  function create(cfg) {
    var g = new THREE.Group();
    var build = cfg.build || 1;
    var female = cfg.outfit === "sari" || cfg.outfit === "dress";
    var child = (cfg.height || 1) < 0.85;
    var skinBase = new THREE.Color(cfg.skin);
    var skin = new THREE.MeshStandardMaterial({ color: cfg.skin, roughness: 0.58, emissive: shade(cfg.skin, 0.72), emissiveIntensity: 0.16 });
    var skinLight = new THREE.MeshStandardMaterial({ color: shade(cfg.skin, 1.16), roughness: 0.6, emissive: shade(cfg.skin, 0.72), emissiveIntensity: 0.13 });
    var skinDark = mat(shade(cfg.skin, 0.78), 0.7);
    var hairColor = cfg.hair === "grey" ? 0xb8b4ac : (cfg.hairColor || 0x241610);
    var hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.72, emissive: shade(hairColor, 0.65), emissiveIntensity: 0.12 });
    var hairMat2 = hairMat;
    var hairMat3 = hairMat;
    var c = { group: g, cfg: cfg, eyes: [], brows: [] };

    function add(parent, mesh, x, y, z, sx, sy, sz, rx, ry, rz, shadow) {
      mesh.position.set(x || 0, y || 0, z || 0);
      if (sx != null) mesh.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz);
      mesh.rotation.set(rx || 0, ry || 0, rz || 0);
      if (shadow) mesh.castShadow = true;
      parent.add(mesh);
      return mesh;
    }
    function sph(parent, r, material, x, y, z, sx, sy, sz, shadow) {
      var seg = r < 0.05 ? 10 : (r < 0.10 ? 14 : 20);
      return add(parent, new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg - 4)), material), x, y, z, sx, sy, sz, 0, 0, 0, shadow);
    }
    function cap(parent, r, len, material, x, y, z, rx, ry, rz, shadow) {
      return add(parent, new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 5, 12), material), x, y, z, null, null, null, rx, ry, rz, shadow);
    }
    function box(parent, w, h, d, material, x, y, z, rx, ry, rz, shadow) {
      return add(parent, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material), x, y, z, null, null, null, rx, ry, rz, shadow);
    }
    function cyl(parent, r1, r2, h, material, x, y, z, rx, ry, rz, open, shadow) {
      return add(parent, new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 18, 1, !!open), material), x, y, z, null, null, null, rx, ry, rz, shadow);
    }
    function tor(parent, r, tube, material, x, y, z, rx, ry, rz) {
      return add(parent, new THREE.Mesh(new THREE.TorusGeometry(r, tube, 9, 28), material), x, y, z, null, null, null, rx, ry, rz, false);
    }
    function clothMat(color, tex) {
      var m = new THREE.MeshStandardMaterial({ color: tex ? 0xffffff : color, map: tex || null, roughness: 0.88, emissive: shade(color, 0.7), emissiveIntensity: 0.07 });
      return m;
    }
    function patternTex(kind, base, accent, accent2) {
      return canvasTex(160, 160, function (ctx, w, h) {
        ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
        if (kind === "sari") {
          ctx.fillStyle = accent;
          for (var y = 12; y < h; y += 32) for (var x = ((y / 32) % 2) * 16 + 8; x < w; x += 32) {
            ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill();
            ctx.beginPath(); ctx.arc(x + 8, y + 8, 1.6, 0, 7); ctx.fill();
          }
          ctx.strokeStyle = accent2; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.4;
          for (var d = -h; d < w; d += 26) { ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d + h, h); ctx.stroke(); }
          ctx.globalAlpha = 1;
        } else if (kind === "dots") {
          ctx.fillStyle = accent;
          for (var y2 = 14; y2 < h; y2 += 34) for (var x2 = ((y2 / 34) % 2) * 17 + 9; x2 < w; x2 += 34) {
            ctx.beginPath(); ctx.arc(x2, y2, 4.4, 0, 7); ctx.fill();
          }
          ctx.fillStyle = accent2;
          for (var y3 = 30; y3 < h; y3 += 34) for (var x3 = 20; x3 < w; x3 += 34) {
            ctx.beginPath(); ctx.arc(x3, y3, 2, 0, 7); ctx.fill();
          }
        } else if (kind === "stripes") {
          ctx.globalAlpha = 0.20; ctx.fillStyle = accent;
          for (var sx = 0; sx < w; sx += 18) ctx.fillRect(sx, 0, 5, h);
          ctx.globalAlpha = 0.12; ctx.fillStyle = accent2;
          for (var sy = 0; sy < h; sy += 22) ctx.fillRect(0, sy, w, 3);
          ctx.globalAlpha = 1;
        } else if (kind === "weave") {
          ctx.globalAlpha = 0.16; ctx.fillStyle = accent;
          for (var wx = 0; wx < w; wx += 8) ctx.fillRect(wx, 0, 2, h);
          for (var wy = 0; wy < h; wy += 8) ctx.fillRect(0, wy, w, 2);
          ctx.globalAlpha = 1;
        }
      }, 3, 2);
    }
    function hexCss(n) { return "#" + ("000000" + n.toString(16)).slice(-6); }

    /* soft contact shadow so the character sits on the ground */
    var contact = new THREE.Mesh(new THREE.CircleGeometry(0.42 * build, 26),
      new THREE.MeshBasicMaterial({ color: 0x2a1808, transparent: true, opacity: 0.30, depthWrite: false }));
    contact.rotation.x = -Math.PI / 2;
    contact.position.y = 0.012;
    contact.scale.set(1.15, 0.82, 1);
    contact.renderOrder = 1;
    g.add(contact);
    c.contactShadow = contact;

    /* ---- legs: thigh, knee, shin, ankle, foot / sandal / shoe ---- */
    function makeLeg(side) {
      var hip = new THREE.Group();
      hip.position.set(side * 0.115 * build, 0.92, 0);
      var legMat = cfg.legColor ? clothMat(cfg.legColor) : skin;
      var thighMat = legMat, shinMat = legMat;
      if (cfg.outfit === "shirt-pant") { thighMat = shinMat = clothMat(cfg.bottomColor); }
      if (cfg.outfit === "school-uniform") { thighMat = clothMat(cfg.bottomColor); shinMat = skin; }
      if (cfg.outfit === "panjabi") { thighMat = shinMat = clothMat(cfg.legColor || 0xf0ead8); }
      var thighR = cfg.outfit === "shirt-pant" || cfg.outfit === "panjabi" ? 0.088 : 0.078;
      limb(hip, thighR * 1.12, thighR * 0.78, 0, -0.44, thighMat);
      sph(hip, thighR * 0.78, thighMat, 0, -0.44, 0, 1, 1, 1, true); // knee
      var shinR = cfg.outfit === "shirt-pant" || cfg.outfit === "panjabi" ? 0.068 : 0.056;
      limb(hip, thighR * 0.78, shinR * 0.72, -0.44, -0.82, shinMat);
      sph(hip, 0.045, cfg.outfit === "school-uniform" ? mat(0xf2efe6, 0.9) : skin, 0, -0.815, 0, 0.9, 0.8, 0.9);
      if (cfg.outfit === "school-uniform") {
        cyl(hip, 0.062, 0.058, 0.20, mat(0xf2efe6, 0.92), 0, -0.74, 0);
        tor(hip, 0.060, 0.011, mat(0xb02a3c, 0.85), 0, -0.665, 0, Math.PI / 2);
        cyl(hip, 0.098, 0.104, 0.055, clothMat(shade(cfg.bottomColor, 0.82).getHex()), 0, -0.405, 0); // shorts hem
      }
      if (cfg.outfit === "shirt-pant") tor(hip, 0.070, 0.014, clothMat(shade(cfg.bottomColor, 0.8).getHex()), 0, -0.795, 0, Math.PI / 2);
      /* foot */
      var footG = new THREE.Group();
      footG.position.set(0, -0.885, 0.02);
      hip.add(footG);
      if (cfg.shoes) {
        var shoeCol = cfg.outfit === "school-uniform" ? 0x23202a : 0x4a3220;
        sph(footG, 0.085, mat(shoeCol, 0.45, 0.08), 0, -0.012, 0.045, 0.62, 0.34, 1.55, true); // sole+body
        sph(footG, 0.072, mat(shade(shoeCol, 1.25).getHex(), 0.4), 0, 0.018, 0.055, 0.66, 0.52, 1.28, true); // upper
        sph(footG, 0.055, mat(shoeCol, 0.35), 0, 0.012, 0.145, 0.78, 0.5, 0.8); // toe cap
        box(footG, 0.075, 0.016, 0.05, mat(0xe8e2d2, 0.8), 0, 0.045, 0.045, -0.25); // laces
      } else {
        sph(footG, 0.075, skin, 0, -0.005, 0.045, 0.60, 0.38, 1.5, true); // bare foot
        for (var ti = 0; ti < 4; ti++) {
          sph(footG, 0.020 - ti * 0.0025, skinLight, -0.033 + ti * 0.022, -0.018, 0.152 - Math.abs(ti - 1.5) * 0.008, 0.9, 0.75, 1.1);
        }
        var sandalCol = cfg.outfit === "dress" ? 0xe84e7a : 0x7a4a28;
        sph(footG, 0.082, mat(sandalCol, 0.85), 0, -0.030, 0.045, 0.66, 0.20, 1.62); // sandal sole
        tor(footG, 0.048, 0.011, mat(sandalCol, 0.8), 0, 0.012, 0.085, Math.PI / 2.4);
        cap(footG, 0.009, 0.055, mat(sandalCol, 0.8), 0, 0.018, 0.075, 0.9, 0, 0);
      }
      var knee = new THREE.Group();
      hip.children.slice().forEach(function (o) {
        if (o.position.y < -0.45) { o.position.y += 0.44; knee.add(o); }
      });
      knee.position.y = -0.44;
      hip.add(knee);
      hip.userData = { knee: knee, foot: footG };
      g.add(hip);
      return hip;
    }
    c.legL = makeLeg(-1);
    c.legR = makeLeg(1);

    /* ---- torso: tapered lathe, shoulders, chest ---- */
    var torso = new THREE.Group();
    torso.position.y = 0.92;
    g.add(torso);
    c.torso = torso;
    var topTex = null;
    if (cfg.outfit === "shirt-lungi" || cfg.outfit === "shirt-pant") {
      topTex = patternTex("stripes", hexCss(cfg.topColor), "rgba(255,255,255,.9)", "rgba(20,30,40,.8)");
    } else if (cfg.outfit === "panjabi" || cfg.outfit === "school-uniform") {
      topTex = patternTex("weave", hexCss(cfg.topColor), "rgba(160,130,80,.9)", "rgba(255,255,255,.8)");
    } else if (cfg.outfit === "dress") {
      topTex = patternTex("dots", hexCss(cfg.topColor), "rgba(255,233,189,.95)", "rgba(255,255,255,.85)");
    }
    var topMat = clothMat(cfg.topColor, topTex);
    var sleeveMat = clothMat(cfg.sleeveColor || cfg.topColor, topTex);
    var profile = [[0.001, -0.06], [0.155, -0.045], [0.190, 0.05], [0.178, 0.20], [0.198, 0.36], [0.212, 0.48], [0.175, 0.565], [0.085, 0.615], [0.001, 0.63]]
      .map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(profile, 24), topMat);
    torsoMesh.scale.set(1.14 * build, 1, 0.84 * build);
    torsoMesh.castShadow = true;
    torso.add(torsoMesh);
    c.torsoMesh = torsoMesh;
    [-1, 1].forEach(function (sd) {
      sph(torso, 0.078, sleeveMat, sd * 0.232 * build, 0.495, 0, 1, 0.92, 0.95, true); // shoulder
    });
    var hipsMesh = sph(torso, 0.20, clothMat(cfg.bottomColor || cfg.topColor), 0, 0.015, 0, 1.12 * build, 0.72, 0.86 * build, true);
    c.hipsMesh = hipsMesh;
    if (cfg.belly) {
      sph(torso, 0.205, topMat, 0, 0.13, 0.085, 1.02 * build, 1.08, 0.92, true);
      sph(torso, 0.16, topMat, 0, 0.30, 0.075, 1.08 * build, 0.85, 0.8);
    }

    /* ---- outfit lower half (skirt group pivots at the waist for sway) ---- */
    function skirtGroup(waistY) {
      var sg = new THREE.Group();
      sg.position.y = waistY;
      g.add(sg);
      c.skirt = sg;
      return sg;
    }
    function flareSkirt(parent, topY, hemY, topR, hemR, material, cloth) {
      cloth = null; // one-piece garment: the split cloth hem broke into slats and let legs through
      var pts = [];
      var steps = 6;
      var cutY = cloth ? cloth.cutY : hemY;
      for (var i = 0; i <= steps; i++) {
        var u = i / steps;
        var r = hemR + (topR - hemR) * Math.pow(u, 1.35);
        pts.push(new THREE.Vector2(Math.max(0.001, r), hemY + (topY - hemY) * u));
      }
      if (cloth) { // the lower part of the lathe is replaced by CharPhysics cloth
        pts = pts.filter(function (q) { return q.y >= cutY; });
        pts.unshift(new THREE.Vector2(Math.max(0.001, rAt(cutY)), cutY));
      }
      function rAt(y) { var u2 = (y - hemY) / (topY - hemY); return hemR + (topR - hemR) * Math.pow(u2, 1.35); }
      var mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 112),
        new THREE.MeshStandardMaterial({ map: material.map || null, color: material.color, roughness: 0.9, side: THREE.DoubleSide, emissive: material.emissive, emissiveIntensity: 0.06 }));
      mesh.scale.set(1.06, 1, 0.92);
      mesh.castShadow = true;
      parent.add(mesh);
      if (cloth) c._clothPlan = makePlan(cloth.cutY, hemY, topY, topR, hemR, material, { ex: 1.06, ez: 0.92, amp: cloth.amp, waves: cloth.waves, low: -0.9, hide: cloth.hide || [] });
      return mesh;
    }
    // rows for the cloth: ring[0] pins to the cut ring, the last row reaches the hem
    function makePlan(cutY, hemY, topY, topR, hemR, material, o) {
      var rows = 4, ring = [], dy = (cutY - hemY) / (rows - 1);
      function rAt(y) { var u2 = clamp((y - hemY) / (topY - hemY), 0, 1); return hemR + (topR - hemR) * Math.pow(u2, 1.35); }
      for (var i = 0; i < rows; i++) { var y = cutY - dy * i; ring.push({ r: rAt(y), y: y }); }
      return { rows: rows, cols: 22, ring: ring, material: material, ex: o.ex, ez: o.ez, amp: o.amp, waves: o.waves, low: o.low, hide: o.hide };
    }
    function skirtFolds(parent, topY, hemY, topR, hemR, color, count) {
      return; // replaced by real pleats in polish.js
      var foldMat = clothMat(shade(color, 0.76).getHex());
      var hiMat = clothMat(shade(color, 1.18).getHex());
      for (var i = 0; i < count; i++) {
        var a = (i / count) * Math.PI * 2 + 0.18;
        var midR = (topR + hemR) / 2 * 0.99;
        var len = Math.abs(topY - hemY) * 0.92;
        var fold = cap(parent, 0.006, len - 0.05, i % 2 ? foldMat : hiMat,
          Math.cos(a) * midR * 1.06, (topY + hemY) / 2, Math.sin(a) * midR * 0.92, 0, 0, 0);
        fold.rotation.z = Math.cos(a) * Math.atan2(hemR - topR, topY - hemY) * 0.9;
        fold.rotation.x = -Math.sin(a) * Math.atan2(hemR - topR, topY - hemY) * 0.9;
      }
    }

    if (cfg.outfit === "sari" || cfg.outfit === "dress") {
      var isSari = cfg.outfit === "sari";
      var sg = skirtGroup(0.94);
      var hemY = isSari ? -0.915 : -0.74;
      var hemR = isSari ? 0.395 : 0.335;
      var skirtTex = isSari
        ? patternTex("sari", hexCss(cfg.bottomColor), "rgba(242,193,78,.95)", "rgba(255,240,200,.9)")
        : patternTex("dots", hexCss(cfg.bottomColor), "rgba(255,233,189,.95)", "rgba(255,255,255,.8)");
      var hemDeco = [];
      flareSkirt(sg, 0, hemY, 0.205, hemR, clothMat(cfg.bottomColor, skirtTex),
        { cutY: hemY + (isSari ? 0.415 : 0.34), amp: isSari ? 0.085 : 0.085, waves: 14, hide: hemDeco });
      skirtFolds(sg, -0.04, hemY + 0.05, 0.21, hemR, cfg.bottomColor, isSari ? 14 : 12);
      var hemBand = cyl(sg, hemR * 0.985, hemR * 1.005, isSari ? 0.085 : 0.06,
        clothMat(cfg.hemColor || 0xf2c14e), 0, hemY + 0.045, 0, 0, 0, 0, true);
      hemBand.scale.set(1.06, 1, 0.92);
      hemDeco.push(hemBand);
      var hem = tor(sg, hemR, 0.020, mat(cfg.hemColor || 0xf2c14e, 0.5, 0.35), 0, hemY + 0.012, 0, Math.PI / 2);
      hem.scale.set(1.06, 0.92, 1);
      hemDeco.push(hem);
      c.hem = hem;
      if (!isSari) {
        for (var sc = 0; sc < 16; sc++) { // scalloped dress hem
          var sa = (sc / 16) * Math.PI * 2;
          hemDeco.push(sph(sg, 0.030, clothMat(cfg.hemColor || 0xffe9bd), Math.cos(sa) * hemR * 1.06, hemY + 0.005, Math.sin(sa) * hemR * 0.92, 1, 0.72, 1));
        }
        tor(torso, 0.185, 0.030, clothMat(0xffe9bd), 0, 0.045, 0, Math.PI / 2).scale.set(1.12, 0.86, 1); // waist sash
        sph(torso, 0.045, clothMat(0xffe9bd), 0, 0.05, -0.20, 1.5, 0.8, 0.6); // back bow
        tor(torso, 0.085, 0.020, clothMat(0xfff6e0), 0, 0.585, 0.01, Math.PI / 2.25); // collar
      }
      if (isSari) {
        var sashMat = clothMat(cfg.bottomColor, skirtTex);
        var goldMat = mat(0xf2c14e, 0.48, 0.4);
        c.sashMat = sashMat;
        var drapeFn = function (lift, lo, hi) {
          return function (u, v) {
            var w = lo + (hi - lo) * v - 0.5, x = lerp(0.17, -0.19, u) * build;
            var y = lerp(0.06, 0.555, u) + w * lerp(0.20, 0.12, u);
            var z = 0.178 * build * Math.sqrt(Math.max(0.2, 1 - Math.pow(x / (0.25 * build), 2)));
            return [x, y, z + 0.022 + lift + Math.sin(v * 16) * 0.004];
          };
        };
        ribbon(torso, sashMat, 18, 8, drapeFn(0, 0, 1));
        ribbon(torso, goldMat, 18, 1, drapeFn(0.006, 0, 0.09));
        ribbon(torso, goldMat, 18, 1, drapeFn(0.006, 0.91, 1));
        sph(torso, 0.09, sashMat, -0.19 * build, 0.555, -0.01, 1, 0.45, 1.6); // over-shoulder fold
      }
    } else if (cfg.outfit === "shirt-lungi") {
      var lg = skirtGroup(0.94);
      var lungiTex = Textures.checked(cfg.lungiBase || "#3f7a4e", cfg.lungiLine || "#2c5a38", 32);
      var lungiMat = new THREE.MeshStandardMaterial({ map: lungiTex, roughness: 0.95, side: THREE.DoubleSide });
      var lungiCut = -0.62;
      var lungi = cyl(lg, 0.228 * build, 0.252 * build, -lungiCut - 0.01, lungiMat, 0, (-0.01 + lungiCut) / 2, 0, 0, 0, 0, true, true);
      lungi.scale.set(1.08, 1, 0.9);

      skirtFolds(lg, -0.05, -0.60, 0.235 * build, 0.272 * build, cfg.bottomColor, 10);
      var waistFold = tor(lg, 0.232 * build, 0.032, lungiMat, 0, -0.015, 0, Math.PI / 2);
      waistFold.scale.set(1.08, 0.9, 1);
      sph(lg, 0.068, lungiMat, 0.02, -0.03, 0.205 * build, 1.25, 0.8, 0.75); // front knot
      cap(lg, 0.030, 0.16, lungiMat, 0.075, -0.16, 0.215 * build, 0.15, 0, 0.25); // knot tail
      var lungiHem = tor(lg, 0.272 * build, 0.016, clothMat(shade(cfg.bottomColor, 0.78).getHex()), 0, -0.625, 0, Math.PI / 2);
      lungiHem.scale.set(1.08, 0.9, 1);
      c.hem = lungiHem;
      (function () { // cloth plan for the swinging part of the lungi
        var rows = 4, ring = [], span = -0.01 - (-0.625), dy = (lungiCut - (-0.625)) / (rows - 1);
        for (var i = 0; i < rows; i++) { var y = lungiCut - dy * i; var t = clamp((-0.01 - y) / span, 0, 1); ring.push({ r: lerp(0.248, 0.272, t) * build, y: y }); }
        if (0) c._clothPlan = { rows: rows, cols: 22, ring: ring, material: lungiMat, ex: 1.08, ez: 0.9, amp: 0.04, waves: 9, low: -0.9, hide: [lungiHem] };
      })();
      addShirtDetails(torso, cfg, topMat);
    } else if (cfg.outfit === "panjabi") {
      var pg = skirtGroup(1.16);
      var pHemBand, pHem;
      flareSkirt(pg, 0, -0.92, 0.245 * build, 0.325 * build, topMat,
        { cutY: -0.505, amp: 0.04, waves: 9, hide: [] });
      skirtFolds(pg, -0.10, -0.88, 0.26 * build, 0.325 * build, cfg.topColor, 12);
      pHemBand = cyl(pg, 0.318 * build, 0.328 * build, 0.075, clothMat(cfg.hemColor || 0xc9a24e), 0, -0.885, 0, 0, 0, 0, true);
      pHemBand.scale.set(1.06, 1, 0.92);
      pHem = tor(pg, 0.325 * build, 0.017, mat(cfg.hemColor || 0xc9a24e, 0.55, 0.3), 0, -0.92, 0, Math.PI / 2);
      pHem.scale.set(1.06, 0.92, 1);
      if (c._clothPlan) c._clothPlan.hide.push(pHemBand, pHem);
      c.hem = pHem;
      tor(torso, 0.098, 0.030, clothMat(cfg.hemColor || 0xc9a24e), 0, 0.575, 0, Math.PI / 2); // collar band
      box(torso, 0.085, 0.46, 0.022, clothMat(shade(cfg.topColor, 0.92).getHex()), 0, 0.34, 0.185 * build, 0.04); // placket
      for (var pb = 0; pb < 4; pb++) {
        sph(torso, 0.018, mat(0xc9a24e, 0.35, 0.65), 0, 0.52 - pb * 0.125, 0.205 * build + (cfg.belly && pb > 1 ? 0.035 : 0), 1, 1, 0.6);
        sph(torso, 0.009, mat(0x9a6e2e, 0.5, 0.4), -0.032, 0.52 - pb * 0.125, 0.20 * build, 1, 1, 0.5);
        sph(torso, 0.009, mat(0x9a6e2e, 0.5, 0.4), 0.032, 0.52 - pb * 0.125, 0.20 * build, 1, 1, 0.5);
      }
      box(torso, 0.12, 0.13, 0.02, clothMat(shade(cfg.topColor, 0.94).getHex()), 0.13 * build, 0.38, 0.155 * build, 0, 0.25); // chest pocket
    } else if (cfg.outfit === "shirt-pant") {
      var belt = cyl(torso, 0.205 * build, 0.212 * build, 0.075, mat(0x3a2a1c, 0.75), 0, 0.055, 0);
      belt.scale.set(1.1, 1, 0.86);
      box(torso, 0.085, 0.055, 0.025, mat(0xd8a83c, 0.35, 0.75), 0, 0.055, 0.185 * build); // buckle
      addShirtDetails(torso, cfg, topMat);
    } else if (cfg.outfit === "school-uniform") {
      var sBelt = cyl(torso, 0.205, 0.212, 0.065, mat(0x2a2a30, 0.8), 0, 0.045, 0);
      sBelt.scale.set(1.1, 1, 0.86);
      box(torso, 0.07, 0.05, 0.022, mat(0xd8a83c, 0.4, 0.7), 0, 0.045, 0.182);
      [-1, 1].forEach(function (sd) { // shirt collar points
        box(torso, 0.10, 0.055, 0.02, clothMat(0xffffff), sd * 0.062, 0.565, 0.135, 0.35, sd * -0.35, sd * 0.5);
      });
      var tieMat = clothMat(0xb02a3c, patternTex("stripes", "#b02a3c", "rgba(242,193,78,.9)", "rgba(255,255,255,.7)"));
      box(torso, 0.075, 0.075, 0.035, tieMat, 0, 0.545, 0.158, 0.15); // tie knot
      var tie = cyl(torso, 0.030, 0.052, 0.34, tieMat, 0, 0.35, 0.182, 0.05);
      tie.scale.set(1.15, 1, 0.38);
      var badge = cyl(torso, 0.038, 0.038, 0.014, mat(0xf2c14e, 0.45, 0.45), 0.125, 0.43, 0.165, Math.PI / 2.15);
      sph(torso, 0.016, mat(0xb02a3c, 0.6), 0.125, 0.43, 0.178, 1, 1, 0.5);
      box(torso, 0.105, 0.115, 0.018, clothMat(shade(cfg.topColor, 0.93).getHex()), -0.125, 0.37, 0.158, 0, -0.22); // pocket
    }
    function addShirtDetails(torsoG, cfgIn, matIn) {
      var dark = clothMat(shade(cfgIn.topColor, 0.82).getHex());
      [-1, 1].forEach(function (sd) { // open collar
        box(torsoG, 0.11, 0.06, 0.02, dark, sd * 0.068, 0.565, 0.13, 0.4, sd * -0.4, sd * 0.55);
      });
      sph(torsoG, 0.055, skin, 0, 0.545, 0.135, 0.85, 1.15, 0.45); // open neckline
      box(torsoG, 0.045, 0.44, 0.018, dark, 0, 0.32, 0.182 * build, 0.03); // placket
      for (var bt = 0; bt < 4; bt++) {
        sph(torsoG, 0.017, mat(0xf2ead8, 0.5), 0, 0.47 - bt * 0.125, 0.196 * build, 1, 1, 0.55);
      }
      box(torsoG, 0.115, 0.125, 0.02, dark, 0.125 * build, 0.37, 0.152 * build, 0, 0.28); // pocket
      box(torsoG, 0.115, 0.035, 0.024, clothMat(shade(cfgIn.topColor, 1.1).getHex()), 0.125 * build, 0.435, 0.156 * build, 0, 0.28); // pocket flap
      var shirtHem = tor(torsoG, 0.192 * build, 0.020, dark, 0, 0.015, 0, Math.PI / 2);
      shirtHem.scale.set(1.14, 0.84, 1);
    }
    if (cfg.gamcha) {
      var gamchaTex = Textures.checked("#c94f3d", "#f2e3c8", 26);
      var gamchaMat = new THREE.MeshStandardMaterial({ map: gamchaTex, roughness: 0.95, side: THREE.DoubleSide });
      var path = new THREE.CatmullRomCurve3([[-0.2, 0.2], [0.14, 0.215], [0.42, 0.19], [0.58, 0.11], [0.62, -0.02], [0.52, -0.15], [0.3, -0.19], [0.08, -0.19]]
        .map(function (q) { return new THREE.Vector3(0, q[0], q[1]); }));
      c.gamcha = ribbon(torso, gamchaMat, 4, 30, function (u, v) {
        var q = path.getPoint(v);
        return [0.19 * build + (u - 0.5) * 0.12, q.y, q.z * build + Math.sin(u * 9) * 0.006];
      });
      for (var gf = 0; gf < 6; gf++) { // fringe
        cap(torso, 0.008, 0.07, mat(gf % 2 ? 0xf2e3c8 : 0xc94f3d, 0.95),
          0.19 * build - 0.05 + gf * 0.02, -0.235, 0.2 * build, 0, 0, 0);
      }
    }

    /* ---- arms: shoulder, upper arm, elbow, forearm, wrist, hand + fingers ---- */
    function makeArm(side) {
      var sh = new THREE.Group();
      sh.position.set(side * 0.265 * build, 0.50, 0);
      var longSleeve = cfg.outfit === "panjabi";
      var sleeveLen = longSleeve ? 0.38 : (female ? 0.17 : 0.25);
      if (female) sph(sh, 0.078, sleeveMat, 0, -0.055, 0, 1, 1.05, 1, true); // puff / blouse sleeve
      limb(sh, 0.074, longSleeve ? 0.056 : 0.060, -0.02, -sleeveLen, sleeveMat);
      var cuffMat = cfg.outfit === "sari" ? mat(0xf2c14e, 0.5, 0.35)
        : clothMat(shade(cfg.sleeveColor || cfg.topColor, cfg.outfit === "school-uniform" ? 0.9 : 0.8).getHex());
      tor(sh, 0.058, 0.010, cuffMat, 0, -sleeveLen - 0.005, 0, Math.PI / 2); // sleeve cuff
      limb(sh, longSleeve ? 0.056 : 0.052, longSleeve ? 0.052 : 0.042, -sleeveLen, -0.40, longSleeve ? sleeveMat : skin); // bare upper arm
      var el = new THREE.Group();
      el.position.y = -0.40;
      sh.add(el);
      sph(el, longSleeve ? 0.052 : 0.042, longSleeve ? sleeveMat : skin, 0, 0, 0, 0.95, 0.9, 0.95, true); // elbow
      limb(el, longSleeve ? 0.052 : 0.043, longSleeve ? 0.046 : 0.030, 0, -0.29, longSleeve ? sleeveMat : skin); // forearm
      if (longSleeve) tor(el, 0.058, 0.018, clothMat(cfg.hemColor || 0xc9a24e), 0, -0.255, 0, Math.PI / 2);
      sph(el, 0.040, skin, 0, -0.275, 0, 0.9, 0.85, 0.9); // wrist
      /* hand with fingers */
      var handG = new THREE.Group();
      handG.position.set(0, -0.315, 0.004);
      el.add(handG);
      sph(handG, 0.058, skin, 0, -0.018, 0, 0.88, 1.12, 0.52, true); // palm
      for (var fi = 0; fi < 4; fi++) {
        var fl = 0.052 - Math.abs(fi - 1.5) * 0.008;
        cap(handG, 0.0115, fl, skinLight, -0.034 + fi * 0.023, -0.085 - fl * 0.28, 0.006,
          0.22, 0, (fi - 1.5) * 0.07);
      }
      cap(handG, 0.013, 0.045, skinLight, side * -0.052, -0.045, 0.018, 0.35, 0, side * 0.75); // thumb
      if (cfg.bangles) {
        [0xd8a83c, 0xc93b4e, 0x177e7a, 0xd8a83c, 0xe84e7a].forEach(function (bc, bi) {
          tor(el, 0.040, 0.008, mat(bc, 0.35, 0.55), 0, -0.225 - bi * 0.024, 0, Math.PI / 2);
        });
      }
      torso.add(sh);
      return { sh: sh, el: el, hand: handG };
    }
    c.armL = makeArm(-1);
    c.armR = makeArm(1);

    /* ---- hand accessories: phone / book ---- */
    if (cfg.phone) {
      var phone = new THREE.Group();
      box(phone, 0.088, 0.175, 0.018, mat(0x1c1e24, 0.35, 0.55), 0, 0, 0, 0, 0, 0, true);
      var screen = new THREE.Mesh(new THREE.PlaneGeometry(0.074, 0.155),
        new THREE.MeshStandardMaterial({ color: 0xbfe6f5, emissive: 0x7fc4e8, emissiveIntensity: 1.25, roughness: 0.25 }));
      screen.position.z = 0.011;
      phone.add(screen);
      box(phone, 0.058, 0.020, 0.004, mat(0x2e7f86, 0.5), 0, 0.058, 0.013);
      box(phone, 0.048, 0.013, 0.004, mat(0xffffff, 0.5), -0.006, 0.022, 0.013);
      box(phone, 0.054, 0.013, 0.004, mat(0xd8f0fa, 0.5), 0.002, -0.004, 0.013);
      sph(phone, 0.013, mat(0x2e7f86, 0.5), 0, -0.055, 0.013, 1, 1, 0.4);
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0x9fd4e8, transparent: true, opacity: 0.35, depthWrite: false }));
      glow.scale.set(0.34, 0.34, 1);
      glow.position.z = 0.05;
      phone.add(glow);
      phone.position.set(0, -0.375, 0.045);
      phone.rotation.x = -0.35;
      c.armR.el.add(phone);
      c.phone = phone;
    }
    if (cfg.book) {
      var book = new THREE.Group();
      box(book, 0.245, 0.325, 0.016, mat(0x2e5a8a, 0.75), 0, 0, 0.024, 0, 0, 0, true); // front cover
      box(book, 0.245, 0.325, 0.016, mat(0x24486e, 0.75), 0, 0, -0.024, 0, 0, 0, true); // back cover
      var pageTex = canvasTex(96, 128, function (ctx, w, h) {
        ctx.fillStyle = "#f6efdd"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "rgba(90,80,60,.55)";
        for (var ly = 12; ly < h - 8; ly += 9) ctx.fillRect(10, ly, w - 20 - (ly % 27), 2.2);
      }, 1, 1);
      box(book, 0.228, 0.308, 0.036, new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.95 }), 0.006, 0, 0);
      box(book, 0.030, 0.325, 0.058, mat(0x1e3c5e, 0.8), -0.118, 0, 0); // spine
      box(book, 0.20, 0.075, 0.006, mat(0xf2c14e, 0.65), 0, 0.085, 0.035); // title band
      sph(book, 0.040, mat(0xffffff, 0.7), 0, -0.045, 0.035, 1, 1, 0.35); // emblem
      sph(book, 0.024, mat(0xb02a3c, 0.7), 0, -0.045, 0.040, 1, 1, 0.35);
      box(book, 0.13, 0.018, 0.006, mat(0xffffff, 0.7), 0, -0.125, 0.035);
      book.position.set(0.02, -0.385, 0.10);
      book.rotation.x = -0.5;
      c.armL.el.add(book);
      c.book = book;
    }

    /* ---- head: shaped skull, jaw, cheeks, ears, full face ---- */
    var headG = new THREE.Group();
    headG.position.y = 0.62;
    torso.add(headG);
    c.head = headG;
    var headInner = new THREE.Group();
    headG.add(headInner);
    c.headInner = headInner;
    cap(headG, 0.062, 0.07, skin, 0, -0.035, 0, 0, 0, 0, true); // neck
    tor(headG, 0.068, 0.016, skinDark, 0, -0.075, 0.01, Math.PI / 2.2); // neck shadow line
    var headGeo = new THREE.SphereGeometry(0.175, 40, 30), hp = headGeo.attributes.position;
    for (var hv = 0; hv < hp.count; hv++) {
      var k = Math.max(0, -hp.getY(hv) / 0.175), narrow = 1 - (female || child ? 0.30 : 0.20) * k * k;
      hp.setXYZ(hv, hp.getX(hv) * narrow, hp.getY(hv) * (1 + 0.08 * k), hp.getZ(hv) * (1 - 0.06 * k * k));
    }
    headGeo.computeVertexNormals();
    var head = add(headInner, new THREE.Mesh(headGeo, skin), 0, 0.14, 0, 0.94, 1.06, 0.96, 0, 0, 0, true);
    c.headMesh = head;
    [-1, 1].forEach(function (sd) {
      var blush = sph(headInner, 0.040, new THREE.MeshStandardMaterial({
        color: 0xd86a5a, roughness: 0.9, transparent: true, opacity: female || child ? 0.24 : 0.10
      }), sd * 0.098, 0.088, 0.128, 0.85, 0.55, 0.2);
      blush.rotation.y = sd * 0.5;
      sph(headInner, 0.044, skin, sd * 0.160, 0.132, -0.004, 0.42, 1.02, 0.72, true); // ear
      sph(headInner, 0.024, skinDark, sd * 0.172, 0.132, 0.004, 0.32, 0.85, 0.55); // inner ear
    });
    /* nose: bridge, tip, nostrils */
    cap(headInner, 0.014, 0.055, skin, 0, 0.148, 0.158, 0.38, 0, 0);
    sph(headInner, 0.027, skin, 0, 0.108, 0.172, 1.05, 0.82, 0.9);
    [-1, 1].forEach(function (sd) {
      sph(headInner, 0.0095, mat(0x4a2c1c, 0.8), sd * 0.016, 0.092, 0.172, 1, 0.7, 0.6);
      sph(headInner, 0.017, skin, sd * 0.027, 0.100, 0.158, 0.9, 0.75, 0.8); // nose wing
    });
    /* eyes: white, iris, pupil, highlight, lash line, lid */
    var irisColor = cfg.hair === "grey" ? 0x4a3423 : 0x2e1a0e;
    [-1, 1].forEach(function (sd) {
      var eyeG = new THREE.Group();
      eyeG.position.set(sd * 0.063, 0.176, 0.148);
      eyeG.rotation.y = sd * 0.16;
      headInner.add(eyeG);
      sph(eyeG, 0.033, mat(0xfff8ee, 0.32), 0, 0, 0, child || female ? 1.02 : 0.94, child || female ? 1.18 : 1.02, 0.52);
      var irisG = new THREE.Group();
      irisG.position.z = 0.013;
      eyeG.add(irisG);
      sph(irisG, 0.0185, mat(irisColor, 0.28), 0, 0, 0.004, 1, 1.12, 0.55);
      sph(irisG, 0.0085, mat(0x120a06, 0.25), 0, 0, 0.011, 1, 1.1, 0.5);
      sph(irisG, 0.0048, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0.006, 0.007, 0.016, 1, 1, 0.5);
      add(eyeG, new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.005, 6, 18, Math.PI), mat(0x241610, 0.7)), 0, 0.004, 0.014, 1, 1.12, 0.6);
      var lid = sph(eyeG, 0.0345, skin, 0, 0.020, 0.004, 1.0, 0.62, 0.5);
      lid.visible = false;
      c.eyes.push({ g: eyeG, iris: irisG, lid: lid, side: sd });
      /* eyebrow: tapered capsule, follows mood in Pose.face */
      var browMat = cfg.hair === "grey" ? mat(0x8f8a82, 0.9) : hairMat3;
      var brow = cap(headInner, female ? 0.0085 : 0.0105, 0.042, browMat,
        sd * 0.064, 0.232, 0.152, 0.15, sd * -0.18, Math.PI / 2 + sd * (female ? 0.20 : 0.10));
      brow.userData = { x: sd * 0.064, y: 0.232, rz: brow.rotation.z, side: sd };
      c.brows.push(brow);
    });
    /* lips + mouth cavity (Pose.talk animates) */
    var hasBeard = cfg.beard || cfg.greyBeard;
    var mouthG = new THREE.Group();
    mouthG.position.set(0, hasBeard ? 0.058 : 0.046, hasBeard ? 0.158 : 0.150);
    headInner.add(mouthG);
    var cavity = sph(mouthG, 0.027, mat(0x5e241c, 0.75), 0, 0, 0.002, 1.18, 0.30, 0.45);
    var lipColor = female ? 0xb84a52 : 0x8a4a3c;
    var lipMat = mat(lipColor, 0.55);
    var lipTop = sph(mouthG, 0.026, lipMat, 0, 0.010, 0.010, 1.28, 0.42, 0.55);
    var lipBot = sph(mouthG, 0.024, mat(shade(lipColor, 1.14).getHex(), 0.55), 0, -0.011, 0.010, 1.18, 0.46, 0.55);
    sph(mouthG, 0.010, mat(0xffffff, 0.4), 0, 0.004, 0.012, 1.7, 0.35, 0.4).visible = false; // teeth (shown when talking wide)
    c.mouth = mouthG;
    c.lips = { cavity: cavity, top: lipTop, bot: lipBot, teeth: mouthG.children[3] };

    /* ---- hair: shaped cap + clumps + strands, per style ---- */
    function hairCap(tilt, lift) {
      var capMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.188, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.54), hairMat);
      capMesh.position.set(0, 0.158 + (lift || 0), -0.026);
      capMesh.scale.set(0.95, 1.04, 1.0);
      capMesh.rotation.x = tilt;
      capMesh.castShadow = true;
      headInner.add(capMesh);
      return capMesh;
    }
    function clump(x, y, z, sx, sy, sz, rz, rx, material) {
      var m = sph(headInner, 0.085, material || hairMat, x, y, z, sx, sy, sz, true);
      m.rotation.z = rz || 0;
      m.rotation.x = rx || 0;
      return m;
    }
    function strand(x, y, z, len, rz, rx, material) {
      return cap(headInner, 0.013, len, material || hairMat2, x, y, z, rx || 0, 0, rz || 0);
    }
    if (cfg.hair === "balding") {
      var band = new THREE.Mesh(
        new THREE.SphereGeometry(0.186, 24, 14, 0, Math.PI * 2, Math.PI * 0.40, Math.PI * 0.38), hairMat);
      band.position.set(0, 0.152, -0.022);
      band.scale.set(0.96, 1.02, 1.0);
      band.rotation.x = -0.30;
      band.castShadow = true;
      headInner.add(band);
      [-1, 1].forEach(function (sd) {
        clump(sd * 0.148, 0.185, -0.045, 0.55, 1.05, 1.15, sd * 0.15, 0, hairMat);
        clump(sd * 0.138, 0.115, -0.075, 0.5, 0.95, 1.0, sd * 0.1, 0, hairMat2);
        strand(sd * 0.055, 0.305, 0.015, 0.10, sd * 1.25, 0.5, hairMat2); // sparse top wisps
        strand(sd * 0.028, 0.318, -0.02, 0.09, sd * 1.35, 0.65, hairMat2);
      });
      clump(0, 0.17, -0.158, 1.35, 1.0, 0.62, 0, 0.25, hairMat);
    } else {
      hairCap(female ? -0.48 : (cfg.hair === "styled" ? -0.30 : -0.37), female ? 0.014 : 0.008);
      /* volume clumps over the crown */
      clump(0, 0.305, -0.045, 1.55, 0.78, 1.35, 0, -0.25);
      clump(-0.085, 0.275, -0.03, 1.05, 0.82, 1.25, 0.35, -0.2, hairMat2);
      clump(0.085, 0.275, -0.03, 1.05, 0.82, 1.25, -0.35, -0.2);
      clump(0, 0.255, -0.135, 1.5, 1.05, 0.85, 0, 0.3, hairMat3);
      [-1, 1].forEach(function (sd) {
        clump(sd * 0.145, female ? 0.185 : 0.215, -0.045, 0.52, female ? 1.35 : 1.0, 1.1, sd * 0.12, 0, sd > 0 ? hairMat : hairMat2);
        if (!female) cap(headInner, 0.020, 0.055, hairMat, sd * 0.150, 0.165, 0.045, 0, 0, sd * 0.08); // sideburn
      });
      /* hairline strands swept back (clean forehead, no face clipping) */
      for (var hs = -3; hs <= 3; hs++) {
        strand(hs * 0.036, 0.292 - Math.abs(hs) * 0.010, 0.082 - Math.abs(hs) * 0.014,
          0.085, hs * 0.16, 1.05, hs % 2 ? hairMat2 : hairMat);
      }
    }
    if (cfg.hair === "bun") {
      var bunG = new THREE.Group();
      bunG.position.set(0, 0.305, -0.165);
      headInner.add(bunG);
      sph(bunG, 0.102, hairMat, 0, 0, 0, 1, 0.94, 1, true);
      tor(bunG, 0.088, 0.026, hairMat2, 0, 0.012, -0.018, 0.5, 0, 0.35); // wrap
      tor(bunG, 0.070, 0.020, hairMat3, 0, -0.028, -0.035, 0.9, 0, -0.3);
      sph(bunG, 0.034, mat(0xf2c14e, 0.4, 0.6), 0.088, 0.045, -0.03, 1, 1, 0.7); // gold pin
      cap(bunG, 0.008, 0.09, mat(0xf2c14e, 0.4, 0.6), 0.075, 0.03, -0.02, 0, 0, 0.9);
      [-1, 1].forEach(function (sd) { // strands pulled into the bun
        cap(headInner, 0.016, 0.16, hairMat2, sd * 0.105, 0.265, -0.115, 0.85, 0, sd * 0.55);
      });
      c.bun = bunG;
    }
    if (cfg.hair === "braid") {
      var braidG = new THREE.Group();
      braidG.position.set(0, 0.235, -0.165);
      headInner.add(braidG);
      for (var br = 0; br < 7; br++) {
        var beadR = 0.056 - br * 0.0045;
        var bead = sph(braidG, beadR, br % 2 ? hairMat2 : hairMat,
          (br % 2 ? 0.030 : -0.030), -0.055 - br * 0.088, -0.012 - Math.sin(br * 0.7) * 0.016,
          1.12, 0.92, 0.95, true);
        bead.rotation.z = (br % 2 ? -1 : 1) * 0.5;
      }
      tor(braidG, 0.034, 0.014, mat(0xe84e7a, 0.65), 0.012, -0.665, -0.02, Math.PI / 2.3); // tie
      cap(braidG, 0.016, 0.075, hairMat, 0.012, -0.725, -0.02, 0, 0, 0.12); // tail
      c.braid = braidG;
    }
    if (cfg.hair === "styled") {
      clump(0.035, 0.325, 0.055, 1.45, 0.62, 1.25, -0.22, -0.42, hairMat); // swept quiff
      clump(-0.045, 0.315, 0.075, 1.15, 0.55, 1.05, 0.3, -0.5, hairMat2);
      clump(0.105, 0.285, 0.03, 0.85, 0.6, 1.15, -0.55, -0.3, hairMat3);
      for (var qs = 0; qs < 4; qs++) {
        strand(-0.07 + qs * 0.05, 0.335, 0.085, 0.10, 0.85 - qs * 0.18, 1.15, qs % 2 ? hairMat2 : hairMat);
      }
    }
    if (cfg.hair === "grey") {
      [-1, 1].forEach(function (sd) {
        clump(sd * 0.12, 0.265, -0.06, 0.85, 0.7, 1.1, sd * 0.4, -0.15, hairMat2);
        strand(sd * 0.07, 0.315, 0.03, 0.09, sd * 0.9, 0.8, hairMat2);
      });
    }
    if (cfg.hairClip || cfg.hair === "braid") {
      var clipG = new THREE.Group();
      clipG.position.set(0.128, 0.292, 0.062);
      clipG.rotation.set(-0.3, 0.45, -0.25);
      headInner.add(clipG);
      for (var pt = 0; pt < 5; pt++) {
        var pa = (pt / 5) * Math.PI * 2;
        sph(clipG, 0.021, mat(0xe84e7a, 0.6), Math.cos(pa) * 0.026, Math.sin(pa) * 0.026, 0, 1, 1, 0.55);
      }
      sph(clipG, 0.015, mat(0xf2c14e, 0.55), 0, 0, 0.008, 1, 1, 0.6);
    }

    /* ---- beard: shaped jaw beard + moustache (mouth stays visible) ---- */
    if (hasBeard) {
      var beardColor = cfg.greyBeard ? 0xcac6be : (cfg.beardColor || 0x2e2018);
      var beardMat = mat(beardColor, 0.92);
      var beardMat2 = mat(shade(beardColor, cfg.greyBeard ? 0.88 : 1.3).getHex(), 0.92);
      // one smooth beard that follows the jaw, dipping under the mouth
      var bg = new THREE.PlaneGeometry(1, 1, 64, 16), bp = bg.attributes.position, bn = bg.attributes.normal;
      var tops = [[0, .76], [14, .75], [28, .69], [45, .64], [70, .56], [90, .50], [106, .49]];
      for (var bi = 0; bi < bp.count; bi++) {
        var deg = bp.getX(bi) * 212, phi = deg * Math.PI / 180, v = 0.5 - bp.getY(bi), top = .49, d = Math.abs(deg);
        for (var k = 1; k < tops.length; k++) if (d <= tops[k][0]) { top = lerp(tops[k - 1][1], tops[k][1], (d - tops[k - 1][0]) / (tops[k][0] - tops[k - 1][0])); break; }
        var th = Math.PI * lerp(top, 0.95 - 0.13 * d / 106, v);
        var sx = Math.sin(th) * Math.sin(phi), sy = Math.cos(th), sz = Math.sin(th) * Math.cos(phi);
        var kk = Math.max(0, -sy), narrow = 1 - (child ? 0.30 : 0.20) * kk * kk;
        var rad = 0.1775 + 0.006 * Math.sin(Math.PI * v);
        var drop = (cfg.greyBeard ? 0.085 : 0.012) * v * Math.max(0, Math.cos(phi));
        bp.setXYZ(bi, sx * rad * narrow * 0.94, 0.14 + (sy * rad * (1 + 0.08 * kk) - drop) * 1.06, sz * rad * (1 - 0.06 * kk * kk) * 0.96);
        bn.setXYZ(bi, sx, sy, sz);
      }
      var beardShell = beardMat.clone(); beardShell.side = THREE.DoubleSide;
      add(headInner, new THREE.Mesh(bg, beardShell), 0, 0, 0, 1, 1, 1, 0, 0, 0, true);
      [-1, 1].forEach(function (sd) {
        cap(headInner, 0.016, 0.052, beardMat, sd * 0.040, 0.088, 0.158, 0.25, sd * -0.25, Math.PI / 2 + sd * 0.38); // moustache wing
      });
    }

    /* ---- glasses with temples + glass ---- */
    if (cfg.glasses) {
      var frameMat = mat(0x2a2a2e, 0.38, 0.6);
      [-1, 1].forEach(function (sd) {
        var lens = tor(headInner, 0.054, 0.0085, frameMat, sd * 0.066, 0.176, 0.168);
        lens.scale.set(1, 1.08, 1);
        var glass = new THREE.Mesh(new THREE.CircleGeometry(0.050, 22),
          new THREE.MeshStandardMaterial({ color: 0xbfe0ea, transparent: true, opacity: 0.20, roughness: 0.12, metalness: 0.3, side: THREE.DoubleSide }));
        glass.position.set(sd * 0.066, 0.176, 0.166);
        headInner.add(glass);
        cap(headInner, 0.007, 0.155, frameMat, sd * 0.124, 0.202, 0.078, Math.PI / 2, 0, 0); // temple arm
        cap(headInner, 0.007, 0.045, frameMat, sd * 0.124, 0.178, -0.008, 0.35, 0, 0); // ear hook
        sph(headInner, 0.010, frameMat, sd * 0.018, 0.158, 0.160, 1, 0.8, 0.6); // nose pad
      });
      cap(headInner, 0.008, 0.038, frameMat, 0, 0.194, 0.170, 0, 0, Math.PI / 2); // bridge
    }
    if (cfg.nosePin) {
      sph(headInner, 0.0145, mat(0xf2c14e, 0.32, 0.75), -0.040, 0.098, 0.162, 1, 1, 0.7);
      sph(headInner, 0.006, new THREE.MeshBasicMaterial({ color: 0xffffff }), -0.045, 0.104, 0.172, 1, 1, 0.6);
    }
    if (cfg.bindi) {
      sph(headInner, 0.0165, mat(0xb02a3c, 0.55), 0, 0.228, 0.160, 1, 1.12, 0.5);
    }
    if (female && !child) { // small gold earrings for Amina
      [-1, 1].forEach(function (sd) {
        tor(headInner, 0.020, 0.006, mat(0xd8a83c, 0.35, 0.7), sd * 0.166, 0.072, 0.002, 0, Math.PI / 2.4);
      });
    }
    g.scale.setScalar(cfg.height || cfg.scale || 1);
    if (cfg.outfit === "sari" && c.torso) {
      var anchal = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.55, 4, 7),
        new THREE.MeshStandardMaterial({ color: cfg.sariColor || cfg.topColor, roughness: 0.92, side: THREE.DoubleSide }));
      anchal.position.set(-0.17 * build, 0.26, -0.2);
      anchal.material = c.sashMat.clone();
      anchal.material.side = THREE.DoubleSide;
      anchal.castShadow = true;
      c.torso.add(anchal);
      simCloth(anchal, 0.7, 0.02);
    }
    Polish.apply(c);
    Style.apply(c);
    Face.attach(c);
    CharPhysics.attach(c);
    return c;
  }
  return { create: create };
})();

