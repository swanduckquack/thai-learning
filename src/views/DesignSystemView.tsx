import React, { useState } from 'react';
import { ArrowLeft, Check, Sparkles, Volume2 } from 'lucide-react';
import {
  Badge,
  Button,
  GlassSurface,
  ListGroup,
  ListRow,
  SearchField,
  SegmentedControl,
  Sheet,
  Switch,
} from '../ui';
import { TONE_META } from '../lib/thaiToneEngine';
import type { ThaiTone } from '../types/app';

interface DesignSystemViewProps {
  onBack: () => void;
}

export const DesignSystemView: React.FC<DesignSystemViewProps> = ({ onBack }) => {
  const [seg, setSeg] = useState<'glass' | 'solid' | 'motion'>('glass');
  const [sw1, setSw1] = useState(true);
  const [sw2, setSw2] = useState(false);
  const [search, setSearch] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div className="mx-auto max-w-2xl space-y-8 pb-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-2 inline-flex items-center gap-1 text-[13px] font-medium text-[var(--accent)] cursor-pointer hover:opacity-75 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to app
          </button>
          <h1 className="text-[32px] font-bold tracking-tight">Design System</h1>
          <p className="mt-0.5 text-[14px] text-[var(--text-secondary)]">
            Liquid Glass primitives · spring motion · semantic tokens
          </p>
        </div>
        <Badge variant="accent">v1.0</Badge>
      </div>

      {/* Surfaces */}
      <section className="space-y-3">
        <h2 className="px-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
          Surfaces
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <GlassSurface intensity="default" className="p-5 space-y-1">
            <div className="text-[14px] font-semibold">Glass</div>
            <div className="text-[12px] text-[var(--text-secondary)]">blur 22px · specular edge</div>
          </GlassSurface>
          <GlassSurface intensity="strong" className="p-5 space-y-1">
            <div className="text-[14px] font-semibold">Glass Strong</div>
            <div className="text-[12px] text-[var(--text-secondary)]">blur 28px · sheets &amp; bars</div>
          </GlassSurface>
          <div className="ds-card p-5 space-y-1">
            <div className="text-[14px] font-semibold">Elevated</div>
            <div className="text-[12px] text-[var(--text-secondary)]">opaque · content cards</div>
          </div>
        </div>
      </section>

      {/* Buttons */}
      <section className="space-y-3">
        <h2 className="px-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
          Buttons
        </h2>
        <div className="ds-card flex flex-wrap items-center gap-2.5 p-5">
          <Button variant="primary">Primary</Button>
          <Button variant="glass">Glass</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="icon" aria-label="Audio">
            <Volume2 className="h-4 w-4" />
          </Button>
        </div>
      </section>

      {/* Segmented Control */}
      <section className="space-y-3">
        <h2 className="px-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
          Segmented Control
        </h2>
        <div className="ds-card flex flex-col gap-3 p-5">
          <SegmentedControl
            glass
            value={seg}
            onChange={setSeg}
            options={[
              { value: 'glass', label: 'Glass' },
              { value: 'solid', label: 'Solid' },
              { value: 'motion', label: 'Motion' },
            ]}
          />
          <SegmentedControl
            fullWidth
            value={seg}
            onChange={setSeg}
            options={[
              { value: 'glass', label: 'Glass' },
              { value: 'solid', label: 'Solid' },
              { value: 'motion', label: 'Motion' },
            ]}
          />
        </div>
      </section>

      {/* Inputs & Switches */}
      <ListGroup title="Controls" glass>
        <ListRow
          title="Search field"
          subtitle={search ? `Query: ${search}` : 'Try typing'}
          trailing={
            <SearchField
              value={search}
              onChange={setSearch}
              placeholder="Filter…"
              className="w-44"
            />
          }
        />
        <ListRow
          title="Spring switch"
          subtitle="layout physics"
          trailing={<Switch checked={sw1} onChange={setSw1} label="Spring switch" />}
        />
        <ListRow
          title="Secondary toggle"
          trailing={<Switch checked={sw2} onChange={setSw2} label="Secondary toggle" />}
        />
        <ListRow
          title="Glass sheet"
          subtitle="Spring entrance & backdrop blur"
          chevron
          onClick={() => setSheetOpen(true)}
        />
      </ListGroup>

      {/* Semantic Thai Tone Palette */}
      <section className="space-y-3">
        <h2 className="px-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
          Thai Tone Tokens
        </h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {(['mid', 'low', 'falling', 'high', 'rising'] as ThaiTone[]).map((tone) => {
            const meta = TONE_META[tone];
            return (
              <div key={tone} className="ds-card p-3.5 text-center space-y-1">
                <div className={`font-thai text-[22px] font-semibold ${meta.colorClass}`}>
                  {meta.arrow}
                </div>
                <div className={`text-[12px] font-semibold ${meta.colorClass}`}>
                  {meta.label}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Badges */}
      <section className="space-y-3">
        <h2 className="px-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
          Badges
        </h2>
        <div className="ds-card flex flex-wrap items-center gap-2 p-5">
          <Badge variant="neutral">Neutral</Badge>
          <Badge variant="accent">
            <Sparkles className="h-3 w-3" /> Accent
          </Badge>
          <Badge variant="glass">
            <Check className="h-3 w-3" /> Glass
          </Badge>
        </div>
      </section>

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Glass Sheet">
        <div className="space-y-4">
          <p className="text-[14px] text-[var(--text-secondary)]">
            Translucent modal layer with spring physics, specular top edge, and Escape-to-close support.
          </p>
          <Button variant="primary" className="w-full" onClick={() => setSheetOpen(false)}>
            Close
          </Button>
        </div>
      </Sheet>
    </div>
  );
};
