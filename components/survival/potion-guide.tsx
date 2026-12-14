'use client';

import { useState } from 'react';
import { Search, FlaskConical, Clock, Zap, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { EditorCard } from '@/components/tools/editor-utils';
import { POTION_BASE_STEPS, POTIONS, type PotionRecipe } from '@/lib/survival/data';

export function PotionGuide() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<PotionRecipe | null>(POTIONS[0]);

  const results = POTIONS.filter((p) => {
    const q = search.trim().toLowerCase();
    return !q || p.label.toLowerCase().includes(q) || p.effect.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <EditorCard
        title="How brewing works"
        description="All brewing steps, identical across Java 1.20.4 – 1.21.4."
      >
        <ol className="space-y-2">
          {POTION_BASE_STEPS.map((step, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 font-mono text-xs text-primary-light">
                {i + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
        <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm text-foreground">
          <p className="flex items-center gap-1.5 font-medium text-warning">
            <Sparkles className="h-4 w-4" />
            Variants
          </p>
          <ul className="mt-1.5 space-y-1 text-secondary">
            <li>
              <strong className="text-foreground">Splash:</strong> brew with Gunpowder — throws the
              effect at nearby entities.
            </li>
            <li>
              <strong className="text-foreground">Lingering:</strong> splash potion plus Dragon’s
              Breath — leaves a cloud on the ground.
            </li>
            <li>
              <strong className="text-foreground">Extended / Level II:</strong> Redstone extends
              duration, Glowstone upgrades to Level II — they cancel each other and are not
              supported for every effect.
            </li>
          </ul>
        </div>
      </EditorCard>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search potions…"
          className="pl-9"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelected(p)}
            className={`rounded-xl border p-4 text-left transition-colors ${
              selected?.id === p.id
                ? 'border-primary/50 bg-primary/10'
                : 'border-border bg-card hover:border-primary/40'
            }`}
          >
            <p className="flex items-center gap-2 font-semibold">
              <FlaskConical className="h-4 w-4 text-primary-light" /> {p.label}
            </p>
            <p className="mt-1 text-sm text-secondary">{p.effect}</p>
            <p className="mt-2 text-xs text-secondary">Ingredient: {p.ingredient}</p>
          </button>
        ))}
        {results.length === 0 && (
          <p className="col-span-full rounded-lg border border-dashed border-border p-8 text-center text-sm text-secondary">
            No potion matches “{search}”.
          </p>
        )}
      </div>

      {selected && (
        <EditorCard title={`${selected.label} — details`}>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-medium">
                <Clock className="h-4 w-4 text-primary-light" /> Duration
              </p>
              <p className="mt-1 text-sm text-secondary">
                Normal: {selected.normalDuration}
                <br />
                Extended (Redstone): {selected.extendedDuration}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-sm font-medium">
                <Zap className="h-4 w-4 text-primary-light" /> Level II
              </p>
              <div className="mt-1">
                {selected.levelIISupported ? (
                  <Badge>Glowstone supported</Badge>
                ) : (
                  <Badge variant="outline" className="border-border text-secondary">
                    Not available
                  </Badge>
                )}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium">Effect ingredient</p>
              <p className="mt-1 font-mono text-sm text-primary-light">{selected.ingredient}</p>
            </div>
          </div>
          {selected.notes && (
            <p className="rounded-lg border border-border bg-card-elevated p-3 text-sm text-secondary">
              {selected.notes}
            </p>
          )}
          <p className="text-xs text-secondary">
            Splash and lingering variants apply to this potion like any other (see Variants above).
          </p>
        </EditorCard>
      )}
    </div>
  );
}
