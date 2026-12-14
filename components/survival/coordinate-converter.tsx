'use client';

import { useState } from 'react';
import { ArrowRightLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EditorCard } from '@/components/tools/editor-utils';
import { toNether, toOverworld, type Coords } from '@/lib/survival/data';

type Direction = 'overworld-to-nether' | 'nether-to-overworld';

export function CoordinateConverter() {
  const [direction, setDirection] = useState<Direction>('overworld-to-nether');
  const [x, setX] = useState('0');
  const [y, setY] = useState('64');
  const [z, setZ] = useState('0');

  const parse = (s: string): number | null => {
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  };

  const px = parse(x);
  const py = parse(y);
  const pz = parse(z);
  const valid = px !== null && py !== null && pz !== null;

  const result: Coords | null = valid
    ? direction === 'overworld-to-nether'
      ? toNether({ x: px!, y: py!, z: pz! })
      : toOverworld({ x: px!, y: py!, z: pz! })
    : null;

  const fromLabel = direction === 'overworld-to-nether' ? 'Overworld' : 'Nether';
  const toLabel = direction === 'overworld-to-nether' ? 'Nether' : 'Overworld';

  return (
    <EditorCard
      title="Coordinate converter"
      description="The Nether compresses horizontal distance 8:1. Y stays unchanged."
    >
      <div className="flex gap-2">
        <Button
          variant={direction === 'overworld-to-nether' ? 'default' : 'outline'}
          onClick={() => setDirection('overworld-to-nether')}
          className="flex-1 gap-1.5 border-border"
        >
          <ArrowRightLeft className="h-4 w-4" /> Overworld → Nether
        </Button>
        <Button
          variant={direction === 'nether-to-overworld' ? 'default' : 'outline'}
          onClick={() => setDirection('nether-to-overworld')}
          className="flex-1 gap-1.5 border-border"
        >
          <ArrowRightLeft className="h-4 w-4" /> Nether → Overworld
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {(
          [
            ['X', x, setX],
            ['Y', y, setY],
            ['Z', z, setZ],
          ] as const
        ).map(([axis, val, set]) => (
          <div key={axis} className="space-y-2">
            <Label htmlFor={`coord-${axis}`}>{axis}</Label>
            <Input
              id={`coord-${axis}`}
              type="number"
              value={val}
              onChange={(e) => set(e.target.value)}
            />
          </div>
        ))}
      </div>

      {valid && result ? (
        <div className="rounded-lg border border-border bg-[#0a0a0a] p-4">
          <p className="text-xs uppercase tracking-wide text-secondary">
            {fromLabel} → {toLabel}
          </p>
          <p className="mt-1 font-mono text-lg text-primary-light">
            {result.x} {result.y} {result.z}
          </p>
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border p-4 text-sm text-secondary">
          Enter numeric coordinates to convert.
        </p>
      )}
      <p className="text-xs text-secondary">
        Nether coordinates are floored to whole blocks, matching how portals link in game.
      </p>
    </EditorCard>
  );
}
