import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { Layers, RotateCcw, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import {
  createCustomAbutmentGroup,
  createDentalImplantGeometry,
} from '../three/implantGeometry';
import { createTitaniumTextures } from '../three/titaniumTextures';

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
      label: '01 Molar Crown',
      title: 'Anatomical Zirconia Molar Crown',
      detail:
        'Real anatomical occlusal cusp morphology shade-matched in our in-house lab for 10–15+ year longevity.',
    },
    {
      id: 'abutment',
      label: '02 Hex Abutment',
      title: 'Custom Gold-Anodized Ti-Base Abutment',
      detail:
        'Precision hex-indexed emergence collar creating a hermetic gingival seal around the crown margin.',
    },
    {
      id: 'fixture',
      label: '03 Ø4.5×11.5mm Fixture',
      title: 'Tapered SLA Titanium Screw Fixture',
      detail:
        'CAD buttress threads (0.88 mm pitch), 3 self-tapping apical cutting flutes, and internal hex bore.',
    },
  ],
  arch: [
    {
      id: 'prosthesis',
      label: 'Mandibular Arch',
      title: 'All-on-4 / All-on-6 Full-Arch Rehabilitation',
      detail:
        'Anatomical lower jaw & dentition supported by 2 axial anterior + 2 tilted distal titanium implants.',
    },
    {
      id: 'snap',
      label: '2-Implant Option',
      title: 'Lower Jaw Snap-On Overdenture',
      detail:
        'Conservative 2-implant stabilization vs. fixed 4+ implant full-arch bridge—tailored transparently.',
    },
  ],
  scan: [
    {
      id: 'vsp',
      label: 'Virtual Planning',
      title: '3D CBCT & Virtual Surgical Planning',
      detail:
        'Full maxilla, mandible, and 28-tooth digital twin mapped before surgery for jaw & implant precision.',
    },
    {
      id: 'microscope',
      label: 'Microscope',
      title: 'Microscope-Assisted Oral Surgery',
      detail:
        'High-magnification optics for nerve protection, conservative root canals, and aesthetic harmony.',
    },
  ],
};

/**
 * Extracts the anatomical coronal crown portion of a lower molar BufferGeometry
 * (keeping vertices above the cervical margin cutoff so it seats cleanly onto an abutment).
 */
function extractCrownGeometry(sourceGeo: THREE.BufferGeometry, keepTopFraction = 0.52): THREE.BufferGeometry {
  const geo = sourceGeo.index ? sourceGeo.toNonIndexed() : sourceGeo.clone();
  geo.computeBoundingBox();
  const box = geo.boundingBox!;
  const cutY = box.min.y + (box.max.y - box.min.y) * (1 - keepTopFraction);

  const pos = geo.getAttribute('position');
  const norm = geo.getAttribute('normal');
  const keptPos: number[] = [];
  const keptNorm: number[] = [];

  for (let i = 0; i < pos.count; i += 3) {
    const y0 = pos.getY(i);
    const y1 = pos.getY(i + 1);
    const y2 = pos.getY(i + 2);
    if (y0 >= cutY && y1 >= cutY && y2 >= cutY) {
      for (let k = 0; k < 3; k++) {
        keptPos.push(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k));
        if (norm) {
          keptNorm.push(norm.getX(i + k), norm.getY(i + k), norm.getZ(i + k));
        }
      }
    }
  }

  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(keptPos, 3));
  if (keptNorm.length === keptPos.length) {
    out.setAttribute('normal', new THREE.Float32BufferAttribute(keptNorm, 3));
  } else {
    out.computeVertexNormals();
  }
  out.center();
  out.computeBoundingBox();
  return out;
}

function createFallbackCrownGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.35),
    new THREE.Vector2(0.32, -0.32),
    new THREE.Vector2(0.45, -0.1),
    new THREE.Vector2(0.48, 0.16),
    new THREE.Vector2(0.36, 0.34),
    new THREE.Vector2(0.14, 0.3),
    new THREE.Vector2(0.0, 0.34),
  ];
  return new THREE.LatheGeometry(pts, 36);
}

