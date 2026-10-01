import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

type V3 = [number, number, number];
type Part = { position: V3; scale?: V3; rotation?: V3 };
export type EngineeringModule = { group: THREE.Group; glow: THREE.MeshStandardMaterial; rotor?: THREE.Group };
export type EngineeringModel = ReturnType<typeof createEngineeringModel>;
const MINT = '#b3e8bd';
const BLUE = '#8fb6c8';

function surface(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Engineering surface generation is unavailable');
  draw(context);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function boardSurface() {
  return surface(1024, 640, (c) => {
    c.fillStyle = '#18211f';
    c.fillRect(0, 0, 1024, 640);
    c.lineWidth = 1.5;
    c.strokeStyle = '#4a5850';
    c.strokeRect(20, 20, 984, 600);
    for (let side = 0; side < 2; side++) {
      c.save();
      c.translate(side ? 1024 : 0, side ? 640 : 0);
      c.rotate(side * Math.PI);
      for (let i = 0; i < 42; i++) {
        const x = 45 + i * 22;
        const y = 82 + (i % 7) * 22;
        c.strokeStyle = i % 6 === 0 ? '#607363' : '#2c3f35';
        c.beginPath();
        c.moveTo(x, 28);
        c.lineTo(x, y);
        c.lineTo(x + 32, y + 32);
        c.lineTo(x + 32, y + 105);
        c.stroke();
        c.fillStyle = '#728574';
        c.fillRect(x + 29, y + 104, 6, 6);
        if (i % 3 === 0) {
          c.strokeStyle = '#607266';
          c.strokeRect(x - 6, 42, 12, 19);
        }
      }
      c.restore();
    }
    c.fillStyle = '#a5b6ab';
    c.font = '14px monospace';
    c.fillText('AE / SYSTEM FABRIC', 36, 602);
    c.fillStyle = '#6b8074';
    c.fillText('REV. 04  ·  LOCAL INFERENCE', 684, 602);
  });
}

function brushedSurface() {
  const texture = surface(256, 256, (c) => {
    let seed = 127;
    for (let y = 0; y < 256; y++) {
      seed = (seed * 16807) % 2147483647;
      const value = 152 + seed % 52;
      c.fillStyle = `rgb(${value},${value},${value})`;
      c.fillRect(0, y, 256, 1);
    }
  });
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 3);
  return texture;
}

function screenSurface() {
  return surface(768, 576, (c) => {
    c.fillStyle = '#10201d';
    c.fillRect(0, 0, 768, 576);
    c.fillStyle = '#182d28';
    c.fillRect(0, 0, 768, 65);
    for (let i = 0; i < 3; i++) {
      c.beginPath(); c.arc(31 + i * 22, 32, 5, 0, Math.PI * 2);
      c.fillStyle = i === 0 ? MINT : '#587168'; c.fill();
    }
    c.fillStyle = '#a4b9ae'; c.font = '19px monospace'; c.fillText('OUTPUT / 004', 470, 40);
    c.fillStyle = MINT; c.font = 'bold 34px monospace'; c.fillText('Ready to deliver.', 40, 128);
    c.fillStyle = '#91aaa0'; c.font = '20px monospace'; c.fillText('Grounded. Evaluated. Deployed.', 40, 167);
    c.strokeStyle = '#334e43'; c.lineWidth = 2; c.strokeRect(40, 204, 688, 156);
    c.fillStyle = '#c6d8cd'; c.font = '22px monospace'; c.fillText('Structured response', 63, 241);
    [530, 602, 403].forEach((width, i) => {
      c.fillStyle = i === 1 ? '#658376' : '#405c50'; c.fillRect(64, 264 + i * 24, width, 8);
    });
    c.fillStyle = '#264439'; c.fillRect(40, 388, 322, 82);
    c.fillStyle = MINT; c.font = 'bold 27px monospace'; c.fillText('✓ VERIFIED', 61, 424);
    c.fillStyle = '#8fae9e'; c.font = '17px monospace'; c.fillText('citations attached', 61, 449);
    c.fillStyle = '#243d3d'; c.fillRect(384, 388, 344, 82);
    c.fillStyle = BLUE; c.font = 'bold 27px monospace'; c.fillText('API / 200', 408, 425);
    c.fillStyle = '#97b3b5'; c.font = '17px monospace'; c.fillText('production endpoint', 408, 449);
    c.fillStyle = '#536d5f'; c.fillRect(40, 516, 688, 3);
    c.fillStyle = MINT; c.fillRect(40, 516, 576, 3);
    c.fillStyle = '#789387'; c.font = '17px monospace'; c.fillText('PIPELINE COMPLETE', 40, 549);
  });
}

