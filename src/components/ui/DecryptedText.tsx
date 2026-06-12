import { useEffect, useState, useRef, useMemo } from 'react';

export interface DecryptedTextProps {
  text: string;
  speed?: number;
  maxIterations?: number;
  sequential?: boolean;
  revealDirection?: 'start' | 'end' | 'center';
  useOriginalCharsOnly?: boolean;
  characters?: string;
  className?: string;
  encryptedClassName?: string;
  parentClassName?: string;
  animateOn?: 'view' | 'hover' | 'mount' | 'inViewHover';
  triggerOnce?: boolean;
}

export default function DecryptedText({
  text,
  speed = 30,
  maxIterations = 3,
  sequential = true,
  revealDirection = 'start',
  useOriginalCharsOnly = false,
  characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%&*?0123456789',
  className = '',
  encryptedClassName = '',
  parentClassName = '',
  animateOn = 'mount',
  triggerOnce = false,
}: DecryptedTextProps) {
  const [displayText, setDisplayText] = useState<string>(() => {
    if (animateOn === 'mount' || animateOn === 'view') {
      const charsList = useOriginalCharsOnly
        ? Array.from(new Set(text.replace(/\s/g, ''))).filter(Boolean)
        : characters.split('');
      return text
        .split('')
        .map((char) => {
          if (char === ' ') return ' ';
          return charsList[Math.floor(Math.random() * charsList.length)] || char;
        })
        .join('');
    }
    return text;
  });
  const [revealedIndices, setRevealedIndices] = useState<Set<number>>(new Set());
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const containerRef = useRef<HTMLSpanElement>(null);

  // Scrambling character set
  const availableChars = useMemo(() => {
    return useOriginalCharsOnly
      ? Array.from(new Set(text.replace(/\s/g, ''))).filter(Boolean)
      : characters.split('');
  }, [useOriginalCharsOnly, text, characters]);

  // Determine decryption reveal order indices
  const order = useMemo(() => {
    const len = text.length;
    const list: number[] = [];
    for (let i = 0; i < len; i++) {
      if (text[i] !== ' ') {
        list.push(i);
      }
    }

    if (revealDirection === 'end') {
      list.reverse();
    } else if (revealDirection === 'center') {
      const mid = Math.floor(list.length / 2);
      const centerOrder: number[] = [];
      let left = mid - 1;
      let right = mid;
      while (left >= 0 || right < list.length) {
        if (right < list.length) {
          centerOrder.push(list[right]);
          right++;
        }
        if (left >= 0) {
          centerOrder.push(list[left]);
          left--;
        }
      }
      return centerOrder;
    }
    return list;
  }, [text, revealDirection]);

  // Stable animation state to bypass closure batching bugs
  const animStateRef = useRef({
    iteration: 0,
    revealed: new Set<number>(),
    timer: null as any,
  });

  const startAnimation = () => {
    if (animStateRef.current.timer) {
      clearInterval(animStateRef.current.timer);
    }

    setIsAnimating(true);
    animStateRef.current.iteration = 0;
    animStateRef.current.revealed = new Set<number>();

    animStateRef.current.timer = setInterval(() => {
      const state = animStateRef.current;
      state.iteration++;

      if (sequential) {
        const charIndexToReveal = Math.floor(state.iteration / maxIterations);
        if (charIndexToReveal < order.length) {
          state.revealed.add(order[charIndexToReveal]);
        }
      } else {
        if (state.iteration >= maxIterations) {
          order.forEach((idx) => state.revealed.add(idx));
        }
      }

      const scrambled = text
        .split('')
        .map((char, index) => {
          if (char === ' ') return ' ';
          if (state.revealed.has(index)) return char;
          return availableChars[Math.floor(Math.random() * availableChars.length)];
        })
        .join('');

      setDisplayText(scrambled);
      setRevealedIndices(new Set(state.revealed));

      if (state.revealed.size >= order.length) {
        clearInterval(state.timer);
        state.timer = null;
        setIsAnimating(false);
        setDisplayText(text);
      }
    }, speed);
  };

  useEffect(() => {
    if (animateOn === 'mount') {
      startAnimation();
    } else if (animateOn === 'view') {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              startAnimation();
              if (triggerOnce) observer.disconnect();
            }
          });
        },
        { threshold: 0.1 }
      );
      if (containerRef.current) observer.observe(containerRef.current);
      return () => observer.disconnect();
    }

    return () => {
      if (animStateRef.current.timer) {
        clearInterval(animStateRef.current.timer);
      }
    };
  }, [text, animateOn]);

  const handleMouseEnter = () => {
    if (!isAnimating) {
      startAnimation();
    }
  };

  return (
    <span
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      className={`${parentClassName} pointer-events-auto select-none`}
      style={{ display: 'inline-block', cursor: 'pointer' }}
    >
      {displayText.split('').map((char, index) => {
        const isRevealed = revealedIndices.has(index) || char === ' ';
        return (
          <span
            key={index}
            className={isRevealed ? className : encryptedClassName || className}
          >
            {char}
          </span>
        );
      })}
      <span className="animate-blink ml-1 text-blue-500 font-bold select-none">|</span>
    </span>
  );
}
