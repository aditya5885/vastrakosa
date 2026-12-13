import React from 'react';

interface LogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
  iconClassName?: string;
  titleClassName?: string;
  taglineClassName?: string;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  className = '',
}) => {
  const sizeClass =
    size === 'sm' ? 'h-14 w-auto' : size === 'lg' ? 'h-20 w-auto' : 'h-16 w-auto';

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/vastrakosalogo.png"
        alt="Vastrakosa"
        className={`flex-shrink-0 rounded-xl object-contain transition-transform duration-300 hover:scale-105 ${sizeClass}`}
      />
    </div>
  );
};

export default Logo;
