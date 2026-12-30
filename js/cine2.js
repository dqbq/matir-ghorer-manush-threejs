"use strict";
/* ================= Cine — cinematic post chain =================
   Renders the scene into an HDR target, adds a restrained bloom (lamps, sky,
   fireflies), then a filmic final pass: ACES tone mapping, gentle saturation /
   contrast grade, warm lift, soft vignette and fine grain. Falls back to a
   plain renderer.render when WebGL2 float targets are unavailable or
   ?nopost is passed.                                                  */
var Cine = (function () {
  var rt = null, rtBlur = null, bloom = null, W = 0, H = 0, failed = false;
  var quadScene = new THREE.Scene(), quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  var quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial());
  quad.frustumCulled = false; quadScene.add(quad);
  var uFinal = {
    tColor: { value: null }, uRes: { value: new THREE.Vector2() },
    uTime: { value: 0 }, uGrain: { value: 0.028 }, uVig: { value: 0.16 }
  };
  var finalMat = new THREE.ShaderMaterial({
    uniforms: uFinal, depthTest: false, depthWrite: false,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: [
      "uniform sampler2D tColor; uniform vec2 uRes; uniform float uTime, uGrain, uVig;",
      "varying vec2 vUv;",
      "#include <common>",
      "float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }",
      "void main(){",
      "  vec2 c = vUv - 0.5; float r2 = dot(c, c);",
      "  vec3 col = texture2D(tColor, vUv).rgb;",                // bloom already composited upstream
      "  gl_FragColor = vec4(col, 1.0);",
      "#include <tonemapping_fragment>",
      "#include <colorspace_fragment>",
      "  vec3 dc = gl_FragColor.rgb;",
      "  float l = dot(dc, vec3(0.299, 0.587, 0.114));",
      "  dc = mix(vec3(l), dc, 1.07);",                           // saturation
      "  dc = pow(max(dc, 0.0), vec3(0.98, 0.99, 1.02));",        // warm highs, cool lows
      "  dc = (dc - 0.5) * 1.055 + 0.5 + 0.006;",                 // contrast + gentle lift
      "  dc *= 1.0 - uVig * smoothstep(0.22, 1.05, r2 * 1.8);",   // vignette (the DOM adds more)
      "  dc += (hash12(vUv * uRes + fract(uTime) * 173.0) - 0.5) * uGrain;",
      "  gl_FragColor = vec4(dc, 1.0);",
      "}"
    ].join("\n")
  });

  function init(w, h) {
    if (rt) return true;
    try {
      rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
      rtBlur = new THREE.WebGLRenderTarget(w >> 1, h >> 1, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
      bloom = new THREE.UnrealBloomPass(new THREE.Vector2(w, h), 0.34, 0.5, 0.72);
      W = w; H = h;
      uFinal.uRes.value.set(w, h);
      return true;
    } catch (e) { failed = true; return false; }
  }
  return {
    setSize: function (w, h) {
      if (failed) return;
      if (!rt && !init(w, h)) return;
      W = w; H = h;
      rt.setSize(w, h); rtBlur.setSize(w >> 1, h >> 1); bloom.setSize(w, h);
      uFinal.uRes.value.set(w, h);
    },
    render: function (scene, camera) {
      if (failed || !rt) { renderer.render(scene, camera); return; }
      var size = renderer.getDrawingBufferSize(new THREE.Vector2());
      if (size.x !== W || size.y !== H) this.setSize(size.x, size.y);
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera);
      bloom.render(renderer, null, rt, 0, false);        // additive bloom into the HDR target
      uFinal.tColor.value = rt.texture;
      uFinal.uTime.value = performance.now() / 1000;
      quad.material = finalMat;
      renderer.setRenderTarget(null);
      renderer.render(quadScene, quadCam);
    },
    enabled: true
  };
})();
