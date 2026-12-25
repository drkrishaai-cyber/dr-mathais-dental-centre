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
        'Real anatomical occlusal cusp morphology with a precision-finished cervical collar seated flush on the abutment.',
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
        'Anatomical lower jaw & full-arch bridge supported by 2 axial anterior + 2 tilted distal titanium implants.',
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
 * Safely dequantizes a Meshopt / KHR_mesh_quantization (Int16 normalized) BufferGeometry
 * into clean Float32 world-space attributes so matrix transforms never wrap Int16 bounds.
 */
function dequantizeMeshGeometry(
  sourceGeo: THREE.BufferGeometry,
  worldMatrix: THREE.Matrix4
): THREE.BufferGeometry {
  const nonIndexed = sourceGeo.index ? sourceGeo.toNonIndexed() : sourceGeo;
  const srcPos = nonIndexed.getAttribute('position');
  const count = srcPos.count;

  const outPositions = new Float32Array(count * 3);
  const v = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    v.set(srcPos.getX(i), srcPos.getY(i), srcPos.getZ(i)).applyMatrix4(worldMatrix);
    outPositions[i * 3] = v.x;
    outPositions[i * 3 + 1] = v.y;
    outPositions[i * 3 + 2] = v.z;
  }

  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(outPositions, 3));
  out.computeVertexNormals();
  out.computeBoundingBox();

  if (nonIndexed !== sourceGeo) {
    nonIndexed.dispose();
  }
  return out;
}

/**
 * Builds a clean, closed, finished prosthetic zirconia crown from an anatomical molar mesh:
 * clamps the root region smoothly onto a leveled, beveled cervical collar and caps the base
 * so the lower margin sits flush on the gold abutment with zero jagged edges.
 */
