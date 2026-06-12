import { motion } from 'framer-motion';
import { NeonButton } from '../ui/NeonButton';
import { sounds } from '../../lib/sounds';
import Shuffle from '../ui/Shuffle';

export function FarewellSection() {
  const handleProjectsScroll = () => {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleContactScroll = () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="farewell"
      className="relative w-full min-h-screen flex items-center justify-center py-28 px-6 select-none"
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        onMouseEnter={() => sounds.playHover()}
        style={{
          padding: '48px 64px',
          maxWidth: '640px',
          margin: '0 auto',
          textAlign: 'center',
        }}
        className="flex flex-col items-center space-y-6 relative z-10 pointer-events-auto cyber-card"
      >
        {/* Title */}
        <Shuffle
          text="Thanks for scrolling through my world."
          shuffleDirection="right"
          duration={0.5}
          stagger={0.02}
          shuffleTimes={2}
          triggerOnce={false}
          className="uppercase font-bold font-display"
          style={{
            fontSize: '48px',
            color: '#2bcc16',
            letterSpacing: '3px',
            margin: 0,
            lineHeight: 1.1,
            textAlign: 'center',
          }}
        />

        {/* Subtitle */}
        <p
          style={{
            fontFamily: '"DM Sans", Helvetica, Arial, sans-serif',
            fontSize: '22px',
            color: '#ffffff',
            margin: '16px 0 0 0',
            lineHeight: 1.4,
          }}
        >
          Let's build something amazing. 🚀
        </p>

        {/* CTA Buttons */}
        <div className="flex items-center justify-center space-x-4 pt-4 pointer-events-auto">
          <NeonButton
            onClick={handleProjectsScroll}
            variant="primary"
            size="md"
          >
            View My Work
          </NeonButton>
          <NeonButton
            onClick={handleContactScroll}
            variant="secondary"
            size="md"
          >
            Get In Touch
          </NeonButton>
        </div>
      </motion.div>
    </section>
  );
}

export default FarewellSection;
