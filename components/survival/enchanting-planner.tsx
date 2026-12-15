'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Anvil, TriangleAlert, Info } from 'lucide-react';
import { enchantmentsForVersion, getEnchant, itemCategory, type EnchantDef } from '@/lib/commands/enchantments';
import { planAnvil, TOO_EXPENSIVE_LEVELS, type BookInput } from '@/lib/survival/anvil';
import { xpBetweenLevels } from '@/lib/survival/data';

const VERSION = '1.21.4' as const;

const ITEMS = [
  'diamond_sword',
  'netherite_sword',
  'diamond_pickaxe',
  'diamond_axe',
  'diamond_shovel',
  'diamond_hoe',
  'bow',
  'crossbow',
  'trident',
  'mace',
  'fishing_rod',
  'diamond_helmet',
  'diamond_chestplate',
  'diamond_leggings',
  'diamond_boots',
  'turtle_helmet',
];

function roman(level: number): string {
  return ['I', 'II', 'III', 'IV', 'V'][level - 1] ?? String(level);
}

function fits(def: EnchantDef, item: string): boolean {
  const cat = itemCategory(item);
  if (cat === 'unknown') return true;
  return def.categories.includes(cat as never) || def.categories.includes('any');
}

interface EnchantPickerProps {
  item: string;
  title: string;
  hint: string;
  selected: BookInput[];
  onChange: (next: BookInput[]) => void;
}

