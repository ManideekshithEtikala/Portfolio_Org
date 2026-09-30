import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { sounds } from '../../lib/sounds';
import portfolioData from '../../config/portfolioData';

interface LoadingScreenProps {
  loadingProgress: number;
  onComplete: () => void;
}

const LOADING_MESSAGES = [
  'Establishing secure connection...',
  `Loading ${portfolioData.shortName}'s terminal...`,
  'Spawning agent nodes...',
  'Routing green cables...',
  'Decrypting portfolio... Almost in.',
];

// Neural network node positions relative to SVG center
// Nodes radiate from the 'A' and 'I' letters
const NEURAL_NODES = [
  // Core letter area nodes
  { id: 'n1',  cx: 200, cy: 60  },
  { id: 'n2',  cx: 300, cy: 60  },
  // Radiating outer nodes
  { id: 'n3',  cx: 80,  cy: 30  },
  { id: 'n4',  cx: 130, cy: 140 },
  { id: 'n5',  cx: 50,  cy: 120 },
  { id: 'n6',  cx: 240, cy: 20  },
  { id: 'n7',  cx: 380, cy: 40  },
  { id: 'n8',  cx: 420, cy: 130 },
  { id: 'n9',  cx: 350, cy: 160 },
  { id: 'n10', cx: 160, cy: 180 },
  { id: 'n11', cx: 290, cy: 185 },
  { id: 'n12', cx: 440, cy: 70  },
  { id: 'n13', cx: 20,  cy: 80  },
  { id: 'n14', cx: 100, cy: 195 },
];

const NEURAL_LINES = [
  { from: 'n1',  to: 'n3',  delay: 0    },
  { from: 'n1',  to: 'n5',  delay: 0.1  },
  { from: 'n1',  to: 'n4',  delay: 0.2  },
  { from: 'n1',  to: 'n6',  delay: 0.15 },
  { from: 'n1',  to: 'n2',  delay: 0.05 },
  { from: 'n2',  to: 'n7',  delay: 0.3  },
  { from: 'n2',  to: 'n8',  delay: 0.35 },
  { from: 'n2',  to: 'n9',  delay: 0.25 },
  { from: 'n2',  to: 'n12', delay: 0.4  },
  { from: 'n1',  to: 'n10', delay: 0.45 },
  { from: 'n2',  to: 'n11', delay: 0.5  },
  { from: 'n4',  to: 'n14', delay: 0.55 },
  { from: 'n3',  to: 'n13', delay: 0.6  },
  { from: 'n9',  to: 'n11', delay: 0.65 },
  { from: 'n7',  to: 'n12', delay: 0.7  },
  { from: 'n10', to: 'n14', delay: 0.75 },
];

function getNodeById(id: string) {
  return NEURAL_NODES.find((n) => n.id === id)!;
}

function lineLength(a: { cx: number; cy: number }, b: { cx: number; cy: number }) {
  return Math.hypot(b.cx - a.cx, b.cy - a.cy);
}

export function LoadingScreen({ loadingProgress, onComplete }: LoadingScreenProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [isExiting, setIsExiting]       = useState(false);
  const [showEnterButton, setShowEnterButton] = useState(false);
  const completedRef                    = useRef(false);

  // Cycle loading messages every 800 ms
  useEffect(() => {
    if (showEnterButton) return;
    const id = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 800);
    return () => clearInterval(id);
  }, [showEnterButton]);

  // Show "ENTER SYSTEM" button when loading reaches 100%
  useEffect(() => {
    if (loadingProgress >= 100 && !completedRef.current) {
      setShowEnterButton(true);
    }
  }, [loadingProgress]);

  const handleEnterClick = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    
    // Play boot sound immediately in response to user click
    sounds.playBoot();
    
    setIsExiting(true);
    const t = setTimeout(() => {
      onComplete();
    }, 650); // slightly longer than 600 ms transition
  };

  return (
    <AnimatePresence>
      {!isExiting && (
        <motion.div
          key="loading-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          style={{
            position:        'fixed',
            inset:           0,
            zIndex:          9999,
            background:      '#000000',
            display:         'flex',
            flexDirection:   'column',
            alignItems:      'center',
            justifyContent:  'center',
            gap:             '32px',
          }}
        >
          {/* ─── Neural Network SVG ─── */}
          <NeuralNetworkSVG />

          {/* ─── Progress Bar or Enter Button Container ─── */}
          <div style={{ width: 320, minHeight: 64, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', justifyContent: 'center' }}>
            <AnimatePresence mode="wait">
              {!showEnterButton ? (
                <motion.div
                  key="progress-bar-container"
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}
                >
                  <div
                    style={{
                      width:           '100%',
                      height:          2,
                      background:      'rgba(43,204,22,0.15)',
                      borderRadius:    999,
                      overflow:        'hidden',
                    }}
                  >
                    <motion.div
                      style={{
                        height:     '100%',
                        background: 'linear-gradient(90deg, #166534 0%, #2bcc16 100%)',
                        boxShadow:  '0 0 8px rgba(43,204,22,0.8)',
                        borderRadius: 999,
                      }}
                      animate={{ width: `${loadingProgress}%` }}
                      transition={{ duration: 0.3, ease: 'easeOut' }}
                    />
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.p
                      key={messageIndex}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25 }}
                      style={{
                        fontFamily: '"JetBrains Mono", "Fira Code", monospace',
                        fontSize:   12,
                        color:      '#94A3B8',
                        letterSpacing: '0.08em',
                        margin: 0,
                      }}
                    >
                      {LOADING_MESSAGES[messageIndex]}
                    </motion.p>
                  </AnimatePresence>
                </motion.div>
              ) : (
                <motion.button
                  key="enter-system-button"
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.5, type: 'spring', stiffness: 120, damping: 14 }}
                  onClick={handleEnterClick}
                  className="px-8 py-3.5 bg-green-950/20 text-green-400 border border-green-500/40 rounded font-mono text-xs tracking-[0.25em] uppercase cursor-pointer hover:bg-green-500/10 hover:text-white hover:border-green-400 hover:shadow-[0_0_25px_rgba(43,204,22,0.4)] transition-all duration-300 animate-pulse active:scale-95 pointer-events-auto"
                >
                  Initialize OS
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ─────────────────────────────────────────────
   Neural Network SVG
