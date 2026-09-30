import React, { useRef, useState } from 'react';
import { Project } from '../../config/portfolioData';
import { NeonButton } from './NeonButton';
import { sounds } from '../../lib/sounds';
import { requestServerAnimation } from '../three/HackerRoom';

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tiltStyle, setTiltStyle] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
  const [sent, setSent] = useState(false);
  const sentTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fire the 3D room's server-request animation + show feedack on the card
  const triggerRequest = () => {
    requestServerAnimation(project.id, project.title);
    setSent(true);
    if (sentTimer.current) clearTimeout(sentTimer.current);
    sentTimer.current = setTimeout(() => setSent(false), 2600);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    
    // Position of cursor relative to element
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Normalize cursor position from -0.5 to 0.5
    const normX = x / rect.width - 0.5;
    const normY = y / rect.height - 0.5;

    // Calculate rotation angle (max 10 degrees)
    const rotateX = -normY * 12;
    const rotateY = normX * 12;

    setTiltStyle(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`);
  };

  const handleMouseLeave = () => {
    setTiltStyle('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={() => sounds.playHover()}
      onClick={triggerRequest}
      style={{
        transform: tiltStyle,
        transition: 'transform 0.15s ease-out, border-color 0.3s ease, box-shadow 0.3s ease',
      }}
      className="relative flex flex-col h-full overflow-hidden text-left pointer-events-auto cyber-card-static cursor-pointer"
    >
      {/* "signal sent" flash when the room's servers are pinged */}
      <div
        className={`absolute top-2 right-2 z-10 px-2 py-0.5 rounded font-mono text-[9px] tracking-widest uppercase transition-all duration-300 ${
          sent
            ? 'opacity-100 bg-green-500/20 text-green-300 border border-green-400/50'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        ▲ request sent
      </div>
      {/* Gradient thumbnail area */}
      <div className="relative w-full h-[140px] bg-gradient-to-br from-green-950/40 to-black flex items-center justify-center p-4 border-b border-green-500/10">
        <div className="text-center">
          <div className="font-display text-4xl text-green-500/50 tracking-wider font-bold select-none">
            {project.imagePlaceholder.toUpperCase()}
          </div>
          <div className="text-[10px] font-mono text-gray-400 mt-1 uppercase tracking-widest">
            {project.subtitle}
          </div>
        </div>
      </div>

      {/* Info Content */}
      <div className="flex flex-col flex-grow p-5 space-y-4">
        <div>
          <h3 className="font-display text-2xl text-green-400 tracking-wide font-bold">
            {project.title}
          </h3>
          <p className="font-mono text-xs text-white leading-relaxed mt-2 min-h-[60px]">
            {project.description}
          </p>
        </div>

        {/* Tech tags */}
        <div className="flex flex-wrap gap-1.5 mt-auto">
          {project.tech.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded text-[10px] font-mono text-green-300 border border-green-500/25 bg-green-950/20"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* View Project Button */}
        <div className="flex items-center justify-between pt-2 border-t border-green-950/50">
          <NeonButton
            href={project.githubUrl}
            variant="secondary"
            size="sm"
            className="w-full text-center"
          >
            Code Repository →
          </NeonButton>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-4 text-xs font-mono text-gray-400 hover:text-green-400 transition-colors duration-200 whitespace-nowrap"
            >
              Live Demo
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
export default ProjectCard;
