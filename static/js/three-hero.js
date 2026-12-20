/* Kaizentrix Global Solutions — Lightweight Three.js 3D WebGL Scenes
   Gracefully degrades if WebGL or Three.js is unavailable or reduced-motion is on. */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || typeof window.THREE === "undefined") return;

  function canUseWebGL() {
    try {
      const c = document.createElement("canvas");
      return !!(
        window.WebGLRenderingContext &&
        (c.getContext("webgl") || c.getContext("experimental-webgl"))
      );
    } catch (e) {
      return false;
    }
  }
  if (!canUseWebGL()) return;

  // ------------------------------------------------------------------
  // SCENE 1: Home Hero — Floating Glass Icosahedron + Orbital Rings
  // ------------------------------------------------------------------
  const heroContainer = document.getElementById("threeHeroStage");
  if (heroContainer) {
    const fallbackCube = heroContainer.querySelector(".css-cube-fallback");
    if (fallbackCube) fallbackCube.style.display = "none";

    const width = heroContainer.clientWidth || 420;
    const height = heroContainer.clientHeight || 380;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.z = 6.2;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.setAttribute("aria-hidden", "true");
    heroContainer.insertBefore(renderer.domElement, heroContainer.firstChild);

    // Subtle crisp lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const keyLight = new THREE.DirectionalLight(0x2563eb, 1.35);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-5, -3, 3);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Inner glowing sapphire core
    const coreGeo = new THREE.IcosahedronGeometry(1.15, 0);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x2563eb,
      roughness: 0.25,
      metalness: 0.15,
      transparent: true,
      opacity: 0.82,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    // Outer architectural black wireframe shell
    const wireGeo = new THREE.IcosahedronGeometry(1.55, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    group.add(wireMesh);

    // Orbiting blue torus ring 1
    const ringGeo1 = new THREE.TorusGeometry(2.05, 0.028, 12, 96);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.65,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.1;
    group.add(ring1);

    // Orbiting subtle slate torus ring 2
    const ringGeo2 = new THREE.TorusGeometry(2.38, 0.016, 10, 96);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x09090b,
      transparent: true,
      opacity: 0.24,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI * 0.32;
    ring2.rotation.y = Math.PI * 0.28;
    group.add(ring2);

    // Floating 3D data particle field around the core
    const particleCount = 70;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.9 + Math.random() * 1.45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x2563eb,
      size: 0.06,
      transparent: true,
      opacity: 0.72,
    });
    const particles = new THREE.Points(pGeo, pMat);
    group.add(particles);

    // Mouse parallax target
    let targetX = 0;
    let targetY = 0;
    window.addEventListener("mousemove", (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.65;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.55;
    });

    const onResize = () => {
      const w = heroContainer.clientWidth || 420;
      const h = heroContainer.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    const animateHero = () => {
      requestAnimationFrame(animateHero);
      const t = clock.getElapsedTime();

      coreMesh.rotation.y = t * 0.35;
      coreMesh.rotation.x = t * 0.2;
      wireMesh.rotation.y = -t * 0.18;
      wireMesh.rotation.z = t * 0.1;
      ring1.rotation.z = t * 0.4;
      ring2.rotation.z = -t * 0.28;
      particles.rotation.y = t * 0.08;

      group.rotation.y += (targetX - group.rotation.y) * 0.04;
      group.rotation.x += (targetY - group.rotation.x) * 0.04;
      group.position.y = Math.sin(t * 1.1) * 0.12;

      renderer.render(scene, camera);
    };
    animateHero();
  }

  // ------------------------------------------------------------------
  // SCENE 2: Projects / Portfolio Header — 3D Architecture Blueprint City
  //          (Modular Server Towers + Wireframe Edges + Flying Data Arcs)
  // ------------------------------------------------------------------
  const subContainer = document.getElementById("threeProjectsStage");
  if (subContainer) {
    subContainer.innerHTML = "";
    const width = subContainer.clientWidth || 380;
    const height = subContainer.clientHeight || 260;
    const isMob = window.innerWidth < 768;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 3.0, 5.8);
    camera.lookAt(0, 0.25, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !isMob });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMob ? 1.5 : 2));
    renderer.setSize(width, height);
    subContainer.appendChild(renderer.domElement);

    // Subtle crisp lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const dir = new THREE.DirectionalLight(0x38bdf8, 1.4);
    dir.position.set(4, 6, 4);
    scene.add(dir);

    const city = new THREE.Group();
    scene.add(city);

    // Blueprint grid floor
    const grid = new THREE.GridHelper(5.2, 10, 0x2563eb, 0x1e293b);
    grid.position.y = -0.65;
    city.add(grid);

    // Modular Enterprise Architecture Towers: [x, z, w, h, d, color]
    const specs = [
      [0, 0, 0.92, 1.95, 0.92, 0x2563eb],       // Central Core Tower
      [-1.35, -0.55, 0.68, 1.25, 0.68, 0x0ea5e9], // Cloud Cluster
      [1.35, -0.55, 0.68, 1.45, 0.68, 0x1d4ed8],  // AI / Agentic Hub
      [-1.15, 0.95, 0.62, 0.95, 0.62, 0x38bdf8],  // Security Vault
      [1.15, 0.95, 0.62, 1.15, 0.62, 0x3b82f6],   // API / SaaS Gateway
    ];

    const towers = [];
    specs.forEach(([x, z, bw, bh, bd, col], idx) => {
      const geo = new THREE.BoxGeometry(bw, bh, bd);
      const mat = new THREE.MeshPhongMaterial({
        color: col,
        transparent: true,
        opacity: idx === 0 ? 0.42 : 0.32,
        shininess: 80,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const edgeGeo = new THREE.EdgesGeometry(geo);
      const edgeMat = new THREE.LineBasicMaterial({
        color: idx === 0 ? 0x7dd3fc : 0x60a5fa,
        transparent: true,
        opacity: 0.92,
      });
      mesh.add(new THREE.LineSegments(edgeGeo, edgeMat));
      mesh.position.set(x, -0.65 + bh / 2, z);
      city.add(mesh);
      towers.push({ mesh, baseY: mesh.position.y, phase: idx * 1.1 });
    });

    // Curved data-transfer arcs leaping from surrounding towers to Central Core
    const packets = [];
    const topCore = new THREE.Vector3(0, 1.32, 0);
    specs.slice(1).forEach(([x, z, , bh], i) => {
      const start = new THREE.Vector3(x, -0.65 + bh, z);
      const mid = new THREE.Vector3(x * 0.5, Math.max(start.y, topCore.y) + 0.85, z * 0.5);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, topCore);
      const curveGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(28));
      const curveMat = new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.55,
      });
      city.add(new THREE.Line(curveGeo, curveMat));

      // Moving glowing data packet along each arc
      const pMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      city.add(pMesh);
      packets.push({ mesh: pMesh, curve, offset: i * 0.25 });
    });

    // Mouse parallax (fine pointer only)
    let tx = 0, ty = 0;
    if (window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
      subContainer.addEventListener("mousemove", (e) => {
        const r = subContainer.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width - 0.5;
        ty = (e.clientY - r.top) / r.height - 0.5;
      }, { passive: true });
    }

    let subResize = null;
    const onResize = () => {
      clearTimeout(subResize);
      subResize = setTimeout(() => {
        const w = subContainer.clientWidth || 380;
        const h = subContainer.clientHeight || 260;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }, 120);
    };
    window.addEventListener("resize", onResize, { passive: true });

    let subVisible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => entries.forEach((e) => (subVisible = e.isIntersecting)),
        { threshold: 0.05 }
      ).observe(subContainer);
    }

    const clock = new THREE.Clock();
    const animateSub = () => {
      requestAnimationFrame(animateSub);
      if (!subVisible || document.hidden) return;
      const t = clock.getElapsedTime();

      towers.forEach((tw) => {
        tw.mesh.position.y = tw.baseY + Math.sin(t * 1.4 + tw.phase) * 0.06;
      });
      packets.forEach((pk) => {
        const u = (t * 0.35 + pk.offset) % 1;
        pk.mesh.position.copy(pk.curve.getPoint(u));
      });

      city.rotation.y = t * 0.22 + tx * 0.55;
      city.rotation.x = 0.08 + ty * 0.22;
      renderer.render(scene, camera);
    };
    animateSub();
  }
});
