import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/** Small, tangible AI modules sharing the hero's existing renderer and lighting. */
function createSatellites() {
  const root = new THREE.Group();
  const network = new THREE.Group();
  const memory = new THREE.Group();
  const geometry: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const ownGeometry = <T extends THREE.BufferGeometry>(item: T) => { geometry.push(item); return item; };
  const ownMaterial = <T extends THREE.Material>(item: T) => { materials.push(item); return item; };
  const silver = ownMaterial(new THREE.MeshStandardMaterial({ color: '#8eaaa4', roughness: 0.35, metalness: 0.9 }));
  const dark = ownMaterial(new THREE.MeshStandardMaterial({ color: '#253735', roughness: 0.38, metalness: 0.75 }));
  const mint = ownMaterial(new THREE.MeshStandardMaterial({ color: '#c5e8ca', emissive: '#a7d6b2', emissiveIntensity: 0.35, metalness: 0.35, roughness: 0.25 }));
  const blue = ownMaterial(new THREE.MeshStandardMaterial({ color: '#82a8bb', emissive: '#668da1', emissiveIntensity: 0.3, metalness: 0.6, roughness: 0.25 }));
  const lineMaterial = ownMaterial(new THREE.LineBasicMaterial({ color: '#709f91', transparent: true, opacity: 0.52 }));
  const sphere = ownGeometry(new THREE.SphereGeometry(0.036, 8, 6));
  const ringShape = ownGeometry(new THREE.TorusGeometry(0.59, 0.012, 6, 64));
  const diskShape = ownGeometry(new THREE.CylinderGeometry(0.46, 0.46, 0.15, 48));
  const edgeShape = ownGeometry(new THREE.TorusGeometry(0.448, 0.009, 6, 48));
  const nodes = new THREE.InstancedMesh(sphere, mint, 24);
  const helper = new THREE.Object3D();
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < 24; i++) {
    const theta = i * Math.PI * (3 - Math.sqrt(5));
    const y = 1 - (i / 23) * 2;
    const r = Math.sqrt(1 - y * y);
    const point = new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).multiplyScalar(0.47);
    points.push(point);
    helper.position.copy(point);
    helper.updateMatrix();
    nodes.setMatrixAt(i, helper.matrix);
  }
  nodes.instanceMatrix.needsUpdate = true;
  const lines: number[] = [];
  points.forEach((a, i) => points.slice(i + 1).forEach((b) => { if (a.distanceTo(b) < 0.44) lines.push(...a.toArray(), ...b.toArray()); }));
  const lineGeometry = ownGeometry(new THREE.BufferGeometry());
  lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
  network.add(nodes, new THREE.LineSegments(lineGeometry, lineMaterial));
  [0, 1].forEach((i) => {
    const ring = new THREE.Mesh(ringShape, silver);
    ring.rotation.set(0.9 + i * 0.9, 0.3 + i * 0.9, 0.1);
    network.add(ring);
  });
  const core = new THREE.Mesh(ownGeometry(new THREE.IcosahedronGeometry(0.17, 1)), dark);
  network.add(core);
  network.position.set(-2.02, 0.95, 0.18);
  memory.position.set(2.06, -0.36, -0.26);
  for (let i = 0; i < 4; i++) {
    const disk = new THREE.Mesh(diskShape, i === 3 ? silver : dark);
    disk.position.y = i * 0.23;
    disk.castShadow = true;
    memory.add(disk);
    const edge = new THREE.Mesh(edgeShape, i === 3 ? mint : blue);
    edge.rotation.x = Math.PI / 2;
    edge.position.y = i * 0.23 + 0.066;
    memory.add(edge);
  }
  const slotGeometry = ownGeometry(new THREE.BoxGeometry(0.045, 0.028, 0.012));
  const slots = new THREE.InstancedMesh(slotGeometry, blue, 12);
  for (let i = 0; i < 12; i++) {
    helper.position.set(-0.17 + (i % 3) * 0.085, Math.floor(i / 3) * 0.23, 0.443);
    helper.updateMatrix();
    slots.setMatrixAt(i, helper.matrix);
  }
  slots.instanceMatrix.needsUpdate = true;
  memory.add(slots);
  const arcShape = ownGeometry(new THREE.TorusGeometry(2.55, 0.006, 4, 120, Math.PI * 1.5));
  const arc = new THREE.Mesh(arcShape, ownMaterial(new THREE.MeshBasicMaterial({ color: '#789b8d', transparent: true, opacity: 0.3 })));
  arc.rotation.set(Math.PI / 2, 0.12, -0.2);
  arc.position.y = -0.72;
  root.add(network, memory, arc);
  return {
    root, network, memory,
    dispose() { nodes.dispose(); slots.dispose(); geometry.forEach((item) => item.dispose()); materials.forEach((item) => item.dispose()); root.clear(); },
  };
}

export default function CoreSatellites({ active }: { active: boolean }) {
  const anchor = useRef<THREE.Group>(null);
  const objects = useRef<ReturnType<typeof createSatellites> | null>(null);
  const time = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => {
    const parent = anchor.current;
    if (!parent) return;
    const items = createSatellites();
    objects.current = items;
    parent.add(items.root);
    invalidate();
    return () => { objects.current = null; parent.remove(items.root); items.dispose(); };
  }, [invalidate]);
  useFrame((_, delta) => {
    if (!active || !objects.current) return;
    time.current += Math.min(delta, 0.05);
    const t = time.current;
    objects.current.network.rotation.y = t * 0.16;
    objects.current.network.rotation.z = Math.sin(t * 0.3) * 0.12;
    objects.current.network.position.y = 0.95 + Math.sin(t * 0.7) * 0.1;
    objects.current.memory.position.y = -0.36 + Math.sin(t * 0.7 + 2) * 0.08;
    objects.current.memory.rotation.y = Math.sin(t * 0.24) * 0.2;
  });
  return <group ref={anchor} dispose={null} />;
}
