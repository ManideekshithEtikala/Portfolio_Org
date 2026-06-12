import { motion } from 'framer-motion';
import portfolioData from '../../config/portfolioData';
import ProjectCard from '../ui/ProjectCard';
import Shuffle from '../ui/Shuffle';

export function ProjectsSection() {
  return (
    <section
      id="projects"
      className="relative w-full min-h-screen flex items-center justify-center py-28 px-6 md:px-12 select-none"
    >
      <div className="w-full max-w-6xl space-y-8 relative z-10 text-center">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center"
        >
          <span className="font-mono text-xs text-green-300 tracking-[0.25em] uppercase block mb-1">
            Selected Work
          </span>
          <div className="relative pb-3">
            <Shuffle
              text="PROJECTS"
              shuffleDirection="left"
              duration={0.4}
              stagger={0.02}
              shuffleTimes={2}
              triggerOnce={false}
              className="font-display text-4xl md:text-5xl text-green-400 font-extrabold tracking-wider uppercase"
            />
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-[3px] bg-gradient-to-r from-green-500 to-emerald-500 rounded" />
          </div>
          <p className="font-body text-xs text-gray-400 tracking-wide mt-2">
            Things I've built &mdash; Click to view codebases
          </p>
        </motion.div>

        {/* Grid of Projects */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full pt-4">
          {portfolioData.projects.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ delay: idx * 0.1, duration: 0.6, ease: 'easeOut' }}
              className="h-full"
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProjectsSection;
