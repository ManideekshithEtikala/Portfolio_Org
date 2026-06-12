import React from 'react';
import { cn } from '../../lib/utils';
import { sounds } from '../../lib/sounds';

interface NeonButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  download?: string;
}

export const NeonButton: React.FC<NeonButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  href,
  download,
  className,
  ...props
}) => {
  const baseStyle = 'inline-flex items-center justify-center font-mono tracking-wider uppercase transition-all duration-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500/40 active:scale-95 cursor-pointer';

  const variantStyles = {
    primary: 'bg-gradient-to-r from-green-950/80 to-green-600 text-white border border-green-500/35 hover:shadow-[0_0_20px_rgba(43,204,22,0.6)] hover:scale-[1.03]',
    secondary: 'bg-transparent text-green-400 border border-green-500/50 hover:bg-green-500/10 hover:shadow-[0_0_20px_rgba(43,204,22,0.5)] hover:scale-[1.03]',
    ghost: 'bg-transparent text-gray-500 hover:text-green-300 border border-transparent hover:bg-green-500/5',
  };

  const sizeStyles = {
    sm: 'px-4 py-1.5 text-xs',
    md: 'px-6 py-2.5 text-sm',
    lg: 'px-8 py-3.5 text-base',
  };

  const content = <span className="relative z-10">{children}</span>;

  const handleMouseEnter = () => {
    sounds.playHover();
  };

  const handleClick = () => {
    sounds.playClick();
  };

  if (href) {
    return (
      <a
        href={href}
        download={download}
        className={cn(baseStyle, variantStyles[variant], sizeStyles[size], className)}
        target={href.startsWith('http') ? '_blank' : undefined}
        rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
        onMouseEnter={handleMouseEnter}
        onClick={handleClick}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      className={cn(baseStyle, variantStyles[variant], sizeStyles[size], className)}
      onMouseEnter={handleMouseEnter}
      onClick={handleClick}
      {...props}
    >
      {content}
    </button>
  );
};
