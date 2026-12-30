import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { springs } from './motion';

export type ButtonVariant = 'primary' | 'secondary' | 'glass' | 'ghost' | 'danger' | 'icon';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-[var(--accent)] text-[var(--accent-text)] hover:bg-[var(--accent-hover)]',
  secondary: 'bg-[var(--surface-secondary)] text-[var(--text)] hover:opacity-85',
  glass: 'glass-pill text-[var(--text)] hover:opacity-95',
  ghost: 'bg-transparent text-[var(--accent)] hover:bg-[var(--surface-hover)]',
  danger: 'bg-transparent text-red-500 hover:bg-red-500/10',
  icon: 'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-[13px] rounded-[10px]',
  md: 'px-4 py-2.5 text-[14px] rounded-[12px]',
  lg: 'px-5 py-3 text-[15px] rounded-[14px]',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const paddingClass = variant === 'icon' ? 'p-2 rounded-[10px]' : sizeStyles[size];

  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      transition={springs.press}
      className={`inline-flex items-center justify-center gap-1.5 font-semibold cursor-pointer disabled:opacity-40 disabled:pointer-events-none transition-colors ${variantStyles[variant]} ${paddingClass} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};
