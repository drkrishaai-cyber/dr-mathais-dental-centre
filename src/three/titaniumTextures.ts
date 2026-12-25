import * as THREE from 'three';

export interface TitaniumTextureSet {
  albedoMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates SLA sandblasted / acid-etched titanium surface textures keyed by UV.y:
 *  - v in [0.00, 0.68]: SLA roughened osteoconductive body & threads
 *  - v in [0.68, 0.84]: Precision CNC-turned coronal collar
 *  - v in [0.84, 1.00]: Internal hex socket & screw bore AO shading
 */
export function createTitaniumTextures(maxAnisotropy = 4): TitaniumTextureSet {
  const width = 512;
  const height = 512;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const aCtx = albedoCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  const aImg = aCtx.createImageData(width, height);
  const rImg = rCtx.createImageData(width, height);
  const bImg = bCtx.createImageData(width, height);

  let seed = 133742;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  for (let y = 0; y < height; y++) {
    const v = 1 - y / (height - 1);
    const turningRing = Math.sin(v * Math.PI * 240) * 0.5 + 0.5;
    const fineLathe = Math.sin(v * Math.PI * 520) * 0.5 + 0.5;

    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const grain = rand() - 0.5;
      const microPit = rand() > 0.92 ? -1 : 0;

      let baseR = 148;
      let baseG = 154;
      let baseB = 164;
      let roughVal = 0.36;
      let bumpVal = 128;

      if (v < 0.68) {
        const sla = grain * 14 + microPit * 10 + (turningRing - 0.5) * 4;
        baseR = 148 + sla;
        baseG = 154 + sla;
        baseB = 164 + sla;
        roughVal = 0.38 + grain * 0.06;
        bumpVal = 128 + grain * 42 + microPit * 24;
      } else if (v < 0.84) {
        const lathe = (turningRing - 0.5) * 7 + (fineLathe - 0.5) * 4 + grain * 4;
        baseR = 186 + lathe;
        baseG = 192 + lathe;
        baseB = 200 + lathe;
        roughVal = 0.22 + (turningRing - 0.5) * 0.03 + grain * 0.02;
        bumpVal = 128 + (turningRing - 0.5) * 14 + grain * 6;
      } else {
        const depthT = Math.max(0, Math.min(1, (v - 0.84) / 0.16));
        const aoShade = 1.0 - 0.42 * depthT;
        const innerLathe = (fineLathe - 0.5) * 7 + grain * 5;
        baseR = (120 + innerLathe) * aoShade;
        baseG = (126 + innerLathe) * aoShade;
        baseB = (136 + innerLathe) * aoShade;
        roughVal = 0.42 + depthT * 0.14 + grain * 0.03;
        bumpVal = 128 + (fineLathe - 0.5) * 14 + grain * 8;
      }

      aImg.data[idx] = Math.max(0, Math.min(255, baseR));
      aImg.data[idx + 1] = Math.max(0, Math.min(255, baseG));
      aImg.data[idx + 2] = Math.max(0, Math.min(255, baseB));
      aImg.data[idx + 3] = 255;

      const rByte = Math.max(0, Math.min(255, Math.round(roughVal * 255)));
      rImg.data[idx] = rByte;
      rImg.data[idx + 1] = rByte;
      rImg.data[idx + 2] = rByte;
      rImg.data[idx + 3] = 255;

      const bByte = Math.max(0, Math.min(255, Math.round(bumpVal)));
      bImg.data[idx] = bByte;
      bImg.data[idx + 1] = bByte;
      bImg.data[idx + 2] = bByte;
      bImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.ClampToEdgeWrapping;
  albedoMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  return {
    albedoMap,
    roughnessMap,
    bumpMap,
    dispose: () => {
      albedoMap.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

