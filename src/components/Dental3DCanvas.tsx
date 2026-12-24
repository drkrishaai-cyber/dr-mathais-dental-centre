import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Layers, RotateCcw, Sparkles } from 'lucide-react';

export type SceneMode = 'implant' | 'arch' | 'scan';

interface HotspotInfo {
  id: string;
  label: string;
  title: string;
  detail: string;
}

const HOTSPOTS: Record<SceneMode, HotspotInfo[]> = {
  implant: [
    {
      id: 'crown',
      label: '01 Crown',
      title: 'Full-Ceramic Zirconia Crown',
      detail: 'Shade-matched to natural enamel in our in-house lab for zero dark gum lines and 10–15+ year longevity.',
    },
    {
      id: 'abutment',
      label: '02 Abutment',
      title: 'Precision-Milled Titanium/Gold Collar',
      detail: 'Hermetic micro-seal interface preventing bacterial leakage and supporting natural gum contour.',
    },
    {
      id: 'fixture',
      label: '03 Fixture',
      title: 'Bio-Compatible Threaded Titanium Root',
      detail: 'Placed under local anesthesia with Virtual Surgical Planning for predictable osseointegration.',
    },
  ],
  arch: [
    {
      id: 'prosthesis',
      label: 'Full-Arch Bridge',
      title: 'All-on-4 / All-on-6 / All-on-8 Fixed Prosthesis',
      detail: 'Replaces an entire upper or lower arch on 4–8 strategic implants — no loose dentures.',
    },
    {
      id: 'snap',
      label: '2-Implant Option',
      title: 'Lower Jaw Snap-On Overdenture',
      detail: 'Budget-friendly 2-implant stabilization vs. 4+ fixed full-arch bridge—tailored transparently.',
    },
  ],
  scan: [
    {
      id: 'vsp',
      label: 'Virtual Planning',
      title: 'Digital Dentistry & Virtual Surgical Planning',
      detail: '3D CBCT & digital mapping before a single incision for jaw surgery, implants, and complex cases.',
    },
    {
      id: 'microscope',
      label: 'Microscope',
      title: 'Microscope-Assisted Precision',
      detail: 'High-magnification optics for conservative root canals, nerve safety, and seamless restorations.',
    },
  ],
};

function createToothCrownGeometry(scale = 1): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.55 * scale),
    new THREE.Vector2(0.36 * scale, -0.52 * scale),
    new THREE.Vector2(0.49 * scale, -0.25 * scale),
    new THREE.Vector2(0.56 * scale, 0.1 * scale),
    new THREE.Vector2(0.52 * scale, 0.42 * scale),
    new THREE.Vector2(0.38 * scale, 0.56 * scale),
    new THREE.Vector2(0.18 * scale, 0.52 * scale),
    new THREE.Vector2(0.0, 0.55 * scale),
  ];
  return new THREE.LatheGeometry(points, 40);
}

