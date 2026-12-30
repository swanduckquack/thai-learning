import React from 'react';
import { ChevronRight } from 'lucide-react';

interface ListGroupProps {
  title?: string;
  trailing?: React.ReactNode;
  glass?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const ListGroup: React.FC<ListGroupProps> = ({
  title,
  trailing,
  glass = false,
  children,
  className = '',
}) => {
  return (
    <section className={`space-y-2 ${className}`}>
      {(title || trailing) && (
        <div className="flex items-center justify-between px-3.5">
          {title && (
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
              {title}
            </h2>
          )}
          {trailing}
        </div>
      )}
      <div
        className={`ds-list rounded-[18px] overflow-hidden ${
          glass ? 'glass-surface' : 'ds-card'
        }`}
      >
        {children}
      </div>
    </section>
  );
};

interface ListRowProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  chevron?: boolean;
  onClick?: () => void;
  className?: string;
}

export const ListRow: React.FC<ListRowProps> = ({
  title,
  subtitle,
  leading,
  trailing,
  chevron = false,
  onClick,
  className = '',
}) => {
  const inner = (
    <>
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {leading && <div className="shrink-0">{leading}</div>}
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-medium leading-snug text-[var(--text)]">
            {title}
          </div>
          {subtitle && (
            <div className="mt-0.5 text-[13px] text-[var(--text-secondary)] leading-snug">
              {subtitle}
            </div>
          )}
        </div>
      </div>
      {(trailing || chevron) && (
        <div className="flex items-center gap-2 shrink-0">
          {trailing}
          {chevron && <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)]" />}
        </div>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`ios-row flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left cursor-pointer ${className}`}
      >
        {inner}
      </button>
    );
  }

  return (
    <div className={`flex w-full items-center justify-between gap-3 px-4 py-3 ${className}`}>
      {inner}
    </div>
  );
};
