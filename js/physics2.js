"use strict";
/* ================= CharPhysics — hair chains + skirt cloth =================
   Verlet sims that make the film feel alive:
   - braid: the existing bead chain re-driven by a rope with shape memory,
   - side wisps / grey-beard tip: thin strands oriented along mini chains,
   - skirt hems (sari, dress, lungi, panjabi): a cloth tube whose top row is
     pinned to the pleated rigid skirt ring — it swings with the walk, collides
     with legs / body / ground, and carries the gold hem ribbon.
   Solve in WORLD space, write back into the character's local space.
   Seek-tolerant: stiff shape memory settles within ~0.3 s of a scrub.    */
var CharPhysics = (function () {
  var H = 1 / 60, GRAV = -7.5;
  var all = [];
  // dedicated scratch (no aliasing between helpers)
  var _wa = new THREE.Vector3(), _wb = new THREE.Vector3(), _wc = new THREE.Vector3(), _wd = new THREE.Vector3();
  var _sa = new THREE.Vector3(), _sb = new THREE.Vector3(), _sc = new THREE.Vector3();
  var _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function vIdx(u, r, vps, cols) { return ((u % cols) + cols) % cols * vps + r; }

  /* world position of obj-local (x,y,z) into `out` */
  function worldOf(obj, x, y, z, out) {
    out.set(x || 0, y || 0, z || 0);
    obj.updateWorldMatrix(true, false);
    return out.applyMatrix4(obj.matrixWorld);
  }
  function dirOf(obj, x, y, z, out) {
    out.set(x || 0, y || 0, z || 0);
    obj.getWorldQuaternion(_q1);
    return out.applyQuaternion(_q1);
  }
  /* write a world transform back into holder-local space (uniform holder scale) */
  function toLocal(holder, mesh) {
    holder.updateWorldMatrix(true, false);
    _wa.setFromMatrixPosition(holder.matrixWorld);
    mesh.position.sub(_wa);
    holder.getWorldQuaternion(_q2).invert();
    mesh.quaternion.premultiply(_q2);
  }
  function orientAlong(mesh, fromW, toW) {
    _sa.subVectors(toW, fromW);
    var len = _sa.length() || 1e-6;
    _sa.multiplyScalar(1 / len);
    _q1.setFromUnitVectors(_sb.set(0, -1, 0), _sa);
    mesh.quaternion.copy(_q1);
    mesh.position.copy(fromW).lerp(toW, 0.5);
    mesh.scale.set(1, len / mesh.userData._len, 1);
  }
  function collideSegment(p, a, b, r, scratch) {
    _sc.subVectors(b, a);
    var len2 = _sc.lengthSq() || 1e-6;
    var t = clamp(_sa.subVectors(p, a).dot(_sc) / len2, 0, 1);
    _sa.copy(a).addScaledVector(_sc, t);
    _sb.subVectors(p, _sa);
    var d = _sb.length();
    if (d < r && d > 1e-6) p.addScaledVector(_sb, (r - d) / d);
  }

  /* ---------- verlet chain with shape memory ---------- */
  function Chain(n, seg, stiff) {
    this.n = n; this.seg = seg; this.stiff = stiff;
    this.p = []; this.prev = []; this.rest = [];
    for (var i = 0; i < n; i++) { this.p.push(new THREE.Vector3()); this.prev.push(new THREE.Vector3()); this.rest.push(new THREE.Vector3()); }
    this.anchor = new THREE.Vector3(); this.dir = new THREE.Vector3();
    this.anchorObj = null; this.anchorLocal = [0, 0, 0];
    this.dirObj = null; this.dirLocal = [0, -1, 0];
    this.colliders = [];                            // [{sphere, a, b, r}] vectors updated per step
  }
  Chain.prototype.refreshFrame = function () {
    worldOf(this.anchorObj, this.anchorLocal[0], this.anchorLocal[1], this.anchorLocal[2], this.anchor);
    dirOf(this.dirObj, this.dirLocal[0], this.dirLocal[1], this.dirLocal[2], this.dir).normalize();
    for (var i = 0; i < this.n; i++) this.rest[i].copy(this.anchor).addScaledVector(this.dir, this.seg * i);
  };
  Chain.prototype.reset = function () {
    this.refreshFrame();
    for (var i = 0; i < this.n; i++) { this.p[i].copy(this.rest[i]); this.prev[i].copy(this.rest[i]); }
  };
  Chain.prototype.step = function (dt, groundY, damp) {
    var dt2 = dt * dt, k = clamp(this.stiff * dt * 60, 0, 0.45), pts = this.p, pr = this.prev, n = this.n;
    for (var i = 1; i < n; i++) {
      var p = pts[i];
      _wa.subVectors(p, pr[i]).multiplyScalar(damp);
      pr[i].copy(p);
      p.add(_wa); p.y += GRAV * dt2;
      p.lerp(this.rest[i], k * Math.pow(1 - i / n, 1.6));
    }
    pts[0].copy(this.anchor);
    for (var it = 0; it < 2; it++) {
      for (var s = 0; s < n - 1; s++) {
        _wb.subVectors(pts[s + 1], pts[s]);
        var l = _wb.length() || 1e-6, corr = (l - this.seg) / l;
        if (s === 0) pts[s + 1].addScaledVector(_wb, -corr);
        else { pts[s].addScaledVector(_wb, corr * 0.5); pts[s + 1].addScaledVector(_wb, -corr * 0.5); }
      }
      for (var c = 0; c < this.colliders.length; c++) {
        var col = this.colliders[c];
        for (var j = 1; j < n; j++) {
          var r = (col.r || 0.02) + 0.02;
          if (col.sphere) {
            _wc.subVectors(pts[j], col.a);
            var dl = _wc.length();
            if (dl < r && dl > 1e-6) pts[j].addScaledVector(_wc, (r - dl) / dl);
          } else collideSegment(pts[j], col.a, col.b, r);
          if (pts[j].y < groundY + 0.02) pts[j].y = groundY + 0.02;
        }
      }
      pts[0].copy(this.anchor);
    }
  };

  /* ---------- per-character build (called from CharacterTemplate.create) ---------- */
  function attach(c) {
    if (!c || !c.group || c._phys) return;
    c._phys = { chains: [], cloths: [] };
    var cfg = c.cfg, scale = cfg.height || 1, female = cfg.outfit === "sari" || cfg.outfit === "dress";

    /* braid: re-drive the bead chain */
    if (c.braid) {
      var beads = [], tie = [], tail = null;
      c.braid.children.forEach(function (o) {
        if (!o.isMesh) return;
        if (o.geometry.type === "SphereGeometry") beads.push(o);
        else if (o.geometry.type === "TorusGeometry") tie.push(o);
        else tail = o;
      });
      beads.sort(function (a, b) { return a.position.y - b.position.y; });
      var ch = new Chain(beads.length + 2, 0.088 * scale, 0.05);
      ch.anchorObj = c.braid; ch.anchorLocal = [0, -0.035, -0.012];
      ch.dirObj = c.braid; ch.dirLocal = [0, -1, -0.22];
      ch.beads = beads; ch.tie = tie; ch.tail = tail; ch.holder = c.braid;
      ch.onSync = function () {
        var self = this;
        this.beads.forEach(function (b, i) {
          b.position.copy(self.p[i + 1]);
          self.holder.worldToLocal(b.position);
        });
        var end = self.p[this.n - 1], prev = self.p[this.n - 2];
        this.holder.updateWorldMatrix(true, false);
        this.holder.getWorldQuaternion(_q2).invert();
        _sa.subVectors(end, prev).normalize().applyQuaternion(_q2);   // tangent in holder space
        var rot = new THREE.Quaternion().setFromUnitVectors(_sb.set(0, -1, 0), _sa);
        var rotZ = new THREE.Quaternion().setFromUnitVectors(_sb.set(0, 0, 1), _sa);
        this.tie.forEach(function (m) {
          m.position.copy(end); self.holder.worldToLocal(m.position);
          m.quaternion.copy(rotZ);
        });
        if (this.tail) {
          this.tail.position.copy(end); self.holder.worldToLocal(this.tail.position);
          this.tail.quaternion.copy(rot);
        }
      };
      c._phys.chains.push(ch);
    }

    /* short wisps by the temples for the women (bun / braid styles) */
    if (female && cfg.hair !== "balding") {
      var hairCol = cfg.hair === "grey" ? 0xb8b4ac : (cfg.hairColor || 0x241610);
      var wispMat = new THREE.MeshToonMaterial({ color: hairCol, gradientMap: Style.grad });
      [-1, 1].forEach(function (sd) {
        var len = 0.16 * scale;
        var wisp = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, Math.max(0.05, len * 0.62), 4, 8), wispMat);
        wisp.userData._len = len;
        wisp.castShadow = true;
        wisp.visible = false; // the strand swung across the face in close-ups
        c.headInner.add(wisp);
        var ch2 = new Chain(4, 0.055 * scale, 0.10);
        ch2.anchorObj = c.headInner; ch2.anchorLocal = [sd * 0.138, 0.255, -0.115];
        ch2.dirObj = c.headInner; ch2.dirLocal = [sd * 0.5, -1, -0.4];
        ch2.wisp = wisp; ch2.holder = c.headInner;
        ch2.onSync = function () {
          orientAlong(this.wisp, this.p[1], this.p[this.n - 1]);
          toLocal(this.holder, this.wisp);
        };
        c._phys.chains.push(ch2);
      });
    }

    /* grey beard tip */
    if (false) { // beard is one mesh now
      var cone = null;
      c.headInner.traverse(function (o) { if (!cone && o.isMesh && o.geometry.type === "ConeGeometry") cone = o; });
      if (cone) {
        var len3 = 0.22 * scale;
        cone.userData._len = len3;
        var ch3 = new Chain(4, 0.06 * scale, 0.075);
        ch3.anchorObj = c.headInner; ch3.anchorLocal = [0, -0.10, 0.06];
        ch3.dirObj = c.headInner; ch3.dirLocal = [0, -1, 0.2];
        ch3.cone = cone; ch3.holder = c.headInner;
        ch3.onSync = function () {
          orientAlong(this.cone, this.p[0], this.p[this.n - 1]);
          toLocal(this.holder, this.cone);
        };
        c._phys.chains.push(ch3);
      }
    }

    /* skirt cloth */
    if (c._clothPlan) buildCloth(c, cfg);
    all.push(c);
  }

  /* ---------- skirt cloth ---------- */
  function buildCloth(c, cfg) {
    var plan = c._clothPlan, rows = plan.rows, cols = plan.cols || 22;
    var vps = rows;                                  // one vertex per (col,row)
    var count = cols * vps;
    var pos = new Float32Array(count * 3), uvs = new Float32Array(count * 2), idx = [];
    for (var u = 0; u < cols; u++) for (var r = 0; r < rows; r++) {
      var i = u * vps + r;
      uvs[i * 2] = u / (cols - 1);
      uvs[i * 2 + 1] = r / (rows - 1);
    }
    for (var u2 = 0; u2 < cols - 1; u2++) for (var r2 = 0; r2 < rows - 1; r2++) {
      var a = u2 * vps + r2, b = a + vps, cc = a + 1, d = b + 1;
      idx.push(a, b, cc, cc, b, d);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    var mat = plan.material.clone();
    mat.side = THREE.DoubleSide; mat.vertexColors = true;
    var vcol = new Float32Array(count * 3);
    var hem = new THREE.Color(cfg.hemColor || 0xf2c14e);
    for (var i2 = 0; i2 < count; i2++) {
      var rowI = i2 % vps;
      var f = rowI === rows - 1 ? 1 : rowI === rows - 2 ? lerp(1, 0, 0.35) : 1;
      vcol[i2 * 3] = lerp(1, hem.r, rowI >= rows - 2 ? (rowI === rows - 1 ? 1 : 0.35) : 0);
      vcol[i2 * 3 + 1] = lerp(1, hem.g, rowI === rows - 1 ? 1 : rowI === rows - 2 ? 0.35 : 0);
      vcol[i2 * 3 + 2] = lerp(1, hem.b, rowI === rows - 1 ? 1 : rowI === rows - 2 ? 0.35 : 0);
    }
    geo.setAttribute("color", new THREE.BufferAttribute(vcol, 3));
    var mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true; mesh.frustumCulled = false;
    c.group.add(mesh);

    // gold hem ribbon following the bottom row
    var rp = new Float32Array(cols * 2 * 3), ridx = [];
    for (var ri = 0; ri < cols - 1; ri++) { var a2 = ri * 2; ridx.push(a2, a2 + 2, a2 + 1, a2 + 1, a2 + 2, a2 + 3); }
    var rgeo = new THREE.BufferGeometry();
    rgeo.setAttribute("position", new THREE.BufferAttribute(rp, 3));
    rgeo.setIndex(ridx);
    var ribbon = new THREE.Mesh(rgeo, new THREE.MeshToonMaterial({ color: cfg.hemColor || 0xf2c14e, gradientMap: Style.grad, side: THREE.DoubleSide, emissive: cfg.hemColor || 0xf2c14e, emissiveIntensity: 0.22 }));
    ribbon.frustumCulled = false;
    c.group.add(ribbon);

    var P = [], Q = [], restL = [], links = [];
    for (var i3 = 0; i3 < count; i3++) { P.push(new THREE.Vector3()); Q.push(new THREE.Vector3()); restL.push(new THREE.Vector3()); }
    var id = function (u, r) { return vIdx(u, r, vps, cols); };
    for (var u3 = 0; u3 < cols; u3++) for (var r3 = 0; r3 < rows; r3++) {
      if (r3 < rows - 1) links.push([id(u3, r3), id(u3, r3 + 1), 0, 1]);        // structural, vertical
      links.push([id(u3, r3), id(u3 + 1, r3), 0, 1]);                           // structural, around
      if (r3 < rows - 1) { links.push([id(u3, r3), id(u3 + 1, r3 + 1), 0, 0.55]); links.push([id(u3 + 1, r3), id(u3, r3 + 1), 0, 0.55]); } // shear
    }
    // rest positions in skirt-local space (pleat formula identical to Polish.pleat)
    for (var u4 = 0; u4 < cols; u4++) for (var r4 = 0; r4 < rows; r4++) {
      var ring = plan.ring[r4], ang = (u4 / cols) * Math.PI * 2 + Math.PI / cols;
      var f4 = 1 + plan.amp * Math.min(1, ring.y / plan.low) * Math.sin(ang * plan.waves);
      restL[u4 * vps + r4].set(Math.cos(ang) * ring.r * f4 * plan.ex, ring.y, Math.sin(ang) * ring.r * f4 * plan.ez);
    }
    for (var l = 0; l < links.length; l++) links[l][2] = restL[links[l][0]].distanceTo(restL[links[l][1]]);
    (plan.hide || []).forEach(function (o) { if (o) o.visible = false; });
    c._phys.cloths.push({ mesh: mesh, ribbon: ribbon, cols: cols, rows: rows, vps: vps, P: P, Q: Q, restL: restL, links: links, plan: plan, sk: c.skirt, c: c });
  }

  /* per-character collider scratch (legs, hips) shared by chains and cloth */
  function makeColliders(c) {
    return {
      head: { sphere: true, a: new THREE.Vector3(), r: 0.19 },
      torso: { sphere: false, a: new THREE.Vector3(), b: new THREE.Vector3(), r: 0.20 },
      legs: [
        { sphere: false, a: new THREE.Vector3(), b: new THREE.Vector3(), r: 0.09 },
        { sphere: false, a: new THREE.Vector3(), b: new THREE.Vector3(), r: 0.075 },
        { sphere: false, a: new THREE.Vector3(), b: new THREE.Vector3(), r: 0.09 },
        { sphere: false, a: new THREE.Vector3(), b: new THREE.Vector3(), r: 0.075 }
      ]
    };
  }
  function updateColliders(c, col) {
    var s = c.cfg.height || 1, b = c.cfg.build || 1;
    worldOf(c.headInner, 0, 0.13, 0, col.head.a); col.head.r = 0.185 * s;
    worldOf(c.torso, 0, 0.32, -0.04, col.torso.a);
    worldOf(c.torso, 0, -0.14, -0.04, col.torso.b); col.torso.r = 0.205 * b * s;
    var legsOn = c.legL.visible !== false && c.legR.visible !== false;
    [[c.legL, col.legs[0], col.legs[1]], [c.legR, col.legs[2], col.legs[3]]].forEach(function (pair) {
      var hip = pair[0], th = pair[1], sh = pair[2];
      th.off = !legsOn; sh.off = !legsOn;
      worldOf(hip, 0, 0, 0, th.a); worldOf(hip.userData.knee, 0, 0, 0, th.b); th.r = 0.095 * b * s;
      worldOf(hip.userData.knee, 0, 0, 0, sh.a); worldOf(hip.userData.foot, 0, 0, 0, sh.b); sh.r = 0.078 * s;
    });
    return col;
  }

  function clothStep(cl, dt, groundY, breeze, col) {
    var cols = cl.cols, vps = cl.vps, rows = cl.rows, P = cl.P, Q = cl.Q, sk = cl.sk, c = cl.c, plan = cl.plan;
    var s = c.cfg.height || 1;
    sk.updateWorldMatrix(true, false);
    _m1.copy(sk.matrixWorld);
    _m2.copy(c.group.matrixWorld).invert();
    // skirt world scale (x,z vs y) for the link rest lengths
    var ex = Math.hypot(_m1.elements[0], _m1.elements[1], _m1.elements[2]);
    var ey = Math.hypot(_m1.elements[4], _m1.elements[5], _m1.elements[6]);
    var dt2 = dt * dt;
    var kMem = 0.052;
    for (var i = 0; i < P.length; i++) {
      var r = i % vps, u = Math.floor(i / vps);
      var ring = plan.ring[r], ang = (u / cols) * Math.PI * 2 + Math.PI / cols;
      var f = 1 + plan.amp * Math.min(1, ring.y / plan.low) * Math.sin(ang * plan.waves);
      var rr = ring.r * f;
      _wa.set(Math.cos(ang) * rr * plan.ex, ring.y, Math.sin(ang) * rr * plan.ez).applyMatrix4(_m1);
      if (r === 0) { P[i].copy(_wa); Q[i].copy(_wa); continue; }
      _wb.subVectors(_wa, P[i]).multiplyScalar(0.72);  // follow the skirt's motion
      Q[i].copy(P[i]);
      P[i].add(_wb);
      _wc.subVectors(P[i], Q[i]).multiplyScalar(0.95);
      P[i].add(_wc); P[i].y += GRAV * 0.85 * dt2;
      P[i].x += breeze * dt2 * (0.5 + 0.5 * Math.sin(tAmb * 1.3 + ang * 2));
      _wd.copy(cl.restL[i]).applyMatrix4(_m1);         // shape memory target (world)
      P[i].lerp(_wd, kMem);
    }
    for (var it = 0; it < 3; it++) {
      for (var l = 0; l < cl.links.length; l++) {
        var lk = cl.links[l], pa = P[lk[0]], pb = P[lk[1]];
        _wa.subVectors(pb, pa);
        var d = _wa.length() || 1e-6;
        var rl = lk[2];
        var dlY = Math.abs(cl.restL[lk[1]].y - cl.restL[lk[0]].y) / (rl || 1e-6);
        var rest = rl * lerp(ex, ey, clamp(dlY, 0, 1));
        var diff = (d - rest) / d * lk[3] * 0.85;
        var pinA = (lk[0] % vps) === 0, pinB = (lk[1] % vps) === 0;
        if (pinA && !pinB) pb.addScaledVector(_wa, -diff);
        else if (pinB && !pinA) pa.addScaledVector(_wa, diff);
        else if (!pinA && !pinB) { pa.addScaledVector(_wa, diff * 0.5); pb.addScaledVector(_wa, -diff * 0.5); }
        else { pb.addScaledVector(_wa, -diff); }
      }
      for (var li = 0; li < P.length; li++) {
        if (li % vps === 0) continue;
        var p = P[li], rad = 0.045 * s;
        col.legs.forEach(function (lg) { if (!lg.off) collideSegment(p, lg.a, lg.b, lg.r * 0.92 + rad); });
        _wb.subVectors(p, col.torso.a);
        var dlt = _wb.length(), rr2 = col.torso.r * 0.8 + rad;
        if (dlt < rr2 && dlt > 1e-6) p.addScaledVector(_wb, (rr2 - dlt) / dlt);
        if (p.y < groundY + 0.025 * s) p.y = groundY + 0.025 * s;
      }
      // laplacian relax on the free rows: evens out collision dents
      for (var u6 = 0; u6 < cols; u6++) for (var r6 = 1; r6 < rows; r6++) {
        var iL = vIdx(u6 - 1, r6, vps, cols), iR = vIdx(u6 + 1, r6, vps, cols), iC = vIdx(u6, r6, vps, cols);
        P[iC].lerp(_wa.copy(P[iL]).add(P[iR]).multiplyScalar(0.5), 0.22);
      }
      // re-pin the top row
      for (var u5 = 0; u5 < cols; u5++) {
        var i5 = u5 * vps, ring5 = plan.ring[0], ang5 = (u5 / cols) * Math.PI * 2 + Math.PI / cols;
        var f5 = 1 + plan.amp * Math.min(1, ring5.y / plan.low) * Math.sin(ang5 * plan.waves);
        _wa.set(Math.cos(ang5) * ring5.r * f5 * plan.ex, ring5.y, Math.sin(ang5) * ring5.r * f5 * plan.ez).applyMatrix4(_m1);
        P[i5].copy(_wa); Q[i5].copy(_wa);
      }
    }
    // write back: cloth into group-local, ribbon follows the bottom row
    var arr = cl.mesh.geometry.attributes.position.array;
    var rp = cl.ribbon.geometry.attributes.position.array;
    var lastRowW = rows - 1;
    for (var w = 0; w < P.length; w++) {
      _wa.copy(P[w]).applyMatrix4(_m2);
      arr[w * 3] = _wa.x; arr[w * 3 + 1] = _wa.y; arr[w * 3 + 2] = _wa.z;
      var uW = Math.floor(w / vps);
      if (w % vps === lastRowW) {
        // gold border wraps the hem like piping: an outward-facing flap (group-local units)
        _wd.set(_wa.x, 0, _wa.z);
        if (_wd.lengthSq() > 1e-8) _wd.normalize(); else _wd.set(0, 0, 1);
        var o = uW * 6;
        rp[o] = _wa.x + _wd.x * 0.016; rp[o + 1] = _wa.y - 0.010; rp[o + 2] = _wa.z + _wd.z * 0.016;
        rp[o + 3] = _wa.x + _wd.x * 0.003; rp[o + 4] = _wa.y - 0.080; rp[o + 5] = _wa.z + _wd.z * 0.003;
      }
    }
    cl.mesh.geometry.attributes.position.needsUpdate = true;
    cl.mesh.geometry.computeVertexNormals();
    cl.ribbon.geometry.attributes.position.needsUpdate = true;
    cl.ribbon.geometry.computeVertexNormals();
  }
  var _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), tAmb = 0;

  /* ---------- registry + stepping ---------- */
  function resolveScene(c) {
    if (c._physScene) return c._physScene;
    var o = c.group;
    while (o && !o.isScene) o = o.parent;
    c._physScene = o || null;
    return c._physScene;
  }
  function resetChar(c) {
    if (!c._phys) return;
    c._phys.chains.forEach(function (ch) { ch.reset(); ch.onSync && ch.onSync(); });
    c._phys.cloths.forEach(function (cl) {
      cl.sk.updateWorldMatrix(true, false);
      _m1.copy(cl.sk.matrixWorld);
      for (var i = 0; i < cl.P.length; i++) {
        var r = i % cl.vps, u = Math.floor(i / cl.vps);
        var ring = cl.plan.ring[r], ang = (u / cl.cols) * Math.PI * 2 + Math.PI / cl.cols;
        var f = 1 + cl.plan.amp * Math.min(1, ring.y / cl.plan.low) * Math.sin(ang * cl.plan.waves);
        _wa.set(Math.cos(ang) * ring.r * f * cl.plan.ex, ring.y, Math.sin(ang) * ring.r * f * cl.plan.ez).applyMatrix4(_m1);
        cl.P[i].copy(_wa); cl.Q[i].copy(_wa);
      }
      syncCloth(cl);
    });
  }
  function syncCloth(cl) {
    var arr = cl.mesh.geometry.attributes.position.array;
    var rp = cl.ribbon.geometry.attributes.position.array;
    _m2.copy(cl.c.group.matrixWorld).invert();
    var s = cl.c.cfg.height || 1;
    for (var w = 0; w < cl.P.length; w++) {
      _wa.copy(cl.P[w]).applyMatrix4(_m2);
      arr[w * 3] = _wa.x; arr[w * 3 + 1] = _wa.y; arr[w * 3 + 2] = _wa.z;
      if (w % cl.vps === cl.rows - 1) {
        _wd.set(_wa.x, 0, _wa.z);
        if (_wd.lengthSq() > 1e-8) _wd.normalize(); else _wd.set(0, 0, 1);
        var o = Math.floor(w / cl.vps) * 6;
        rp[o] = _wa.x + _wd.x * 0.016; rp[o + 1] = _wa.y - 0.010; rp[o + 2] = _wa.z + _wd.z * 0.016;
        rp[o + 3] = _wa.x + _wd.x * 0.003; rp[o + 4] = _wa.y - 0.080; rp[o + 5] = _wa.z + _wd.z * 0.003;
      }
    }
    cl.mesh.geometry.attributes.position.needsUpdate = true;
    cl.mesh.geometry.computeVertexNormals();
    cl.ribbon.geometry.attributes.position.needsUpdate = true;
    cl.ribbon.geometry.computeVertexNormals();
  }
  var acc = 0;
  return {
    attach: attach,
    reset: function (scene) { all.forEach(function (c) { if (!scene || resolveScene(c) === scene) { c._physSceneSeen = false; } }); },
    resetAll: function () { all.forEach(function (c) { c._physSceneSeen = false; }); },
    step: function (dt, scene) {
      tAmb += dt;
      acc = clamp(acc + clamp(dt, 0, 0.12), 0, 4 * H);
      var breeze = Math.sin(tAmb * 0.5) * 0.014 + Math.sin(tAmb * 1.9) * 0.007;
      var stepped = false;
      while (acc >= H) {
        acc -= H; stepped = true;
        for (var i = 0; i < all.length; i++) {
          var c = all[i];
          if (!c.group.parent || !c._phys) continue;
          if (scene && resolveScene(c) !== scene) continue;
          if (!c._physSceneSeen) { c._physSceneSeen = true; resetChar(c); }
          c.group.updateWorldMatrix(true, false);
          var gy = c.group.matrixWorld.elements[13];
          var col = c._col || (c._col = makeColliders(c));
          updateColliders(c, col);
          for (var k = 0; k < c._phys.chains.length; k++) {
            var ch = c._phys.chains[k];
            ch.refreshFrame();
            ch.colliders[0] = col.head;
            ch.colliders[1] = col.torso;
            ch.step(H, gy, 0.955);
          }
          for (var k2 = 0; k2 < c._phys.cloths.length; k2++) clothStep(c._phys.cloths[k2], H, gy, breeze, col);
        }
      }
      if (stepped) {
        for (var i2 = 0; i2 < all.length; i2++) {
          var cc = all[i2];
          if (!cc._phys || (scene && resolveScene(cc) !== scene)) continue;
          cc._phys.chains.forEach(function (ch) { ch.onSync && ch.onSync(); });
        }
      }
    },
    debugCount: function () { return all.length; }
  };
})();
