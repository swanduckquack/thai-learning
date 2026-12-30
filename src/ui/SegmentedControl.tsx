import { useId } from 'react';
import { motion } from 'framer-motion';
import { springs } from './motion';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  glass?: boolean;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  fullWidth = false,
  glass = false,
  className = '',
}: SegmentedControlProps<T>) {
  const layoutId = useId();

  return (
    <div
      className={`inline-flex items-center p-[3px] rounded-full ${
        glass ? 'glass-pill' : 'bg-[var(--surface-secondary)]'
      } ${fullWidth ? 'w-full' : ''} ${className}`}
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`relative z-0 whitespace-nowrap rounded-full font-medium cursor-pointer transition-colors ${
              fullWidth ? 'flex-1' : ''
            } ${size === 'sm' ? 'px-3 py-1 text-[12px]' : 'px-3.5 py-1.5 text-[13px]'} ${
              active ? 'text-[var(--text)]' : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={springs.snappy}
                className="absolute inset-0 -z-10 rounded-full bg-[var(--surface)]"
                style={{
                  boxShadow:
                    '0 1px 4px rgba(0,0,0,0.12), inset 0 0.5px 0 rgba(255,255,255,0.45)',
                }}
              />
            )}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