function EnchantPicker({ item, title, hint, selected, onChange }: EnchantPickerProps) {
  const [search, setSearch] = useState('');
  const available = enchantmentsForVersion(VERSION).filter((d) => fits(d, item));
  const visible = available.filter((d) => d.label.toLowerCase().includes(search.toLowerCase()));

  const toggle = (def: EnchantDef) => {
    if (selected.some((b) => b.id === def.id)) {
      onChange(selected.filter((b) => b.id !== def.id));
    } else {
      onChange([...selected, { id: def.id, level: def.maxLevel }]);
    }
  };

  const setLevel = (id: string, level: number) => {
    onChange(selected.map((b) => (b.id === id ? { ...b, level } : b)));
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{hint}</p>
        <Input
          placeholder="Search enchantments…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mt-2"
        />
      </CardHeader>
      <CardContent className="grid max-h-80 gap-1 overflow-y-auto sm:grid-cols-2">
        {visible.map((def) => {
          const picked = selected.find((b) => b.id === def.id);
          return (
            <div key={def.id} className="rounded-md border p-2">
              <label className="flex items-center gap-2 text-sm font-medium">
                <Checkbox checked={!!picked} onCheckedChange={() => toggle(def)} />
                {def.label}
              </label>
              {picked && def.maxLevel > 1 && (
                <div className="mt-2 flex items-center gap-3 pl-6">
                  <Slider
                    min={1}
                    max={def.maxLevel}
                    step={1}
                    value={[picked.level]}
                    onValueChange={([v]) => setLevel(def.id, v)}
                    className="flex-1"
                  />
                  <span className="w-10 text-right text-sm tabular-nums">{roman(picked.level)}</span>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export function EnchantingPlanner() {
  const [item, setItem] = useState('diamond_sword');
  const [priorWork, setPriorWork] = useState(0);
  const [books, setBooks] = useState<BookInput[]>([{ id: 'minecraft:sharpness', level: 5 }]);
  const [existing, setExisting] = useState<BookInput[]>([]);
  const [xpFrom, setXpFrom] = useState(0);
  const [xpTo, setXpTo] = useState(30);

  const result = useMemo(
    () => planAnvil({ item, existing, priorWork, books }),
    [item, existing, priorWork, books]
  );

  const xpNeeded = xpBetweenLevels(xpFrom, xpTo);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Your item</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="item">Equipment</Label>
                <select
                  id="item"
                  value={item}
                  onChange={(e) => {
                    setItem(e.target.value);
                    const cat = itemCategory(e.target.value);
                    const keep = (bs: BookInput[]) => bs.filter((b) => { const d = getEnchant(b.id); return d && (cat === 'unknown' || d.categories.includes(cat as never) || d.categories.includes('any')); });
                    setBooks(keep);
                    setExisting(keep);
                  }}
                  className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                >
                  {ITEMS.map((it) => (
                    <option key={it} value={it}>
                      {it.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priorwork">
                  Times this item has been used in an anvil before: <span className="font-semibold tabular-nums">{priorWork}</span>
                </Label>
                <Slider min={0} max={8} step={1} value={[priorWork]} onValueChange={([v]) => setPriorWork(v)} />
                <p className="text-xs text-muted-foreground">
                  Each anvil use raises the next operation&apos;s Prior Work Penalty (2ⁿ − 1 levels).
                </p>
              </div>
            </CardContent>
          </Card>

          <EnchantPicker
            item={item}
            title="Enchanted books to apply"
            hint="Fresh books you want to combine onto the item."
            selected={books}
            onChange={setBooks}
          />

          <EnchantPicker
            item={item}
            title="Enchantments already on the item"
            hint="These are kept and not charged again — but they still conflict with incompatible books."
            selected={existing}
            onChange={setExisting}
          />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Anvil className="h-4 w-4" /> Optimized anvil plan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {books.length === 0 ? (
                <p className="text-sm text-muted-foreground">Select at least one enchanted book to plan the cheapest order.</p>
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-lg border p-3">
                      <div className="text-2xl font-bold tabular-nums">{result.best.totalLevels}</div>
                      <div className="text-xs text-muted-foreground">levels total</div>
                    </div>
                    <div className="rounded-lg border p-3">
                      <div className="text-2xl font-bold tabular-nums">{result.best.operations}</div>
                      <div className="text-xs text-muted-foreground">anvil uses</div>
                    </div>
                    <div className="rounded-lg border p-3">
                      <div className="text-2xl font-bold tabular-nums">{xpBetweenLevels(0, result.best.totalLevels)}</div>
                      <div className="text-xs text-muted-foreground">XP points (level 0)</div>
                    </div>
                  </div>

                  {result.best.tooExpensive && (
                    <Alert variant="destructive">
                      <TriangleAlert className="h-4 w-4" />
                      <AlertDescription>
                        At least one operation costs {TOO_EXPENSIVE_LEVELS}+ levels — survival mode marks it
                        &ldquo;Too Expensive&rdquo;. Use a fresh item or lower the Prior Work count.
                      </AlertDescription>
                    </Alert>
                  )}

                  {result.warnings.map((w, i) => (
                    <Alert key={i}>
                      <TriangleAlert className="h-4 w-4" />
                      <AlertDescription>{w}</AlertDescription>
                    </Alert>
                  ))}

                  <ol className="space-y-2">
                    {result.best.ops.map((op) => (
                      <li key={op.step} className="rounded-md border p-3 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium">
                            {op.step}. {op.kind === 'combine-books' ? 'Combine books' : 'Apply book to item'}:
                          </span>
                          <Badge variant={op.total >= TOO_EXPENSIVE_LEVELS ? 'destructive' : 'secondary'}>
                            {op.total} lvl
                          </Badge>
                        </div>
                        <p className="mt-1 text-muted-foreground">
                          {op.targetLabel} + {op.sacrificeLabel}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          enchantment cost {op.enchantCost}
                          {op.penaltyTarget > 0 && ` + target penalty ${op.penaltyTarget}`}
                          {op.penaltySacrifice > 0 && ` + sacrifice penalty ${op.penaltySacrifice}`}
                          {op.dropped.length > 0 && ` — incompatible dropped: ${op.dropped.map((d) => getEnchant(d)?.label ?? d).join(', ')} (charged 1)`}
                        </p>
                      </li>
                    ))}
                  </ol>

                  <Separator />

                  <div className="text-sm">
                    <p className="font-medium">Final enchantments</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {result.best.finalEnchants.map((b) => (
                        <Badge key={b.id} variant="outline">
                          {getEnchant(b.id)?.label ?? b.id} {roman(b.level)}
                        </Badge>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Item work count after: {result.best.itemWorkAfter}. Applying books one at a time in list order
                      would cost {result.sequentialLevels} levels — this optimized order saves{' '}
                      {Math.max(0, result.sequentialLevels - result.best.totalLevels)}.
                    </p>
                  </div>

                  <details className="text-xs text-muted-foreground">
                    <summary className="cursor-pointer font-medium">Assumptions &amp; mechanics used</summary>
                    <ul className="mt-1 list-disc space-y-1 pl-4">
                      {result.best.notes.map((note, i) => (
                        <li key={i}>{note}</li>
                      ))}
                    </ul>
                  </details>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">XP points converter</CardTitle>
              <p className="text-sm text-muted-foreground">
                How many XP points you need to gather to afford the levels.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-end gap-3">
                <div className="space-y-1">
                  <Label htmlFor="xpfrom">From level</Label>
                  <Input id="xpfrom" type="number" min={0} value={xpFrom} onChange={(e) => setXpFrom(Number(e.target.value) || 0)} className="w-24" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="xpto">To level</Label>
                  <Input id="xpto" type="number" min={0} value={xpTo} onChange={(e) => setXpTo(Number(e.target.value) || 0)} className="w-24" />
                </div>
                <div className="flex-1 rounded-lg border p-3 text-center">
                  <div className="text-xl font-bold tabular-nums">{xpNeeded}</div>
                  <div className="text-xs text-muted-foreground">XP points</div>
                </div>
              </div>
              <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <Info className="mt-0.5 h-3 w-3 shrink-0" />
                Java Edition formula: 2L+7 up to level 15, 5L−38 up to 30, 9L−158 beyond — so level 30 is 1,395 XP total.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
