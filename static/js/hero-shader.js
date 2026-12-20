/* Kaizentrix Global Solutions — Real-Time WebGL GLSL Aurora Shader
   Stripe/Apple-inspired subtle White · Electric Blue · Sky Cyan fluid field
   that ripples interactively with cursor movement. */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const container = document.getElementById("heroShaderCanvas");
  if (!container || prefersReduced || typeof window.THREE === "undefined") return;

  try {
    const test = document.createElement("canvas");
    if (!(test.getContext("webgl") || test.getContext("experimental-webgl"))) return;
  } catch (e) {
    return;
  }

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || 620;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(width, height);
  container.appendChild(renderer.domElement);

  const uniforms = {
    u_time: { value: 0.0 },
    u_resolution: { value: new THREE.Vector2(width, height) },
    u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
  };

  const vertexShader = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    uniform float u_time;
    uniform vec2 u_resolution;
    uniform vec2 u_mouse;
    varying vec2 vUv;

    void main() {
      vec2 uv = vUv;
      vec2 m = u_mouse;

      // Flowing sinusoidal waves
      float w1 = sin(uv.x * 3.8 + u_time * 0.45 + m.x * 2.2) * 0.16;
      float w2 = cos(uv.y * 3.2 - u_time * 0.35 + m.y * 2.0) * 0.14;
      float dist = length(uv - vec2(0.5 + w1 * 0.5, 0.48 + w2 * 0.5));
      float mouseDist = length(uv - m);

      // Clean MNC White -> Ice Blue -> Cobalt -> Soft Cyan palette
      vec3 cWhite = vec3(1.0, 1.0, 1.0);
      vec3 cIce   = vec3(0.91, 0.95, 1.0);
      vec3 cBlue  = vec3(0.145, 0.388, 0.922);
      vec3 cCyan  = vec3(0.22, 0.74, 0.97);

      float blob1 = smoothstep(0.68, 0.0, dist);
      float blob2 = smoothstep(0.46, 0.0, mouseDist);

      vec3 col = mix(cWhite, cIce, smoothstep(0.0, 1.0, uv.y + w1));
      col = mix(col, cBlue, blob1 * 0.22);
      col = mix(col, cCyan, blob2 * 0.26);

      gl_FragColor = vec4(col, 0.78);
    }
  `;

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  scene.add(mesh);

  const parent = container.parentElement || document;
  let targetMouseX = 0.5;
  let targetMouseY = 0.5;

  parent.addEventListener("mousemove", (e) => {
    const rect = container.getBoundingClientRect();
    targetMouseX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    targetMouseY = 1.0 - Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
  });

  const onResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || 620;
    renderer.setSize(w, h);
    uniforms.u_resolution.value.set(w, h);
  };
  window.addEventListener("resize", onResize);

  const clock = new THREE.Clock();
  const render = () => {
    requestAnimationFrame(render);
    uniforms.u_time.value = clock.getElapsedTime();
    uniforms.u_mouse.value.x += (targetMouseX - uniforms.u_mouse.value.x) * 0.05;
    uniforms.u_mouse.value.y += (targetMouseY - uniforms.u_mouse.value.y) * 0.05;
    renderer.render(scene, camera);
  };
  render();
});
