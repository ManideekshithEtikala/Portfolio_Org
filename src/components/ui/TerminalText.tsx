import { useEffect, useState } from 'react';

interface TerminalTextProps {
  text: string;
  speed?: number;
  onComplete?: () => void;
  className?: string;
}

export function TerminalText({
  text,
  speed = 40,
  onComplete,
  className = '',
}: TerminalTextProps) {
  const [displayed, setDisplayed] = useState('');
  const [showCursor, setShowCursor] = useState(true);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    // Reset states if text changes
    setDisplayed('');
    setIsComplete(false);
    setShowCursor(true);
    
    if (!text) return;

    let index = 0;
    const interval = setInterval(() => {
      setDisplayed((prev) => prev + text.charAt(index));
      index++;
      if (index >= text.length) {
        clearInterval(interval);
        setIsComplete(true);
        if (onComplete) {
          onComplete();
        }
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed, onComplete]);

  // Cursor blinking 3 times after completion, then disappearing
  useEffect(() => {
    if (!isComplete) return;

    let blinkCount = 0;
    const cursorInterval = setInterval(() => {
      setShowCursor((prev) => !prev);
      blinkCount++;
      // 6 toggles = 3 blinks (on/off)
      if (blinkCount >= 6) {
        clearInterval(cursorInterval);
        setShowCursor(false);
      }
    }, 400);

    return () => clearInterval(cursorInterval);
  }, [isComplete]);

  return (
    <span className={className}>
      {displayed}
      {(showCursor || !isComplete) && (
        <span className="inline-block w-1.5 h-4 bg-blue-400 ml-1 animate-pulse align-middle">█</span>
      )}
    </span>
  );
}
export default TerminalText;
