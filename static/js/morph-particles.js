/* Kaizentrix Global Solutions — Real-Time Three.js Morphing 3D Particle Engine
   Optimized for silky 60 FPS across BOTH desktop and mobile:
   - Adaptive particle density & DPR cap on narrow screens
   - Automatic pause when scrolled off-screen or tab is hidden
   - Mouse parallax only bound on fine-pointer devices */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || typeof window.THREE === "undefined") return;

  function hasWebGL() {
    try {
      const c = document.createElement("canvas");
      return !!(
        window.WebGLRenderingContext &&
        (c.getContext("webgl") || c.getContext("experimental-webgl"))
      );
    } catch {
      return false;
    }
  }
  if (!hasWebGL()) return;

  const isMobile = window.innerWidth < 768;
  const finePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  const dprCap = isMobile ? 1.5 : 2;

  let tabVisible = !document.hidden;
  document.addEventListener("visibilitychange", () => {
    tabVisible = !document.hidden;
  });

  function observeVisibility(el, onChange) {
    if (!("IntersectionObserver" in window)) {
      onChange(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => onChange(e.isIntersecting)),
      { threshold: 0.05 }
    );
    io.observe(el);
  }

  function createDotTexture() {
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(
      size / 2, size / 2, 0,
      size / 2, size / 2, size / 2
    );
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(147,197,253,0.9)");
    grad.addColorStop(0.7, "rgba(37,99,235,0.28)");
    grad.addColorStop(1, "rgba(37,99,235,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
  }

  const dotTexture = createDotTexture();

  // ------------------------------------------------------------------
  // 1. HERO 3D PARTICLE SPHERE (#kxHeroParticles)
  // ------------------------------------------------------------------
  const heroEl = document.getElementById("kxHeroParticles");
  if (heroEl) {
    const count = isMobile ? 720 : 1500;
    const w = heroEl.clientWidth || window.innerWidth;
    const h = heroEl.clientHeight || 640;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 100);
    camera.position.z = isMobile ? 5.8 : 5.2;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !isMobile });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(w, h);
    heroEl.appendChild(renderer.domElement);

    const pos = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cBlue = new THREE.Color(0x3b82f6);
    const cCyan = new THREE.Color(0x38bdf8);
    const cWhite = new THREE.Color(0xf8fafc);

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = 2.399963229728653 * i;
      const r = 1.62 + (Math.random() - 0.5) * 0.42;

      pos[i * 3] = Math.cos(theta) * radiusAtY * r;
      pos[i * 3 + 1] = y * r;
      pos[i * 3 + 2] = Math.sin(theta) * radiusAtY * r;

      const pick = Math.random();
      const c = pick < 0.45 ? cBlue : pick < 0.78 ? cCyan : cWhite;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: isMobile ? 0.105 : 0.085,
      map: dotTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const sphere = new THREE.Points(geo, mat);
    scene.add(sphere);

    let tx = 0, ty = 0;
    if (finePointer && heroEl.parentElement) {
      heroEl.parentElement.addEventListener("mousemove", (e) => {
        tx = (e.clientX / window.innerWidth - 0.5) * 0.65;
        ty = (e.clientY / window.innerHeight - 0.5) * 0.5;
      }, { passive: true });
    }

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const nw = heroEl.clientWidth || window.innerWidth;
        const nh = heroEl.clientHeight || 640;
        camera.aspect = nw / nh;
        camera.position.z = nw < 768 ? 5.8 : 5.2;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }, 120);
    }, { passive: true });

    let inView = true;
    observeVisibility(heroEl, (v) => (inView = v));

    const clock = new THREE.Clock();
    const animate = () => {
      requestAnimationFrame(animate);
      if (!inView || !tabVisible) return;
      const t = clock.getElapsedTime();
      sphere.rotation.y = t * 0.14 + tx * 0.8;
      sphere.rotation.x = Math.sin(t * 0.25) * 0.12 + ty * 0.55;
      sphere.scale.setScalar(1 + Math.sin(t * 1.1) * 0.025);
      renderer.render(scene, camera);
    };
    animate();
  }

  // ------------------------------------------------------------------
  // 2. SERVICES MORPHING 3D PARTICLE SCULPTURE (#kxServiceMorph)
  //    Recognizable real-world 3D particle silhouettes:
  //    cloud (Cloud & Data House), shield (Security), dna (Data & AI),
  //    bars (Managed IT / Pulse), code (< / > Engineering), cap (Internships)
  // ------------------------------------------------------------------
  const morphEl = document.getElementById("kxServiceMorph");
  if (morphEl) {
    const N = isMobile ? 680 : 1450;
    const w = morphEl.clientWidth || 340;
    const h = morphEl.clientHeight || 340;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.z = isMobile ? 5.8 : 5.3;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !isMobile });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(w, h);
    morphEl.appendChild(renderer.domElement);

    // Helper: sample random point inside a 3D sphere lobe
    function randSphere(cx, cy, cz, rx, ry, rz) {
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = Math.pow(Math.random(), 0.45);
      return [
        cx + r * rx * Math.sin(phi) * Math.cos(theta),
        cy + r * ry * Math.sin(phi) * Math.sin(theta),
        cz + r * rz * Math.cos(phi),
      ];
    }

    // Helper: sample point along a thick 3D line segment
    function randSeg(x1, y1, x2, y2, spread = 0.08) {
      const t = Math.random();
      return [
        x1 + (x2 - x1) * t + (Math.random() - 0.5) * spread,
        y1 + (y2 - y1) * t + (Math.random() - 0.5) * spread,
        (Math.random() - 0.5) * 0.24,
      ];
    }

    function makeShape(type) {
      const arr = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        let x = 0, y = 0, z = 0;
        const u = i / N;

        if (type === "cloud") {
          // Real 3D Cloud floating over a Data Center Server House + uplink streams
          if (i < N * 0.52) {
            // Fluffy multi-lobe volumetric cloud (top)
            const lobe = i % 5;
            const lobes = [
              [-0.85, 0.85, 0, 0.55, 0.42, 0.45],
              [-0.25, 1.15, 0, 0.68, 0.56, 0.52],
              [0.42, 1.08, 0.08, 0.62, 0.50, 0.48],
              [0.95, 0.82, 0, 0.50, 0.38, 0.42],
              [0.05, 0.72, 0, 1.15, 0.28, 0.45],
            ];
            const [cx, cy, cz, rx, ry, rz] = lobes[lobe];
            [x, y, z] = randSphere(cx, cy, cz, rx, ry, rz);
          } else if (i < N * 0.64) {
            // 3 vertical glowing data uplink beams connecting Cloud <-> Data House
            const stream = i % 3;
            const sx = (stream - 1) * 0.62;
            x = sx + (Math.random() - 0.5) * 0.08;
            y = -0.35 + Math.random() * 0.95;
            z = (Math.random() - 0.5) * 0.08;
          } else {
            // Data House / 3 Stacked Server Rack Blades below
            const rack = i % 3;
            const ry = -1.45 + rack * 0.42;
            const edge = i % 4;
            if (edge < 2) {
              x = (Math.random() - 0.5) * 2.2;
              y = ry + (Math.random() - 0.5) * 0.24;
              z = edge === 0 ? 0.45 : -0.45;
            } else {
              x = edge === 2 ? -1.1 : 1.1;
              y = ry + (Math.random() - 0.5) * 0.24;
              z = (Math.random() - 0.5) * 0.9;
            }
          }
        } else if (type === "shield") {
          // Real 3D Security Shield with glowing inner lock
          if (i < N * 0.72) {
            const side = i % 2 === 0 ? 1 : -1;
            const t = Math.random();
            if (t < 0.22) {
              // Top curved brow of shield
              const sx = (Math.random() - 0.5) * 2.3;
              x = sx;
              y = 1.48 - Math.pow(Math.abs(sx) / 1.15, 2) * 0.18 + (Math.random() - 0.5) * 0.12;
              z = (Math.random() - 0.5) * 0.24;
            } else {
              // Tapered classic shield edge + fill
              const ty = (t - 0.22) / 0.78;
              const halfW = 1.18 * (1 - Math.pow(ty, 1.55));
              const fill = i % 5 === 0 ? Math.random() : 1;
              x = side * halfW * fill + (Math.random() - 0.5) * 0.09;
              y = 1.3 - ty * 2.85;
              z = (1 - fill) * 0.25 + (Math.random() - 0.5) * 0.16;
            }
          } else if (i < N * 0.88) {
            // Lock body inside shield
            x = (Math.random() - 0.5) * 0.72;
            y = -0.35 + Math.random() * 0.58;
            z = 0.22 + (Math.random() - 0.5) * 0.16;
          } else {
            // Lock shackle arch
            const a = Math.random() * Math.PI;
            x = Math.cos(a) * 0.24;
            y = 0.23 + Math.sin(a) * 0.3;
            z = 0.22 + (Math.random() - 0.5) * 0.1;
          }
        } else if (type === "dna") {
          // Real 3D Double-Helix DNA + horizontal rungs
          const strand = i % 2 === 0 ? 0 : Math.PI;
          const t = (u - 0.5) * 3.85;
          const ang = t * 2.45 + strand;
          if (i % 9 === 0) {
            const k = (Math.random() - 0.5) * 2;
            x = Math.cos(ang) * 0.96 * k;
            z = Math.sin(ang) * 0.96 * k;
            y = t;
          } else {
            x = Math.cos(ang) * 0.96 + (Math.random() - 0.5) * 0.12;
            z = Math.sin(ang) * 0.96 + (Math.random() - 0.5) * 0.12;
            y = t + (Math.random() - 0.5) * 0.06;
          }
        } else if (type === "bars") {
          // Ascending 3D Bar Chart + Floating Uptime Pulse Line
          if (i < N * 0.76) {
            const bar = i % 4;
            const heights = [0.95, 1.55, 2.15, 2.75];
            const bh = heights[bar];
            x = (bar - 1.5) * 0.82 + (Math.random() - 0.5) * 0.42;
            y = Math.random() * bh - 1.48;
            z = (Math.random() - 0.5) * 0.38;
          } else {
            // Crisp rising trendline hovering above bars
            const k = Math.random();
            const px = -1.55 + k * 3.1;
            const py = -0.35 + k * 1.95 + Math.sin(k * 9) * 0.16;
            x = px;
            y = py + (Math.random() - 0.5) * 0.07;
            z = 0.25;
          }
        } else if (type === "code") {
          // Real 3D Software Code Symbol:  <  /  >
          const part = i % 6;
          if (part === 0) [x, y, z] = randSeg(-1.45, 0.0, -0.78, 0.72, 0.11);
          else if (part === 1) [x, y, z] = randSeg(-1.45, 0.0, -0.78, -0.72, 0.11);
          else if (part === 2 || part === 3) [x, y, z] = randSeg(-0.32, -0.95, 0.32, 0.95, 0.11);
          else if (part === 4) [x, y, z] = randSeg(1.45, 0.0, 0.78, 0.72, 0.11);
          else [x, y, z] = randSeg(1.45, 0.0, 0.78, -0.72, 0.11);
        } else {
          // Real 3D Graduation Cap (Mortarboard) + Rising Spark Stars (Internships)
          if (i < N * 0.55) {
            // Tilted diamond mortarboard top
            const a = (Math.random() - 0.5) * 2.1;
            const b = (Math.random() - 0.5) * 2.1;
            x = (a - b) * 0.72;
            z = (a + b) * 0.62;
            y = 0.45 + (a + b) * 0.06 + (Math.random() - 0.5) * 0.08;
          } else if (i < N * 0.80) {
            // Fitted cylindrical cap crown underneath
            const ang = Math.random() * Math.PI * 2;
            x = Math.cos(ang) * 0.78;
            z = Math.sin(ang) * 0.78;
            y = -0.35 + Math.random() * 0.72;
          } else if (i < N * 0.90) {
            // Hanging tassel on the right
            x = 1.25 + (Math.random() - 0.5) * 0.08;
            y = -0.58 + Math.random() * 0.98;
            z = (Math.random() - 0.5) * 0.08;
          } else {
            // Floating growth sparks around the cap
            const ang = Math.random() * Math.PI * 2;
            const rad = 1.55 + Math.random() * 0.55;
            x = Math.cos(ang) * rad;
            y = 0.75 + Math.random() * 1.1;
            z = Math.sin(ang) * 0.6;
          }
        }

        arr[i * 3] = x;
        arr[i * 3 + 1] = y;
        arr[i * 3 + 2] = z;
      }
      return arr;
    }

    const shapes = {
      cloud: makeShape("cloud"),
      shield: makeShape("shield"),
      dna: makeShape("dna"),
      bars: makeShape("bars"),
      code: makeShape("code"),
      cap: makeShape("cap"),
    };

    const currentPos = new Float32Array(shapes.cloud);
    const colors = new Float32Array(N * 3);
    const c1 = new THREE.Color(0x60a5fa);
    const c2 = new THREE.Color(0xffffff);
    const c3 = new THREE.Color(0x38bdf8);
    for (let i = 0; i < N; i++) {
      const c = i % 3 === 0 ? c2 : i % 2 === 0 ? c1 : c3;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(currentPos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: isMobile ? 0.115 : 0.098,
      map: dotTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const cloud = new THREE.Points(geo, mat);
    scene.add(cloud);

    let targetShape = shapes.cloud;
    let activeName = "cloud";
    window.setKaizentrixMorph = (name) => {
      if (shapes[name]) {
        targetShape = shapes[name];
        activeName = name;
      }
    };

    let mResize = null;
    window.addEventListener("resize", () => {
      clearTimeout(mResize);
      mResize = setTimeout(() => {
        const nw = morphEl.clientWidth || 340;
        const nh = morphEl.clientHeight || 340;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }, 120);
    }, { passive: true });

    let inView = true;
    observeVisibility(morphEl, (v) => (inView = v));

    const clock = new THREE.Clock();
    const animateMorph = () => {
      requestAnimationFrame(animateMorph);
      if (!inView || !tabVisible) return;
      const t = clock.getElapsedTime();
      const attr = geo.attributes.position;
      const arr = attr.array;

      for (let i = 0; i < arr.length; i++) {
        arr[i] += (targetShape[i] - arr[i]) * 0.075;
      }
      attr.needsUpdate = true;

      // Gentle sway for front-facing icons (< / >, Shield, Cloud House) so silhouettes stay unmistakably clear!
      if (activeName === "dna" || activeName === "cap") {
        cloud.rotation.y = t * 0.42;
        cloud.rotation.x = Math.sin(t * 0.35) * 0.12;
      } else {
        cloud.rotation.y = Math.sin(t * 0.55) * 0.38;
        cloud.rotation.x = Math.sin(t * 0.35) * 0.09;
      }
      renderer.render(scene, camera);
    };
    animateMorph();
  }
});

