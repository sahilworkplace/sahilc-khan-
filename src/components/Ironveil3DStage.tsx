import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface Ironveil3DStageProps {
  accentHex?: string;
  mode?: 'hero' | 'chamber';
  className?: string;
  intensity?: number;
}

const _targetColor = new THREE.Color();

function createBrushedMetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const shade = 104 + Math.floor(Math.sin(y * 0.7) * 18 + (Math.random() - 0.5) * 28);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function createKnurlBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#383838';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#d4d4d4';
    ctx.lineWidth = 2;
    const step = 16;
    for (let i = -256; i < 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 256, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i + 256, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  return tex;
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(0,0,0,0.88)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.42)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function Ironveil3DStage({
  accentHex = '#FF5A1F',
  mode = 'hero',
  className = '',
  intensity = 1,
}: Ironveil3DStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const accentRef = useRef<string>(accentHex);
  const intensityRef = useRef<number>(intensity);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    accentRef.current = accentHex;
  }, [accentHex]);

  useEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 680;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0a0b, mode === 'hero' ? 0.048 : 0.072);

    const camera = new THREE.PerspectiveCamera(
      mode === 'hero' ? 37 : 40,
      width / Math.max(1, height),
      0.1,
      120
    );
    const targetCamZ = mode === 'hero' ? 9.0 : 6.9;
    camera.position.set(mode === 'hero' ? 1.85 : 0, mode === 'hero' ? 0.85 : 0.65, prefersReduced ? targetCamZ : targetCamZ + 3.2);
    camera.lookAt(mode === 'hero' ? 1.05 : 0, 0.08, 0);

    // Zero-dependency procedural studio environment reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // High-contrast cinematic rim/key studio rig
    const hemiLight = new THREE.HemisphereLight(0x8aa6c8, 0x160e0a, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1de, 2.25);
    keyLight.position.set(6, 6, 4.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 26;
      keyLight.shadow.camera.left = -5.5;
      keyLight.shadow.camera.right = 5.5;
      keyLight.shadow.camera.top = 5.5;
      keyLight.shadow.camera.bottom = -5.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x5c94e8, 1.65);
    rimLight.position.set(-5.5, 2.8, -6);
    scene.add(rimLight);

    const accentPoint = new THREE.PointLight(new THREE.Color(accentRef.current), 34, 18, 2);
    accentPoint.position.set(mode === 'hero' ? 3.2 : 0, -0.2, 2.8);
    scene.add(accentPoint);

    // Shared procedural textures
    const brushedTex = createBrushedMetalTexture();
    const knurlTex = createKnurlBumpTexture();
    const shadowTex = createRadialShadowTexture();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    brushedTex.anisotropy = maxAniso;
    knurlTex.anisotropy = maxAniso;

    // Luxury anodized obsidian, dark gunmetal & brushed steel materials
    const obsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0c0f,
      roughness: 0.22,
      metalness: 0.9,
      clearcoat: 0.78,
      clearcoatRoughness: 0.16,
    });

    const gunmetalMat = new THREE.MeshStandardMaterial({
      color: 0x16181c,
      roughness: 0.52,
      metalness: 0.72,
      bumpMap: knurlTex,
      bumpScale: 0.022,
    });

    const darkChromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xb2b8c2,
      roughness: 0.14,
      metalness: 0.96,
      bumpMap: brushedTex,
      bumpScale: 0.012,
      anisotropy: 0.85,
    });

    const emberEmissiveMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentRef.current),
      emissive: new THREE.Color(accentRef.current),
      emissiveIntensity: 2.5,
      roughness: 0.18,
      metalness: 0.35,
    });

    // === ARCHITECTURE: MONOLITHIC PORTAL CORRIDOR ===
    const archGroup = new THREE.Group();
    archGroup.position.set(mode === 'hero' ? 2.6 : 0, -0.1, -3.4);
    const archCount = mode === 'hero' ? 6 : 4;
    const archGeo = new THREE.TorusGeometry(4.4, 0.08, 8, 6);
    const archRimGeo = new THREE.TorusGeometry(4.15, 0.014, 8, 6);
    for (let i = 0; i < archCount; i++) {
      const z = -i * 3.1;
      const portal = new THREE.Mesh(archGeo, obsidianMat);
      portal.position.z = z;
      portal.rotation.z = Math.PI / 6;
      portal.scale.setScalar(1 + i * 0.11);
      archGroup.add(portal);

      const portalRim = new THREE.Mesh(archRimGeo, i === 0 || i === 2 ? emberEmissiveMat : darkChromeMat);
      portalRim.position.z = z + 0.08;
      portalRim.rotation.z = Math.PI / 6;
      portalRim.scale.setScalar(1 + i * 0.11);
      archGroup.add(portalRim);
    }
    scene.add(archGroup);

    // === HORIZON: GLSL PERSPECTIVE GRID + RADIAL ENERGY WAVE FLOOR ===
    const floorGeo = new THREE.PlaneGeometry(36, 36, 1, 1);
    const floorMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(accentRef.current) },
        uCenter: { value: new THREE.Vector2(mode === 'hero' ? 2.75 : 0.0, 0.0) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        varying vec3 vWorldPos;
        uniform float uTime;
        uniform vec3 uColor;
        uniform vec2 uCenter;
        void main() {
          vec2 p = vWorldPos.xz - uCenter;
          float dist = length(p);
          float fade = smoothstep(14.0, 1.8, dist);

          // Crisp hairline architectural grid
          vec2 g = abs(fract(vWorldPos.xz * 0.85 - 0.5) - 0.5) / fwidth(vWorldPos.xz * 0.85);
          float gridLine = 1.0 - min(min(g.x, g.y), 1.0);

          // Outward pulsing energy ring wave
          float wave = smoothstep(0.18, 0.0, abs(fract(dist * 0.16 - uTime * 0.22) - 0.5));
          float ringGlow = wave * smoothstep(9.0, 0.8, dist) * 0.34;

          vec3 col = mix(vec3(0.28, 0.31, 0.36), uColor, clamp(ringGlow * 2.4, 0.0, 1.0));
          float alpha = (gridLine * 0.16 + ringGlow * 0.65) * fade;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -1.98;
    scene.add(floorMesh);

    // === HERO CENTERPIECE: IRONVEIL PRECISION CALIBRATION RIG ===
    const sculptureGroup = new THREE.Group();
    let sculptureBaseX = mode === 'hero' ? 2.75 : 0;
    let sculptureBaseY = mode === 'hero' ? 0.18 : 0;
    sculptureGroup.position.set(sculptureBaseX, sculptureBaseY, 0);
    sculptureGroup.scale.setScalar(mode === 'hero' ? 0.76 : 0.88);
    scene.add(sculptureGroup);

    // 1. Sleek tapered dark-obsidian core column
    const corePoints = [
      new THREE.Vector2(0.0, -1.52),
      new THREE.Vector2(0.36, -1.52),
      new THREE.Vector2(0.54, -1.28),
      new THREE.Vector2(0.56, 1.28),
      new THREE.Vector2(0.36, 1.52),
      new THREE.Vector2(0.0, 1.52),
    ];
    const coreGeo = new THREE.LatheGeometry(corePoints, 48);
    const coreMesh = new THREE.Mesh(coreGeo, obsidianMat);
    coreMesh.castShadow = !isSoftwareGl;
    coreMesh.receiveShadow = !isSoftwareGl;
    sculptureGroup.add(coreMesh);

    // 2. Stacked machined barbell-plate turbine discs with chamfered chrome bezels
    const discGroup = new THREE.Group();
    const discHeights = [-0.72, 0.0, 0.72];
    const discGeo = new THREE.CylinderGeometry(1.06, 1.06, 0.16, 48);
    const bezelGeo = new THREE.TorusGeometry(1.06, 0.016, 12, 72);
    const lightChannelGeo = new THREE.TorusGeometry(0.62, 0.012, 10, 64);

    discHeights.forEach((y, idx) => {
      const plate = new THREE.Mesh(discGeo, idx === 1 ? gunmetalMat : obsidianMat);
      plate.position.y = y;
      plate.scale.setScalar(idx === 1 ? 1.12 : 0.96);
      plate.castShadow = !isSoftwareGl;
      plate.receiveShadow = !isSoftwareGl;
      discGroup.add(plate);

      const topBezel = new THREE.Mesh(bezelGeo, darkChromeMat);
      topBezel.rotation.x = Math.PI / 2;
      topBezel.position.y = y + 0.08;
      topBezel.scale.setScalar(idx === 1 ? 1.12 : 0.96);
      discGroup.add(topBezel);

      const botBezel = new THREE.Mesh(bezelGeo, darkChromeMat);
      botBezel.rotation.x = Math.PI / 2;
      botBezel.position.y = y - 0.08;
      botBezel.scale.setScalar(idx === 1 ? 1.12 : 0.96);
      discGroup.add(botBezel);

      const emberSlot = new THREE.Mesh(lightChannelGeo, emberEmissiveMat);
      emberSlot.rotation.x = Math.PI / 2;
      emberSlot.position.y = y + (idx === 1 ? 0.12 : idx === 0 ? -0.12 : 0.12);
      discGroup.add(emberSlot);
    });
    sculptureGroup.add(discGroup);

    // 3. Fluted vertical tension ribs around core
    const ribGeo = new THREE.BoxGeometry(0.032, 2.38, 0.09);
    const ribGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const rib = new THREE.Mesh(ribGeo, darkChromeMat);
      rib.position.set(Math.cos(angle) * 0.57, 0, Math.sin(angle) * 0.57);
      rib.rotation.y = -angle;
      ribGroup.add(rib);
    }
    sculptureGroup.add(ribGroup);

    // 4. Outer razor-thin precision gimbal ring with machined caliper nodes
    const outerRingGroup = new THREE.Group();
    const outerRingGeo = new THREE.TorusGeometry(2.05, 0.018, 16, 96);
    const outerRing = new THREE.Mesh(outerRingGeo, darkChromeMat);
    outerRingGroup.add(outerRing);

    const outerAccentArcGeo = new THREE.TorusGeometry(2.14, 0.009, 12, 96, Math.PI * 1.15);
    const outerAccentArc = new THREE.Mesh(outerAccentArcGeo, emberEmissiveMat);
    outerRingGroup.add(outerAccentArc);

    const nodeGeo = new THREE.BoxGeometry(0.08, 0.22, 0.12);
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const node = new THREE.Mesh(nodeGeo, gunmetalMat);
      node.position.set(Math.cos(angle) * 2.05, Math.sin(angle) * 2.05, 0);
      node.rotation.z = angle + Math.PI / 2;
      outerRingGroup.add(node);
    }
    outerRingGroup.rotation.set(0.38, -0.45, 0.22);
    sculptureGroup.add(outerRingGroup);

    // 5. Inner tilted hairline calibration ring
    const innerRingGroup = new THREE.Group();
    const innerRingGeo = new THREE.TorusGeometry(1.58, 0.012, 12, 84);
    const innerRing = new THREE.Mesh(innerRingGeo, emberEmissiveMat);
    innerRingGroup.add(innerRing);
    innerRingGroup.rotation.set(Math.PI / 2.55, 0.28, -0.35);
    sculptureGroup.add(innerRingGroup);

    // 6. Low-profile obsidian plinth disc + hairline chrome bezel + radial shadow
    const plinthBaseGeo = new THREE.CylinderGeometry(1.78, 1.94, 0.09, 64);
    const plinthBase = new THREE.Mesh(plinthBaseGeo, gunmetalMat);
    plinthBase.position.y = -2.02;
    plinthBase.receiveShadow = !isSoftwareGl;
    sculptureGroup.add(plinthBase);

    const plinthEdgeGeo = new THREE.TorusGeometry(1.78, 0.013, 12, 72);
    const plinthEdge = new THREE.Mesh(plinthEdgeGeo, darkChromeMat);
    plinthEdge.rotation.x = Math.PI / 2;
    plinthEdge.position.y = -1.97;
    sculptureGroup.add(plinthEdge);

    const shadowPlaneGeo = new THREE.CircleGeometry(2.3, 40);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.96;
    sculptureGroup.add(shadowPlane);

    // 7. Volumetric amber/orange light cone behind the sculpture
    const beamGeo = new THREE.ConeGeometry(2.8, 7.8, 32, 1, true);
    const beamMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uColor: { value: new THREE.Color(accentRef.current) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform vec3 uColor;
        void main() {
          float fade = smoothstep(0.0, 0.85, vUv.y) * (1.0 - smoothstep(0.85, 1.0, vUv.y));
          float alpha = pow(1.0 - vUv.y, 1.85) * 0.08 * fade;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.set(0.25, 1.9, -0.9);
    beamMesh.rotation.z = 0.16;
    sculptureGroup.add(beamMesh);

    // 8. Fine drifting brushed-steel micro-flakes
    const shardCount = 30;
    const shardGeo = new THREE.OctahedronGeometry(0.02, 0);
    const shardInst = new THREE.InstancedMesh(shardGeo, darkChromeMat, shardCount);
    const dummy = new THREE.Object3D();
    const shardMeta = Array.from({ length: shardCount }, (_, i) => {
      const radius = 2.05 + (i % 6) * 0.36;
      const angle = (i / shardCount) * Math.PI * 2;
      return {
        radius,
        angle,
        y: Math.sin(i * 2.1) * 1.75,
        speed: 0.09 + (i % 5) * 0.03,
        scale: 0.65 + (i % 4) * 0.25,
      };
    });
    shardMeta.forEach((m, i) => {
      dummy.position.set(Math.cos(m.angle) * m.radius, m.y, Math.sin(m.angle) * m.radius);
      dummy.scale.setScalar(m.scale);
      dummy.updateMatrix();
      shardInst.setMatrixAt(i, dummy.matrix);
    });
    shardInst.computeBoundingSphere();
    sculptureGroup.add(shardInst);

    // 9. Atmospheric chalk & ember dust motes
    const particleCount = mode === 'hero' ? 140 : 80;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const boneCol = new THREE.Color('#E8E4DC');
    const emberCol = new THREE.Color(accentRef.current);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 7.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 9 - 1;
      const c = i % 4 === 0 ? emberCol : boneCol;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.032,
      vertexColors: true,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Pointer parallax & scroll depth state
    const pointer = { targetX: 0, targetY: 0, currentX: 0, currentY: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let scrollProgress = 0;
    const onScroll = () => {
      const maxH = Math.max(1, window.innerHeight);
      scrollProgress = Math.max(0, Math.min(1, window.scrollY / maxH));
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 680;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (mode === 'hero') {
        if (w >= 1200) {
          sculptureBaseX = 2.75;
          sculptureBaseY = 0.2;
          sculptureGroup.scale.setScalar(0.76);
          archGroup.position.x = 2.6;
        } else if (w >= 1024) {
          sculptureBaseX = 2.2;
          sculptureBaseY = 0.16;
          sculptureGroup.scale.setScalar(0.68);
          archGroup.position.x = 2.0;
        } else {
          sculptureBaseX = 0.95;
          sculptureBaseY = 1.05;
          sculptureGroup.scale.setScalar(0.45);
          archGroup.position.x = 0.4;
        }
      } else {
        sculptureBaseX = 0;
        sculptureBaseY = 0;
        sculptureGroup.scale.setScalar(0.86);
        archGroup.position.x = 0;
      }
      sculptureGroup.position.x = sculptureBaseX;
      floorMat.uniforms.uCenter.value.set(sculptureBaseX, 0);
    };
    window.addEventListener('resize', onResize);
    onResize();

    let frameId = 0;
    let disposed = false;
    const startMs = performance.now();
    let lastRenderMs = startMs;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 90);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    const updateFrame = () => {
      const nowMs = performance.now();
      const elapsed = (nowMs - startMs) * 0.001;
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastRenderMs) * 0.001));
      lastRenderMs = nowMs;

      const damp = 1 - Math.exp(-4.5 * dt);
      pointer.currentX += (pointer.targetX - pointer.currentX) * damp;
      pointer.currentY += (pointer.targetY - pointer.currentY) * damp;

      // Smoothly transition accent color
      _targetColor.set(accentRef.current);
      emberEmissiveMat.color.lerp(_targetColor, 0.08);
      emberEmissiveMat.emissive.lerp(_targetColor, 0.08);
      accentPoint.color.lerp(_targetColor, 0.08);
      accentPoint.intensity = 34 * intensityRef.current;
      beamMat.uniforms.uColor.value.lerp(_targetColor, 0.08);
      floorMat.uniforms.uColor.value.lerp(_targetColor, 0.08);

      const motionMul = prefersReduced ? 0 : 1;
      floorMat.uniforms.uTime.value = elapsed * motionMul;

      // Cinematic fly-through intro (non-blocking 1.5s glide into position)
      const introProgress = prefersReduced ? 1 : Math.min(1, elapsed / 1.55);
      const introEase = 1 - Math.pow(1 - introProgress, 3);
      const flyOffset = (1 - introEase) * 3.1;
      const scrollZoom = mode === 'hero' ? scrollProgress * 1.45 : 0;

      // Subtle architectural tunnel pulse & drift
      archGroup.rotation.z = Math.sin(elapsed * 0.14 * motionMul) * 0.04;
      archGroup.position.z = -3.4 + (mode === 'hero' ? scrollProgress * 2.2 : 0);

      // Centerpiece kinetic rotation
      const scrollSpin = mode === 'hero' ? scrollProgress * 1.4 : 0;
      coreMesh.rotation.y = elapsed * 0.24 * motionMul + pointer.currentX * 0.5 + scrollSpin;
      ribGroup.rotation.y = coreMesh.rotation.y;
      discGroup.rotation.y = -elapsed * 0.12 * motionMul + pointer.currentX * 0.25 - scrollSpin * 0.5;
      outerRingGroup.rotation.z = elapsed * 0.22 * motionMul + scrollSpin * 0.4;
      outerRingGroup.rotation.y = -0.45 + pointer.currentX * 0.42;
      outerRingGroup.rotation.x = 0.38 + pointer.currentY * 0.24;
      innerRingGroup.rotation.z = -elapsed * 0.38 * motionMul;
      innerRingGroup.rotation.x = Math.PI / 2.55 + Math.sin(elapsed * 0.5 * motionMul) * 0.06;
      sculptureGroup.position.y = sculptureBaseY + Math.sin(elapsed * 0.85 * motionMul) * 0.06;

      // Drift subtle micro-flakes & ambient dust motes
      if (motionMul > 0) {
        for (let i = 0; i < shardCount; i++) {
          const m = shardMeta[i];
          const a = m.angle + elapsed * m.speed;
          dummy.position.set(
            Math.cos(a) * m.radius,
            m.y + Math.sin(elapsed * 0.65 + i) * 0.12,
            Math.sin(a) * m.radius
          );
          dummy.rotation.set(elapsed * 0.35 + i, elapsed * 0.5, 0);
          dummy.scale.setScalar(m.scale);
          dummy.updateMatrix();
          shardInst.setMatrixAt(i, dummy.matrix);
        }
        shardInst.instanceMatrix.needsUpdate = true;

        const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          let py = posAttr.getY(i) + dt * (0.16 + (i % 4) * 0.05);
          if (py > 3.6) py = -3.6;
          posAttr.setY(i, py);
        }
        posAttr.needsUpdate = true;
      }

      // Camera parallax + fly-through depth
      const isDesktopHero = mode === 'hero' && (container.clientWidth || 1440) >= 1024;
      camera.position.x = (isDesktopHero ? 1.85 : 0) + pointer.currentX * 0.48;
      camera.position.y = (mode === 'hero' ? 0.62 : 0.55) - pointer.currentY * 0.3;
      camera.position.z = targetCamZ + flyOffset - scrollZoom;
      camera.lookAt(isDesktopHero ? 1.05 : 0, 0.08, 0);

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed) return;
      updateFrame();
      if (prefersReduced) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.InstancedMesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      brushedTex.dispose();
      knurlTex.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, [mode]);

  if (webglUnavailable) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-charcoal via-obsidian to-ember/15 ${className}`}
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_45%,rgba(255,90,31,0.22),transparent_60%)]" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid={`three-stage-${mode}`}
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    />
  );
}
