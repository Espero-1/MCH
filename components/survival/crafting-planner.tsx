'use client';

import { useMemo, useState } from 'react';
import { Search, ListTree, PackageOpen } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { EditorCard } from '@/components/tools/editor-utils';
import { RECIPES, planCrafting, type Recipe } from '@/lib/survival/data';

function label(id: string): string {
  return id.replace(/_/g, ' ');
}

export function CraftingPlanner() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Recipe | null>(null);
  const [quantity, setQuantity] = useState(1);

  const results = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return RECIPES;
    return RECIPES.filter((r) => r.id.includes(q) || r.label.toLowerCase().includes(q));
  }, [search]);

  const plan = useMemo(() => {
    if (!selected) return null;
    return planCrafting(selected.id, quantity);
  }, [selected, quantity]);

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search craftable items…"
            className="pl-9"
          />
        </div>
        <div className="max-h-[480px] space-y-1 overflow-y-auto rounded-xl border border-border p-2">
          {results.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelected(r)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                selected?.id === r.id
                  ? 'bg-primary/10 text-primary-light'
                  : 'text-foreground hover:bg-accent'
              }`}
            >
              <span className="truncate">{r.label}</span>
              <span className="ml-2 shrink-0 text-xs text-secondary">×{r.output}</span>
            </button>
          ))}
          {results.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-secondary">
              No craftable item matches “{search}”. Only items with recipes on file are listed.
            </p>
          )}
        </div>
        <p className="text-xs text-secondary">
          Recipe data covers a curated set of common Java Edition items (1.20.4–1.21.4). Smelting,
          trading and stonecutter recipes are not included yet.
        </p>
      </div>

      <div>
        {selected ? (
          <div className="space-y-6">
            <EditorCard title={selected.label} description={`Makes ${selected.output} per craft.`}>
              <div className="flex items-end gap-3">
                <div className="space-y-2">
                  <label className="text-sm text-secondary" htmlFor="craft-qty">
                    How many do you want?
                  </label>
                  <Input
                    id="craft-qty"
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-32"
                  />
                </div>
                <p className="pb-2 text-sm text-secondary">
                  ≈ {Math.ceil(quantity / selected.output)} craft
                  {Math.ceil(quantity / selected.output) === 1 ? '' : 's'}
                </p>
              </div>

              <div>
                <p className="mb-2 font-medium">Direct ingredients</p>
                <ul className="space-y-1 text-sm">
                  {selected.ingredients.map((ing) => (
                    <li key={ing.item} className="flex items-center gap-2">
                      <span className="font-mono text-primary-light">{ing.count}×</span>
                      {label(ing.item)}
                    </li>
                  ))}
                </ul>
              </div>
            </EditorCard>

            {plan && (
              <EditorCard
                title="Total raw materials"
                description="Intermediate crafts are expanded recursively to base items."
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 flex items-center gap-1.5 font-medium">
                      <PackageOpen className="h-4 w-4 text-primary-light" /> Raw items
                    </p>
                    <ul className="space-y-1 text-sm">
                      {Object.entries(plan.raw).map(([item, count]) => (
                        <li key={item} className="flex justify-between gap-4">
                          <span className="truncate">{label(item)}</span>
                          <span className="font-mono text-primary-light">{count}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-2 flex items-center gap-1.5 font-medium">
                      <ListTree className="h-4 w-4 text-primary-light" /> Crafts to perform
                    </p>
                    <ul className="space-y-1 text-sm">
                      {plan.crafts.map((c) => (
                        <li key={c.item} className="flex justify-between gap-4">
                          <span className="truncate">{label(c.item)}</span>
                          <span className="font-mono text-primary-light">×{c.times}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </EditorCard>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-24 text-center">
            <Search className="h-10 w-10 text-secondary" />
            <p className="text-sm text-secondary">Pick an item from the list to see its recipe.</p>
          </div>
        )}
      </div>
    </div>
  );
}