// ------------------------------------------------------------------
// 3. STUDENT & AI JOURNEY MORPH SCULPTURE (#kxStudentMorph)
//    4 distinct 3D shapes: neural (Training), torus (Modeling),
//    pyramid (Building), spiral (Cloud Deployment)
// ------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = document.getElementById("kxStudentMorph");
  if (!el || prefersReduced || typeof window.THREE === "undefined") return;

  try {
    const t = document.createElement("canvas");
    if (!(t.getContext("webgl") || t.getContext("experimental-webgl"))) return;
  } catch {
    return;
  }

  const isMobile = window.innerWidth < 768;
  const N = isMobile ? 520 : 1080;
  const w = el.clientWidth || 320;
  const h = el.clientHeight || 300;

  const size = 64;
  const tc = document.createElement("canvas");
  tc.width = size;
  tc.height = size;
  const ctx = tc.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(125,211,252,0.92)");
  g.addColorStop(0.7, "rgba(14,165,233,0.32)");
  g.addColorStop(1, "rgba(14,165,233,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const dotTex = new THREE.CanvasTexture(tc);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  camera.position.z = isMobile ? 5.3 : 5.0;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !isMobile });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setSize(w, h);
  el.appendChild(renderer.domElement);

  function buildStudentShape(type) {
    const arr = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      let x = 0, y = 0, z = 0;
      const u = i / N;

      if (type === "neural") {
        // 4 parallel layered neural planes connected horizontally
        const layer = i % 4;
        const lx = (layer - 1.5) * 1.05;
        const ring = Math.sqrt(Math.random()) * 1.1;
        const ang = Math.random() * Math.PI * 2;
        x = lx + (Math.random() - 0.5) * 0.18;
        y = Math.cos(ang) * ring;
        z = Math.sin(ang) * ring;
      } else if (type === "torus") {
        // Smooth hyper-torus manifold (model weights & optimization)
        const major = 1.32;
        const minor = 0.48;
        const a = u * Math.PI * 2 * 18;
        const b = Math.random() * Math.PI * 2;
        x = (major + minor * Math.cos(b)) * Math.cos(a);
        y = minor * Math.sin(b);
        z = (major + minor * Math.cos(b)) * Math.sin(a);
      } else if (type === "pyramid") {
        // 3D modular architecture stack / pyramid
        const level = Math.random();
        const half = (1 - level) * 1.55;
        const edge = i % 4;
        if (edge === 0) { x = (Math.random() - 0.5) * 2 * half; z = half; }
        else if (edge === 1) { x = (Math.random() - 0.5) * 2 * half; z = -half; }
        else if (edge === 2) { z = (Math.random() - 0.5) * 2 * half; x = half; }
        else { z = (Math.random() - 0.5) * 2 * half; x = -half; }
        y = level * 2.5 - 1.25;
      } else {
        // Expanding 3D orbital galaxy spiral (cloud deployment)
        const arm = i % 3;
        const r = Math.pow(Math.random(), 0.75) * 2.05;
        const ang = r * 2.3 + (arm * Math.PI * 2) / 3 + (Math.random() - 0.5) * 0.35;
        x = Math.cos(ang) * r;
        z = Math.sin(ang) * r;
        y = (Math.random() - 0.5) * (0.65 - r * 0.22);
      }

      arr[i * 3] = x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = z;
    }
    return arr;
  }

  const shapes = {
    neural: buildStudentShape("neural"),
    torus: buildStudentShape("torus"),
    pyramid: buildStudentShape("pyramid"),
    spiral: buildStudentShape("spiral"),
  };

  const current = new Float32Array(shapes.neural);
  const colors = new Float32Array(N * 3);
  const cCyan = new THREE.Color(0x38bdf8);
  const cWhite = new THREE.Color(0xf8fafc);
  const cBlue = new THREE.Color(0x2563eb);

  for (let i = 0; i < N; i++) {
    const c = i % 4 === 0 ? cWhite : i % 2 === 0 ? cCyan : cBlue;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(current, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: isMobile ? 0.11 : 0.088,
    map: dotTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const cloud = new THREE.Points(geo, mat);
  scene.add(cloud);

  let target = shapes.neural;
  window.setKaizentrixStudentMorph = (name) => {
    if (shapes[name]) target = shapes[name];
  };

  let rt = null;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const nw = el.clientWidth || 320;
      const nh = el.clientHeight || 300;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    }, 120);
  }, { passive: true });

  let visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => entries.forEach((e) => (visible = e.isIntersecting)),
      { threshold: 0.05 }
    ).observe(el);
  }

  const clock = new THREE.Clock();
  const loop = () => {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    const t = clock.getElapsedTime();
    const attr = geo.attributes.position;
    const arr = attr.array;
    for (let i = 0; i < arr.length; i++) {
      arr[i] += (target[i] - arr[i]) * 0.07;
    }
    attr.needsUpdate = true;
    cloud.rotation.y = t * 0.28;
    cloud.rotation.x = Math.sin(t * 0.35) * 0.18;
    renderer.render(scene, camera);
  };
  loop();
});