/** Allocate only from an effect. The returned owner also disposes instance buffers. */
export function createEngineeringModel() {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const instances = new Set<THREE.InstancedMesh>();
  const root = new THREE.Group();
  const modules: EngineeringModule[] = [];
  const ownGeometry = <T extends THREE.BufferGeometry>(value: T) => { geometries.add(value); return value; };
  const ownMaterial = <T extends THREE.Material>(value: T) => { materials.add(value); return value; };
  const ownTexture = (value: THREE.Texture) => { textures.add(value); return value; };
  const dispose = () => {
    instances.forEach((value) => value.dispose());
    geometries.forEach((value) => value.dispose());
    materials.forEach((value) => value.dispose());
    textures.forEach((value) => value.dispose());
    root.clear();
  };
  try {
    const brush = ownTexture(brushedSurface());
    const metal = (color: string, roughness = 0.42, metalness = 0.85) => ownMaterial(
      new THREE.MeshStandardMaterial({ color, roughness, metalness, roughnessMap: brush }),
    );
    const silver = metal('#b7c4c0');
    const edge = metal('#697e77', 0.38);
    const dark = metal('#26332e', 0.53);
    const black = metal('#0b1511', 0.78, 0.3);
    const gold = metal('#a29b77', 0.5);
    const glow = (color = MINT) => ownMaterial(new THREE.MeshStandardMaterial({
      color, emissive: color, emissiveIntensity: 0.45, metalness: 0.32, roughness: 0.3,
    }));
    const conduit = glow();
    const glass = ownMaterial(new THREE.MeshPhysicalMaterial({
      color: '#93bcb1', metalness: 0.15, roughness: 0.13, clearcoat: 1,
      transparent: true, opacity: 0.18, depthWrite: false,
    }));
    const unitBox = ownGeometry(new THREE.BoxGeometry(1, 1, 1));
    const cylinder = ownGeometry(new THREE.CylinderGeometry(1, 1, 1, 48));
    const plane = ownGeometry(new THREE.PlaneGeometry(1, 1));
    const sphere = ownGeometry(new THREE.SphereGeometry(1, 12, 8));
    const dummy = new THREE.Object3D();
    const mesh = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, part: Part) => {
      const item = new THREE.Mesh(geometry, material);
      item.position.set(...part.position);
      item.scale.set(...(part.scale ?? [1, 1, 1]));
      item.rotation.set(...(part.rotation ?? [0, 0, 0]));
      item.castShadow = item.receiveShadow = true;
      parent.add(item);
      return item;
    };
    const box = (parent: THREE.Object3D, material: THREE.Material, position: V3, size: V3, bevel = 0) => mesh(
      parent, bevel ? ownGeometry(new RoundedBoxGeometry(...size, 2, bevel)) : unitBox,
      material, { position, scale: bevel ? undefined : size },
    );
    const batch = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, parts: Part[]) => {
      const item = new THREE.InstancedMesh(geometry, material, parts.length);
      parts.forEach((part, index) => {
        dummy.position.set(...part.position); dummy.scale.set(...(part.scale ?? [1, 1, 1]));
        dummy.rotation.set(...(part.rotation ?? [0, 0, 0])); dummy.updateMatrix();
        item.setMatrixAt(index, dummy.matrix);
      });
      item.instanceMatrix.needsUpdate = true;
      item.castShadow = item.receiveShadow = true;
      item.computeBoundingSphere();
      instances.add(item); parent.add(item);
      return item;
    };
    const ring = (parent: THREE.Object3D, material: THREE.Material, radius: number, tube: number, position: V3, rotation: V3 = [Math.PI / 2, 0, 0]) => mesh(
      parent, ownGeometry(new THREE.TorusGeometry(radius, tube, 6, 64)), material, { position, rotation },
    );
    const label = (parent: THREE.Object3D, text: string, position: V3, width = 1.1) => {
      const map = ownTexture(surface(512, 96, (c) => {
        c.fillStyle = '#12211a'; c.fillRect(0, 0, 512, 96);
        c.fillStyle = MINT; c.fillRect(18, 27, 5, 42);
        c.font = '28px monospace'; c.fillText(text, 42, 58);
      }));
      const material = ownMaterial(new THREE.MeshBasicMaterial({ map, toneMapped: false }));
      mesh(parent, plane, material, { position, scale: [width, width * 96 / 512, 1] }).castShadow = false;
    };
    const module = (position: V3, color = MINT) => {
      const group = new THREE.Group(); group.position.set(...position); root.add(group);
      const item: EngineeringModule = { group, glow: glow(color) }; modules.push(item); return item;
    };
    // Chamfered motherboard, machined edge, inset etched circuitry, captive screws.
    box(root, black, [0, -0.23, 0], [6.85, 0.32, 4.55], 0.14);
    box(root, edge, [0, -0.061, 0], [6.68, 0.045, 4.39], 0.018);
    box(root, dark, [0, -0.02, 0], [6.57, 0.047, 4.27], 0.018);
    const board = ownMaterial(new THREE.MeshStandardMaterial({ map: ownTexture(boardSurface()), metalness: 0.5, roughness: 0.68 }));
    mesh(root, plane, board, { position: [0, 0.005, 0], scale: [6.44, 4.14, 1], rotation: [-Math.PI / 2, 0, 0] });
    box(root, conduit, [0, -0.18, 2.278], [1.8, 0.015, 0.009]);
    const screws: Part[] = [], vents: Part[] = [], components: Part[] = [], feet: Part[] = [];
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      screws.push({ position: [x * 3.12, 0.027, z * 1.94], scale: [0.047, 0.021, 0.047] });
      feet.push({ position: [x * 2.9, -0.43, z * 1.75], scale: [0.28, 0.09, 0.28] });
    }
    for (let i = 0; i < 42; i++) vents.push({ position: [-2.8 + i * 0.136, -0.235, 2.278], scale: [0.041, 0.1, 0.008] });
    for (let i = 0; i < 24; i++) components.push({ position: [-2.95 + i * 0.255, 0.048, -1.92], scale: [0.1, 0.072, 0.16] });
    batch(root, cylinder, silver, screws); batch(root, unitBox, black, vents);
    batch(root, unitBox, silver, components); batch(root, cylinder, black, feet);
    // 01 / Context: a four-bay API rack with ventilated drawer faces and status LEDs.
    const rack = module([-2.15, 0.04, -0.7]);
    box(rack.group, black, [0, 0.87, 0], [1.3, 1.74, 0.96], 0.07);
    box(rack.group, silver, [-0.61, 0.88, 0.02], [0.055, 1.6, 0.97], 0.016);
    box(rack.group, silver, [0.61, 0.88, 0.02], [0.055, 1.6, 0.97], 0.016);
    box(rack.group, edge, [0.65, 0.88, -0.02], [0.018, 1.27, 0.7], 0.008);
    const rackVents: Part[] = [], leds: Part[] = [], fasteners: Part[] = [];
    for (let i = 0; i < 17; i++) rackVents.push({ position: [0.661, 0.38 + i * 0.062, -0.02], scale: [0.008, 0.035, 0.5] });
    for (let row = 0; row < 4; row++) {
      const y = 0.24 + row * 0.345;
      box(rack.group, dark, [0, y, 0.052], [1.1, 0.295, 0.99], 0.026);
      box(rack.group, edge, [0, y + 0.106, 0.56], [0.89, 0.022, 0.042]);
      for (let i = 0; i < 11; i++) rackVents.push({ position: [-0.43 + i * 0.062, y - 0.025, 0.553], scale: [0.023, 0.097, 0.006] });
      leds.push({ position: [0.37, y + 0.008, 0.555], scale: [0.026, 0.026, 0.012] });
      for (const side of [-1, 1]) fasteners.push({ position: [side * 0.507, y, 0.556], scale: [0.018, 0.018, 0.012] });
    }
    batch(rack.group, unitBox, black, rackVents); batch(rack.group, sphere, rack.glow, leds);
    batch(rack.group, sphere, silver, fasteners);
    label(rack.group, '01  CONTEXT / API', [0, 1.56, 0.495], 1.1);
    box(rack.group, rack.glow, [0, 1.749, 0], [0.65, 0.018, 0.1]);
    // 02 / Retrieval: stacked vector-storage platters inside a brushed alloy cage.
    const memory = module([-1.12, 0.04, 1.08]);
    mesh(memory.group, cylinder, black, { position: [0, 0.69, 0], scale: [0.54, 1.26, 0.54] });
    const platters: Part[] = [], separators: Part[] = [], cage: Part[] = [];
    for (let i = 0; i < 6; i++) {
      platters.push({ position: [0, 0.17 + i * 0.21, 0], scale: [0.64, 0.105, 0.64] });
      separators.push({ position: [0, 0.237 + i * 0.21, 0], scale: [0.604, 0.022, 0.604] });
    }
    for (let i = 0; i < 4; i++) {
      const angle = Math.PI / 4 + i * Math.PI / 2;
      cage.push({ position: [Math.cos(angle) * 0.635, 0.7, Math.sin(angle) * 0.635], scale: [0.028, 1.26, 0.028] });
    }
    batch(memory.group, cylinder, silver, platters); batch(memory.group, cylinder, memory.glow, separators);
    batch(memory.group, cylinder, edge, cage);
    mesh(memory.group, cylinder, dark, { position: [0, 1.34, 0], scale: [0.64, 0.105, 0.64] });
    for (const radius of [0.2, 0.38, 0.54]) ring(memory.group, edge, radius, 0.009, [0, 1.398, 0]);
    mesh(memory.group, cylinder, memory.glow, { position: [0, 1.403, 0], scale: [0.12, 0.013, 0.12] });
    box(memory.group, black, [0, 0.71, 0.604], [0.82, 0.27, 0.06], 0.015);
    label(memory.group, '02  VECTOR', [0, 0.71, 0.636], 0.78);
    // 03 / Agent: a silicon die, physical pin banks, and an orbital neural assembly.
    const agent = module([0.15, 0.04, -0.66]);
    box(agent.group, black, [0, 0.14, 0], [1.45, 0.25, 1.35], 0.075);
    box(agent.group, silver, [0, 0.278, 0], [1.3, 0.05, 1.2], 0.022);
    box(agent.group, dark, [0, 0.35, 0], [1.05, 0.09, 0.95], 0.025);
    box(agent.group, gold, [0, 0.41, 0], [0.79, 0.035, 0.75], 0.012);
    box(agent.group, agent.glow, [0, 0.455, 0], [0.67, 0.055, 0.63], 0.018);
    const pins: Part[] = [];
    for (const side of [-1, 1]) for (let i = 0; i < 12; i++) {
      pins.push({ position: [side * 0.596, 0.318, -0.45 + i * 0.08], scale: [0.11, 0.021, 0.033] });
      pins.push({ position: [-0.46 + i * 0.084, 0.318, side * 0.54], scale: [0.033, 0.021, 0.08] });
    }
    batch(agent.group, unitBox, gold, pins);
    label(agent.group, '03  AGENT', [0, 0.15, 0.68], 1.02);
    const rotor = new THREE.Group(); rotor.position.y = 1.15; agent.group.add(rotor); agent.rotor = rotor;
    ring(rotor, silver, 0.79, 0.023, [0, 0, 0], [0.3, 0.25, 0.15]);
    ring(rotor, edge, 0.81, 0.015, [0, 0, 0], [1.28, 0.35, -0.3]);
    ring(rotor, agent.glow, 0.795, 0.009, [0, 0, 0], [0.35, 1.2, 0.35]);
    const points = [new THREE.Vector3(0, 0.43, 0), new THREE.Vector3(-0.39, 0, 0.12), new THREE.Vector3(0.34, -0.08, 0.2), new THREE.Vector3(0, -0.31, -0.26), new THREE.Vector3(0.23, 0.12, -0.31)];
    batch(rotor, sphere, agent.glow, points.map((point) => ({ position: point.toArray() as V3, scale: [0.065, 0.065, 0.065] })));
    points.forEach((a, i) => points.slice(i + 1).forEach((b) => {
      mesh(rotor, ownGeometry(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, 0.01, 5, false)), edge, { position: [0, 0, 0] });
    }));
    mesh(rotor, ownGeometry(new THREE.OctahedronGeometry(0.25)), glass, { position: [0, 0, 0] });
    // 04 / Delivery: brushed display housing, glass cover and a local, crisp UI texture.
    const terminal = module([2.04, 0.04, 0.68], BLUE);
    box(terminal.group, silver, [0, 0.075, 0], [1.38, 0.12, 0.85], 0.055);
    box(terminal.group, dark, [0, 0.33, -0.15], [0.24, 0.47, 0.25], 0.035);
    const display = new THREE.Group(); display.position.set(0, 1.15, -0.14); display.rotation.x = -0.14; terminal.group.add(display);
    box(display, silver, [0, 0, 0], [1.67, 1.4, 0.17], 0.065);
    box(display, black, [0, 0.012, 0.094], [1.55, 1.27, 0.035], 0.028);
    const screen = ownMaterial(new THREE.MeshBasicMaterial({ map: ownTexture(screenSurface()), toneMapped: false }));
    mesh(display, plane, screen, { position: [0, 0.032, 0.115], scale: [1.43, 1.073, 1] }).castShadow = false;
    mesh(display, plane, glass, { position: [0, 0.032, 0.12], scale: [1.44, 1.082, 1] }).castShadow = false;
    box(display, terminal.glow, [0, -0.63, 0.098], [0.31, 0.014, 0.018]);
    label(terminal.group, '04  DELIVERY', [0, 0.093, 0.43], 1.03);
    // Routed interconnects and instanced data packets; no lights/postprocessing per packet.
    const routes: V3[][] = [
      [[-2.15, 0.055, -0.18], [-2.15, 0.055, 0.55], [-1.72, 0.055, 1.07]],
      [[-0.46, 0.055, 1.08], [0.16, 0.055, 1.08], [0.5, 0.055, 0.7], [0.5, 0.055, 0]],
      [[0.91, 0.055, -0.66], [1.42, 0.055, -0.66], [2.04, 0.055, -0.23]],
    ];
    const paths = routes.map((points) => new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)), false, 'centripetal'));
    paths.forEach((path) => {
      mesh(root, ownGeometry(new THREE.TubeGeometry(path, 32, 0.038, 6, false)), black, { position: [0, -0.04, 0] });
      mesh(root, ownGeometry(new THREE.TubeGeometry(path, 32, 0.015, 6, false)), conduit, { position: [0, 0, 0] });
    });
    const packetMaterial = ownMaterial(new THREE.MeshBasicMaterial({ color: '#d9f8df', toneMapped: false }));
    const pulses = batch(root, sphere, packetMaterial, Array.from({ length: 9 }, () => ({ position: [0, 0, 0] as V3, scale: [0.033, 0.033, 0.033] as V3 })));
    pulses.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    pulses.castShadow = pulses.receiveShadow = false;
    pulses.frustumCulled = false;
    return { root, modules, paths, pulses, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}
