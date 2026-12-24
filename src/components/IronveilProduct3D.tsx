import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw, Move3d } from 'lucide-react';

interface IronveilProduct3DProps {
  imageSrc: string;
  productName: string;
  accentHex?: string;
  className?: string;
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

export function IronveilProduct3D({
  imageSrc,
  productName,
  accentHex = '#FF5A1F',
  className = '',
}: IronveilProduct3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const accentRef = useRef<string>(accentHex);
  const resetRef = useRef<(() => void) | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    accentRef.current = accentHex;
  }, [accentHex]);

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
      setFallback(true);
      return;
    }

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 600;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0d0d10, 0.055);

    const camera = new THREE.PerspectiveCamera(36, width / Math.max(1, height), 0.1, 60);
    camera.position.set(0, 0.35, 9.8);
    camera.lookAt(0, -0.15, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight(0x9ab4d2, 0x160f0c, 0.85));
    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.2);
    keyLight.position.set(4.5, 5.5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6fa5f0, 1.4);
    rimLight.position.set(-4.5, 2, -4);
    scene.add(rimLight);

    const accentPoint = new THREE.PointLight(new THREE.Color(accentRef.current), 28, 14, 2);
    accentPoint.position.set(2.2, -0.5, 2.4);
    scene.add(accentPoint);

    const obsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x0e0f12,
      roughness: 0.22,
      metalness: 0.88,
      clearcoat: 0.82,
      clearcoatRoughness: 0.14,
    });

    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xc2c8d0,
      roughness: 0.15,
      metalness: 0.96,
    });

    const accentEmissiveMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentRef.current),
      emissive: new THREE.Color(accentRef.current),
      emissiveIntensity: 2.2,
      roughness: 0.2,
      metalness: 0.3,
    });

    const showcaseGroup = new THREE.Group();
    showcaseGroup.scale.setScalar(0.84);
    scene.add(showcaseGroup);

    // Load actual supplied studio product image onto dimensional glass-framed monolith
    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin('anonymous');
    const productTex = texLoader.load(imageSrc);
    productTex.colorSpace = THREE.SRGBColorSpace;
    productTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    // Precision Obsidian Display Slab holding real product photography
    const slabGeo = new THREE.BoxGeometry(2.55, 3.15, 0.18);
    const slabMesh = new THREE.Mesh(slabGeo, obsidianMat);
    showcaseGroup.add(slabMesh);

    const faceMat = new THREE.MeshStandardMaterial({
      map: productTex,
      roughness: 0.28,
      metalness: 0.08,
    });
    const faceGeo = new THREE.PlaneGeometry(2.38, 2.98);
    const frontFace = new THREE.Mesh(faceGeo, faceMat);
    frontFace.position.z = 0.095;
    showcaseGroup.add(frontFace);

    const backFace = new THREE.Mesh(faceGeo, faceMat);
    backFace.position.z = -0.095;
    backFace.rotation.y = Math.PI;
    showcaseGroup.add(backFace);

    // Brushed chrome corner frame rails
    const railVertGeo = new THREE.BoxGeometry(0.055, 3.24, 0.24);
    const leftRail = new THREE.Mesh(railVertGeo, chromeMat);
    leftRail.position.x = -1.29;
    showcaseGroup.add(leftRail);

    const rightRail = new THREE.Mesh(railVertGeo, chromeMat);
    rightRail.position.x = 1.29;
    showcaseGroup.add(rightRail);

    const railHorizGeo = new THREE.BoxGeometry(2.64, 0.055, 0.24);
    const topRail = new THREE.Mesh(railHorizGeo, chromeMat);
    topRail.position.y = 1.6;
    showcaseGroup.add(topRail);

    const botRail = new THREE.Mesh(railHorizGeo, chromeMat);
    botRail.position.y = -1.6;
    showcaseGroup.add(botRail);

    // Electric accent edge strips
    const stripGeo = new THREE.BoxGeometry(2.68, 0.024, 0.26);
    const topStrip = new THREE.Mesh(stripGeo, accentEmissiveMat);
    topStrip.position.y = 1.64;
    showcaseGroup.add(topStrip);

    const botStrip = new THREE.Mesh(stripGeo, accentEmissiveMat);
    botStrip.position.y = -1.64;
    showcaseGroup.add(botStrip);

    // Counter-rotating orbital calibration rings around the product chamber
    const ringOuter = new THREE.Mesh(
      new THREE.TorusGeometry(2.35, 0.016, 12, 96),
      chromeMat
    );
    ringOuter.rotation.set(Math.PI / 2.25, 0.2, 0.1);
    showcaseGroup.add(ringOuter);

    const ringInner = new THREE.Mesh(
      new THREE.TorusGeometry(2.08, 0.011, 12, 84),
      accentEmissiveMat
    );
    ringInner.rotation.set(Math.PI / 2.8, -0.35, -0.2);
    showcaseGroup.add(ringInner);

    // Grounded circular obsidian stage disc + glowing ring
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.88, 2.02, 0.11, 64),
      obsidianMat
    );
    plinth.position.y = -2.02;
    scene.add(plinth);

    const plinthGlow = new THREE.Mesh(
      new THREE.TorusGeometry(1.88, 0.016, 12, 84),
      accentEmissiveMat
    );
    plinthGlow.rotation.x = Math.PI / 2;
    plinthGlow.position.y = -1.96;
    scene.add(plinthGlow);

    // Overhead volumetric beam shader
    const beamMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uColor: { value: new THREE.Color(accentRef.current) } },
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
          float alpha = pow(1.0 - vUv.y, 2.0) * 0.08 * fade;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.9, 6.8, 32, 1, true), beamMat);
    beam.position.set(0, 1.4, -0.6);
    scene.add(beam);

    // Interactive ambient particles
    const pCount = 80;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 8;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 6;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xf4f1ea,
      size: 0.032,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pPoints = new THREE.Points(pGeo, pMat);
    scene.add(pPoints);

    // Drag-to-orbit with smooth inertia
    const orbit = {
      dragging: false,
      lastX: 0,
      lastY: 0,
      targetRotY: 0.18,
      targetRotX: -0.05,
      currentRotY: 0.18,
      currentRotX: -0.05,
      autoSpin: !prefersReduced,
    };

    resetRef.current = () => {
      orbit.targetRotY = 0.18;
      orbit.targetRotX = -0.05;
      orbit.autoSpin = !prefersReduced;
    };

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';

    const onDown = (e: PointerEvent) => {
      orbit.dragging = true;
      orbit.autoSpin = false;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
      dom.style.cursor = 'grabbing';
      try {
        dom.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!orbit.dragging) return;
      const dx = e.clientX - orbit.lastX;
      const dy = e.clientY - orbit.lastY;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
      orbit.targetRotY += dx * 0.0085;
      orbit.targetRotX = Math.max(-0.5, Math.min(0.5, orbit.targetRotX + dy * 0.006));
    };
    const onUp = () => {
      orbit.dragging = false;
      dom.style.cursor = 'grab';
    };

    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 600;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    const startMs = performance.now();
    let lastMs = startMs;
    const targetColor = new THREE.Color();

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
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    const renderFrame = () => {
      const now = performance.now();
      const elapsed = (now - startMs) * 0.001;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) * 0.001));
      lastMs = now;

      targetColor.set(accentRef.current);
      accentEmissiveMat.color.lerp(targetColor, 0.1);
      accentEmissiveMat.emissive.lerp(targetColor, 0.1);
      accentPoint.color.lerp(targetColor, 0.1);
      beamMat.uniforms.uColor.value.lerp(targetColor, 0.1);

      if (orbit.autoSpin) {
        orbit.targetRotY = Math.sin(elapsed * 0.45) * 0.36;
      }

      const damp = 1 - Math.exp(-6.0 * dt);
      orbit.currentRotY += (orbit.targetRotY - orbit.currentRotY) * damp;
      orbit.currentRotX += (orbit.targetRotX - orbit.currentRotX) * damp;

      showcaseGroup.rotation.y = orbit.currentRotY;
      showcaseGroup.rotation.x = orbit.currentRotX;
      showcaseGroup.position.y = prefersReduced ? 0 : Math.sin(elapsed * 1.1) * 0.08;

      if (!prefersReduced) {
        ringOuter.rotation.z = elapsed * 0.3;
        ringInner.rotation.z = -elapsed * 0.42;
      }

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed) return;
      renderFrame();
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
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      dom.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('resize', onResize);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      productTex.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, [imageSrc]);

  if (fallback) {
    return (
      <div className={`relative flex items-center justify-center bg-graphite ${className}`}>
        <img src={imageSrc} alt={productName} className="w-full h-full object-cover" />
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full bg-gradient-to-b from-charcoal via-obsidian to-graphite ${className}`}>
      <div
        ref={mountRef}
        data-testid="product-3d-realm"
        className="w-full h-full select-none touch-none"
        aria-label={`Interactive 3D showroom view for ${productName}`}
      />
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-obsidian/90 border border-hairline text-[10px] font-mono uppercase tracking-wider text-bone">
          <Move3d className="w-3.5 h-3.5 text-ember" aria-hidden="true" />
          Drag to Orbit 360°
        </span>
        <button
          type="button"
          onClick={() => resetRef.current?.()}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-obsidian/90 border border-hairline hover:border-ember text-[10px] font-mono uppercase tracking-wider text-steel hover:text-bone transition-colors cursor-pointer"
          aria-label="Reset 3D camera angle"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          Reset
        </button>
      </div>
    </div>
  );
}