// ------------------------------------------------------------------
// 4. LIGHT-MODE 3D MORPH SCULPTURE (#kxHtdMorph on Home White Canvas)
//    Vibrant Cobalt Blue + Obsidian Navy + Sky Cyan ink beads on WHITE!
//    Shapes: target (Hire), neural (Train), lattice (Build), globe (Deploy)
// ------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = document.getElementById("kxHtdMorph");
  if (!el || prefersReduced || typeof window.THREE === "undefined") return;

  try {
    const t = document.createElement("canvas");
    if (!(t.getContext("webgl") || t.getContext("experimental-webgl"))) return;
  } catch {
    return;
  }

  const isMobile = window.innerWidth < 768;
  const N = isMobile ? 480 : 960;
  const w = el.clientWidth || 340;
  const h = el.clientHeight || 340;

  // Crisp opaque-center dot texture for clean visibility on WHITE background
  const size = 64;
  const tc = document.createElement("canvas");
  tc.width = size;
  tc.height = size;
  const ctx = tc.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.55, "rgba(255,255,255,0.92)");
  g.addColorStop(0.85, "rgba(255,255,255,0.28)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const crispDot = new THREE.CanvasTexture(tc);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  camera.position.z = isMobile ? 5.4 : 5.0;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !isMobile });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setSize(w, h);
  el.appendChild(renderer.domElement);

  function buildHtdShape(type) {
    const arr = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      let x = 0, y = 0, z = 0;
      const u = i / N;

      if (type === "target") {
        // Concentric 3D radar rings + center core (Hire / Selection)
        const ring = i % 3;
        const rad = ring === 0 ? 0.55 : ring === 1 ? 1.15 : 1.72;
        const ang = u * Math.PI * 2 * (ring + 4);
        x = Math.cos(ang) * rad;
        y = Math.sin(ang) * rad;
        z = (Math.random() - 0.5) * 0.25 + Math.sin(ang * 2) * 0.18;
      } else if (type === "neural") {
        // 3D stacked neural layers (Train / AI Learning)
        const layer = i % 4;
        const lx = (layer - 1.5) * 0.96;
        const r = Math.sqrt(Math.random()) * 1.05;
        const a = Math.random() * Math.PI * 2;
        x = lx + (Math.random() - 0.5) * 0.12;
        y = Math.cos(a) * r;
        z = Math.sin(a) * r;
      } else if (type === "lattice") {
        // Interlocking 3D architecture octahedron / crystal (Build)
        const rad = 1.65;
        const a = Math.random() * Math.PI * 2;
        const hv = (Math.random() - 0.5) * 2;
        const ringR = (1 - Math.abs(hv)) * rad;
        x = Math.cos(a) * ringR;
        y = hv * rad * 1.05;
        z = Math.sin(a) * ringR;
      } else {
        // Global meridian sphere (Deploy worldwide)
        const yy = 1 - u * 2;
        const rr = Math.sqrt(1 - yy * yy);
        const th = 2.39996 * i;
        const rad = 1.56 + (Math.random() - 0.5) * 0.12;
        x = Math.cos(th) * rr * rad;
        y = yy * rad;
        z = Math.sin(th) * rr * rad;
      }

      arr[i * 3] = x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = z;
    }
    return arr;
  }

  const shapes = {
    target: buildHtdShape("target"),
    neural: buildHtdShape("neural"),
    lattice: buildHtdShape("lattice"),
    globe: buildHtdShape("globe"),
  };

  const current = new Float32Array(shapes.target);
  const colors = new Float32Array(N * 3);
  const cCobalt = new THREE.Color(0x2563eb);
  const cNavy = new THREE.Color(0x0f172a);
  const cSky = new THREE.Color(0x0284c7);

  for (let i = 0; i < N; i++) {
    const c = i % 3 === 0 ? cNavy : i % 2 === 0 ? cCobalt : cSky;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(current, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: isMobile ? 0.115 : 0.095,
    map: crispDot,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });

  const cloud = new THREE.Points(geo, mat);
  scene.add(cloud);

  let target = shapes.target;
  window.setKaizentrixHtdMorph = (name) => {
    if (shapes[name]) target = shapes[name];
  };

  let rt = null;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const nw = el.clientWidth || 340;
      const nh = el.clientHeight || 340;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    }, 120);
  }, { passive: true });

  let visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => entries.forEach((e) => (visible = e.isIntersecting)),
      { threshold: 0.05 }
    ).observe(el);
  }

  const clock = new THREE.Clock();
  const loop = () => {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    const t = clock.getElapsedTime();
    const attr = geo.attributes.position;
    const arr = attr.array;
    for (let i = 0; i < arr.length; i++) {
      arr[i] += (target[i] - arr[i]) * 0.075;
    }
    attr.needsUpdate = true;
    cloud.rotation.y = t * 0.3;
    cloud.rotation.x = Math.sin(t * 0.4) * 0.18;
    renderer.render(scene, camera);
  };
  loop();
});
