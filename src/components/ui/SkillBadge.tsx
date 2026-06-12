import React from 'react';
import { motion } from 'framer-motion';

interface SkillBadgeProps {
  skill: string;
  delay?: number;
}

export const SkillBadge: React.FC<SkillBadgeProps> = ({ skill, delay = 0 }) => {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 20,
        delay: delay,
      }}
      whileHover={{
        scale: 1.1,
        boxShadow: '0 0 15px rgba(43, 204, 22, 0.6)',
        borderColor: 'rgba(43, 204, 22, 0.8)',
      }}
      className="px-4 py-1.5 rounded-full border border-green-500/30 bg-green-950/20 text-white font-mono text-xs cursor-default transition-all duration-300"
      style={{
        animation: `float-badge 2s ease-in-out infinite`,
        animationDelay: `${delay}s`,
      }}
    >
      {skill}
    </motion.div>
  );
};
export default SkillBadge;