───────────────────────────────────────────── */
function NeuralNetworkSVG() {
  return (
    <svg
      width={460}
      height={220}
      viewBox="0 0 460 220"
      style={{ overflow: 'visible' }}
    >
      <defs>
        {/* Green glow filter */}
        <filter id="blue-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="text-glow" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="6" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {/* Gradient for lines */}
        <linearGradient id="line-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="#166534" stopOpacity={0.4} />
          <stop offset="50%"  stopColor="#2bcc16" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#166534" stopOpacity={0.4} />
        </linearGradient>
      </defs>

      {/* ─── Neural lines ─── */}
      {NEURAL_LINES.map(({ from, to, delay }, i) => {
        const a = getNodeById(from);
        const b = getNodeById(to);
        const len = lineLength(a, b);
        return (
          <motion.line
            key={i}
            x1={a.cx} y1={a.cy}
            x2={b.cx} y2={b.cy}
            stroke="#2bcc16"
            strokeWidth={0.8}
            strokeLinecap="round"
            filter="url(#blue-glow)"
            style={{
              strokeDasharray: len,
              strokeDashoffset: len,
            }}
            animate={{
              strokeDashoffset: [len, 0, len],
              opacity: [0, 0.7, 0],
            }}
            transition={{
              duration: 3,
              delay,
              repeat: Infinity,
              repeatDelay: 1.5,
              ease: 'easeInOut',
            }}
          />
        );
      })}

      {/* ─── Neural nodes (dots) ─── */}
      {NEURAL_NODES.map((node) => (
        <motion.circle
          key={node.id}
          cx={node.cx}
          cy={node.cy}
          r={2.5}
          fill="#2bcc16"
          filter="url(#blue-glow)"
          animate={{
            opacity: [0.2, 1, 0.2],
            r:       [2,   3,  2  ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: Math.random() * 2,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* ─── 'AI' text ─── */}
      <text
        x="50%"
        y="50%"
        dominantBaseline="middle"
        textAnchor="middle"
        filter="url(#text-glow)"
        style={{
          fontFamily:  '"JetBrains Mono", "Fira Code", monospace',
          fontWeight:  700,
          fontSize:    96,
          fill:        'none',
          stroke:      '#2bcc16',
          strokeWidth: 1.5,
        }}
      >
        AI
      </text>

      {/* Solid subtle fill layer */}
      <text
        x="50%"
        y="50%"
        dominantBaseline="middle"
        textAnchor="middle"
        style={{
          fontFamily: '"JetBrains Mono", "Fira Code", monospace',
          fontWeight: 700,
          fontSize:   96,
          fill:       'rgba(43,204,22,0.08)',
        }}
      >
        AI
      </text>

      {/* Animated stroke draw-in for 'AI' */}
      <motion.text
        x="50%"
        y="50%"
        dominantBaseline="middle"
        textAnchor="middle"
        style={{
          fontFamily:  '"JetBrains Mono", "Fira Code", monospace',
          fontWeight:  700,
          fontSize:    96,
          fill:        'none',
          stroke:      '#4ade80',
          strokeWidth: 2,
        }}
        initial={{ strokeDashoffset: 800, strokeDasharray: 800, opacity: 0 }}
        animate={{
          strokeDashoffset: [800, 0, 0],
          opacity:          [0,   1, 1],
        }}
        transition={{ duration: 2, ease: 'easeOut' }}
      />
    </svg>
  );
}
