import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Layers, RotateCcw } from 'lucide-react';

type LightPreset = 'ember' | 'chrome' | 'midnight';

interface InteractiveTub3DProps {
  flavorName?: string;
  accentHex?: string;
  showControlsDefault?: boolean;
  className?: string;
  compact?: boolean;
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

function createTubLabelTexture(flavorName: string, accentHex: string): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Matte obsidian base with subtle vertical satin sheen
  const baseGrad = ctx.createLinearGradient(0, 0, w, 0);
  baseGrad.addColorStop(0, '#121215');
  baseGrad.addColorStop(0.28, '#1b1b20');
  baseGrad.addColorStop(0.55, '#131316');
  baseGrad.addColorStop(0.82, '#1d1d22');
  baseGrad.addColorStop(1, '#121215');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal brushed micro-lines
  ctx.fillStyle = 'rgba(255,255,255,0.018)';
  for (let y = 0; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }

  // Signature horizontal metallic accent stripe
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, h * 0.72, w, 24);
  const stripeGlow = ctx.createLinearGradient(0, h * 0.7, 0, h * 0.79);
  stripeGlow.addColorStop(0, 'rgba(255,255,255,0.28)');
  stripeGlow.addColorStop(0.5, 'rgba(255,255,255,0)');
  stripeGlow.addColorStop(1, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = stripeGlow;
  ctx.fillRect(0, h * 0.72, w, 24);

  // Hairline border rules
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(0, 32, w, 2);
  ctx.fillRect(0, h - 34, w, 2);

  // === FRONT PANEL (centered around x = 512) ===
  // Top IV mark
  ctx.fillStyle = accentHex;
  ctx.fillRect(492, 62, 40, 40);
  ctx.fillStyle = '#0A0A0B';
  ctx.font = 'bold 24px Impact, "Arial Narrow", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('IV', 512, 91);

  ctx.fillStyle = '#F4F1EA';
  ctx.font = 'bold 64px Impact, "Arial Narrow", sans-serif';
  ctx.fillText('IRONVEIL', 512, 182);

  ctx.fillStyle = '#A8ADB5';
  ctx.font = 'bold 22px ui-monospace, monospace';
  ctx.fillText('WHEY ISOLATE 01', 512, 224);

  ctx.fillStyle = accentHex;
  ctx.font = 'bold 16px ui-monospace, monospace';
  ctx.fillText(flavorName.toUpperCase(), 512, 258);

  // 3 front macro boxes
  ctx.strokeStyle = 'rgba(244,241,234,0.22)';
  ctx.lineWidth = 1.5;
  const stats = [
    ['25G', 'PROTEIN'],
    ['5.5G', 'BCAAS'],
    ['0G', 'BLENDS'],
  ];
  stats.forEach(([val, lbl], i) => {
    const bx = 372 + i * 96;
    ctx.strokeRect(bx, 286, 86, 56);
    ctx.fillStyle = i === 2 ? '#D4FF3A' : '#F4F1EA';
    ctx.font = 'bold 24px Impact, "Arial Narrow", sans-serif';
    ctx.fillText(val, bx + 43, 316);
    ctx.fillStyle = '#A8ADB5';
    ctx.font = '10px ui-monospace, monospace';
    ctx.fillText(lbl, bx + 43, 333);
  });

  ctx.fillStyle = '#F4F1EA';
  ctx.font = 'bold 14px ui-monospace, monospace';
  ctx.fillText('COLD-FILTERED GRASS-FED ISOLATE  ·  NET WT 2.05 LB (930G)', 512, 434);

  // === SIDE / OPEN-LABEL SPEC PANEL (visible at x = 80..270 and x = 754..944) ===
  const drawSpecPanel = (ox: number) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 18px ui-monospace, monospace';
    ctx.fillText('OPEN-LABEL SPEC', ox, 98);
    ctx.fillStyle = 'rgba(244,241,234,0.2)';
    ctx.fillRect(ox, 112, 188, 1.5);

    const rows = [
      ['LOT NUMBER', 'IV-2026-084'],
      ['VERIFICATION', 'ISO/IEC 17025'],
      ['SCREENING', 'ICP-MS + HPLC'],
      ['BLENDS', 'ZERO / DISCLOSED'],
      ['STANDARD', 'FULL CLINICAL DOSE'],
    ];
    rows.forEach(([k, v], i) => {
      const ry = 148 + i * 42;
      ctx.fillStyle = '#7A7F87';
      ctx.font = '11px ui-monospace, monospace';
      ctx.fillText(k, ox, ry);
      ctx.fillStyle = '#F4F1EA';
      ctx.font = 'bold 16px ui-monospace, monospace';
      ctx.fillText(v, ox, ry + 19);
    });

    // Crisp Barcode block
    ctx.fillStyle = '#F4F1EA';
    ctx.fillRect(ox, 396, 174, 58);
    ctx.fillStyle = '#0A0A0B';
    let bx = ox + 8;
    const widths = [3, 1, 2, 1, 4, 2, 1, 3, 2, 1, 1, 4, 2, 3, 1, 2, 1, 4, 2, 2, 1, 3, 1, 2, 3, 1, 2, 1, 2];
    widths.forEach((bw, idx) => {
      if (idx % 2 === 0) ctx.fillRect(bx, 402, bw * 1.9, 44);
      bx += bw * 2.55;
    });
    ctx.fillStyle = '#A8ADB5';
    ctx.font = '10px ui-monospace, monospace';
    ctx.fillText('IV-2026-084', ox, 470);
  };

  drawSpecPanel(74);
  drawSpecPanel(764);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function createBrushedLidTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#24272d';
    ctx.fillRect(0, 0, 512, 128);
    for (let x = 0; x < 512; x += 6) {
      ctx.fillStyle = x % 12 === 0 ? '#40454f' : '#121316';
      ctx.fillRect(x, 0, 3, 128);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 122);
    grad.addColorStop(0, 'rgba(0,0,0,0.92)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.48)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function InteractiveTub3D({
  flavorName = 'Obsidian Cocoa',
  accentHex = '#FF5A1F',
  showControlsDefault = false,
  className = '',
  compact = false,
}: InteractiveTub3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [controlsOpen, setControlsOpen] = useState(showControlsDefault);
  const [exploded, setExploded] = useState(false);
  const [lightPreset, setLightPreset] = useState<LightPreset>('ember');
  const [macro, setMacro] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const stateRef = useRef({
    exploded: false,
    lightPreset: 'ember' as LightPreset,
    macro: false,
    accentHex,
    rotY: -1.15, // Default reveals OPEN-LABEL SPEC + front stripe exactly like reference!
    rotX: 0.08,
    targetRotY: -1.15,
    targetRotX: 0.08,
    dragging: false,
    lastX: 0,
    lastY: 0,
    idleTimer: 0,
  });

  const labelMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const currentLabelTexRef = useRef<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    stateRef.current.exploded = exploded;
  }, [exploded]);

  useEffect(() => {
    stateRef.current.lightPreset = lightPreset;
  }, [lightPreset]);

  useEffect(() => {
    stateRef.current.macro = macro;
  }, [macro]);

  useEffect(() => {
    stateRef.current.accentHex = accentHex;
    if (labelMatRef.current) {
      const nextTex = createTubLabelTexture(flavorName, accentHex);
      if (currentLabelTexRef.current) currentLabelTexRef.current.dispose();
      currentLabelTexRef.current = nextTex;
      labelMatRef.current.map = nextTex;
      labelMatRef.current.needsUpdate = true;
    }
  }, [flavorName, accentHex]);

  useEffect(() => {
    if (resetTick === 0) return;
    stateRef.current.targetRotY = -1.15;
    stateRef.current.targetRotX = 0.08;
    setMacro(false);
    setExploded(false);
  }, [resetTick]);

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

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 480;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0c0c10, 0.065);

    const camera = new THREE.PerspectiveCamera(34, width / Math.max(1, height), 0.1, 60);
    camera.position.set(0, 0.72, 7.6);
    camera.lookAt(0, -0.05, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    // Lighting rig modulated by preset
    const hemi = new THREE.HemisphereLight(0xaec2e0, 0x22130c, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1e2, 2.5);
    keyLight.position.set(4.5, 5.2, 5.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7ca7ec, 1.8);
    rimLight.position.set(-5.0, 2.5, -3.5);
    scene.add(rimLight);

    const accentPoint = new THREE.PointLight(new THREE.Color(accentHex), 36, 16, 2);
    accentPoint.position.set(-1.8, -0.6, 3.2);
    scene.add(accentPoint);

    const backGlow = new THREE.PointLight(new THREE.Color(accentHex), 28, 12, 2);
    backGlow.position.set(0, 0.6, -2.5);
    scene.add(backGlow);

    const tubGroup = new THREE.Group();
    scene.add(tubGroup);

    // === 1. CONTOURED MATTE-OBSIDIAN TUB BODY ===
    const bodyProfile = [
      new THREE.Vector2(0.0, -1.45),
      new THREE.Vector2(1.02, -1.45),
      new THREE.Vector2(1.22, -1.32),
      new THREE.Vector2(1.28, -1.06),
      new THREE.Vector2(1.28, 0.78),
      new THREE.Vector2(1.18, 1.06),
      new THREE.Vector2(0.96, 1.24),
      new THREE.Vector2(0.96, 1.44),
      new THREE.Vector2(0.0, 1.44),
    ];
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x16161b,
      roughness: 0.34,
      metalness: 0.45,
      clearcoat: 0.38,
      clearcoatRoughness: 0.28,
    });
    const bodyMesh = new THREE.Mesh(new THREE.LatheGeometry(bodyProfile, 64), bodyMat);
    tubGroup.add(bodyMesh);

    // Bottom satin metallic base collar
    const baseCollarMat = new THREE.MeshPhysicalMaterial({
      color: 0xc2c7d0,
      roughness: 0.24,
      metalness: 0.9,
    });
    const baseCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.18, 0.14, 64),
      baseCollarMat
    );
    baseCollar.position.y = -1.38;
    tubGroup.add(baseCollar);

    // === 2. HIGH-RES WRAP-AROUND CUSTOM LABEL ===
    const labelTex = createTubLabelTexture(flavorName, accentHex);
    labelTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    currentLabelTexRef.current = labelTex;
    const labelMat = new THREE.MeshPhysicalMaterial({
      map: labelTex,
      roughness: 0.42,
      metalness: 0.25,
      clearcoat: 0.22,
      clearcoatRoughness: 0.36,
    });
    labelMatRef.current = labelMat;
    const labelMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.292, 1.292, 1.82, 72, 1, true),
      labelMat
    );
    labelMesh.position.y = -0.14;
    tubGroup.add(labelMesh);

    // Subtle upper & lower label rim accents
    const rimRingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentHex),
      emissive: new THREE.Color(accentHex),
      emissiveIntensity: 1.5,
      roughness: 0.25,
      metalness: 0.5,
    });
    const topRimAccent = new THREE.Mesh(new THREE.TorusGeometry(1.294, 0.012, 10, 72), rimRingMat);
    topRimAccent.rotation.x = Math.PI / 2;
    topRimAccent.position.y = 0.77;
    tubGroup.add(topRimAccent);

    // === 3. RIBBED SCREW-TOP LID (Animates upward in EXPLODE VIEW) ===
    const lidGroup = new THREE.Group();
    const lidBump = createBrushedLidTexture();
    const lidMat = new THREE.MeshPhysicalMaterial({
      color: 0x262930,
      roughness: 0.24,
      metalness: 0.85,
      bumpMap: lidBump,
      bumpScale: 0.045,
      clearcoat: 0.5,
      clearcoatRoughness: 0.2,
    });
    const lidMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.08, 0.44, 64), lidMat);
    lidMesh.position.y = 1.48;
    lidGroup.add(lidMesh);

    const lidCapBevel = new THREE.Mesh(
      new THREE.TorusGeometry(1.04, 0.025, 12, 64),
      baseCollarMat
    );
    lidCapBevel.rotation.x = Math.PI / 2;
    lidCapBevel.position.y = 1.7;
    lidGroup.add(lidCapBevel);
    tubGroup.add(lidGroup);

    // === 4. EXPLODED INTERIOR: WHITE POWDER DISC & BRUSHED SCOOP ===
    const interiorGroup = new THREE.Group();
    interiorGroup.visible = false;
    const powderMat = new THREE.MeshStandardMaterial({
      color: 0xf4f1ea,
      roughness: 0.92,
      metalness: 0.0,
    });
    const powderDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.18, 48), powderMat);
    powderDisc.position.y = 1.32;
    interiorGroup.add(powderDisc);

    // Brushed metallic scoop
    const scoopCup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.26, 24), baseCollarMat);
    scoopCup.position.set(0, 1.75, 0);
    scoopCup.rotation.z = 0.28;
    const scoopHandle = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.09), baseCollarMat);
    scoopHandle.position.set(0.4, 1.84, 0);
    scoopHandle.rotation.z = 0.28;
    interiorGroup.add(scoopCup, scoopHandle);
    tubGroup.add(interiorGroup);

    // === 5. GLOWING ORBITAL RINGS ===
    const ringEmberMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentHex),
      emissive: new THREE.Color(accentHex),
      emissiveIntensity: 2.2,
      roughness: 0.15,
      metalness: 0.4,
    });
    const ringChromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xd0d5de,
      roughness: 0.14,
      metalness: 0.96,
    });
    const orbitRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.011, 12, 96), ringEmberMat);
    orbitRing1.rotation.set(Math.PI / 2.28, 0.22, 0.1);
    scene.add(orbitRing1);

    const orbitRing2 = new THREE.Mesh(new THREE.TorusGeometry(2.52, 0.009, 12, 96), ringChromeMat);
    orbitRing2.rotation.set(Math.PI / 1.92, -0.32, -0.18);
    scene.add(orbitRing2);

    // === 6. MONOLITH PLINTH & RADIAL SHADOW ===
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.25, 0.08, 64),
      new THREE.MeshStandardMaterial({ color: 0x1e2026, roughness: 0.4, metalness: 0.8 })
    );
    plinth.position.y = -1.58;
    scene.add(plinth);

    const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(2.16, 0.016, 12, 80), ringEmberMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = -1.53;
    scene.add(plinthRing);

    const shadowTex = createRadialShadowTexture();
    const shadowMesh = new THREE.Mesh(
      new THREE.CircleGeometry(2.2, 48),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.8, depthWrite: false })
    );
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -1.52;
    scene.add(shadowMesh);

    // === 7. FLANKING EMBER CHAMBER PILLARS ===
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1f,
      roughness: 0.35,
      metalness: 0.85,
    });
    const pillarLeft = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.4, 0.16), pillarMat);
    pillarLeft.position.set(-2.35, 0.2, -1.7);
    const pillarRight = pillarLeft.clone();
    pillarRight.position.x = 2.35;
    scene.add(pillarLeft, pillarRight);

    const stripGeo = new THREE.BoxGeometry(0.03, 4.1, 0.03);
    const stripLeft = new THREE.Mesh(stripGeo, ringEmberMat);
    stripLeft.position.set(-2.26, 0.2, -1.62);
    const stripRight = stripLeft.clone();
    stripRight.position.x = 2.26;
    scene.add(stripLeft, stripRight);

    // === 8. FLOATING LOW-POLY METALLIC CHROME SHARDS ===
    const shardMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8dce3,
      roughness: 0.12,
      metalness: 0.96,
      flatShading: true,
    });
    const shards: { mesh: THREE.Mesh; radius: number; angle: number; baseY: number; speed: number }[] = [];
    const shardGeo = new THREE.OctahedronGeometry(0.14, 0);
    for (let i = 0; i < 16; i++) {
      const mesh = new THREE.Mesh(shardGeo, shardMat);
      const radius = 1.9 + (i % 4) * 0.42;
      const angle = (i / 16) * Math.PI * 2;
      const baseY = -1.1 + ((i * 0.43) % 2.9);
      const s = 0.55 + (i % 4) * 0.32;
      mesh.scale.set(s * 1.35, s * 0.72, s * 0.9);
      mesh.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius * 0.72);
      scene.add(mesh);
      shards.push({ mesh, radius, angle, baseY, speed: 0.18 + (i % 3) * 0.08 });
    }

    // Ambient micro dust particles
    const pCount = 70;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 6.5;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 4.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 4.5;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        size: 0.03,
        color: 0xf4f1ea,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    scene.add(particles);

    // Drag-to-orbit pointer events
    const onDown = (e: PointerEvent) => {
      stateRef.current.dragging = true;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
      stateRef.current.idleTimer = 0;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!stateRef.current.dragging) return;
      const dx = e.clientX - stateRef.current.lastX;
      const dy = e.clientY - stateRef.current.lastY;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
      stateRef.current.targetRotY += dx * 0.011;
      stateRef.current.targetRotX = Math.max(-0.4, Math.min(0.45, stateRef.current.targetRotX + dy * 0.008));
    };
    const onUp = () => {
      stateRef.current.dragging = false;
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('pointercancel', onUp);

    const onResize = () => {
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 480;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    const startMs = performance.now();
    let lastMs = startMs;
    const targetAccentColor = new THREE.Color(accentHex);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 95);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) frameId = window.setTimeout(poll, 6);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 95);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    const renderFrame = () => {
      const nowMs = performance.now();
      const elapsed = (nowMs - startMs) * 0.001;
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) * 0.001));
      lastMs = nowMs;

      const s = stateRef.current;
      const motion = prefersReduced ? 0 : 1;

      if (!s.dragging && motion > 0) {
        s.idleTimer += dt;
        if (s.idleTimer > 1.8) {
          s.targetRotY += dt * 0.16;
        }
      }

      const damp = 1 - Math.exp(-8 * dt);
      s.rotY += (s.targetRotY - s.rotY) * damp;
      s.rotX += (s.targetRotX - s.rotX) * damp;

      tubGroup.rotation.y = s.rotY;
      tubGroup.rotation.x = s.rotX;
      tubGroup.position.y = Math.sin(elapsed * 1.15 * motion) * 0.05;

      // Explode view animation
      const lidTargetY = s.exploded ? 1.18 : 0;
      lidGroup.position.y += (lidTargetY - lidGroup.position.y) * damp;
      interiorGroup.visible = s.exploded || lidGroup.position.y > 0.08;
      interiorGroup.position.y = lidGroup.position.y * 0.35;

      // Lighting presets
      if (s.lightPreset === 'ember') {
        targetAccentColor.set(s.accentHex);
        keyLight.color.set(0xfff1e2);
        keyLight.intensity = 2.5;
        rimLight.color.set(0x7ca7ec);
        rimLight.intensity = 1.8;
      } else if (s.lightPreset === 'chrome') {
        targetAccentColor.set('#D8DCE3');
        keyLight.color.set(0xffffff);
        keyLight.intensity = 3.1;
        rimLight.color.set(0xffffff);
        rimLight.intensity = 2.2;
      } else {
        targetAccentColor.set('#38BDF8');
        keyLight.color.set(0xdbeafe);
        keyLight.intensity = 1.65;
        rimLight.color.set(0x0ea5e9);
        rimLight.intensity = 2.8;
      }

      ringEmberMat.color.lerp(targetAccentColor, 0.12);
      ringEmberMat.emissive.lerp(targetAccentColor, 0.12);
      rimRingMat.color.lerp(targetAccentColor, 0.12);
      rimRingMat.emissive.lerp(targetAccentColor, 0.12);
      accentPoint.color.lerp(targetAccentColor, 0.12);
      backGlow.color.lerp(targetAccentColor, 0.12);

      // Orbit rings & chrome shards
      orbitRing1.rotation.z = elapsed * 0.25 * motion;
      orbitRing2.rotation.z = -elapsed * 0.18 * motion;
      shards.forEach((sh, i) => {
        const a = sh.angle + elapsed * sh.speed * motion;
        sh.mesh.position.set(
          Math.cos(a) * sh.radius,
          sh.baseY + Math.sin(elapsed * 0.9 * motion + i) * 0.12,
          Math.sin(a) * sh.radius * 0.72
        );
        sh.mesh.rotation.set(elapsed * 0.35 * motion + i, elapsed * 0.45 * motion, 0);
      });

      // Camera macro zoom
      const targetZ = s.macro ? 5.1 : compact ? 7.8 : 7.35;
      const targetY = s.macro ? 0.45 : 0.7;
      camera.position.z += (targetZ - camera.position.z) * damp;
      camera.position.y += (targetY - camera.position.y) * damp;
      camera.lookAt(0, s.macro ? 0.12 : -0.05, 0);

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed) return;
      renderFrame();
      if (prefersReduced) return;
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (!isSoftwareGl) renderer.compile(scene, camera);
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('pointercancel', onUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      if (currentLabelTexRef.current) currentLabelTexRef.current.dispose();
      lidBump.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, [compact]);

  return (
    <div
      className={`relative w-full h-full overflow-hidden rounded-xl border border-hairline/90 bg-[#0d0d11]/88 select-none ${className}`}
    >
      {/* Subtle top-left HUD matching target */}
      <div className="absolute top-3.5 left-4 z-20 pointer-events-none">
        <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-lime">
          Interactive 3D Render
        </span>
        <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-bone/85 mt-0.5">
          {flavorName} · Drag to Rotate
        </span>
      </div>

      {/* Live WebGL Tub Canvas */}
      {!webglUnavailable ? (
        <div
          ref={mountRef}
          aria-label={`Interactive 3D model of IRONVEIL Whey Isolate 01 — ${flavorName}`}
          className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-charcoal to-obsidian">
          <span className="font-display text-3xl uppercase text-steel">IRONVEIL 3D</span>
        </div>
      )}

      {/* Optional Bottom Collapsible Control Panel (shown expanded on Chapter 02, collapsed on Hero) */}
      <div className="absolute bottom-3 inset-x-0 z-20 flex flex-col items-center gap-2 px-3 pointer-events-none">
        {showControlsDefault && (
          <button
            type="button"
            onClick={() => setControlsOpen((o) => !o)}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded bg-obsidian/90 border border-hairline text-[10px] font-mono uppercase tracking-[0.16em] text-steel hover:text-bone cursor-pointer transition-colors"
          >
            {controlsOpen ? (
              <>
                <ChevronDown className="w-3 h-3" aria-hidden="true" />
                Hide Controls
              </>
            ) : (
              <>
                <ChevronUp className="w-3 h-3" aria-hidden="true" />
                Show Controls
              </>
            )}
          </button>
        )}

        {showControlsDefault && controlsOpen && (
          <div className="pointer-events-auto flex flex-col items-center gap-1.5 rounded-lg border border-hairline bg-obsidian/92 p-2 shadow-[0_14px_38px_rgba(0,0,0,0.72)]">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                aria-pressed={exploded}
                onClick={() => setExploded((e) => !e)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider cursor-pointer border transition-colors ${
                  exploded
                    ? 'bg-ember text-obsidian border-ember font-semibold'
                    : 'bg-charcoal text-bone border-hairline hover:border-steel'
                }`}
              >
                <Layers className="w-3 h-3" aria-hidden="true" />
                Explode View
              </button>

              {(['ember', 'chrome', 'midnight'] as LightPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={lightPreset === preset}
                  onClick={() => setLightPreset(preset)}
                  className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider cursor-pointer border transition-colors ${
                    lightPreset === preset
                      ? 'bg-bone text-obsidian border-bone font-semibold'
                      : 'bg-charcoal text-steel border-hairline hover:text-bone'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-center gap-3 pt-0.5 text-[10px] font-mono uppercase tracking-wider">
              <button
                type="button"
                aria-pressed={macro}
                onClick={() => setMacro((m) => !m)}
                className={`cursor-pointer transition-colors ${
                  macro ? 'text-ember font-semibold' : 'text-steel hover:text-bone'
                }`}
              >
                Macro
              </button>
              <button
                type="button"
                onClick={() => setResetTick((t) => t + 1)}
                className="inline-flex items-center gap-1 text-steel hover:text-bone cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
