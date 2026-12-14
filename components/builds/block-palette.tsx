'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  BLOCK_CATEGORIES,
  getBlockDef,
  searchBlocks,
  type BlockCategory,
} from '@/lib/builds/model';
import { cn } from '@/lib/utils';

interface PaletteProps {
  activeBlock: string;
  onSelect: (block: string) => void;
}

export function BlockPalette({ activeBlock, onSelect }: PaletteProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<BlockCategory | 'All'>('All');

  const results = useMemo(() => {
    const found = searchBlocks(search);
    return category === 'All' ? found : found.filter((b) => b.category === category);
  }, [search, category]);

  const active = getBlockDef(activeBlock);

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search blocks…"
          className="pl-9"
        />
      </div>

      <div className="flex flex-wrap gap-1">
        {(['All', ...BLOCK_CATEGORIES] as const).map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c as BlockCategory | 'All')}
            className={cn(
              'rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors',
              category === c
                ? 'border-primary bg-primary/15 text-primary-light'
                : 'border-border text-secondary hover:border-primary/40 hover:text-foreground'
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-4 content-start gap-1.5 overflow-y-auto pr-1">
        {results.map((b) => (
          <button
            key={b.id}
            onClick={() => onSelect(b.id)}
            title={`${b.label} (${b.id})`}
            className={cn(
              'group relative aspect-square rounded-lg border-2 transition-all',
              activeBlock === b.id
                ? 'border-primary ring-2 ring-primary/30'
                : 'border-transparent hover:border-border'
            )}
            style={{ backgroundColor: b.color }}
            aria-label={b.label}
          >
            <span className="pointer-events-none absolute inset-x-0 bottom-0 truncate rounded-b-md bg-black/60 px-1 text-[8px] text-white opacity-0 transition-opacity group-hover:opacity-100">
              {b.label}
            </span>
          </button>
        ))}
        {results.length === 0 && (
          <p className="col-span-4 py-8 text-center text-xs text-secondary">
            No blocks match “{search}”.
          </p>
        )}
      </div>

      <div className="rounded-lg border border-border bg-card-elevated p-2.5">
        <div className="flex items-center gap-2">
          <span
            className="h-7 w-7 shrink-0 rounded-md border border-white/10"
            style={{ backgroundColor: active.color }}
          />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold">{active.label}</p>
            <p className="truncate text-[10px] text-secondary">{active.category}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
