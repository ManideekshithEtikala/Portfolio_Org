import React from 'react';
import portfolioData from '../../config/portfolioData';
import { sounds } from '../../lib/sounds';

interface ContactLinksProps {
  layout?: 'vertical' | 'horizontal';
}

export const ContactLinks: React.FC<ContactLinksProps> = ({ layout = 'horizontal' }) => {
  const { email, social, phone } = portfolioData;

  const links = [
    { label: 'Email', value: email, url: `mailto:${email}`, emoji: '✉️' },
    { label: 'Phone', value: phone, url: `tel:${phone.replace(/\s+/g, '')}`, emoji: '📞' },
    { label: 'LinkedIn', value: social.linkedin.split('/').pop() || 'linkedin', url: social.linkedin, emoji: '🔗' },
    { label: 'GitHub', value: social.github.split('/').pop() || 'github', url: social.github, emoji: '💻' },
  ];

  return (
    <div
      className={`flex ${
        layout === 'vertical' ? 'flex-col space-y-4 items-start' : 'flex-row space-x-6 items-center flex-wrap gap-y-4'
      }`}
    >
      {links.map((link) => (
        <a
          key={link.label}
          href={link.url}
          target={link.label !== 'Email' ? '_blank' : undefined}
          rel={link.label !== 'Email' ? 'noopener noreferrer' : undefined}
          onMouseEnter={() => sounds.playHover()}
          onClick={() => sounds.playClick()}
          className="flex items-center space-x-2 font-mono text-sm text-gray-400 hover:text-green-400 hover:translate-x-1 hover:shadow-neon-cyan transition-all duration-300"
        >
          <span className="text-lg">{link.emoji}</span>
          <span className="font-bold tracking-wider">{link.label}:</span>
          <span className="text-xs text-gray-500 hover:text-green-300">{link.value}</span>
        </a>
      ))}
    </div>
  );
};
export default ContactLinks;
