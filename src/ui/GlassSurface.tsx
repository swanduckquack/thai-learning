import React from 'react';

interface GlassSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  intensity?: 'default' | 'strong' | 'pill';
  radius?: 'md' | 'lg' | 'xl' | 'full';
}

const radiusClass = {
  md: 'rounded-[14px]',
  lg: 'rounded-[18px]',
  xl: 'rounded-[24px]',
  full: 'rounded-full',
};

export const GlassSurface: React.FC<GlassSurfaceProps> = ({
  intensity = 'default',
  radius = 'lg',
  className = '',
  children,
  ...props
}) => {
  const surfaceClass =
    intensity === 'strong'
      ? 'glass-surface-strong'
      : intensity === 'pill'
      ? 'glass-pill'
      : 'glass-surface';

  return (
    <div className={`${surfaceClass} ${radiusClass[radius]} ${className}`} {...props}>
      {children}
    </div>
  );
};