export const Dental3DCanvas: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<SceneMode>('implant');
  const [exploded, setExploded] = useState<boolean>(false);
  const [activeHotspotIdx, setActiveHotspotIdx] = useState<number>(0);

  const modeRef = useRef<SceneMode>(mode);
  const explodedRef = useRef<boolean>(exploded);
  const resetSignalRef = useRef<number>(0);

  useEffect(() => {
    modeRef.current = mode;
    setActiveHotspotIdx(0);
  }, [mode]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 365;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.6, 5.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // Lighting rig
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const mintRim = new THREE.PointLight(0x2ef2c9, 4.2, 16);
    mintRim.position.set(-3.5, 1.5, 2.5);
    scene.add(mintRim);

    const goldRim = new THREE.PointLight(0xf4c96b, 3.6, 16);
    goldRim.position.set(3.5, -1.8, 2.2);
    scene.add(goldRim);

    // Root interactive pivot group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Orbit rings (always visible futuristic halo)
    const ringGeo1 = new THREE.TorusGeometry(1.95, 0.015, 16, 100);
    const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x2ef2c9, transparent: true, opacity: 0.35 });
    const orbitRing1 = new THREE.Mesh(ringGeo1, ringMat1);
    orbitRing1.rotation.x = Math.PI * 0.42;
    rootGroup.add(orbitRing1);

    const ringGeo2 = new THREE.TorusGeometry(2.25, 0.012, 16, 100);
    const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xf4c96b, transparent: true, opacity: 0.28 });
    const orbitRing2 = new THREE.Mesh(ringGeo2, ringMat2);
    orbitRing2.rotation.x = -Math.PI * 0.35;
    orbitRing2.rotation.y = Math.PI * 0.2;
    rootGroup.add(orbitRing2);

    // Ambient floating particles
    const particleCount = 90;
    const posArray = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.6 + Math.random() * 1.9;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;
      posArray[i * 3] = r * Math.cos(theta) * Math.cos(phi);
      posArray[i * 3 + 1] = r * Math.sin(phi);
      posArray[i * 3 + 2] = r * Math.sin(theta) * Math.cos(phi);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x2ef2c9, size: 0.045, transparent: true, opacity: 0.65 });
    const particles = new THREE.Points(pGeo, pMat);
    rootGroup.add(particles);

    // =========================================
    // MODE 1: IMPLANT STACK GROUP
    // =========================================
    const implantGroup = new THREE.Group();
    rootGroup.add(implantGroup);

    const ceramicMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf4c96b,
      roughness: 0.24,
      metalness: 0.88,
    });
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.28,
      metalness: 0.9,
    });

    // Crown sub-group
    const crownPart = new THREE.Group();
    const crownMesh = new THREE.Mesh(createToothCrownGeometry(0.95), ceramicMat);
    crownPart.add(crownMesh);
    crownPart.position.y = 0.78;
    implantGroup.add(crownPart);

    // Abutment sub-group
    const abutmentPart = new THREE.Group();
    const abutmentCone = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.34, 32), goldMat);
    const abutmentHex = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 6), goldMat);
    abutmentHex.position.y = -0.22;
    abutmentPart.add(abutmentCone, abutmentHex);
    abutmentPart.position.y = 0.12;
    implantGroup.add(abutmentPart);

    // Titanium fixture sub-group
    const fixturePart = new THREE.Group();
    const coreShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.16, 1.15, 32), titaniumMat);
    fixturePart.add(coreShaft);
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      const radius = 0.32 - t * 0.11;
      const threadRing = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.036, 12, 32), titaniumMat);
      threadRing.rotation.x = Math.PI / 2 + 0.09;
      threadRing.position.y = 0.44 - i * 0.125;
      fixturePart.add(threadRing);
    }
    fixturePart.position.y = -0.78;
    implantGroup.add(fixturePart);

    // =========================================
    // MODE 2: FULL-ARCH (ALL-ON-4) GROUP
    // =========================================
    const archGroup = new THREE.Group();
    rootGroup.add(archGroup);

    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.35, 0.05, -0.85),
      new THREE.Vector3(-1.1, 0.08, 0.2),
      new THREE.Vector3(-0.5, 0.1, 0.95),
      new THREE.Vector3(0, 0.1, 1.15),
      new THREE.Vector3(0.5, 0.1, 0.95),
      new THREE.Vector3(1.1, 0.08, 0.2),
      new THREE.Vector3(1.35, 0.05, -0.85),
    ]);

    const gumMat = new THREE.MeshPhysicalMaterial({
      color: 0xfb7185,
      roughness: 0.35,
      metalness: 0.05,
      transparent: true,
      opacity: 0.88,
    });
    const archBase = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 48, 0.18, 16, false), gumMat);
    archGroup.add(archBase);

    const toothGeoSmall = createToothCrownGeometry(0.32);
    const toothCount = 12;
    for (let i = 0; i < toothCount; i++) {
      const u = i / (toothCount - 1);
      const pt = archCurve.getPointAt(u);
      const tangent = archCurve.getTangentAt(u);
      const tooth = new THREE.Mesh(toothGeoSmall, ceramicMat);
      tooth.position.copy(pt);
      tooth.position.y += 0.22;
      tooth.lookAt(pt.clone().add(tangent));
      archGroup.add(tooth);
    }

    // 4 strategic angled titanium implants under the arch
    const postPositions = [0.16, 0.38, 0.62, 0.84];
    postPositions.forEach((u, idx) => {
      const pt = archCurve.getPointAt(u);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.06, 0.95, 20), idx % 2 === 0 ? goldMat : titaniumMat);
      post.position.set(pt.x, pt.y - 0.45, pt.z);
      if (idx === 0) post.rotation.z = -0.28;
      if (idx === 3) post.rotation.z = 0.28;
      archGroup.add(post);
    });
    archGroup.rotation.x = 0.25;
    archGroup.visible = false;

    // =========================================
    // MODE 3: DIGITAL SCAN / VSP WIREFRAME GROUP
    // =========================================
    const scanGroup = new THREE.Group();
    rootGroup.add(scanGroup);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x2ef2c9,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });
    const scanCrown = new THREE.Mesh(createToothCrownGeometry(1.35), wireMat);
    scanCrown.position.y = 0.32;
    const scanCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 1), new THREE.MeshBasicMaterial({
      color: 0xf4c96b,
      wireframe: true,
      transparent: true,
      opacity: 0.5,
    }));
    scanCore.position.y = -0.75;

    const scanRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.02, 12, 64),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    scanRing.rotation.x = Math.PI / 2;
    scanGroup.add(scanCrown, scanCore, scanRing);
    scanGroup.visible = false;

    // Pointer interaction (drag to rotate)
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = 0.35;
    let targetRotX = 0.14;
    let currentRotY = 0.35;
    let currentRotX = 0.14;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      targetRotY += dx * 0.0085;
      targetRotX = Math.max(-0.85, Math.min(0.85, targetRotX + dy * 0.0065));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 365;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let animId = 0;
    let lastResetSignal = resetSignalRef.current;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (resetSignalRef.current !== lastResetSignal) {
        targetRotY = 0.35;
        targetRotX = 0.14;
        lastResetSignal = resetSignalRef.current;
      }

      if (!isDragging) {
        targetRotY += 0.0045;
      }

      currentRotY += (targetRotY - currentRotY) * 0.08;
      currentRotX += (targetRotX - currentRotX) * 0.08;
      rootGroup.rotation.y = currentRotY;
      rootGroup.rotation.x = currentRotX;

      // Mode switching
      const activeMode = modeRef.current;
      implantGroup.visible = activeMode === 'implant';
      archGroup.visible = activeMode === 'arch';
      scanGroup.visible = activeMode === 'scan';

      // Exploded animation for Implant mode
      const exp = explodedRef.current ? 1 : 0;
      crownPart.position.y += ((0.78 + exp * 0.58) - crownPart.position.y) * 0.1;
      abutmentPart.position.y += ((0.12 + exp * 0.08) - abutmentPart.position.y) * 0.1;
      fixturePart.position.y += ((-0.78 - exp * 0.52) - fixturePart.position.y) * 0.1;

      // Scan laser ring sweep
      scanRing.position.y = Math.sin(elapsed * 2.1) * 0.95;

      // Subtle ring float
      orbitRing1.rotation.z = elapsed * 0.25;
      orbitRing2.rotation.z = -elapsed * 0.18;
      particles.rotation.y = elapsed * 0.06;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  const hotspots = HOTSPOTS[mode];
  const currentHotspot = hotspots[activeHotspotIdx] || hotspots[0];

  return (
    <div className="stage-card">
      <div className="stage-top-bar">
        <span className="stage-tag">
          <Sparkles size={13} /> Interactive 3D Clinical Lab
        </span>
        <div className="stage-modes" role="tablist" aria-label="3D Model Mode">
          <button
            type="button"
            className={`mode-btn ${mode === 'implant' ? 'active' : ''}`}
            onClick={() => setMode('implant')}
          >
            Implant 3D
          </button>
          <button
            type="button"
            className={`mode-btn ${mode === 'arch' ? 'active' : ''}`}
            onClick={() => setMode('arch')}
          >
            All-on-4 Arch
          </button>
          <button
            type="button"
            className={`mode-btn ${mode === 'scan' ? 'active' : ''}`}
            onClick={() => setMode('scan')}
          >
            Digital VSP
          </button>
        </div>
      </div>

      <div ref={mountRef} className="canvas-mount" title="Drag to rotate 3D dental model" />

      <div className="stage-inspector-box">
        <strong>{currentHotspot.title}:</strong> {currentHotspot.detail}
      </div>

      <div className="stage-bottom-bar">
        <div className="hotspot-pills">
          {hotspots.map((spot, idx) => (
            <button
              key={spot.id}
              type="button"
              className={`hotspot-pill ${activeHotspotIdx === idx ? 'active' : ''}`}
              onClick={() => setActiveHotspotIdx(idx)}
            >
              {spot.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          {mode === 'implant' && (
            <button
              type="button"
              className="hotspot-pill active"
              onClick={() => setExploded((prev) => !prev)}
            >
              <Layers size={12} style={{ display: 'inline', marginRight: 5 }} />
              {exploded ? 'Assemble' : 'Explode View'}
            </button>
          )}
          <button
            type="button"
            className="hotspot-pill"
            onClick={() => {
              resetSignalRef.current += 1;
            }}
            aria-label="Reset 3D orientation"
          >
            <RotateCcw size={12} style={{ display: 'inline', marginRight: 4 }} />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};
