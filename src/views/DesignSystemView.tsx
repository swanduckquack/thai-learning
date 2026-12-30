import React, { useState } from 'react';
import { ArrowLeft, Check, Volume2 } from 'lucide-react';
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
  const [seg, setSeg] = useState<'a' | 'b' | 'c'>('a');
  const [sw1, setSw1] = useState(true);
  const [search, setSearch] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div className="mx-auto max-w-xl space-y-6 pb-8">
      <div className="flex items-center gap-3">
        <Button variant="icon" onClick={onBack} aria-label="Back">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-[22px] font-bold tracking-tight">UI</h1>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <GlassSurface intensity="default" className="h-20 p-4 flex items-end text-[12px] font-medium">
          Glass
        </GlassSurface>
        <GlassSurface intensity="strong" className="h-20 p-4 flex items-end text-[12px] font-medium">
          Strong
        </GlassSurface>
        <div className="ds-card h-20 p-4 flex items-end text-[12px] font-medium">Card</div>
      </div>

      <div className="ds-card flex flex-wrap items-center gap-2 p-4">
        <Button variant="primary" size="sm">Primary</Button>
        <Button variant="glass" size="sm">Glass</Button>
        <Button variant="secondary" size="sm">Secondary</Button>
        <Button variant="ghost" size="sm">Ghost</Button>
        <Button variant="danger" size="sm">Danger</Button>
        <Button variant="icon" aria-label="Audio">
          <Volume2 className="h-4 w-4" />
        </Button>
      </div>

      <SegmentedControl
        fullWidth
        glass
        value={seg}
        onChange={setSeg}
        options={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
          { value: 'c', label: 'C' },
        ]}
      />

      <ListGroup glass>
        <ListRow
          title="Search"
          trailing={<SearchField value={search} onChange={setSearch} placeholder="…" className="w-40" />}
        />
        <ListRow
          title="Switch"
          trailing={<Switch checked={sw1} onChange={setSw1} />}
        />
        <ListRow title="Sheet" chevron onClick={() => setSheetOpen(true)} />
      </ListGroup>

      <div className="grid grid-cols-5 gap-2">
        {(['mid', 'low', 'falling', 'high', 'rising'] as ThaiTone[]).map((tone) => (
          <div key={tone} className="ds-card py-3 text-center">
            <div className={`font-thai text-[20px] font-semibold ${TONE_META[tone].colorClass}`}>
              {TONE_META[tone].arrow}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <Badge variant="neutral">Tag</Badge>
        <Badge variant="accent">Accent</Badge>
        <Badge variant="glass">
          <Check className="h-3 w-3" />
        </Badge>
      </div>

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Sheet">
        <Button variant="primary" className="w-full" onClick={() => setSheetOpen(false)}>
          <Check className="h-4 w-4" />
        </Button>
      </Sheet>
    </div>
  );
};
