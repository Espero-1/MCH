'use client';

import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EditorCard } from '@/components/tools/editor-utils';
import { totalXpAtLevel, xpBetweenLevels } from '@/lib/survival/data';

export function XpCalculator() {
  const [from, setFrom] = useState('0');
  const [to, setTo] = useState('30');

  const { needed, fromTotal, toTotal, valid } = useMemo(() => {
    const f = parseInt(from, 10);
    const t = parseInt(to, 10);
    if (!Number.isFinite(f) || !Number.isFinite(t) || f < 0 || t < 0) {
      return { needed: null, fromTotal: null, toTotal: null, valid: false };
    }
    return {
      needed: xpBetweenLevels(f, t),
      fromTotal: totalXpAtLevel(f),
      toTotal: totalXpAtLevel(t),
      valid: true,
    };
  }, [from, to]);

  return (
    <div className="space-y-6">
      <EditorCard
        title="Level to XP"
        description="Java Edition formula: 2L+7 up to level 15, 5L−38 to 30, 9L−158 above."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="xp-from">Current level</Label>
            <Input id="xp-from" type="number" min={0} value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="xp-to">Target level</Label>
            <Input id="xp-to" type="number" min={0} value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>

        {valid && needed !== null ? (
          <div className="rounded-lg border border-border bg-[#0a0a0a] p-4">
            <p className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-secondary">
              <Sparkles className="h-3.5 w-3.5" /> XP needed
            </p>
            <p className="mt-1 font-mono text-2xl text-primary-light">
              {needed.toLocaleString()} XP
            </p>
            <p className="mt-2 text-sm text-secondary">
              Level {from} holds {(fromTotal ?? 0).toLocaleString()} XP total; level {to} holds{' '}
              {(toTotal ?? 0).toLocaleString()} XP.
            </p>
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-border p-4 text-sm text-secondary">
            Enter two non-negative levels to see the XP between them.
          </p>
        )}
      </EditorCard>

      <EditorCard title="Reference points">
        <ul className="space-y-1 text-sm text-secondary">
          <li>Level 16 needs 352 XP in total — first enchanting-friendly milestone.</li>
          <li>Level 30 (best enchanting table offers) needs 1,395 XP.</li>
          <li>Level 30 → 31 alone costs 112 XP; the curve keeps steepening after.</li>
        </ul>
      </EditorCard>
    </div>
  );
}
