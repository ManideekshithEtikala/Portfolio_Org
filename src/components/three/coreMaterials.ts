import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

type V3 = [number, number, number];
type Placement = { position: V3; scale?: V3; rotation?: V3 };

function canvas(size: number) {
  const element = document.createElement('canvas');
  element.width = element.height = size;
  const context = element.getContext('2d');
  if (!context) throw new Error('Procedural surface generation is unavailable');
  return { element, context };
}

/** Four routed trace banks, plated vias and a quiet silkscreen; no downloaded assets. */
function circuitSurface() {
  const { element, context: c } = canvas(1024);
  c.fillStyle = '#15221c';
  c.fillRect(0, 0, 1024, 1024);
  c.strokeStyle = '#2c3c31';
  c.lineWidth = 2;
  c.strokeRect(26, 26, 972, 972);
  c.strokeRect(36, 36, 952, 952);
  for (let side = 0; side < 4; side++) {
    c.save();
    c.translate(512, 512);
    c.rotate((side * Math.PI) / 2);
    for (let i = 0; i < 30; i++) {
      const x = (i - 14.5) * 12;
      const spread = (i - 14.5) * 8;
      const shoulder = -205 - (i % 5) * 19;
      const end = -437 + (i % 4) * 16;
      c.beginPath();
      c.moveTo(x, -163);
      c.lineTo(x, shoulder);
      c.lineTo(x + spread, shoulder - Math.abs(spread));
      c.lineTo(x + spread, end);
      c.strokeStyle = i % 6 === 0 ? '#87917a' : i % 3 === 0 ? '#51684e' : '#354d3d';
      c.lineWidth = i % 6 === 0 ? 2.7 : 1.6;
      c.stroke();
      c.beginPath();
      c.arc(x + spread, end, 4, 0, Math.PI * 2);
      c.fillStyle = '#768674';
      c.fill();
      c.beginPath();
      c.arc(x + spread, end, 1.9, 0, Math.PI * 2);
      c.fillStyle = '#0c1410';
      c.fill();
      if (i % 3 === 0) {
        c.fillStyle = '#9d9f88';
        c.fillRect(x - 3, -184, 6, 12);
      }
    }
    for (let i = 0; i < 10; i++) {
      const x = -395 + i * 87;
      c.strokeStyle = '#526153';
      c.lineWidth = 1;
      c.strokeRect(x, -472, 24, 12);
      c.fillStyle = '#b2b4a0';
      c.fillRect(x + 2, -470, 3, 8);
      c.fillRect(x + 19, -470, 3, 8);
    }
    c.restore();
  }
  const texture = new THREE.CanvasTexture(element);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function brushedSurface() {
  const { element, context } = canvas(256);
  const image = context.createImageData(256, 256);
  let seed = 947;
  for (let y = 0; y < 256; y++) {
    seed = (seed * 16807) % 2147483647;
    const band = (seed % 41) + 153;
    for (let x = 0; x < 256; x++) {
      const offset = (y * 256 + x) * 4;
      const value = band + ((x * 13 + y * 7) % 9);
      image.data.set([value, value, value, 255], offset);
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(element);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 4);
  texture.anisotropy = 4;
  return texture;
}

export type CoreObject = ReturnType<typeof createCoreObject>;

/** Created in a layout effect, never during render: StrictMode owns each allocation. */
export function createCoreObject() {
  const geometry = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const instances = new Set<THREE.InstancedMesh>();
  const root = new THREE.Group();
  const floating = new THREE.Group();
  root.add(floating);
  const dispose = () => {
    instances.forEach((item) => item.dispose());
    geometry.forEach((item) => item.dispose());
    materials.forEach((item) => item.dispose());
    textures.forEach((item) => item.dispose());
    root.clear();
  };
  const ownGeometry = <T extends THREE.BufferGeometry>(value: T) => { geometry.add(value); return value; };
  const ownMaterial = <T extends THREE.Material>(value: T) => { materials.add(value); return value; };
  const ownTexture = (value: THREE.Texture) => { textures.add(value); return value; };
  try {
    const circuit = ownTexture(circuitSurface());
    const brush = ownTexture(brushedSurface());
    const metal = (color: string, roughness: number, metalness = 1) => ownMaterial(
      new THREE.MeshStandardMaterial({ color, roughness, metalness, roughnessMap: brush }),
    );
    const silver = metal('#bdc8c6', 0.42);
    const edge = metal('#687571', 0.38);
    const graphite = metal('#252c2a', 0.57);
    const black = metal('#101613', 0.64, 0.75);
    const socket = metal('#111613', 0.87, 0.35);
    const gold = metal('#aa9870', 0.46);
    const board = ownMaterial(new THREE.MeshStandardMaterial({
      map: circuit, color: '#d0dad0', metalness: 0.48, roughness: 0.55,
    }));
    const mint = ownMaterial(new THREE.MeshPhysicalMaterial({
      color: '#a6e7b3', emissive: '#a6e7b3', emissiveIntensity: 0.35,
      metalness: 0.28, roughness: 0.25, clearcoat: 0.65, clearcoatRoughness: 0.22,
    }));
    const seam = ownMaterial(new THREE.MeshStandardMaterial({
      color: '#81b58b', emissive: '#a6e7b3', emissiveIntensity: 0.55,
      metalness: 0.3, roughness: 0.4,
    }));
    const warm = ownMaterial(new THREE.MeshStandardMaterial({
      color: '#e4bd7c', emissive: '#ffb75e', emissiveIntensity: 1.25, roughness: 0.35,
    }));
    const unitBox = ownGeometry(new THREE.BoxGeometry(1, 1, 1));
    const plane = ownGeometry(new THREE.PlaneGeometry(1, 1));
    const cylinder = ownGeometry(new THREE.CylinderGeometry(1, 1, 1, 16));
    const matrix = new THREE.Object3D();
    const mesh = (parent: THREE.Group, shape: THREE.BufferGeometry, material: THREE.Material, p: Placement) => {
      const item = new THREE.Mesh(shape, material);
      item.position.set(...p.position);
      if (p.scale) item.scale.set(...p.scale);
      if (p.rotation) item.rotation.set(...p.rotation);
      item.castShadow = item.receiveShadow = true;
      parent.add(item);
      return item;
    };
    const box = (parent: THREE.Group, material: THREE.Material, position: V3, size: V3, bevel = 0) => {
      const shape = bevel ? ownGeometry(new RoundedBoxGeometry(...size, 2, bevel)) : unitBox;
      return mesh(parent, shape, material, { position, scale: bevel ? undefined : size });
    };
    const batch = (parent: THREE.Group, shape: THREE.BufferGeometry, material: THREE.Material, parts: Placement[]) => {
      if (!parts.length) return;
      const item = new THREE.InstancedMesh(shape, material, parts.length);
      parts.forEach((part, index) => {
        matrix.position.set(...part.position);
        matrix.rotation.set(...(part.rotation ?? [0, 0, 0]));
        matrix.scale.set(...(part.scale ?? [1, 1, 1]));
        matrix.updateMatrix();
        item.setMatrixAt(index, matrix.matrix);
      });
      item.instanceMatrix.needsUpdate = true;
      item.castShadow = item.receiveShadow = true;
      item.computeBoundingSphere();
      instances.add(item);
      parent.add(item);
    };
    // Machined foundation: a chamfered rim, an inset deck and a thin luminous gasket.
    box(root, black, [0, -1.26, 0], [3.36, 0.37, 3.36], 0.09);
    box(root, edge, [0, -1.071, 0], [3.19, 0.027, 3.19], 0.012);
    box(root, graphite, [0, -1.038, 0], [3.12, 0.052, 3.12], 0.022);
    box(root, seam, [0, -1.35, 1.681], [1.2, 0.011, 0.004]);
    const feet: Placement[] = [];
    const baseScrews: Placement[] = [];
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      feet.push({ position: [x * 1.28, -1.475, z * 1.28], scale: [0.3, 0.08, 0.3] });
      baseScrews.push({ position: [x * 1.43, -1.004, z * 1.43], scale: [0.043, 0.018, 0.043] });
    }
    batch(root, unitBox, socket, feet);
    batch(root, cylinder, silver, baseScrews);
    const vents: Placement[] = [];
    for (let i = 0; i < 30; i++) {
      vents.push({ position: [1.681, -1.245, -1.15 + i * 0.079], scale: [0.003, 0.105, 0.028] });
    }
    batch(root, unitBox, socket, vents);
    const screws: Placement[] = [], slots: Placement[] = [], standoffs: Placement[] = [];
    const chips: Placement[] = [], contacts: Placement[] = [], caps: Placement[] = [];
    const fins: Placement[] = [], indicators: Placement[] = [];
    const levels = [{ y: -0.58, size: 2.93 }, { y: 0.23, size: 2.65 }, { y: 1.03, size: 2.23 }];
    levels.forEach(({ y, size }, level) => {
      box(floating, silver, [0, y, 0], [size, 0.065, size], 0.025);
      box(floating, black, [0, y + 0.043, 0], [size - 0.07, 0.027, size - 0.07], 0.012);
      mesh(floating, plane, board, {
        position: [0, y + 0.057, 0], scale: [size - 0.11, size - 0.11, 1], rotation: [-Math.PI / 2, 0, 0],
      });
      const corner = size / 2 - 0.14;
      for (const x of [-1, 1]) for (const z of [-1, 1]) {
        screws.push({ position: [x * corner, y + 0.075, z * corner], scale: [0.045, 0.025, 0.045] });
        slots.push({ position: [x * corner, y + 0.088, z * corner], scale: [0.051, 0.003, 0.01], rotation: [0, 0.5, 0] });
        standoffs.push({ position: [x * corner, y - 0.105, z * corner], scale: [0.034, 0.15, 0.034] });
      }
      for (let i = 0; i < 3; i++) {
        indicators.push({ position: [size / 2 - 0.26 - i * 0.105, y + 0.08, size / 2 - 0.17], scale: [0.036, 0.025, 0.018] });
      }
      if (level < 2) {
        for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
          const x = side * (size / 2 - 0.34), z = -0.73 + i * 0.48;
          chips.push({ position: [x, y + 0.111, z], scale: [0.31, 0.10, 0.28] });
          for (let pin = 0; pin < 5; pin++) for (const end of [-1, 1]) {
            contacts.push({ position: [x + end * 0.177, y + 0.075, z - 0.1 + pin * 0.05], scale: [0.05, 0.018, 0.022] });
          }
        }
        box(floating, graphite, [0, y + 0.12, 0], [1.24, 0.12, 1.24], 0.035);
        box(floating, edge, [0, y + 0.183, 0], [1.1, 0.017, 1.1], 0.008);
        for (let i = 0; i < 12; i++) {
          contacts.push({ position: [-0.53 + i * 0.095, y + 0.065, size / 2 - 0.105], scale: [0.044, 0.014, 0.13] });
          caps.push({ position: [-0.6 + i * 0.11, y + 0.08, -size / 2 + 0.21], scale: [0.051, 0.044, 0.086] });
        }
      } else {
        // A milled socket and polished die, surrounded by two compact fin banks.
        box(floating, socket, [0, y + 0.10, 0], [1.41, 0.09, 1.41], 0.025);
        box(floating, gold, [0, y + 0.152, 0], [1.24, 0.025, 1.24], 0.011);
        box(floating, silver, [0, y + 0.181, 0], [1.18, 0.046, 1.18], 0.019);
        box(floating, mint, [0, y + 0.22, 0], [1.015, 0.047, 1.015], 0.022);
        for (const side of [-1, 1]) {
          box(floating, graphite, [side * 0.905, y + 0.09, 0], [0.23, 0.067, 1.3], 0.02);
          for (let i = 0; i < 17; i++) {
            fins.push({ position: [side * 0.905, y + 0.19, -0.60 + i * 0.075], scale: [0.23, 0.17, 0.021] });
          }
          for (let i = 0; i < 10; i++) {
            contacts.push({ position: [-0.52 + i * 0.115, y + 0.079, side * 0.86], scale: [0.046, 0.032, 0.105] });
          }
        }
        // Etched inset on the die catches light without becoming a neon sign.
        const etch = metal('#81af91', 0.55, 0.55);
        for (const side of [-1, 1]) {
          box(floating, etch, [side * 0.407, y + 0.244, 0], [0.005, 0.001, 0.82]);
          box(floating, etch, [0, y + 0.244, side * 0.407], [0.82, 0.001, 0.005]);
        }
      }
    });
    batch(floating, cylinder, silver, screws);
    batch(floating, unitBox, socket, slots);
    batch(floating, cylinder, edge, standoffs);
    batch(floating, unitBox, socket, chips);
    batch(floating, unitBox, gold, contacts);
    batch(floating, unitBox, silver, caps);
    batch(floating, unitBox, silver, fins);
    batch(floating, unitBox, warm, indicators);
    return { root, floating, mint, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}