export const Dental3DCanvas: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<SceneMode>('implant');
  const [exploded, setExploded] = useState<boolean>(false);
  const [activeHotspotIdx, setActiveHotspotIdx] = useState<number>(0);
  const [modelLoaded, setModelLoaded] = useState<boolean>(false);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);

  const modeRef = useRef<SceneMode>(mode);
  const explodedRef = useRef<boolean>(exploded);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const resetFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    modeRef.current = mode;
    setActiveHotspotIdx(0);
    resetFnRef.current?.();
  }, [mode]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  const handleZoom = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const dir = new THREE.Vector3().subVectors(cam.position, ctrl.target);
    const nextLen = THREE.MathUtils.clamp(dir.length() * factor, ctrl.minDistance, ctrl.maxDistance);
    dir.setLength(nextLen);
    cam.position.copy(ctrl.target).add(dir);
    ctrl.update();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 320;
    const aspect = width / height;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(aspect < 1 ? 46 : 38, aspect, 0.1, 100);
    cameraRef.current = camera;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    // OrbitControls tuned for mobile & desktop
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 2.6;
    controls.maxDistance = 8.2;
    controls.maxPolarAngle = Math.PI * 0.88;
    controls.minPolarAngle = Math.PI * 0.12;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.25;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    controlsRef.current = controls;

    const applyResponsiveFraming = (w: number, h: number) => {
      const a = Math.max(0.55, w / Math.max(1, h));
      camera.aspect = w / Math.max(1, h);
      camera.fov = a < 0.95 ? 47 : 38;
      camera.updateProjectionMatrix();

      const portraitFactor = a < 1 ? 1 / Math.max(0.68, a) : 1;
      const baseDist = modeRef.current === 'implant' ? 4.4 : 4.75;
      const dist = baseDist * Math.min(1.38, portraitFactor);
      controls.minDistance = 2.3 * Math.min(1.2, portraitFactor);
      controls.maxDistance = 8.2 * Math.min(1.35, portraitFactor);
      camera.position.set(dist * 0.36, dist * 0.24, dist);
      controls.target.set(0, 0, 0);
      controls.update();
    };

    applyResponsiveFraming(width, height);
    resetFnRef.current = () => {
      applyResponsiveFraming(container.clientWidth || width, container.clientHeight || height);
    };

    // Lighting rig
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(4.5, 6.5, 5.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbae6fd, 1.0);
    fillLight.position.set(-4.5, 2.0, -3.5);
    scene.add(fillLight);

    const mintRim = new THREE.PointLight(0x2ef2c9, 3.6, 16);
    mintRim.position.set(-3.6, 1.4, 2.6);
    scene.add(mintRim);

    const goldRim = new THREE.PointLight(0xf4c96b, 3.2, 16);
    goldRim.position.set(3.6, -1.8, 2.2);
    scene.add(goldRim);

    // Subtle futuristic halo & bio-particles
    const haloGroup = new THREE.Group();
    scene.add(haloGroup);

    const orbitRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.92, 0.012, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0x2ef2c9, transparent: true, opacity: 0.28 })
    );
    orbitRing1.rotation.x = Math.PI * 0.44;
    haloGroup.add(orbitRing1);

    const orbitRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.22, 0.01, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0xf4c96b, transparent: true, opacity: 0.22 })
    );
    orbitRing2.rotation.x = -Math.PI * 0.36;
    orbitRing2.rotation.y = Math.PI * 0.18;
    haloGroup.add(orbitRing2);

    const particleCount = 70;
    const posArray = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.65 + Math.random() * 1.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;
      posArray[i * 3] = r * Math.cos(theta) * Math.cos(phi);
      posArray[i * 3 + 1] = r * Math.sin(phi);
      posArray[i * 3 + 2] = r * Math.sin(theta) * Math.cos(phi);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0x2ef2c9, size: 0.04, transparent: true, opacity: 0.55 })
    );
    haloGroup.add(particles);

    // =====================================================
    // CAD MATERIALS & TEXTURES
    // =====================================================
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const tiTextures = createTitaniumTextures(maxAniso);

    const titaniumFixtureMat = new THREE.MeshStandardMaterial({
      map: tiTextures.albedoMap,
      roughnessMap: tiTextures.roughnessMap,
      bumpMap: tiTextures.bumpMap,
      bumpScale: 0.015,
      metalness: 0.88,
      roughness: 0.38,
    });

    const goldAbutmentMat = new THREE.MeshStandardMaterial({
      color: 0xf4c96b,
      metalness: 0.9,
      roughness: 0.22,
    });

    const abutmentStemMat = new THREE.MeshStandardMaterial({
      color: 0xb8c2cf,
      metalness: 0.92,
      roughness: 0.24,
    });

    const ceramicCrownMat = new THREE.MeshPhysicalMaterial({
      color: 0xf6f3ea,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      side: THREE.DoubleSide,
    });

    // =====================================================
    // MODE 1: ACCURATE Ø4.5×11.5mm CAD IMPLANT + REAL CROWN
    // =====================================================
    const implantGroup = new THREE.Group();
    scene.add(implantGroup);

    const MM_SCALE = 0.115; // 11.5 mm -> ~1.32 units
    const fixtureGeo = createDentalImplantGeometry();
    const fixtureMesh = new THREE.Mesh(fixtureGeo, titaniumFixtureMat);
    fixtureMesh.scale.setScalar(MM_SCALE);

    const fixturePart = new THREE.Group();
    fixturePart.add(fixtureMesh);
    fixturePart.position.y = -1.25;
    implantGroup.add(fixturePart);

    const abutmentPart = createCustomAbutmentGroup(goldAbutmentMat, abutmentStemMat);
    abutmentPart.scale.setScalar(MM_SCALE);
    abutmentPart.position.y = 0.07;
    implantGroup.add(abutmentPart);

    const crownPart = new THREE.Group();
    const fallbackCrownMesh = new THREE.Mesh(createFallbackCrownGeometry(), ceramicCrownMat);
    crownPart.add(fallbackCrownMesh);
    crownPart.position.y = 0.68;
    implantGroup.add(crownPart);

    // =====================================================
    // MODE 2: ALL-ON-4 ANATOMICAL MANDIBULAR ARCH
    // =====================================================
    const archGroup = new THREE.Group();
    archGroup.visible = false;
    scene.add(archGroup);

    // =====================================================
    // MODE 3: DIGITAL VSP FULL SKULL JAW SCAN
    // =====================================================
    const scanGroup = new THREE.Group();
    scanGroup.visible = false;
    scene.add(scanGroup);

    const scanLaserRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.018, 12, 72),
      new THREE.MeshBasicMaterial({ color: 0x2ef2c9, transparent: true, opacity: 0.85 })
    );
    scanLaserRing.rotation.x = Math.PI / 2;
    scanGroup.add(scanLaserRing);

    // =====================================================
    // LOAD REAL ANATOMICAL GLB (BodyParts3D / OrganUI)
    // =====================================================
    let disposed = false;
    const gltfLoader = new GLTFLoader();
    MeshoptDecoder.ready.then(() => {
      if (disposed) return;
      gltfLoader.setMeshoptDecoder(MeshoptDecoder);
      gltfLoader.load(
        '/models/teeth.glb',
        (gltf) => {
          if (disposed) return;

          const root = gltf.scene;
          root.updateMatrixWorld(true);

          // 1) Extract real anatomical molar crown for Mode 1 (Implant 3D)
          const molarMesh = root.getObjectByName('lower-right-first-molar') as THREE.Mesh | undefined;
          if (molarMesh && molarMesh.geometry) {
            const realCrownGeo = extractCrownGeometry(molarMesh.geometry, 0.56);
            realCrownGeo.computeBoundingBox();
            const cBox = realCrownGeo.boundingBox!;
            const maxSpan = Math.max(cBox.max.x - cBox.min.x, cBox.max.z - cBox.min.z) || 1;
            const targetWidth = 0.86; // Realistic molar mesiodistal width over Ø4.5mm collar
            const realCrownMesh = new THREE.Mesh(realCrownGeo, ceramicCrownMat);
            realCrownMesh.scale.setScalar(targetWidth / maxSpan);
            realCrownMesh.rotation.y = Math.PI * 0.15;

            crownPart.clear();
            crownPart.add(realCrownMesh);
          }

          // 2) Build Mode 2: Real Mandible + Lower Gingiva + 14 Lower Teeth + 4 Malo All-on-4 Implants
          const lowerPartsRoot = new THREE.Group();
          const boneMat = new THREE.MeshPhysicalMaterial({
            color: 0xd6d3c9,
            roughness: 0.55,
            metalness: 0.04,
            transparent: true,
            opacity: 0.36,
            depthWrite: false,
          });
          const gumMat = new THREE.MeshPhysicalMaterial({
            color: 0xf47286,
            roughness: 0.4,
            transparent: true,
            opacity: 0.52,
            depthWrite: false,
          });

          const lowerBox = new THREE.Box3();
          const lowerGumMeshes: THREE.Mesh[] = [];

          root.traverse((obj) => {
            if (!(obj instanceof THREE.Mesh)) return;
            const id = obj.name || '';
            const isMandible = id === 'mandible';
            const isLowerGum = id === 'lower-gum';
            const isLowerTooth = id.startsWith('lower-') && !isLowerGum;

            if (isMandible || isLowerGum || isLowerTooth) {
              const clonedGeo = obj.geometry.clone();
              clonedGeo.applyMatrix4(obj.matrixWorld);
              const mat = isMandible ? boneMat : isLowerGum ? gumMat : ceramicCrownMat;
              const m = new THREE.Mesh(clonedGeo, mat);
              lowerPartsRoot.add(m);
              lowerBox.expandByObject(m);
              if (isLowerGum) lowerGumMeshes.push(m);
            }
          });

          const lowerCenter = new THREE.Vector3();
          const lowerSize = new THREE.Vector3();
          lowerBox.getCenter(lowerCenter);
          lowerBox.getSize(lowerSize);

          const archNormScale = 2.4 / Math.max(lowerSize.x, lowerSize.z, 1);
          lowerPartsRoot.position.sub(lowerCenter);

          const archContainer = new THREE.Group();
          archContainer.add(lowerPartsRoot);

          // Place 4 CAD Titanium Implants along the anterior/premolar mandibular ridge
          if (lowerGumMeshes.length > 0) {
            const gBox = new THREE.Box3().setFromObject(lowerGumMeshes[0]);
            const gCenter = new THREE.Vector3();
            const gSize = new THREE.Vector3();
            gBox.getCenter(gCenter);
            gBox.getSize(gSize);

            const implantAnchorSpecs = [
              { xFrac: -0.22, zFrac: 0.34, tiltZ: 0.0, tiltX: -0.1 },
              { xFrac: 0.22, zFrac: 0.34, tiltZ: 0.0, tiltX: -0.1 },
              { xFrac: -0.39, zFrac: 0.02, tiltZ: -0.45, tiltX: -0.05 }, // 26° distal All-on-4 tilt
              { xFrac: 0.39, zFrac: 0.02, tiltZ: 0.45, tiltX: -0.05 },
            ];

            for (const spec of implantAnchorSpecs) {
              const imp = new THREE.Mesh(fixtureGeo, titaniumFixtureMat);
              imp.scale.setScalar(0.038 / archNormScale);
              imp.position.set(
                gCenter.x - lowerCenter.x + spec.xFrac * gSize.x,
                gCenter.y - lowerCenter.y - gSize.y * 0.65,
                gCenter.z - lowerCenter.z + spec.zFrac * gSize.z
              );
              imp.rotation.set(spec.tiltX, 0, spec.tiltZ);
              archContainer.add(imp);
            }
          }

          archContainer.scale.setScalar(archNormScale);
          archContainer.rotation.x = 0.16;
          archGroup.add(archContainer);

          // 3) Build Mode 3: Full 33-Mesh Anatomical Jaw Twin in Holographic Digital VSP
          const vspContainer = new THREE.Group();
          const fullBox = new THREE.Box3();
          const jawWireMat = new THREE.MeshBasicMaterial({
            color: 0x2ef2c9,
            wireframe: true,
            transparent: true,
            opacity: 0.38,
          });
          const teethScanMat = new THREE.MeshPhysicalMaterial({
            color: 0xe0f2fe,
            roughness: 0.2,
            transparent: true,
            opacity: 0.72,
          });
          const teethWireMat = new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            wireframe: true,
            transparent: true,
            opacity: 0.22,
          });

          root.traverse((obj) => {
            if (!(obj instanceof THREE.Mesh)) return;
            const id = obj.name || '';
            const clonedGeo = obj.geometry.clone();
            clonedGeo.applyMatrix4(obj.matrixWorld);
            const isBoneOrGum =
              id === 'mandible' ||
              id === 'right-maxilla' ||
              id === 'left-maxilla' ||
              id === 'upper-gum' ||
              id === 'lower-gum';

            const mesh = new THREE.Mesh(clonedGeo, isBoneOrGum ? jawWireMat : teethScanMat);
            vspContainer.add(mesh);
            if (!isBoneOrGum) {
              vspContainer.add(new THREE.Mesh(clonedGeo, teethWireMat));
            }
            fullBox.expandByObject(mesh);
          });

          const fullCenter = new THREE.Vector3();
          const fullSize = new THREE.Vector3();
          fullBox.getCenter(fullCenter);
          fullBox.getSize(fullSize);
          const vspScale = 2.25 / Math.max(fullSize.x, fullSize.y, fullSize.z, 1);

          vspContainer.children.forEach((child) => child.position.sub(fullCenter));
          vspContainer.scale.setScalar(vspScale);
          scanGroup.add(vspContainer);

          setModelLoaded(true);
        },
        undefined,
        () => {
          // If GLB fails offline, fallback crown still renders cleanly
          setModelLoaded(true);
        }
      );
    });

    // ResizeObserver handles orientation flips, iOS Safari toolbar collapse, foldables & window resize
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(240, Math.round(entry.contentRect.width));
        const h = Math.max(240, Math.round(entry.contentRect.height));
        renderer.setSize(w, h);
        applyResponsiveFraming(w, h);
      }
    });
    resizeObserver.observe(container);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      const activeMode = modeRef.current;
      implantGroup.visible = activeMode === 'implant';
      archGroup.visible = activeMode === 'arch';
      scanGroup.visible = activeMode === 'scan';

      // Smooth Explode View animation for Implant 3D
      const exp = explodedRef.current ? 1 : 0;
      crownPart.position.y += (0.68 + exp * 0.56 - crownPart.position.y) * 0.1;
      abutmentPart.position.y += (0.07 + exp * 0.16 - abutmentPart.position.y) * 0.1;
      fixturePart.position.y += (-1.25 - exp * 0.42 - fixturePart.position.y) * 0.1;

      // VSP CBCT laser sweep
      scanLaserRing.position.y = Math.sin(elapsed * 1.9) * 0.92;

      orbitRing1.rotation.z = elapsed * 0.22;
      orbitRing2.rotation.z = -elapsed * 0.16;
      particles.rotation.y = elapsed * 0.05;

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      tiTextures.dispose();
      fixtureGeo.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const hotspots = HOTSPOTS[mode];
  const currentHotspot = hotspots[activeHotspotIdx] || hotspots[0];

  return (
    <div className="stage-card">
      <div className="stage-top-bar">
        <span className="stage-tag">
          <Sparkles size={13} /> {modelLoaded ? 'CAD + Anatomical 3D Lab' : 'Loading 3D Anatomy…'}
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

      <div
        ref={mountRef}
        className="canvas-mount"
        aria-label="Interactive 3D dental implant and jaw model"
      >
        {webglFailed && (
          <div className="webgl-fallback">
            <img src="/images/implant-arch.jpg" alt="Full-arch implant bridge craftsmanship" />
          </div>
        )}
        <div className="touch-hint">Drag to rotate • Pinch or +/- to zoom</div>
      </div>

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

        <div className="stage-controls-group">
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
            className="hotspot-pill icon-pill"
            onClick={() => handleZoom(0.84)}
            aria-label="Zoom in 3D model"
            title="Zoom in"
          >
            <ZoomIn size={13} />
          </button>
          <button
            type="button"
            className="hotspot-pill icon-pill"
            onClick={() => handleZoom(1.18)}
            aria-label="Zoom out 3D model"
            title="Zoom out"
          >
            <ZoomOut size={13} />
          </button>
          <button
            type="button"
            className="hotspot-pill"
            onClick={() => resetFnRef.current?.()}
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
