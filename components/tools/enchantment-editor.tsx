'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2, AlertTriangle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { enchantmentsForVersion, getEnchant } from '@/lib/commands/enchantments';
import type { EnchantmentEntry, GiveWarning } from '@/lib/commands/give';
import type { McVersion } from '@/lib/commands/minecraft-data';

const LEVEL_PRESETS = [1, 2, 3, 4, 5, 10, 50, 100, 255] as const;

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
export function toRoman(level: number): string {
  return level <= 10 ? ROMAN[level] : String(level);
}

interface EnchantmentEditorProps {
  enchantments: EnchantmentEntry[];
  item: string;
  version: McVersion;
  onChange: (next: EnchantmentEntry[]) => void;
  warnings: GiveWarning[];
}

export function EnchantmentEditor({
  enchantments,
  item,
  version,
  onChange,
  warnings,
}: EnchantmentEditorProps) {
  const available = useMemo(() => enchantmentsForVersion(version), [version]);
  const [mode, setMode] = useState<'vanilla' | 'custom'>('vanilla');
  const [search, setSearch] = useState('');

  const filtered = available.filter((e) =>
    e.label.toLowerCase().includes(search.trim().toLowerCase()) ||
    e.id.includes(search.trim().toLowerCase())
  );

  const addEnchantment = (id: string) => {
    const def = getEnchant(id);
    if (!def || enchantments.some((e) => e.id === def.id)) return;
    onChange([...enchantments, { id: def.id, level: def.maxLevel }]);
  };

  const setLevel = (id: string, level: number) => {
    onChange(
      enchantments.map((e) =>
        e.id === id ? { ...e, level: Math.min(255, Math.max(1, level)) } : e
      )
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="text-sm font-medium">Enchantments</span>
            </TooltipTrigger>
            <TooltipContent>
              {mode === 'vanilla'
                ? 'Vanilla Mode limits levels to what survival gameplay allows.'
                : 'Custom Mode allows any level from 1 to 255.'}
            </TooltipContent>
          </Tooltip>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-border p-1">
          {(['vanilla', 'custom'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors ${
                mode === m ? 'bg-primary/15 text-primary-light' : 'text-secondary hover:text-foreground'
              }`}
            >
              {m} mode
            </button>
          ))}
        </div>
      </div>

      {/* Added enchantments */}
      {enchantments.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-secondary">
          No enchantments yet. Add one below.
        </p>
      ) : (
        <div className="space-y-3">
          {enchantments.map((entry) => {
            const def = getEnchant(entry.id);
            const over = def ? entry.level > def.maxLevel : false;
            return (
              <div
                key={entry.id}
                className="space-y-2.5 rounded-lg border border-border bg-card-elevated p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{def?.label ?? entry.id}</p>
                    <p className="text-xs text-secondary">
                      Vanilla max: {def?.maxLevel ?? '?'} ({toRoman(def?.maxLevel ?? 0)})
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-secondary hover:text-destructive"
                    onClick={() => onChange(enchantments.filter((e) => e.id !== entry.id))}
                    aria-label={`Remove ${def?.label ?? entry.id}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <Slider
                    value={[entry.level]}
                    min={1}
                    max={mode === 'vanilla' ? Math.max(def?.maxLevel ?? 1, 1) : 255}
                    step={1}
                    onValueChange={([v]) => setLevel(entry.id, v)}
                    className="flex-1"
                  />
                  <span className={`w-16 text-right font-mono text-sm ${over ? 'text-warning' : 'text-foreground'}`}>
                    Lv {entry.level}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {LEVEL_PRESETS.map((p) => {
                    const disabled = mode === 'vanilla' && p > (def?.maxLevel ?? p);
                    return (
                      <button
                        key={p}
                        disabled={disabled}
                        onClick={() => setLevel(entry.id, p)}
                        className={`rounded border px-2 py-0.5 text-xs transition-colors ${
                          entry.level === p
                            ? 'border-primary bg-primary/15 text-primary-light'
                            : 'border-border text-secondary hover:border-primary/40 hover:text-foreground'
                        } ${disabled ? 'cursor-not-allowed opacity-40' : ''}`}
                      >
                        {p === 1 ? 'I' : p === 2 ? 'II' : p === 3 ? 'III' : p === 4 ? 'IV' : p === 5 ? 'V' : p}
                      </button>
                    );
                  })}
                  {mode === 'custom' && (
                    <Input
                      type="number"
                      min={1}
                      max={255}
                      value={entry.level}
                      onChange={(e) => setLevel(entry.id, Number(e.target.value) || 1)}
                      className="h-6 w-16 text-xs"
                      aria-label={`Custom level for ${def?.label}`}
                    />
                  )}
                </div>

                {over && (
                  <p className="flex items-start gap-1.5 text-xs text-warning">
                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                    Exceeds the vanilla maximum of {def?.maxLevel}. Allowed, but not survival-legitimate.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add enchantment */}
      <div className="space-y-2 rounded-lg border border-border p-3">
        <Label className="text-xs">Add enchantment</Label>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search enchantments…"
          className="h-8 text-sm"
        />
        <div className="max-h-44 space-y-0.5 overflow-y-auto">
          {filtered.length === 0 && (
            <p className="p-2 text-xs text-secondary">No matches.</p>
          )}
          {filtered.map((e) => {
            const already = enchantments.some((x) => x.id === e.id);
            return (
              <button
                key={e.id}
                disabled={already}
                onClick={() => addEnchantment(e.id)}
                className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-sm transition-colors ${
                  already
                    ? 'cursor-not-allowed text-secondary opacity-50'
                    : 'hover:bg-accent'
                }`}
              >
                <span>{e.label}</span>
                <span className="text-xs text-secondary">
                  max {toRoman(e.maxLevel)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Incompatibility warnings (non-blocking) */}
      {warnings.filter((w) => w.kind !== 'overlevel').map((w) => (
        <p
          key={w.message}
          className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs text-warning"
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {w.message}
        </p>
      ))}
    </div>
  );
}
