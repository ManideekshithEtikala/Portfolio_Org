import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';

// ─────────────────────────────────────────────────────────────
// Deterministic RNG so cable layouts are stable across reloads
// ─────────────────────────────────────────────────────────────
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ─────────────────────────────────────────────────────────────
// Server-request animation bus — the 3D room's nervous system.
// Clicking a project triggers a full-room intrusion sequence:
// screens run the breach script, rack fans spin up, LEDs strobe,
// cable pulses surge, and the wall strips go to alert level.
//
// Only ONE subscriber (the main wall terminal) owns clearing the
// request; every other consumer just reads the live intensity.
// ─────────────────────────────────────────────────────────────
const REQ_TOTAL = 7.0; // seconds for the full sequence

const requestSubs = new Set<(seq: number) => void>();

/** Fire the room-wide "requesting server" animation (called from the DOM side). */
export function requestServerAnimation(projectId: string, projectTitle: string) {
  useStore.getState().setServerRequest(projectId, projectTitle);
  // broadcast to in-scene listeners (floor ripples, focus screens, ...)
  const req = useStore.getState().serverRequest;
  if (req) requestSubs.forEach((fn) => fn(req.seq));
}

/** Subscribe inside the 3D tree. Pass ownRequest=true for the single owner. */
function useRequestSync(
  onSeq: (seq: number, projectId: string, projectTitle: string) => void,
  ownRequest = false
) {
  useEffect(() => {
    let lastSeq = useStore.getState().serverRequest?.seq ?? 0;
    let unsub: () => void = () => {};

    if (ownRequest) {
      // Owner: reset on new seq AND clear the request when the show ends
      unsub = useStore.subscribe(
        (s) => s.serverRequest,
        (req) => {
          if (!req) return;
          lastSeq = req.seq;
          onSeq(req.seq, req.projectId, req.projectTitle);
        }
      );
      const ownerListener = (seq: number) => {
        if (seq === lastSeq) return;
        lastSeq = seq;
        const req = useStore.getState().serverRequest;
        if (req) onSeq(seq, req.projectId, req.projectTitle);
      };
      requestSubs.add(ownerListener);
      return () => {
        requestSubs.delete(ownerListener);
        unsub();
      };
    }

    const listener = (seq: number) => {
      if (seq === lastSeq) return;
      lastSeq = seq;
      const req = useStore.getState().serverRequest;
      if (req) onSeq(seq, req.projectId, req.projectTitle);
    };
    requestSubs.add(listener);
    return () => {
      requestSubs.delete(listener);
    };
  }, [onSeq, ownRequest]);
}

function getRequestState() {
  const req = useStore.getState().serverRequest;
  if (!req) return { active: false, intensity: 0, projectId: '', projectTitle: '' };
  return { active: true, intensity: 1, projectId: req.projectId, projectTitle: req.projectTitle };
}

// ─────────────────────────────────────────────────────────────
// Animated screen textures — canvas-driven terminal / code / scope
// ─────────────────────────────────────────────────────────────
type ScreenStyle = 'terminal' | 'code' | 'wave';

const TERMINAL_SCRIPT = [
  '$ ssh root@blackice.mainframe',
  '> connection established ... ok',
  '$ ./infiltrate --mode=stealth',
  '> bypassing firewall [########--] 78%',
  '> injecting payload ... done',
  '$ whoami',
  'ghost',
  '$ tail -f /var/log/access.log',
  '> 0 entries. we were never here.',
  '$ nmap -sS 10.13.37.0/24',
  '> 3 hosts up. locking targets.',
  '$ run',
];

const CODE_POOL = [
  'function decrypt(packet) {',
  '  const key = hash(salt + iv);',
  '  return aes.unwrap(packet, key);',
  '}',
  'while (firewall.active) {',
  '  probe(port++, THROTTLE_MS);',
  '}',
  'const route = tor.circuit(3);',
  'socket.pipe(route).pipe(vault);',
  'if (trace.detected) purge(logs);',
  'await ghost.commit(payload);',
  'export { wipe, spoof, inject };',
  '// TODO: rotate keys nightly',
  'verify(signature).or(die);',
];

// ── The intrusion script, played on the main wall terminal ──
type ReqLine = { at: number; text: (title: string) => string };
const REQ_SCRIPT: ReqLine[] = [
  { at: 0.0, text: () => '$ ./request --target=portfolio-server' },
  { at: 0.45, text: () => '> resolving relay nodes .......... ok' },
  { at: 0.9, text: (t) => `> target: ${t.toUpperCase().slice(0, 42)}` },
  { at: 1.35, text: () => '> handshake established .......... ok' },
  { at: 1.8, text: () => '> uploading payload [██████████--]' },
  { at: 3.6, text: () => '> payload deployed ............... ok' },
  { at: 4.1, text: () => '> verifying response ............. ok' },
];
const REQ_GRANTED_AT = 4.6;

interface ScreenState {
  style: ScreenStyle;
  lines: string[];
  current: string;
  scriptIdx: number;
  charIdx: number;
  acc: number;
  poolIdx: number;
  // request-anim state (focus screens only)
  focus: boolean;
  reqActive: boolean;
  reqElapsed: number;
  reqLines: string[];
  reqNext: number;
  reqTitle: string;
}

