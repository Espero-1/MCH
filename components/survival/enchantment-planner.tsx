'use client';

import { useMemo, useState } from 'react';
import { Search, Wand2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { EditorCard } from '@/components/tools/editor-utils';
import { MC_VERSIONS, type McVersion } from '@/lib/commands/minecraft-data';
import { enchantmentsForVersion, getEnchant, itemCategory } from '@/lib/commands/enchantments';

interface Planned {
  id: string;
  level: number;
}

/** A representative item for each category the planner supports. */
const CATEGORY_ITEMS: { category: string; item: string }[] = [
  { category: 'sword', item: 'diamond_sword' },
  { category: 'pickaxe', item: 'diamond_pickaxe' },
  { category: 'axe', item: 'diamond_axe' },
  { category: 'shovel', item: 'diamond_shovel' },
  { category: 'hoe', item: 'diamond_hoe' },
  { category: 'bow', item: 'bow' },
  { category: 'crossbow', item: 'crossbow' },
  { category: 'trident', item: 'trident' },
  { category: 'armor', item: 'diamond_chestplate' },
  { category: 'helmet', item: 'diamond_helmet' },
  { category: 'boots', item: 'diamond_boots' },
  { category: 'fishing_rod', item: 'fishing_rod' },
  { category: 'mace', item: 'mace' },
];

export function EnchantmentPlanner() {
  const [version, setVersion] = useState<McVersion>(MC_VERSIONS[0]);
  const [search, setSearch] = useState('');
  const [itemCategory_, setItemCategory_] = useState('sword');
  const [planned, setPlanned] = useState<Planned[]>([]);

  const available = useMemo(() => enchantmentsForVersion(version), [version]);

  const fitting = useMemo(
    () => available.filter((e) => e.categories.includes(itemCategory_ as never) || e.categories.includes('any')),
    [available, itemCategory_]
  );

  const results = useMemo(() => {
    const q = search.trim().toLowerCase();
    return fitting.filter((e) => !q || e.label.toLowerCase().includes(q) || e.id.includes(q));
  }, [fitting, search]);

  const conflicts = useMemo(() => {
    const out: string[] = [];
    for (const a of planned) {
      for (const b of planned) {
        if (a.id >= b.id) continue;
        const defA = getEnchant(a.id);
        if (defA?.incompatibleWith.includes(b.id)) {
          out.push(`${defA.label} conflicts with ${getEnchant(b.id)?.label ?? b.id}.`);
        }
      }
    }
    return out;
  }, [planned]);

  const addOrBump = (id: string) => {
    setPlanned((prev) => {
      if (prev.some((p) => p.id === id)) return prev.filter((p) => p.id !== id);
      const max = getEnchant(id)?.maxLevel ?? 1;
      return [...prev, { id, level: Math.min(max, 3) }];
    });
  };

  const setLevel = (id: string, level: number) =>
    setPlanned((prev) => prev.map((p) => (p.id === id ? { ...p, level } : p)));

  const selectedItem = CATEGORY_ITEMS.find((c) => c.category === itemCategory_)?.item ?? 'diamond_sword';
  const categoryOfItem = itemCategory(selectedItem);

  return (
    <div className="space-y-6">
      <EditorCard title="Your equipment" description="Pick what you are enchanting; only fitting enchantments are offered.">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_ITEMS.map((c) => (
            <button
              key={c.category}
              onClick={() => setItemCategory_(c.category)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                itemCategory_ === c.category
                  ? 'border-primary bg-primary/15 text-primary-light'
                  : 'border-border text-secondary hover:border-primary/40 hover:text-foreground'
              }`}
            >
              {c.item.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs text-secondary">
          Version:
          <select
            value={version}
            onChange={(e) => setVersion(e.target.value as McVersion)}
            className="rounded border border-border bg-card px-2 py-1"
          >
            {MC_VERSIONS.map((v) => (
              <option key={v} value={v}>
                Java {v}
              </option>
            ))}
          </select>
          {categoryOfItem === 'unknown' && <span>Unrecognized item category.</span>}
        </div>
      </EditorCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <EditorCard
          title="Available enchantments"
          description="Click to add to your plan. Uses the same data as the Command Studio."
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search enchantments…"
              className="pl-9"
            />
          </div>
          <ul className="max-h-80 space-y-1 overflow-y-auto">
            {results.map((e) => {
              const chosen = planned.find((p) => p.id === e.id);
              return (
                <li key={e.id}>
                  <button
                    onClick={() => addOrBump(e.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                      chosen ? 'bg-primary/10 text-primary-light' : 'hover:bg-accent'
                    }`}
                  >
                    <span>{e.label}</span>
                    <span className="text-xs text-secondary">
                      max {e.maxLevel}
                      {chosen ? ` · chosen level ${chosen.level}` : ''}
                    </span>
                  </button>
                </li>
              );
            })}
            {results.length === 0 && (
              <li className="px-3 py-8 text-center text-sm text-secondary">
                Nothing matches. Enchantments for other items exist but do not fit this equipment.
              </li>
            )}
          </ul>
        </EditorCard>

        <div className="space-y-6">
          <EditorCard
            title="Your plan"
            description={`Planned for ${selectedItem.replace(/_/g, ' ')} on Java ${version}.`}
          >
            {planned.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <Wand2 className="h-8 w-8 text-secondary" />
                <p className="text-sm text-secondary">
                  Add enchantments from the left to plan your setup.
                </p>
              </div>
            ) : (
              <ul className="space-y-4">
                {planned.map((p) => {
                  const def = getEnchant(p.id);
                  if (!def) return null;
                  return (
                    <li key={p.id} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{def.label}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-secondary">
                            Level {p.level}
                            {p.level > def.maxLevel && (
                              <span className="text-warning"> (above vanilla max {def.maxLevel})</span>
                            )}
                          </span>
                          <Button size="sm" variant="ghost" onClick={() => addOrBump(p.id)}>
                            Remove
                          </Button>
                        </div>
                      </div>
                      <Slider
                        value={[p.level]}
                        min={1}
                        max={def.maxLevel}
                        step={1}
                        onValueChange={([v]) => setLevel(p.id, v)}
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </EditorCard>

          {planned.length > 0 && (
            <EditorCard title="Compatibility check">
              {conflicts.length === 0 ? (
                <p className="flex items-center gap-2 text-sm text-success">
                  <ShieldCheck className="h-4 w-4" /> No vanilla conflicts in this plan.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {conflicts.map((c) => (
                    <li key={c} className="flex items-start gap-2 text-sm text-warning">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {c}
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 flex items-center gap-2 text-xs text-secondary">
                <Badge variant="outline" className="border-border text-secondary">
                  Note
                </Badge>
                Commands can force conflicting enchantments onto one item; conflicts matter for
                survival anvil combining.
              </p>
            </EditorCard>
          )}
        </div>
      </div>
    </div>
  );
}
