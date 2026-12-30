import React from 'react';

interface BadgeProps {
  variant?: 'neutral' | 'accent' | 'glass';
  children: React.ReactNode;
  className?: string;
}

const styles = {
  neutral: 'bg-[var(--surface-secondary)] text-[var(--text-secondary)]',
  accent: 'bg-[var(--accent-soft)] text-[var(--accent)]',
  glass: 'glass-pill text-[var(--text)]',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  children,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-tight ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
