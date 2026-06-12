import { motion } from 'framer-motion';
import portfolioData from '../../config/portfolioData';
import { NeonButton } from '../ui/NeonButton';
import { sounds } from '../../lib/sounds';
import Shuffle from '../ui/Shuffle';

export function ResumeSection() {
  const { name, title, skills, workExperience, resumeUrl, email, phone, education } = portfolioData;

  return (
    <section
      id="resume"
      className="relative w-full min-h-screen flex flex-col justify-center items-center py-28 px-6 select-none"
    >
      <div className="w-full max-w-2xl flex flex-col items-center space-y-6 relative z-10 text-center">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.5 }}
        >
          <span className="font-mono text-xs text-green-400 tracking-[0.25em] uppercase block mb-1">
            Credentials Overview
          </span>
          <Shuffle
            text="RESUME"
            shuffleDirection="up"
            duration={0.4}
            stagger={0.02}
            shuffleTimes={2}
            triggerOnce={false}
            className="font-display text-4xl md:text-5xl text-green-400 font-extrabold tracking-wider uppercase"
          />
        </motion.div>

        {/* 3D Paper Drop Resume Sheet (reverted to white PDF print look) */}
        <motion.div
          initial={{ y: 80, rotateZ: -3, opacity: 0 }}
          whileInView={{ y: 0, rotateZ: 0, opacity: 1 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{
            type: 'spring',
            stiffness: 65,
            damping: 14,
            mass: 1.1,
          }}
          onMouseEnter={() => sounds.playHover()}
          className="w-full max-w-[500px] aspect-[1/1.41] bg-[#F9F7F1] text-gray-900 rounded-[2px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.85),0_0_40px_rgba(43,204,22,0.1)] p-8 flex flex-col justify-between text-left overflow-hidden select-text border border-white/10 pointer-events-auto"
        >
          {/* Resume Header */}
          <div className="border-b border-gray-300 pb-3">
            <h3 className="font-display text-3xl font-extrabold tracking-wide text-gray-900 uppercase">
              {name}
            </h3>
            <p className="font-body text-xs font-bold text-green-700 tracking-wider uppercase mt-0.5">
              {title}
            </p>
            <p className="font-mono text-[9px] text-gray-500 mt-1">
              {email} &bull; {phone}
            </p>
          </div>

          {/* Experience section */}
          <div className="space-y-3 mt-4">
            <h4 className="font-display text-xs font-black tracking-widest text-gray-400 uppercase border-b border-gray-200 pb-0.5">
              Professional Experience
            </h4>
            {workExperience.slice(0, 2).map((exp) => (
              <div key={exp.id} className="space-y-1">
                <div className="flex justify-between items-baseline">
                  <span className="font-body text-xs font-extrabold text-gray-800">{exp.company}</span>
                  <span className="font-mono text-[9px] text-gray-500">{exp.period}</span>
                </div>
                <p className="font-body text-[10px] font-bold text-green-800 mt-0.5">{exp.role}</p>
                <p className="font-body text-[10px] text-gray-600 leading-normal pl-2 border-l border-gray-300">
                  {exp.description}
                </p>
              </div>
            ))}
          </div>

          {/* Skills section */}
          <div className="space-y-2 mt-4">
            <h4 className="font-display text-xs font-black tracking-widest text-gray-400 uppercase border-b border-gray-200 pb-0.5">
              Core Capabilities
            </h4>
            <p className="font-mono text-[10px] text-gray-700 leading-relaxed">
              {skills.join(' | ')}
            </p>
          </div>

          {/* Education section */}
          <div className="space-y-1 mt-4 border-t border-gray-200 pt-3">
            <h4 className="font-display text-xs font-black tracking-widest text-gray-400 uppercase">
              Education
            </h4>
            <div className="flex justify-between items-baseline">
              <span className="font-body text-[10px] font-bold text-gray-800">{education.school}</span>
              <span className="font-mono text-[9px] text-gray-500">{education.period}</span>
            </div>
            <p className="font-body text-[9px] text-gray-600">{education.degree}</p>
            <p className="font-mono text-[8px] text-gray-500 mt-0.5">Concentration: {education.concentration}</p>
          </div>

          {/* Honors & Certifications */}
          <div className="space-y-1 mt-4 border-t border-gray-200 pt-3">
            <h4 className="font-display text-xs font-black tracking-widest text-gray-400 uppercase">
              Honors & Certifications
            </h4>
            <p className="font-body text-[9px] text-gray-700 leading-normal">
              🏆 1st Prize Winner at Promethean Dev Event &bull; Yutki Hackathon Competitor (EcoVoyage Dev)
            </p>
            <p className="font-mono text-[8px] text-gray-500 mt-0.5">
              Certifications: Claude Code by Anthropic, JavaScript, SQL, Java
            </p>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: false }}
          transition={{ delay: 0.2 }}
          className="flex items-center space-x-4 pt-2 pointer-events-auto"
        >
          <NeonButton
            href={resumeUrl}
            variant="primary"
            size="md"
          >
            View Full Resume
          </NeonButton>
          <NeonButton
            href={resumeUrl}
            download="resume-manideekshith-ai-engineer.pdf"
            variant="secondary"
            size="md"
          >
            Download PDF
          </NeonButton>
        </motion.div>
      </div>
    </section>
  );
}

export default ResumeSection;
