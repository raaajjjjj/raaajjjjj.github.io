import { useEffect, useRef } from "react";
import * as THREE from "three";

interface Hero3DSceneProps {
  theme: "dark" | "light";
}

export function Hero3DScene({ theme }: Hero3DSceneProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
    camera.position.set(0.35, 0.25, 6.2);

    const group = new THREE.Group();
    group.position.set(1.35, 0.05, 0);
    scene.add(group);

    // 1. Tactical Geodesic Belief Lattice
    const icoGeo = new THREE.IcosahedronGeometry(1.85, 2);
    const wireGeo = new THREE.WireframeGeometry(icoGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: themeRef.current === "dark" ? 0x10b981 : 0x059669,
      transparent: true,
      opacity: themeRef.current === "dark" ? 0.22 : 0.18,
    });
    const lattice = new THREE.LineSegments(wireGeo, wireMat);
    group.add(lattice);

    // 2. Inner Dual-Core Amber Polyhedron
    const coreGeo = new THREE.OctahedronGeometry(0.92, 1);
    const coreWireGeo = new THREE.WireframeGeometry(coreGeo);
    const coreMat = new THREE.LineBasicMaterial({
      color: themeRef.current === "dark" ? 0xf59e0b : 0xd97706,
      transparent: true,
      opacity: themeRef.current === "dark" ? 0.48 : 0.4,
    });
    const coreMesh = new THREE.LineSegments(coreWireGeo, coreMat);
    group.add(coreMesh);

    // 3. Orbital Tactical Rings
    const ringGeo = new THREE.TorusGeometry(2.35, 0.012, 8, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: themeRef.current === "dark" ? 0xf59e0b : 0xd97706,
      transparent: true,
      opacity: 0.28,
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI * 0.37;
    ring1.rotation.y = Math.PI * 0.15;
    group.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(2.65, 0.008, 8, 96);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: themeRef.current === "dark" ? 0x38bdf8 : 0x0284c7,
      transparent: true,
      opacity: 0.22,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = Math.PI * 0.22;
    group.add(ring2);

    // 4. Spatial Navmesh Particle Field (Amber & Emerald Nodes)
    const count = 240;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cAmber = new THREE.Color(0xf59e0b);
    const cEmerald = new THREE.Color(0x10b981);
    const cSky = new THREE.Color(0x38bdf8);

    for (let i = 0; i < count; i++) {
      const r = 1.6 + Math.random() * 4.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      positions[i * 3 + 2] = r * Math.cos(phi);

      const pick = i % 5 === 0 ? cAmber : i % 3 === 0 ? cSky : cEmerald;
      colors[i * 3] = pick.r;
      colors[i * 3 + 1] = pick.g;
      colors[i * 3 + 2] = pick.b;
    }

    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    ptGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const ptMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    const particles = new THREE.Points(ptGeo, ptMat);
    scene.add(particles);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.ty = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      renderer?.setSize(w, h, false);
      camera.aspect = w / h;
      // Recenter 3D anchor cleanly on mobile viewports
      group.position.x = w < 768 ? 0.0 : 1.55;
      group.position.y = w < 768 ? 0.45 : 0.0;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    let active = true;
    const io = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
    });
    io.observe(container);

    let contextLost = false;
    const onLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener("webglcontextlost", onLost);
    renderer.domElement.addEventListener("webglcontextrestored", onRestored);

    let raf = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const isDark = themeRef.current === "dark";
      wireMat.color.setHex(isDark ? 0x10b981 : 0x059669);
      wireMat.opacity = isDark ? 0.24 : 0.19;
      coreMat.color.setHex(isDark ? 0xf59e0b : 0xd97706);
      ringMat.color.setHex(isDark ? 0xf59e0b : 0xd97706);
      ring2Mat.color.setHex(isDark ? 0x38bdf8 : 0x0284c7);

      if (!contextLost && active && document.visibilityState === "visible") {
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;

        pointer.x += (pointer.tx - pointer.x) * 0.06;
        pointer.y += (pointer.ty - pointer.y) * 0.06;

        if (!reduced) {
          lattice.rotation.y += dt * 0.14;
          lattice.rotation.x = Math.sin(t * 0.25) * 0.16 + pointer.y * 0.22;
          coreMesh.rotation.y -= dt * 0.28;
          coreMesh.rotation.z += dt * 0.12;
          ring1.rotation.z += dt * 0.18;
          ring2.rotation.y -= dt * 0.14;
          particles.rotation.y = t * 0.03 + pointer.x * 0.18;
          particles.rotation.x = pointer.y * 0.12;
          group.rotation.y = pointer.x * 0.24;
        }
        renderer?.render(scene, camera);
      }

      if (!reduced) {
        raf = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      if (renderer) {
        renderer.domElement.removeEventListener("webglcontextlost", onLost);
        renderer.domElement.removeEventListener("webglcontextrestored", onRestored);
        renderer.dispose();
        renderer.domElement.remove();
      }
      icoGeo.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      coreGeo.dispose();
      coreWireGeo.dispose();
      coreMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      ptGeo.dispose();
      ptMat.dispose();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden opacity-90"
    />
  );
}
