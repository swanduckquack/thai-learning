import React from 'react';
import { motion } from 'framer-motion';
import { springs } from './motion';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  label,
  disabled = false,
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[28px] w-[48px] shrink-0 items-center rounded-full p-[2px] cursor-pointer transition-colors duration-200 disabled:opacity-40 ${
        checked ? 'bg-[var(--accent)]' : 'bg-[var(--surface-secondary)]'
      }`}
    >
      <motion.span
        layout
        transition={springs.snappy}
        className={`h-[24px] w-[24px] rounded-full bg-white ${
          checked ? 'ml-auto' : 'mr-auto'
        }`}
        style={{
          boxShadow: '0 2px 6px rgba(0, 0, 0, 0.18), 0 0.5px 1px rgba(0, 0, 0, 0.08)',
        }}
      />
    </button>
  );
};