function createScreenState(style: ScreenStyle, focus = false): ScreenState {
  return {
    style,
    lines: [],
    current: TERMINAL_SCRIPT[0],
    scriptIdx: 0,
    charIdx: 0,
    acc: 0,
    poolIdx: Math.floor(Math.random() * CODE_POOL.length),
    focus,
    reqActive: false,
    reqElapsed: 0,
    reqLines: [],
    reqNext: 0,
    reqTitle: '',
  };
}

function drawScreen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  s: ScreenState,
  t: number,
  delta: number,
  alert: number
) {
  ctx.fillStyle = '#020604';
  ctx.fillRect(0, 0, w, h);

  if (s.style === 'terminal') {
    if (s.focus && s.reqActive) {
      // ── INTRUSION SEQUENCE ──
      ctx.fillStyle = '#04140a';
      ctx.fillRect(0, 0, w, 24);
      ctx.font = 'bold 13px monospace';
      ctx.fillStyle = s.reqElapsed >= REQ_GRANTED_AT ? '#aef7c0' : '#ffd166';
      ctx.fillText(
        s.reqElapsed >= REQ_GRANTED_AT ? '★ ACCESS GRANTED — SESSION LIVE' : '◐ REQUEST IN PROGRESS ...',
        10,
        17
      );

      ctx.font = '13px monospace';
      s.reqLines.forEach((l, i) => {
        ctx.fillStyle = l.startsWith('>') ? '#4dff85' : '#c9ffd8';
        ctx.fillText(l, 10, 46 + i * 18);
      });
      if (Math.sin(t * 14) > 0 && !s.reqLines.some((l) => l.startsWith('$'))) {
        ctx.fillStyle = '#7dff9f';
        ctx.fillRect(12, 36, 8, 12);
      }

      // big progress bar
      const progress = Math.min(s.reqElapsed / REQ_GRANTED_AT, 1);
      const bw = w - 40;
      ctx.fillStyle = '#062812';
      ctx.fillRect(20, h - 46, bw, 22);
      ctx.fillStyle = '#39ff6a';
      ctx.fillRect(20, h - 46, bw * progress, 22);
      ctx.strokeStyle = '#1d7a35';
      ctx.lineWidth = 1;
      ctx.strokeRect(20, h - 46, bw, 22);
      ctx.font = 'bold 12px monospace';
      ctx.fillStyle = '#02160a';
      ctx.fillText(`TRANSFER ${Math.round(progress * 100)}%`, 28, h - 30);

      // ACCESS GRANTED stamp
      if (s.reqElapsed >= REQ_GRANTED_AT) {
        const pulse = 0.75 + 0.25 * Math.sin(t * 6);
        ctx.strokeStyle = `rgba(174, 247, 192, ${pulse})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(12, h / 2 - 42, w - 24, 58);
        ctx.font = 'bold 34px monospace';
        ctx.fillStyle = `rgba(174, 247, 192, ${pulse})`;
        const msg = 'ACCESS GRANTED';
        ctx.fillText(msg, w / 2 - ctx.measureText(msg).width / 2, h / 2);
        ctx.font = '12px monospace';
        ctx.fillStyle = '#7dff9f';
        const sub = '→ session live on the wall monitors';
        ctx.fillText(sub, w / 2 - ctx.measureText(sub).width / 2, h / 2 + 22);
      }
    } else {
      // idle typing loop
      s.charIdx += 34 * delta;
      if (s.charIdx >= s.current.length + 8) {
        s.lines.push(s.current);
        if (s.lines.length > 16) s.lines.shift();
        s.scriptIdx = (s.scriptIdx + 1) % TERMINAL_SCRIPT.length;
        s.current = TERMINAL_SCRIPT[s.scriptIdx];
        s.charIdx = 0;
      }

      ctx.fillStyle = '#062812';
      ctx.fillRect(0, 0, w, 20);
      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = '#3ae06a';
      ctx.fillText('ROOT@BLACKICE — SECURE SHELL', 10, 14);

      ctx.font = '13px monospace';
      const maxLines = Math.floor((h - 40) / 17);
      const visible = s.lines.slice(-maxLines);
      visible.forEach((l, i) => {
        ctx.fillStyle = l.startsWith('>') ? '#2fae52' : l.startsWith('$') ? '#8dffb0' : '#b8ffcc';
        ctx.fillText(l, 10, 38 + i * 17);
      });
      const shown = s.current.slice(0, Math.floor(s.charIdx));
      ctx.fillStyle = '#c9ffd8';
      ctx.fillText(shown, 10, 38 + visible.length * 17);
      if (Math.sin(t * 6) > 0) {
        ctx.fillStyle = '#7dff9f';
        ctx.fillRect(12 + ctx.measureText(shown).width, 38 + visible.length * 17 - 11, 8, 13);
      }
    }
  } else if (s.style === 'code') {
    // rolling code lines (speed surges during a request)
    s.acc += delta * (1 + 2.2 * alert);
    while (s.acc > 0.16) {
      s.acc -= 0.16;
      s.lines.push(CODE_POOL[s.poolIdx]);
      s.poolIdx = (s.poolIdx + 1) % CODE_POOL.length;
      if (s.lines.length > 18) s.lines.shift();
    }
    ctx.font = '13px monospace';
    visible_loop: for (let i = 0; i < s.lines.length; i++) {
      const l = s.lines[i];
      const y = h + 14 - i * 17 - ((s.acc / 0.16) * 17);
      if (y < 12) break visible_loop;
      ctx.fillStyle =
        l.trimStart().startsWith('//')
          ? '#1d7a35'
          : alert > 0.4 && i % 2 === 0
            ? '#ffd166'
            : i % 3 === 0
              ? '#9dffb8'
              : '#37c45e';
      ctx.fillText(l, 10, y);
    }
  } else {
    // oscilloscope
    ctx.strokeStyle = 'rgba(30, 120, 50, 0.28)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 42) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const ampBoost = 1 + 1.6 * alert;
    const trace = (amp: number, color: string, lw: number, phase: number) => {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const y =
          h / 2 +
          Math.sin(x * 0.02 + t * (3 + 4 * alert) + phase) * 20 * amp * ampBoost * Math.sin(t * 0.7 + phase) +
          Math.sin(x * 0.055 - t * (5 + 6 * alert) + phase) * 9 * amp * ampBoost;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.stroke();
    };
    trace(1, 'rgba(77, 255, 133, 0.22)', 5, 0);
    trace(1, alert > 0.4 ? '#ffd166' : '#4dff85', 1.6, 0);
    trace(0.6, 'rgba(45, 200, 100, 0.55)', 1.2, 1.6);

    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = alert > 0.4 ? '#ffd166' : '#2fae52';
    ctx.fillText(`SIGNAL // CH-04  ${Math.floor((t * (2 + 8 * alert)) % 10)} kHz`, 10, 16);
  }

  // CRT scanlines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);

  // alert flash vignette — whole screen pulses during a request
  if (alert > 0) {
    const flash = alert * (0.5 + 0.5 * Math.sin(t * 10));
    ctx.fillStyle = `rgba(120, 255, 160, ${0.02 + 0.06 * flash})`;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = `rgba(174, 247, 192, ${0.25 + 0.5 * flash})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(1, 1, w - 2, h - 2);
  }

  // screen vignette
  const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.72);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

function useScreenTexture(style: ScreenStyle, width = 512, height = 320, focus = false) {
  const handle = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return { canvas, ctx, texture };
  }, [width, height]);

  const state = useMemo(() => createScreenState(style, focus), [style, focus]);
  const acc = useRef(0);
  const alertRef = useRef(0);

  // Focus screens run the intrusion script; owner clears the request at the end
  useRequestSync(
    useMemo(
      () =>
        (_seq: number, _projectId: string, projectTitle: string) => {
          if (!focus) return;
          state.reqActive = true;
          state.reqElapsed = 0;
          state.reqLines = [];
          state.reqNext = 0;
          state.reqTitle = projectTitle;
        },
      [focus, state]
    ),
    focus
  );

  useFrame((state3f, delta) => {
    acc.current += delta;
    if (acc.current < 1 / 24) return;
    const dt = acc.current;
    acc.current = 0;

    const { active } = getRequestState();
    alertRef.current = active ? Math.min(1, alertRef.current + dt * 4) : Math.max(0, alertRef.current - dt * 2);

    if (state.focus && state.reqActive) {
      state.reqElapsed += dt;
      while (state.reqNext < REQ_SCRIPT.length && state.reqElapsed >= REQ_SCRIPT[state.reqNext].at) {
        state.reqLines.push(REQ_SCRIPT[state.reqNext].text(state.reqTitle));
        state.reqNext++;
      }
      if (state.reqElapsed >= REQ_GRANTED_AT && state.reqLines.length === REQ_SCRIPT.length) {
        state.reqLines.push('> ACCESS GRANTED — streaming to wall displays');
      }
      if (state.reqElapsed >= REQ_TOTAL) {
        // show's over — owner resets screen and releases the room
        state.reqActive = false;
        if (focus) useStore.getState().clearServerRequest();
      }
    }

    drawScreen(handle.ctx, handle.canvas.width, handle.canvas.height, state, state3f.clock.getElapsedTime(), dt, alertRef.current);
    handle.texture.needsUpdate = true;
  });

  useEffect(() => () => handle.texture.dispose(), [handle]);

  return handle.texture;
}

// ─────────────────────────────────────────────────────────────
// Screen: dark metal bezel + glowing display + glass sheen
// ─────────────────────────────────────────────────────────────
function Screen({
  texture,
  position,
  rotation = [0, 0, 0],
  width = 1.7,
  height = 1.0,
}: {
  texture: THREE.Texture;
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
}) {
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[width + 0.09, height + 0.09, 0.055]} radius={0.014} smoothness={2} castShadow>
        <meshStandardMaterial color="#060809" roughness={0.42} metalness={0.75} />
      </RoundedBox>
      <mesh position={[0, 0, 0.031]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      {/* faint glass reflection on top of the panel */}
      <mesh position={[0, 0, 0.034]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial color="#000000" transparent opacity={0.16} roughness={0.08} metalness={1} depthWrite={false} />
      </mesh>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// ServerRack: grounded dark-metal rack with slats, spinning fans,
// blinking status LEDs — everything revs up during a request
// ─────────────────────────────────────────────────────────────
const RACK_W = 1.0;
const RACK_D = 0.7;

function RackSlat({ y, seed }: { y: number; seed: number }) {
  const ledA = useRef<THREE.MeshStandardMaterial>(null!);
  const ledB = useRef<THREE.MeshStandardMaterial>(null!);
  const fanRef = useRef<THREE.Group>(null!);
  const fanGlow = useRef<THREE.MeshBasicMaterial>(null!);
  const rateA = 2 + (seed % 5) * 0.9;
  const fanSpin = useRef(0);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const { active } = getRequestState();
    const i = active ? 1 : 0;

    if (ledA.current) {
      if (active) {
        // alarm strobe
        ledA.current.emissiveIntensity = 2 + 6 * (0.5 + 0.5 * Math.sin(t * 22 + seed));
      } else {
        ledA.current.emissiveIntensity = 0.6 + 3.2 * (0.5 + 0.5 * Math.sin(t * rateA + seed * 1.3));
      }
    }
    if (ledB.current) {
      const on = active ? Math.sin(t * 16 + seed * 3.1) > -0.4 : Math.sin(t * 0.8 + seed * 2.1) > 0.55;
      ledB.current.emissiveIntensity = 0.4 + (active ? 4.5 : 1.6) * (on ? 1 : 0.15);
    }
    // fans spin up like the rack is working hard
    if (fanRef.current) {
      fanSpin.current += delta * (6 + 34 * i);
      fanRef.current.rotation.z = fanSpin.current;
    }
    if (fanGlow.current) fanGlow.current.opacity = 0.12 + 0.3 * i + 0.05 * Math.sin(t * 8 + seed);
  });

  return (
    <group position={[0, y, RACK_D / 2 + 0.012]}>
      {/* slat face */}
      <mesh>
        <boxGeometry args={[RACK_W * 0.94, 0.16, 0.02]} />
        <meshStandardMaterial color="#0b0e0f" roughness={0.55} metalness={0.55} />
      </mesh>
      {/* handle recess */}
      <mesh position={[RACK_W * 0.36, 0, 0.012]}>
        <boxGeometry args={[0.13, 0.05, 0.006]} />
        <meshStandardMaterial color="#16191b" roughness={0.35} metalness={0.85} />
      </mesh>
      {/* status LEDs */}
      <mesh position={[-RACK_W * 0.37, 0.02, 0.012]}>
        <boxGeometry args={[0.035, 0.018, 0.006]} />
        <meshStandardMaterial ref={ledA} color="#06140a" emissive="#39ff6a" emissiveIntensity={2} toneMapped={false} />
      </mesh>
      <mesh position={[-RACK_W * 0.31, 0.02, 0.012]}>
        <boxGeometry args={[0.035, 0.018, 0.006]} />
        <meshStandardMaterial ref={ledB} color="#06140a" emissive="#8affc0" emissiveIntensity={1} toneMapped={false} />
      </mesh>
      {/* spinning cooling fan */}
      <group position={[-RACK_W * 0.05, 0, 0.012]}>
        <mesh>
          <ringGeometry args={[0.05, 0.062, 20]} />
          <meshStandardMaterial color="#16191b" roughness={0.5} metalness={0.7} side={THREE.DoubleSide} />
        </mesh>
        <group ref={fanRef}>
          {[0, 1, 2].map((b) => (
            <mesh key={b} rotation={[0, 0, (b * Math.PI * 2) / 3]}>
              <planeGeometry args={[0.095, 0.014]} />
              <meshStandardMaterial color="#22282b" roughness={0.45} metalness={0.6} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
        <mesh position={[0, 0, -0.002]}>
          <circleGeometry args={[0.05, 20]} />
          <meshBasicMaterial ref={fanGlow} color="#39ff6a" transparent opacity={0.15} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      {/* faint vent glow */}
      <mesh position={[0.3, 0, 0.012]}>
        <planeGeometry args={[0.24, 0.06]} />
        <meshBasicMaterial color="#0d3315" transparent opacity={0.45} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

function ServerRack({ position, height = 2.3, seed = 0 }: { position: [number, number, number]; height?: number; seed?: number }) {
  const slatCount = 6;
  const slatYs = useMemo(
    () => Array.from({ length: slatCount }, (_, i) => 0.3 + (i * (height - 0.65)) / (slatCount - 1)),
    [height]
  );

  return (
    <group position={position}>
      <RoundedBox args={[RACK_W, height, RACK_D]} radius={0.02} smoothness={3} position={[0, height / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#131618" roughness={0.38} metalness={0.85} />
      </RoundedBox>
      {/* front inset panel */}
      <mesh position={[0, height / 2, RACK_D / 2 + 0.004]} receiveShadow>
        <planeGeometry args={[RACK_W * 0.97, height * 0.97]} />
        <meshStandardMaterial color="#080a0b" roughness={0.62} metalness={0.4} />
      </mesh>
      {slatYs.map((y, i) => (
        <RackSlat key={i} y={y} seed={seed * 7 + i} />
      ))}
      {/* top cable gland */}
      <mesh position={[0, height + 0.04, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 0.08, 8]} />
        <meshStandardMaterial color="#0c0f10" roughness={0.8} metalness={0.2} />
      </mesh>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// Cable: dark rubber tube. Data pulses surge during a request —
// brighter, faster, bigger packets flying to the server
// ─────────────────────────────────────────────────────────────
function PulseDot({ curve, seed }: { curve: THREE.QuadraticBezierCurve3; seed: number }) {
  const ref = useRef<THREE.Mesh>(null!);
  const matRef = useRef<THREE.MeshBasicMaterial>(null!);
  const speed = 0.1 + ((seed * 37) % 10) / 45;
  const travel = useRef(Math.random());

  useFrame((state, delta) => {
    if (!ref.current || !matRef.current) return;
    const { active } = getRequestState();
    const t = state.clock.getElapsedTime();
    travel.current = (travel.current + delta * speed * (active ? 4.5 : 1)) % 1;
    curve.getPointAt(travel.current, ref.current.position);
    const s = active ? 1.9 + 0.5 * Math.sin(t * 20) : 1;
    ref.current.scale.setScalar(s);
    matRef.current.color.set(active ? '#ffd166' : '#aef7c0');
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.035, 10, 10]} />
      <meshBasicMaterial ref={matRef} color="#aef7c0" toneMapped={false} />
    </mesh>
  );
}

function Cable({
  from,
  to,
  sag = 0.6,
  thickness = 0.02,
  seed = 0,
  pulse = false,
}: {
  from: THREE.Vector3;
  to: THREE.Vector3;
  sag?: number;
  thickness?: number;
  seed?: number;
  pulse?: boolean;
}) {
  const curve = useMemo(() => {
    const rand = mulberry32(seed * 7919 + 13);
    const mid = from.clone().add(to).multiplyScalar(0.5);
    mid.y -= sag;
    mid.x += (rand() - 0.5) * 0.3;
    mid.z += (rand() - 0.5) * 0.3;
    return new THREE.QuadraticBezierCurve3(from, mid, to);
  }, [from, to, sag, seed]);

  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 40, thickness, 8, false), [curve, thickness]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial color="#0c0f10" roughness={0.85} metalness={0.15} />
      </mesh>
      {pulse && <PulseDot curve={curve} seed={seed} />}
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// CableNetwork: realistic wiring — rack tops to the ceiling,
// rack-to-rack trunks, floor runs to the back wall, tray runs
// ─────────────────────────────────────────────────────────────
function CableNetwork() {
  const cables = useMemo(() => {
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    return [
      // rack tops → ceiling
      { from: v(-3.2, 2.35, -3.5), to: v(-2.9, 6.95, -3.9), sag: 0.3, thickness: 0.024, seed: 11, pulse: true },
      { from: v(3.4, 2.65, -4.0), to: v(3.8, 6.95, -4.3), sag: 0.28, thickness: 0.024, seed: 12, pulse: false },
      { from: v(-2.4, 2.05, -5.2), to: v(-2.7, 6.95, -5.5), sag: 0.26, thickness: 0.022, seed: 13, pulse: false },
      { from: v(2.6, 2.5, -5.6), to: v(2.9, 6.95, -5.8), sag: 0.3, thickness: 0.024, seed: 14, pulse: true },
      { from: v(4.6, 1.9, -6.4), to: v(4.8, 6.95, -6.6), sag: 0.24, thickness: 0.02, seed: 15, pulse: false },
      // rack-to-rack trunks
      { from: v(-3.2, 2.3, -3.5), to: v(3.4, 2.6, -4.0), sag: 1.0, thickness: 0.03, seed: 21, pulse: false },
      { from: v(3.4, 2.55, -4.0), to: v(2.6, 2.45, -5.6), sag: 0.8, thickness: 0.026, seed: 22, pulse: false },
      { from: v(-3.2, 2.25, -3.5), to: v(-2.4, 1.95, -5.2), sag: 0.9, thickness: 0.026, seed: 23, pulse: true },
      { from: v(-2.4, 1.95, -5.2), to: v(4.6, 1.85, -6.4), sag: 1.1, thickness: 0.026, seed: 24, pulse: false },
      // floor runs to the back wall
      { from: v(-3.1, 0.05, -3.2), to: v(-2.2, 0.05, -11.8), sag: 0.06, thickness: 0.022, seed: 31, pulse: false },
      { from: v(3.3, 0.05, -3.7), to: v(2.6, 0.05, -11.8), sag: 0.08, thickness: 0.022, seed: 32, pulse: true },
      // workstation → floor → wall
      { from: v(0.9, 0.88, 0.9), to: v(1.7, 0.05, -0.4), sag: 0.15, thickness: 0.02, seed: 41, pulse: false },
      { from: v(1.7, 0.05, -0.4), to: v(1.9, 0.05, -11.8), sag: 0.05, thickness: 0.02, seed: 42, pulse: false },
      // ceiling tray run
      { from: v(-7, 6.8, -3.4), to: v(7, 6.8, -3.4), sag: 1.0, thickness: 0.02, seed: 51, pulse: true },
      // monitor wall drops
      { from: v(0, 2.5, -11.55), to: v(0, 0.05, -11.85), sag: 0.05, thickness: 0.018, seed: 61, pulse: false },
      { from: v(-3.3, 2.3, -11.45), to: v(-3.0, 0.05, -11.8), sag: 0.06, thickness: 0.018, seed: 62, pulse: false },
      { from: v(3.4, 2.3, -11.45), to: v(3.1, 0.05, -11.8), sag: 0.06, thickness: 0.018, seed: 63, pulse: false },
    ];
  }, []);

  return (
    <group>
      {cables.map((c, i) => (
        <Cable key={i} from={c.from} to={c.to} sag={c.sag} thickness={c.thickness} seed={c.seed} pulse={c.pulse} />
      ))}
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// MonitorWall: a bank of angled monitors on the back wall. The
// big central terminal runs the request/intrusion sequence when
// a project is clicked; the side screens surge in sympathy
// ─────────────────────────────────────────────────────────────
function MonitorWall() {
  // focus=true → this one plays the intrusion script
  const terminal = useScreenTexture('terminal', 1024, 640, true);
  const code = useScreenTexture('code');
  const wave = useScreenTexture('wave');

  const spill = useRef<THREE.PointLight>(null!);

  useFrame((state) => {
    if (!spill.current) return;
    const { active } = getRequestState();
    const t = state.clock.getElapsedTime();
    // screen light flares while the request runs
    spill.current.intensity = active ? 16 + 8 * Math.sin(t * 9) : 10;
    spill.current.color.set(active ? '#aef7c0' : '#66ff9e');
  });

  return (
    <group>
      {/* center display — big intrusion terminal */}
      <Screen texture={terminal} position={[0, 3.0, -11.68]} width={2.7} height={1.6} />
      <Screen texture={code} position={[-3.35, 3.6, -11.56]} rotation={[0, 0.3, 0]} width={1.75} height={1.05} />
      <Screen texture={wave} position={[-3.2, 2.1, -11.58]} rotation={[0, 0.26, 0]} width={1.75} height={1.05} />
      <Screen texture={wave} position={[3.35, 3.6, -11.56]} rotation={[0, -0.3, 0]} width={1.75} height={1.05} />
      <Screen texture={code} position={[3.2, 2.1, -11.58]} rotation={[0, -0.26, 0]} width={1.75} height={1.05} />
      <Screen texture={code} position={[-5.5, 2.9, -11.28]} rotation={[0, 0.55, 0]} width={1.45} height={0.9} />
      <Screen texture={wave} position={[5.5, 2.9, -11.28]} rotation={[0, -0.55, 0]} width={1.45} height={0.9} />

      {/* screen spill light onto the room */}
      <pointLight ref={spill} position={[0, 3.0, -10.5]} intensity={10} distance={7} decay={2} color="#66ff9e" />
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// Workstation: physical desk, monitor, backlit keyboard, mug
// and a holographic node — the holo spins up when a request runs
// ─────────────────────────────────────────────────────────────
function Workstation() {
  const terminal = useScreenTexture('terminal', 512, 320);
  const holoOuter = useRef<THREE.Mesh>(null!);
  const holoInner = useRef<THREE.Mesh>(null!);
  const holoLight = useRef<THREE.PointLight>(null!);
  const keyboard = useRef<THREE.MeshBasicMaterial>(null!);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const { active } = getRequestState();
    const speed = active ? 3.2 : 1;
    const spread = active ? 0.24 : 0.03;

    if (holoOuter.current) {
      holoOuter.current.rotation.y = t * 0.6 * speed;
      holoOuter.current.rotation.x = Math.sin(t * 0.4 * speed) * 0.3;
      holoOuter.current.position.y = 2.45 + Math.sin(t * 1.2 * speed) * spread;
      holoOuter.current.scale.setScalar(active ? 1.25 + 0.1 * Math.sin(t * 8) : 1);
    }
    if (holoInner.current) {
      holoInner.current.rotation.y = -t * 0.9 * speed;
      holoInner.current.position.y = 2.45 + Math.sin(t * 1.2 * speed) * spread;
    }
    if (holoLight.current) holoLight.current.intensity = active ? 6 + 2 * Math.sin(t * 10) : 2.5;
    if (keyboard.current) keyboard.current.opacity = active ? 0.9 + 0.1 * Math.sin(t * 12) : 0.8;
  });

  return (
    <group position={[0, 0, 0.6]}>
      {/* desk top */}
      <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.06, 1.1]} />
        <meshStandardMaterial color="#101314" roughness={0.5} metalness={0.6} />
      </mesh>
      {/* legs */}
      {[
        [-1.2, 0.48],
        [1.2, 0.48],
      ].map(([x, z], i) => (
        <group key={i}>
          <mesh position={[x, 0.48, z - 0.35]} castShadow>
            <boxGeometry args={[0.06, 0.95, 0.06]} />
            <meshStandardMaterial color="#0c0f10" roughness={0.5} metalness={0.7} />
          </mesh>
          <mesh position={[x, 0.48, z + 0.35]} castShadow>
            <boxGeometry args={[0.06, 0.95, 0.06]} />
            <meshStandardMaterial color="#0c0f10" roughness={0.5} metalness={0.7} />
          </mesh>
        </group>
      ))}

      {/* monitor stand + screen */}
      <mesh position={[0, 1.02, -0.25]}>
        <cylinderGeometry args={[0.16, 0.2, 0.03, 20]} />
        <meshStandardMaterial color="#0c0f11" roughness={0.4} metalness={0.8} />
      </mesh>
      <mesh position={[0, 1.25, -0.25]} castShadow>
        <boxGeometry args={[0.07, 0.46, 0.07]} />
        <meshStandardMaterial color="#0c0f11" roughness={0.4} metalness={0.8} />
      </mesh>
      <Screen texture={terminal} position={[0, 1.68, -0.25]} width={1.5} height={0.92} />

      {/* backlit keyboard */}
      <mesh position={[0, 0.995, 0.3]} castShadow>
        <boxGeometry args={[0.72, 0.025, 0.24]} />
        <meshStandardMaterial color="#0b0d0e" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[0, 1.009, 0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.68, 0.2]} />
        <meshBasicMaterial ref={keyboard} color="#155c28" transparent opacity={0.8} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* mouse */}
      <mesh position={[0.62, 1.0, 0.32]} scale={[1, 0.5, 1.4]} castShadow>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshStandardMaterial color="#101314" roughness={0.4} metalness={0.6} />
      </mesh>
      {/* mug */}
      <mesh position={[-0.85, 1.06, 0.28]} castShadow>
        <cylinderGeometry args={[0.05, 0.045, 0.11, 16]} />
        <meshStandardMaterial color="#1c2022" roughness={0.55} metalness={0.3} />
      </mesh>

      {/* holographic node floating above the monitor */}
      <mesh ref={holoOuter} position={[0, 2.45, -0.25]}>
        <icosahedronGeometry args={[0.17, 1]} />
        <meshBasicMaterial color="#66ffa0" wireframe transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={holoInner} position={[0, 2.45, -0.25]}>
        <icosahedronGeometry args={[0.1, 0]} />
        <meshBasicMaterial color="#aef7c0" wireframe transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <pointLight ref={holoLight} position={[0, 2.4, -0.1]} intensity={2.5} distance={2.5} decay={2} color="#6fffa8" />

      {/* monitor spill */}
      <pointLight position={[0, 1.75, 0.65]} intensity={9} distance={5.5} decay={2} color="#58ffa3" />
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// Floor: dark reflective surface (wet-look server room floor)
// with a live grid that ripples when data flows
// ─────────────────────────────────────────────────────────────
function Floor() {
  const gridMat = useRef<THREE.LineBasicMaterial>(null!);
  const ringsRef = useRef<THREE.Group>(null!);
  const rings = useRef<THREE.Mesh[]>([]);

  // expanding ripple rings, fired on each new request
  useRequestSync(
    useMemo(
      () => () => {
        rings.current.forEach((m, idx) => {
          m.userData.t = -idx * 0.18;
        });
      },
      []
    )
  );

  useFrame((state, delta) => {
    const { active } = getRequestState();
    const t = state.clock.getElapsedTime();

    if (gridMat.current) {
      gridMat.current.opacity = active ? 0.6 + 0.2 * Math.sin(t * 8) : 0.35;
    }

    rings.current.forEach((m) => {
      if (m.userData.t === undefined) m.userData.t = -999;
      m.userData.t += delta;
      const k = m.userData.t;
      if (k < 0 || k > 2.4) {
        m.visible = false;
        return;
      }
      m.visible = true;
      const s = 0.4 + k * 4.2;
      m.scale.setScalar(s);
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.5 * (1 - k / 2.4));
    });
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <MeshReflectorMaterial
          resolution={256}
          blur={[400, 120]}
          mixBlur={2.5}
          mixStrength={10}
          mirror={0.5}
          depthScale={1.1}
          minDepthThreshold={0.35}
          maxDepthThreshold={1.3}
          color="#050807"
          metalness={0.55}
          roughness={0.85}
        />
      </mesh>
      <gridHelper
        args={[60, 60, '#0f4519', '#03170b']}
        position={[0, 0.002, 0]}
        onUpdate={(self) => {
          const m = self.material as THREE.LineBasicMaterial;
          m.transparent = true;
          m.opacity = 0.35;
          gridMat.current = m;
        }}
      />
      {/* request ripple rings expanding from the room center */}
      <group ref={ringsRef} position={[0, 0.01, -2]}>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            ref={(el) => {
              if (el) rings.current[i] = el;
            }}
            rotation={[-Math.PI / 2, 0, 0]}
            visible={false}
          >
            <ringGeometry args={[0.98, 1.0, 48]} />
            <meshBasicMaterial color="#aef7c0" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// Volumetric cone under each ceiling fixture (additive gradient)
// ─────────────────────────────────────────────────────────────
function LightCone({ flickRef }: { flickRef: React.MutableRefObject<number> }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, 'rgba(190, 255, 210, 0.4)');
    g.addColorStop(0.5, 'rgba(190, 255, 210, 0.12)');
    g.addColorStop(1, 'rgba(190, 255, 210, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 256);
    return new THREE.CanvasTexture(canvas);
  }, []);
  const matRef = useRef<THREE.MeshBasicMaterial>(null!);

  useFrame(() => {
    if (matRef.current) matRef.current.opacity = 0.16 * flickRef.current;
  });

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={[0, -3.4, 0]}>
      <coneGeometry args={[1.5, 6.8, 32, 1, true]} />
      <meshBasicMaterial
        ref={matRef}
        map={texture}
        transparent
        opacity={0.16}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────
// Ceiling: dark slab, two flickering fixtures + cable tray.
// One fixture occasionally stutters like old wiring — pure room soul
// ─────────────────────────────────────────────────────────────
function Ceiling() {
  const flickRef = useRef(1);
  const fixtureMat = useRef<THREE.MeshBasicMaterial>(null!);
  const nextEvent = useRef(2 + Math.random() * 4);
  const flickUntil = useRef(0);
  const flickLevel = useRef(1);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    // schedule a flicker stutter
    if (t > nextEvent.current) {
      flickUntil.current = t + 0.08 + Math.random() * 0.3;
      nextEvent.current = t + 3 + Math.random() * 7;
    }
    if (t < flickUntil.current) {
      flickLevel.current = 0.25 + Math.random() * 0.55;
    } else {
      flickLevel.current += (1 - flickLevel.current) * 0.3;
    }
    // surges bright during a request
    const { active } = getRequestState();
    const target = flickLevel.current * (active ? 1.25 : 1);
    flickRef.current += (target - flickRef.current) * 0.4;

    if (fixtureMat.current) {
      const v = flickRef.current;
      fixtureMat.current.color.setRGB(0.92 * v, 1 * v, 0.93 * v);
    }
  });

  return (
    <group>
      <mesh position={[0, 7, -4]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 16]} />
        <meshStandardMaterial color="#0a0d0e" roughness={0.9} metalness={0.2} />
      </mesh>
      {[-2.2, 2.4].map((x) => (
        <group key={x} position={[x, 6.93, -1.2]}>
          <mesh castShadow>
            <boxGeometry args={[1.3, 0.06, 0.5]} />
            <meshStandardMaterial color="#14171a" roughness={0.5} metalness={0.6} />
          </mesh>
          <mesh position={[0, -0.033, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.2, 0.4]} />
            <meshBasicMaterial ref={x === -2.2 ? fixtureMat : undefined} color="#eaffee" toneMapped={false} />
          </mesh>
          <LightCone flickRef={flickRef} />
        </group>
      ))}
      {/* cable tray */}
      <mesh position={[0, 6.82, -3.4]} castShadow>
        <boxGeometry args={[14, 0.05, 0.4]} />
        <meshStandardMaterial color="#0d1012" roughness={0.7} metalness={0.5} />
      </mesh>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// Wall: dark panel with a status light strip + baseboard glow.
// Strips brighten like alarm-level indicators during a request
// ─────────────────────────────────────────────────────────────
function Wall({ position, rotationY = 0, width = 26, height = 12 }: { position: [number, number, number]; rotationY?: number; width?: number; height?: number }) {
  const stripMat = useRef<THREE.MeshStandardMaterial>(null!);

  useFrame((state) => {
    if (!stripMat.current) return;
    const { active } = getRequestState();
    const t = state.clock.getElapsedTime();
    stripMat.current.emissiveIntensity = active ? 1.6 + 1.2 * (0.5 + 0.5 * Math.sin(t * 10)) : 0.65;
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh receiveShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial color="#0a0d0e" roughness={0.92} metalness={0.15} />
      </mesh>
      {/* horizontal status strip */}
      <mesh position={[0, height * 0.14, 0.03]}>
        <boxGeometry args={[width * 0.9, 0.045, 0.04]} />
        <meshStandardMaterial ref={stripMat} color="#0b2f14" emissive="#39ff6a" emissiveIntensity={0.65} toneMapped={false} />
      </mesh>
      {/* baseboard glow */}
      <mesh position={[0, -height / 2 + 0.05, 0.04]}>
        <planeGeometry args={[width * 0.95, 0.05]} />
        <meshBasicMaterial color="#1d7a2f" transparent opacity={0.5} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* vertical seams for paneling */}
      {[-width / 4, 0, width / 4].map((x) => (
        <mesh key={x} position={[x, 0, 0.02]}>
          <boxGeometry args={[0.03, height * 0.96, 0.03]} />
          <meshStandardMaterial color="#070909" roughness={0.8} metalness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// Main room assembly — drifts subtly and reacts to scroll
// ─────────────────────────────────────────────────────────────
export default function HackerRoom() {
  const groupRef = useRef<THREE.Group>(null!);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    // Read scroll progress imperatively — no React re-render per scroll frame
    const scrollProgress = useStore.getState().scrollProgress;
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.05) * 0.015 + scrollProgress * 0.12;
      groupRef.current.position.y = Math.sin(t * 0.4) * 0.03;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Grounded server racks */}
      <ServerRack position={[-3.2, 0, -3.5]} height={2.3} seed={1} />
      <ServerRack position={[3.4, 0, -4.0]} height={2.6} seed={2} />
      <ServerRack position={[-2.4, 0, -5.2]} height={2.0} seed={3} />
      <ServerRack position={[2.6, 0, -5.6]} height={2.45} seed={4} />
      <ServerRack position={[4.6, 0, -6.4]} height={1.85} seed={5} />

      {/* Desk with live terminal */}
      <Workstation />

      {/* Wall of monitors */}
      <MonitorWall />

      {/* Physical wiring */}
      <CableNetwork />

      {/* Room shell */}
      <Floor />
      <Ceiling />
      <Wall position={[0, 4.5, -12]} width={26} height={12} />
      <Wall position={[-14, 4, -6]} rotationY={Math.PI / 5} width={18} height={10} />
      <Wall position={[14, 4, -6]} rotationY={-Math.PI / 5} width={18} height={10} />
    </group>
  );
}