function buildFinishedCrownGeometry(
  sourceGeo: THREE.BufferGeometry,
  worldMatrix: THREE.Matrix4
): THREE.BufferGeometry {
  const raw = dequantizeMeshGeometry(sourceGeo, worldMatrix);
  raw.center();
  raw.computeBoundingBox();
  const box = raw.boundingBox!;
  const size = new THREE.Vector3();
  box.getSize(size);

  // Normalize so occlusal width ~0.88 units
  const span = Math.max(size.x, size.z) || 1;
  const s = 0.88 / span;
  raw.scale(s, s, s);
  raw.computeBoundingBox();

  const b2 = raw.boundingBox!;
  const totalH = b2.max.y - b2.min.y;
  // Cervical finish line right below the widest coronal bulge (no root extension)
  const cutY = b2.min.y + totalH * 0.48;
  const bevelY = cutY - 0.045;
  const collarMaxR = 0.255; // Matches abutment margin shoulder cleanly

  const pos = raw.getAttribute('position') as THREE.BufferAttribute;
  const newPositions: number[] = [];

  const pushTri = (
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    cx: number,
    cy: number,
    cz: number
  ) => {
    newPositions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
  };

  // Remap every vertex below cutY smoothly onto the beveled cervical collar floor
  const clampVertex = (idx: number): [number, number, number] => {
    let x = pos.getX(idx);
    let y = pos.getY(idx);
    let z = pos.getZ(idx);

    if (y < cutY) {
      const depthT = Math.min(1, (cutY - y) / Math.max(0.05, cutY - b2.min.y));
      const r = Math.hypot(x, z);
      const targetR = Math.min(r, collarMaxR * (1 - 0.22 * depthT));
      if (r > 1e-5) {
        const k = targetR / r;
        x *= k;
        z *= k;
      }
      y = bevelY + (cutY - bevelY) * (1 - depthT);
    }
    return [x, y, z];
  };

  for (let i = 0; i < pos.count; i += 3) {
    const a = clampVertex(i);
    const b = clampVertex(i + 1);
    const c = clampVertex(i + 2);
    // Skip degenerate flat triangles collapsed completely at the bottom center
    const areaSq =
      Math.pow((b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), 2) +
      Math.pow((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), 2) +
      Math.pow((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), 2);
    if (areaSq > 1e-10) {
      pushTri(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    }
  }

  // Add a clean machined cervical zirconia collar ring + flat seating floor
  const segs = 48;
  const collarTopY = cutY + 0.015;
  const collarBotY = bevelY;
  const rTop = 0.275;
  const rBot = 0.235;
  for (let j = 0; j < segs; j++) {
    const a0 = (j / segs) * Math.PI * 2;
    const a1 = ((j + 1) / segs) * Math.PI * 2;
    const x0t = rTop * Math.cos(a0);
    const z0t = rTop * Math.sin(a0);
    const x1t = rTop * Math.cos(a1);
    const z1t = rTop * Math.sin(a1);

    const x0b = rBot * Math.cos(a0);
    const z0b = rBot * Math.sin(a0);
    const x1b = rBot * Math.cos(a1);
    const z1b = rBot * Math.sin(a1);

    // Outer chamfered collar band
    pushTri(x0t, collarTopY, z0t, x0b, collarBotY, z0b, x1b, collarBotY, z1b);
    pushTri(x0t, collarTopY, z0t, x1b, collarBotY, z1b, x1t, collarTopY, z1t);
    // Flat bottom seating cap (normal pointing -Y)
    pushTri(0, collarBotY, 0, x1b, collarBotY, z1b, x0b, collarBotY, z0b);
  }

  raw.dispose();

  const finalGeo = new THREE.BufferGeometry();
  finalGeo.setAttribute('position', new THREE.Float32BufferAttribute(newPositions, 3));
  finalGeo.computeVertexNormals();
  finalGeo.computeBoundingBox();

  // Shift vertically so collarBotY rests at y = -0.27
  const fb = finalGeo.boundingBox!;
  const centerY = (fb.min.y + fb.max.y) / 2;
  finalGeo.translate(0, -centerY, 0);
  finalGeo.computeBoundingBox();

  return finalGeo;
}

/**
 * Trims long natural tooth roots cleanly inside the mandibular gingival crest
 * so the All-on-4 bridge teeth sit aesthetically in the gums with zero root spikes.
 */
function trimToothRootToRidge(
  geo: THREE.BufferGeometry,
  keepCrownFraction = 0.54
): THREE.BufferGeometry {
  geo.computeBoundingBox();
  const box = geo.boundingBox!;
  const h = box.max.y - box.min.y;
  const cutY = box.min.y + h * (1 - keepCrownFraction);

  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < cutY) {
      pos.setY(i, cutY);
    }
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  return geo;
}

function createFallbackCrownGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.32),
    new THREE.Vector2(0.24, -0.32),
    new THREE.Vector2(0.32, -0.24),
    new THREE.Vector2(0.44, -0.05),
    new THREE.Vector2(0.46, 0.16),
    new THREE.Vector2(0.35, 0.32),
    new THREE.Vector2(0.14, 0.28),
    new THREE.Vector2(0.0, 0.32),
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
    controls.autoRotateSpeed = 1.2;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    controlsRef.current = controls;

    const applyResponsiveFraming = (w: number, h: number) => {
      const a = Math.max(0.55, w / Math.max(1, h));
      camera.aspect = w / Math.max(1, h);
      camera.fov = a < 0.95 ? 46 : 38;
      camera.updateProjectionMatrix();

      const portraitFactor = a < 1 ? 1 / Math.max(0.68, a) : 1;
      const baseDist = modeRef.current === 'implant' ? 4.35 : 4.7;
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

    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.2);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(4.5, 6.5, 5.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbae6fd, 1.05);
    fillLight.position.set(-4.5, 2.0, -3.5);
    scene.add(fillLight);

    const mintRim = new THREE.PointLight(0x2ef2c9, 3.4, 16);
    mintRim.position.set(-3.6, 1.4, 2.6);
    scene.add(mintRim);

    const goldRim = new THREE.PointLight(0xf4c96b, 3.0, 16);
    goldRim.position.set(3.6, -1.8, 2.2);
    scene.add(goldRim);

    const haloGroup = new THREE.Group();
    scene.add(haloGroup);

    const orbitRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.92, 0.012, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0x2ef2c9, transparent: true, opacity: 0.26 })
    );
    orbitRing1.rotation.x = Math.PI * 0.44;
    haloGroup.add(orbitRing1);

    const orbitRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.22, 0.01, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0xf4c96b, transparent: true, opacity: 0.2 })
    );
    orbitRing2.rotation.x = -Math.PI * 0.36;
    orbitRing2.rotation.y = Math.PI * 0.18;
    haloGroup.add(orbitRing2);

    const particleCount = 64;
    const posArray = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.7 + Math.random() * 1.75;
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
      new THREE.PointsMaterial({ color: 0x2ef2c9, size: 0.038, transparent: true, opacity: 0.5 })
    );
    haloGroup.add(particles);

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
      color: 0xf8f6ef,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

    // MODE 1: ACCURATE CAD IMPLANT + FINISHED ANATOMICAL CROWN
    const implantGroup = new THREE.Group();
    scene.add(implantGroup);

    const MM_SCALE = 0.115;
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
    crownPart.position.y = 0.65;
    implantGroup.add(crownPart);

    // MODE 2: ALL-ON-4 ANATOMICAL MANDIBULAR ARCH
    const archGroup = new THREE.Group();
    archGroup.visible = false;
    scene.add(archGroup);

    // MODE 3: DIGITAL VSP FULL SKULL JAW SCAN
    const scanGroup = new THREE.Group();
    scanGroup.visible = false;
    scene.add(scanGroup);

    const scanLaserRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.016, 12, 72),
      new THREE.MeshBasicMaterial({ color: 0x2ef2c9, transparent: true, opacity: 0.8 })
    );
    scanLaserRing.rotation.x = Math.PI / 2;
    scanGroup.add(scanLaserRing);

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

          // 1) Mode 1 Crown: Dequantized & cleanly closed cervical margin collar
          const molarMesh = root.getObjectByName('lower-right-first-molar') as THREE.Mesh | undefined;
          if (molarMesh && molarMesh.geometry) {
            const finishedCrownGeo = buildFinishedCrownGeometry(
              molarMesh.geometry,
              molarMesh.matrixWorld
            );
            const realCrownMesh = new THREE.Mesh(finishedCrownGeo, ceramicCrownMat);
            realCrownMesh.rotation.y = Math.PI * 0.15;
            crownPart.clear();
            crownPart.add(realCrownMesh);
          }

          // 2) Mode 2: Clean Dequantized Mandible + Sculpted Pink Gingiva + Root-Trimmed Arch + 4 Implants
          const lowerPartsRoot = new THREE.Group();
          const boneMat = new THREE.MeshPhysicalMaterial({
            color: 0xd6d3c9,
            roughness: 0.55,
            metalness: 0.04,
            transparent: true,
            opacity: 0.34,
            depthWrite: false,
          });
          const gumMat = new THREE.MeshPhysicalMaterial({
            color: 0xe86d80,
            roughness: 0.36,
            metalness: 0.02,
            transparent: true,
            opacity: 0.8,
          });

          const lowerBox = new THREE.Box3();
          let lowerGumMesh: THREE.Mesh | null = null;

          root.traverse((obj) => {
            if (!(obj instanceof THREE.Mesh)) return;
            const id = obj.name || '';
            const isMandible = id === 'mandible';
            const isLowerGum = id === 'lower-gum';
            const isLowerTooth = id.startsWith('lower-') && !isLowerGum;

            if (isMandible || isLowerGum || isLowerTooth) {
              // Dequantize Int16 attributes cleanly to Float32 before applying worldMatrix
              let cleanGeo = dequantizeMeshGeometry(obj.geometry, obj.matrixWorld);
              if (isLowerTooth) {
                cleanGeo = trimToothRootToRidge(cleanGeo, 0.56);
              }
              const mat = isMandible ? boneMat : isLowerGum ? gumMat : ceramicCrownMat;
              const m = new THREE.Mesh(cleanGeo, mat);
              lowerPartsRoot.add(m);
              lowerBox.expandByObject(m);
              if (isLowerGum) lowerGumMesh = m;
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

          if (lowerGumMesh) {
            const gBox = new THREE.Box3().setFromObject(lowerGumMesh);
            const gCenter = new THREE.Vector3();
            const gSize = new THREE.Vector3();
            gBox.getCenter(gCenter);
            gBox.getSize(gSize);

            const implantAnchorSpecs = [
              { xFrac: -0.21, zFrac: 0.34, tiltZ: 0.0, tiltX: -0.08 },
              { xFrac: 0.21, zFrac: 0.34, tiltZ: 0.0, tiltX: -0.08 },
              { xFrac: -0.38, zFrac: 0.04, tiltZ: -0.44, tiltX: -0.04 },
              { xFrac: 0.38, zFrac: 0.04, tiltZ: 0.44, tiltX: -0.04 },
            ];

            for (const spec of implantAnchorSpecs) {
              const imp = new THREE.Mesh(fixtureGeo, titaniumFixtureMat);
              imp.scale.setScalar(0.036 / archNormScale);
              imp.position.set(
                gCenter.x - lowerCenter.x + spec.xFrac * gSize.x,
                gCenter.y - lowerCenter.y - gSize.y * 0.62,
                gCenter.z - lowerCenter.z + spec.zFrac * gSize.z
              );
              imp.rotation.set(spec.tiltX, 0, spec.tiltZ);
              archContainer.add(imp);
            }
          }

          archContainer.scale.setScalar(archNormScale);
          archContainer.rotation.x = 0.16;
          archGroup.add(archContainer);

          // 3) Mode 3: Digital VSP — Clean Holographic CT-Scan Bone & Teeth (NO messy triangle wireframe)
          const vspContainer = new THREE.Group();
          const fullBox = new THREE.Box3();

          const vspBoneMat = new THREE.MeshPhysicalMaterial({
            color: 0x38bdf8,
            emissive: 0x0ea5e9,
            emissiveIntensity: 0.22,
            roughness: 0.35,
            metalness: 0.1,
            transparent: true,
            opacity: 0.34,
            depthWrite: false,
          });

          const vspGumMat = new THREE.MeshPhysicalMaterial({
            color: 0x2ef2c9,
            emissive: 0x14b8a6,
            emissiveIntensity: 0.18,
            roughness: 0.3,
            transparent: true,
            opacity: 0.24,
            depthWrite: false,
          });

          const vspTeethMat = new THREE.MeshPhysicalMaterial({
            color: 0xecfeff,
            emissive: 0x2ef2c9,
            emissiveIntensity: 0.1,
            roughness: 0.16,
            metalness: 0.05,
            clearcoat: 1.0,
            clearcoatRoughness: 0.08,
          });

          root.traverse((obj) => {
            if (!(obj instanceof THREE.Mesh)) return;
            const id = obj.name || '';
            const cleanGeo = dequantizeMeshGeometry(obj.geometry, obj.matrixWorld);

            const isBone = id === 'mandible' || id === 'right-maxilla' || id === 'left-maxilla';
            const isGum = id === 'upper-gum' || id === 'lower-gum';
            const mat = isBone ? vspBoneMat : isGum ? vspGumMat : vspTeethMat;

            const mesh = new THREE.Mesh(cleanGeo, mat);
            vspContainer.add(mesh);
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
          setModelLoaded(true);
        }
      );
    });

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

      const exp = explodedRef.current ? 1 : 0;
      crownPart.position.y += (0.65 + exp * 0.56 - crownPart.position.y) * 0.1;
      abutmentPart.position.y += (0.07 + exp * 0.16 - abutmentPart.position.y) * 0.1;
      fixturePart.position.y += (-1.25 - exp * 0.42 - fixturePart.position.y) * 0.1;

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
