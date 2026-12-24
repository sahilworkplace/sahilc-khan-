import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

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

export function IronveilScrollTunnel() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [unavailable, setUnavailable] = useState(false);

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
      setUnavailable(true);
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x09090b, 0.032);

    const camera = new THREE.PerspectiveCamera(56, width / Math.max(1, height), 0.1, 140);
    camera.position.set(0, 0.25, 4);

    // Subtle warm/cool architectural lighting
    scene.add(new THREE.HemisphereLight(0xaab4c6, 0x20100a, 0.9));
    const dirLight = new THREE.DirectionalLight(0xff7849, 1.35);
    dirLight.position.set(6, 5, 10);
    scene.add(dirLight);

    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x16161a,
      roughness: 0.45,
      metalness: 0.85,
    });
    const chromeRimMat = new THREE.MeshStandardMaterial({
      color: 0x6e737c,
      roughness: 0.28,
      metalness: 0.92,
      emissive: 0x191a1f,
      emissiveIntensity: 0.5,
    });
    const emberRimMat = new THREE.MeshStandardMaterial({
      color: 0xff5a1f,
      emissive: 0xff5a1f,
      emissiveIntensity: 0.95,
      roughness: 0.25,
      metalness: 0.5,
    });

    // === GIANT HEXAGONAL PORTAL CORRIDOR ===
    const tunnelGroup = new THREE.Group();
    const outerGeo = new THREE.TorusGeometry(6.8, 0.22, 6, 6);
    const innerRimGeo = new THREE.TorusGeometry(6.35, 0.03, 6, 6);
    const ringCount = 16;
    const spacing = 5.4;

    for (let i = 0; i < ringCount; i++) {
      const z = -i * spacing;
      const frame = new THREE.Mesh(outerGeo, obsidianMat);
      frame.position.z = z;
      frame.rotation.z = Math.PI / 6;
      tunnelGroup.add(frame);

      const rim = new THREE.Mesh(innerRimGeo, i % 3 === 0 ? emberRimMat : chromeRimMat);
      rim.position.z = z + 0.14;
      rim.rotation.z = Math.PI / 6;
      tunnelGroup.add(rim);
    }
    scene.add(tunnelGroup);

    // === SUBTLE PERSPECTIVE EMBER FLOOR GRID ===
    const grid = new THREE.GridHelper(120, 44, 0xff5a1f, 0x3b1a10);
    grid.position.set(0, -4.6, -42);
    const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.24;
    });
    scene.add(grid);

    // === DRIFTING LOW-POLY METALLIC SHARDS ===
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0x8b929c,
      roughness: 0.22,
      metalness: 0.95,
      flatShading: true,
    });
    const shards: { mesh: THREE.Mesh; baseY: number; rotSpeed: number }[] = [];
    const shardGeo = new THREE.OctahedronGeometry(0.28, 0);
    for (let i = 0; i < 28; i++) {
      const m = new THREE.Mesh(shardGeo, shardMat);
      const angle = (i / 28) * Math.PI * 2;
      const rad = 3.2 + (i % 4) * 1.1;
      const baseY = Math.sin(angle) * rad * 0.65;
      m.position.set(Math.cos(angle) * rad, baseY, -i * 3.1 + 2);
      const s = 0.45 + (i % 5) * 0.28;
      m.scale.set(s * 1.4, s * 0.75, s);
      scene.add(m);
      shards.push({ mesh: m, baseY, rotSpeed: 0.15 + (i % 4) * 0.08 });
    }

    let scrollPct = 0;
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollPct = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    const startMs = performance.now();
    let smoothScroll = scrollPct;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 120);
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
        if (status === gl.UNSIGNALED) frameId = window.setTimeout(poll, 8);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 110);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    const draw = () => {
      const elapsed = (performance.now() - startMs) * 0.001;
      const motion = prefersReduced ? 0 : 1;
      smoothScroll += (scrollPct - smoothScroll) * 0.12;

      camera.position.z = 4 - smoothScroll * 52;
      camera.rotation.z = Math.sin(smoothScroll * Math.PI * 2) * 0.06 * motion;
      tunnelGroup.rotation.z = elapsed * 0.025 * motion + smoothScroll * 0.25;

      shards.forEach((sh, i) => {
        sh.mesh.position.y = sh.baseY + Math.sin(elapsed * 0.55 * motion + i) * 0.22;
        sh.mesh.rotation.x = elapsed * sh.rotSpeed * motion + i;
        sh.mesh.rotation.y = elapsed * (sh.rotSpeed * 0.7) * motion;
      });

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed) return;
      draw();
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
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, []);

  if (unavailable) return null;

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none opacity-85"
    />
  );
}
