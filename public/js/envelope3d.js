/* 3D wedding envelope — paper flaps on hinges, raised wax seal with metal-gold monogram,
   embossed roses that catch real light, soft shadows. Built on three.js + GSAP. */
import * as THREE from './three.module.min.js';

const K = 0.9 / 720;                       // photo px -> world units (envelope 0.9 x 1.6)
const EW = 0.9, EH = 1.6;
const X = px => (px - 360) * K;
const Y = py => (640 - py) * K;
const SEAL = { x: X(338), y: Y(644), r: 124 * K, face: 92 * K };

export function createEnvelope(host, opts) {
  opts = opts || {};
  const base = opts.base || 'assets/env3d/';
  const gsap = window.gsap;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0xEAD8CF);
  host.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.01, 20);
  const loader = new THREE.TextureLoader();
  const tex = (f, srgb = true) => { const t = loader.load(base + f); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

  /* light: key from top-left like the photograph, soft sky fill */
  const key = new THREE.DirectionalLight(0xFFF8F0, 2.45);
  key.position.set(-0.55, 0.75, 1.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -1.4, right: 1.4, top: 1.4, bottom: -1.4, near: 0.1, far: 4 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.002; key.shadow.radius = 5;
  scene.add(key);
  const hemi = new THREE.HemisphereLight(0xFFFDF8, 0xEFE6DC, 1.3);
  scene.add(hemi);
  const glowLight = new THREE.DirectionalLight(0xFFE6BC, 0);   // light escaping from inside
  glowLight.position.set(0.3, -0.4, 2);
  scene.add(glowLight);

  /* soft environment so metal gold has something to reflect */
  const envCanvas = document.createElement('canvas'); envCanvas.width = 256; envCanvas.height = 128;
  const ec = envCanvas.getContext('2d'); const gr = ec.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, '#fffaf0'); gr.addColorStop(.45, '#f6e6c8'); gr.addColorStop(.55, '#c9a878'); gr.addColorStop(1, '#7a6048');
  ec.fillStyle = gr; ec.fillRect(0, 0, 256, 128);
  ec.fillStyle = 'rgba(255,255,255,.9)'; ec.fillRect(40, 18, 60, 22); ec.fillRect(170, 30, 30, 14);
  const envTex = new THREE.CanvasTexture(envCanvas); envTex.mapping = THREE.EquirectangularReflectionMapping; envTex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromEquirectangular(envTex).texture;

  /* table + inside of the pocket + card */
  const table = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ color: 0xEDDCD3, roughness: 1 }));
  table.position.z = -0.006; table.receiveShadow = true; scene.add(table);

  const liner = tex('liner.jpg'); liner.wrapS = liner.wrapT = THREE.RepeatWrapping;
  const pocketLiner = liner.clone(); pocketLiner.repeat.set(EW / 0.16, EH / 0.16);
  const pocket = new THREE.Mesh(new THREE.PlaneGeometry(EW, EH), new THREE.MeshStandardMaterial({ map: pocketLiner, roughness: .9 }));
  pocket.receiveShadow = true; scene.add(pocket);

  const card = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8 * 16 / 9),
    new THREE.MeshStandardMaterial({ map: tex('card.jpg'), roughness: .85, emissive: 0xFFF1D6, emissiveIntensity: 0 }));
  card.position.z = 0.003; card.castShadow = card.receiveShadow = true; scene.add(card);

  /* shared uniforms for the gold light running through the embossed roses */
  const U = { uReach: { value: 0 }, uSheen: { value: -1 }, uGold: { value: 0 }, uCenter: { value: new THREE.Vector2(SEAL.x, SEAL.y) } };

  function flapMaterial(name, box) {
    const m = new THREE.MeshStandardMaterial({
      map: tex(name + '.jpg'), bumpMap: tex(name + '-hg.png', false), bumpScale: 2.2,
      roughness: .88, metalness: 0, emissive: 0xD9A653, emissiveMap: tex(name + '-hg.png', false), emissiveIntensity: 1,
    });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U, { uBox: { value: new THREE.Vector4(box[0], box[1], box[2], box[3]) } });
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vEnv;\nuniform vec4 uBox;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvEnv = uBox.xy + uv * uBox.zw;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec2 vEnv; uniform float uReach, uSheen, uGold; uniform vec2 uCenter;`)
        .replace('#include <emissivemap_fragment>', `
          vec4 hg = texture2D(emissiveMap, vEmissiveMapUv);
          float g = hg.g * .22 + hg.r * .9;
          float d = distance(vEnv, uCenter);
          float reach = smoothstep(uReach, uReach - 0.16, d);
          float sheen = exp(-pow((vEnv.y + vEnv.x * .35 - uSheen) / .07, 2.0));
          totalEmissiveRadiance = emissive * g * uGold * reach * (0.8 + 1.6 * sheen);`);
    };
    return m;
  }

  /* flap outlines in photo px — hinge edge first */
  const FL = {
    bottom: { pts: [[0, 1280], [720, 1280], [338, 690]], box: [0, 600, 720, 1280], hinge: 'bottom', z: 0.005 },
    top: { pts: [[0, 0], [720, 0], [338, 600]], box: [0, 0, 720, 700], hinge: 'top', z: 0.009 },
    right: { pts: [[720, 0], [720, 1280], [236, 644]], box: [226, 0, 720, 1280], hinge: 'right', z: 0.016 },
    left: { pts: [[0, 0], [0, 1280], [440, 644]], box: [0, 0, 450, 1280], hinge: 'left', z: 0.022 },
  };
  const flaps = {}, aoStrips = [];
  const ac = document.createElement('canvas'); ac.width = 64; ac.height = 4;
  const ax = ac.getContext('2d'), ag = ax.createLinearGradient(0, 0, 64, 0);
  ag.addColorStop(0, 'rgba(255,255,255,1)'); ag.addColorStop(.25, 'rgba(255,255,255,.45)'); ag.addColorStop(1, 'rgba(255,255,255,0)');
  ax.fillStyle = ag; ax.fillRect(0, 0, 64, 4);
  const aoMat = new THREE.MeshBasicMaterial({ color: 0x6b5545, alphaMap: new THREE.CanvasTexture(ac), transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide });
  for (const [name, f] of Object.entries(FL)) {
    const pivot = new THREE.Group();
    const px = { left: -EW / 2, right: EW / 2, top: 0, bottom: 0 }[f.hinge];
    const py = { left: 0, right: 0, top: EH / 2, bottom: -EH / 2 }[f.hinge];
    pivot.position.set(px, py, f.z);
    // rounded tip: trace the triangle with a softened apex
    const P = f.pts.map(([a, b]) => new THREE.Vector2(X(a) - px, Y(b) - py));
    const shape = new THREE.Shape();
    const tip = P[2], r = 0.035;
    const a1 = P[1].clone().sub(tip).normalize().multiplyScalar(r).add(tip);
    const a2 = P[0].clone().sub(tip).normalize().multiplyScalar(r).add(tip);
    shape.moveTo(P[0].x, P[0].y); shape.lineTo(P[1].x, P[1].y); shape.lineTo(a1.x, a1.y);
    shape.quadraticCurveTo(tip.x, tip.y, a2.x, a2.y); shape.lineTo(P[0].x, P[0].y);
    const geo = new THREE.ShapeGeometry(shape, 24);
    // uv from the texture box (in world coords at rest)
    const bx0 = X(f.box[0]), bx1 = X(f.box[2]), by1 = Y(f.box[1]), by0 = Y(f.box[3]);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const wx = pos.getX(i) + px, wy = pos.getY(i) + py;
      uv.setXY(i, (wx - bx0) / (bx1 - bx0), (wy - by0) / (by1 - by0));
    }
    const front = new THREE.Mesh(geo, flapMaterial(name, [bx0, by0, bx1 - bx0, by1 - by0]));
    const lt = liner.clone(); lt.repeat.set((bx1 - bx0) / 0.16, (by1 - by0) / 0.16);
    const back = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: lt, roughness: .9, side: THREE.BackSide }));
    back.position.z = -0.0006;
    for (const m of [front, back]) { m.castShadow = true; m.receiveShadow = true; pivot.add(m); }
    // soft contact shadow cast onto the layer below, along both free edges
    const below = f.z - ({ left: 0.016, right: 0.009, top: 0.005, bottom: 0.0 }[name]);
    if (name !== 'bottom') for (const [A, B] of [[P[1], a1], [a2, P[0]]]) {
      const dir = B.clone().sub(A), nrm = new THREE.Vector2(dir.y, -dir.x).normalize();
      const mid = A.clone().add(B).multiplyScalar(.5), c = P[0].clone().add(P[1]).add(tip).multiplyScalar(1 / 3);
      if (nrm.dot(c.clone().sub(mid)) > 0) nrm.negate();               // point away from the flap
      const w = 0.016, g = new THREE.BufferGeometry();
      const q = [A, B, B.clone().add(nrm.clone().multiplyScalar(w)), A.clone().add(nrm.clone().multiplyScalar(w))];
      g.setAttribute('position', new THREE.Float32BufferAttribute(q.flatMap(v => [v.x, v.y, below - f.z + 0.0004]), 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 0, 1, 0, 1, 0], 2));
      g.setIndex([0, 1, 2, 0, 2, 3]);
      const sm = new THREE.Mesh(g, aoMat); sm.renderOrder = 2; pivot.add(sm); aoStrips.push(sm);
    }
    scene.add(pivot);
    flaps[name] = pivot;
  }

  /* wax seal: wavy disc with rounded edge, sits on the left flap */
  const seal = new THREE.Group();
  const ws = new THREE.Shape();
  for (let i = 0; i <= 180; i++) {
    const t = i / 180 * Math.PI * 2;
    const rr = SEAL.r * (0.955 + 0.03 * Math.sin(t * 9 + .4) + 0.012 * Math.sin(t * 23 + 1.3));
    const x = Math.cos(t) * rr, y = Math.sin(t) * rr;
    i ? ws.lineTo(x, y) : ws.moveTo(x, y);
  }
  const waxGeo = new THREE.ExtrudeGeometry(ws, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.02, bevelSegments: 8, curveSegments: 90 });
  const wax = new THREE.Mesh(waxGeo, new THREE.MeshPhysicalMaterial({ color: 0xF0E2DC, roughness: .42, clearcoat: .7, clearcoatRoughness: .3, sheen: .3, sheenColor: 0xFFF0EA }));
  wax.castShadow = true; wax.receiveShadow = true; seal.add(wax);
  const topZ = 0.006 + 0.014 + 0.0004;
  const waxMat = wax.material;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(SEAL.face * .985, 0.0065, 20, 160), waxMat);
  rim.scale.z = .55; rim.position.z = topZ - 0.0008; rim.castShadow = true; seal.add(rim);
  const goldTex = tex('seal-gold.png', false);
  const gold = new THREE.Mesh(new THREE.PlaneGeometry(192 * K, 192 * K),
    new THREE.MeshStandardMaterial({ color: 0xE6CF9C, metalness: 1, roughness: .32, alphaMap: goldTex, transparent: true, alphaTest: .5, envMap, envMapIntensity: 1.05, bumpMap: tex('seal-gold-h.png', false), bumpScale: 2 }));
  gold.position.z = topZ + 0.0006; seal.add(gold);
  /* light circling the inside rim while waiting */
  const rc = document.createElement('canvas'); rc.width = rc.height = 256;
  const rx = rc.getContext('2d'); const cg = rx.createConicGradient(0, 128, 128);
  cg.addColorStop(0, 'rgba(214,170,92,0)'); cg.addColorStop(.62, 'rgba(214,170,92,0)'); cg.addColorStop(.9, 'rgba(222,182,104,.75)');
  cg.addColorStop(.975, 'rgba(255,240,205,1)'); cg.addColorStop(.995, 'rgba(255,255,250,1)'); cg.addColorStop(1, 'rgba(214,170,92,0)');
  rx.fillStyle = cg; rx.fillRect(0, 0, 256, 256);
  const ringTex = new THREE.CanvasTexture(rc); ringTex.colorSpace = THREE.SRGBColorSpace;
  const ring = new THREE.Mesh(new THREE.RingGeometry(SEAL.face * .968, SEAL.face * 1.0, 200),
    new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, opacity: 0 }));
  ring.position.z = topZ + 0.0045; seal.add(ring);
  const ringBase = new THREE.Mesh(new THREE.RingGeometry(SEAL.face * .978, SEAL.face * .99, 200),
    new THREE.MeshBasicMaterial({ color: 0xCFAE6E, transparent: true, opacity: 0, depthWrite: false }));
  ringBase.position.z = topZ + 0.004; seal.add(ringBase);
  flaps.left.add(seal);
  seal.position.set(SEAL.x + EW / 2, SEAL.y, 0.0146);

  /* framing: cover on phones, contain (with the table around) on wide screens */
  const cam = { push: 0, lift: 0 };
  function frame() {
    const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const aspect = w / h, envA = EW / EH;
    let visH = aspect < .8 ? Math.min(EH, EW / aspect) * 1.0 : EH * 1.1;
    const fov = THREE.MathUtils.degToRad(camera.fov);
    let dist = visH / 2 / Math.tan(fov / 2);
    camera.position.set(0, -cam.lift, dist * (1 - cam.push) + 0.02);
    camera.lookAt(0, cam.lift * .2, 0);
    camera.updateProjectionMatrix();
    return { dist, visH };
  }
  let base0 = frame();
  addEventListener('resize', () => { base0 = frame(); });

  let raf, running = true, t0 = performance.now();
  function loop(now) {
    if (!running) return;
    const t = (now - t0) / 1000;
    ring.rotation.z = -t * 1.75;
    frame();
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);

  /* ready once every texture has arrived */
  const ready = new Promise(res => { THREE.DefaultLoadingManager.onLoad = () => res(); });
  ready.then(() => { gsap.to([ring.material, ringBase.material], { opacity: (i) => i ? .5 : 1, duration: 1.4, delay: .3 }); });

  function open() {
    return new Promise(done => {
      const tl = gsap.timeline({ onComplete: done });
      const ease = 'power2.inOut';
      tl.to([ring.material, ringBase.material], { opacity: 0, duration: .5 }, 0)
        // 1 · gold light runs outward through the embossed roses
        .to(U.uGold, { value: 1, duration: .5, ease: 'sine.out' }, 0)
        .fromTo(U.uReach, { value: 0 }, { value: 1.3, duration: 1.9, ease }, 0)
        .fromTo(U.uSheen, { value: -1.1 }, { value: 1.2, duration: 1.4, ease: 'sine.inOut' }, .5)
        // 2 · side flaps lift away together, the seal leaves with the left one
        .to(aoMat, { opacity: 0, duration: .35 }, 1.7)
        .to(cam, { push: -.42, duration: 2.3, ease: 'sine.inOut' }, 1.6)
        .to(flaps.left.rotation, { y: -Math.PI * .985, duration: 1.7, ease }, 1.7)
        .to(flaps.right.rotation, { y: Math.PI * .985, duration: 1.7, ease }, 1.8)
        .to(flaps.left.position, { z: 0.03, duration: .85, ease: 'sine.out', yoyo: true, repeat: 1 }, 1.7)
        .to(U.uGold, { value: .35, duration: 1.4 }, 2.0)
        .to(glowLight, { intensity: 0.35, duration: 1.2 }, 2.1)
        // 3 · top and bottom fold back
        .to(flaps.top.rotation, { x: -Math.PI * .985, duration: 1.5, ease }, 2.75)
        .to(flaps.bottom.rotation, { x: Math.PI * .985, duration: 1.5, ease }, 2.85)
        // 4 · the card rises into warm light, we move in
        .to(card.position, { z: 0.09, duration: 1.8, ease: 'power2.out' }, 3.9)
        .to(card.rotation, { x: .04, duration: 1.8, ease: 'sine.inOut' }, 3.9)
        .to(glowLight, { intensity: .8, duration: 1.4 }, 3.8)
        .to(card.material, { emissiveIntensity: .16, duration: 1.4, ease: 'power1.in' }, 4.2)
        .to(cam, { push: .4, duration: 2.1, ease: 'power2.inOut' }, 3.9);
      api.timeline = tl;
    });
  }
  function destroy() {
    running = false; cancelAnimationFrame(raf);
    renderer.dispose(); renderer.domElement.remove();
  }
  const api = { ready, open, destroy, renderer, scene, camera, flaps, U, seal, card };
  return api;
}
