'use client';

import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, PackageOpen, Pencil, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EditorCard } from '@/components/tools/editor-utils';
import { COMMON_BLOCKS, stackSize, formatStacks } from '@/lib/survival/data';

interface Entry {
  id: string;
  item: string;
  count: number;
}

const newId = () => Math.random().toString(36).slice(2, 10);

export function MaterialCalculator() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [item, setItem] = useState('');
  const [count, setCount] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  // Consume a material list transferred from Build Studio.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('mch.material-transfer');
      if (!raw) return;
      sessionStorage.removeItem('mch.material-transfer');
      const parsed = JSON.parse(raw) as { item: string; count: number }[];
      if (!Array.isArray(parsed)) return;
      const transferred: Entry[] = parsed
        .filter((e) => typeof e?.item === 'string' && Number.isFinite(e?.count) && e.count >= 1)
        .map((e) => ({ id: Math.random().toString(36).slice(2, 10), item: e.item, count: e.count }));
      if (transferred.length > 0) setEntries(transferred);
    } catch {
      // ignore malformed transfer data
    }
  }, []);

  const add = () => {
    const n = parseInt(count, 10);
    const name = item.trim().toLowerCase().replace(/\s+/g, '_');
    if (!name || !Number.isFinite(n) || n < 1) return;
    setEntries((prev) => [
      ...prev,
      { id: newId(), item: name, count: n },
    ]);
    setItem('');
    setCount('');
  };

  const totals = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) map.set(e.item, (map.get(e.item) ?? 0) + e.count);
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [entries]);

  const remove = (id: string) => setEntries((prev) => prev.filter((e) => e.id !== id));

  const startEdit = (e: Entry) => {
    setEditingId(e.id);
    setEditValue(String(e.count));
  };
  const commitEdit = () => {
    const n = parseInt(editValue, 10);
    if (editingId && Number.isFinite(n) && n >= 1) {
      setEntries((prev) => prev.map((e) => (e.id === editingId ? { ...e, count: n } : e)));
    }
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <EditorCard
        title="Add a block"
        description="List every block your build needs. Totals are grouped and converted to stacks."
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-2">
            <Label htmlFor="mat-item">Block</Label>
            <Input
              id="mat-item"
              value={item}
              onChange={(e) => setItem(e.target.value)}
              placeholder="cobblestone"
              list="mch-common-blocks"
              onKeyDown={(e) => e.key === 'Enter' && add()}
            />
            <datalist id="mch-common-blocks">
              {COMMON_BLOCKS.map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
          </div>
          <div className="w-full space-y-2 sm:w-32">
            <Label htmlFor="mat-count">Quantity</Label>
            <Input
              id="mat-count"
              type="number"
              min={1}
              value={count}
              onChange={(e) => setCount(e.target.value)}
              placeholder="64"
              onKeyDown={(e) => e.key === 'Enter' && add()}
            />
          </div>
          <Button onClick={add} className="gap-1.5">
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>
      </EditorCard>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
          <PackageOpen className="h-10 w-10 text-secondary" />
          <div>
            <p className="font-medium">No materials yet</p>
            <p className="mt-1 text-sm text-secondary">
              Add blocks above to build your shopping list.
            </p>
          </div>
        </div>
      ) : (
        <EditorCard title={`Material list (${totals.length} kind${totals.length === 1 ? '' : 's'})`}>
          <ul className="divide-y divide-border">
            {totals.map(([itemName, total]) => {
              const size = stackSize(itemName);
              return (
                <li key={itemName} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{itemName.replace(/_/g, ' ')}</p>
                    <p className="text-sm text-secondary">
                      {formatStacks(total, size)}
                      <span className="text-xs">
                        {' '}({total} of {size}/stack)
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {editingId && entries.find((e) => e.id === editingId)?.item === itemName ? (
                      <>
                        <Input
                          type="number"
                          min={1}
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && commitEdit()}
                          className="w-24"
                        />
                        <Button size="icon" variant="ghost" onClick={commitEdit} aria-label="Save quantity">
                          <Check className="h-4 w-4 text-success" />
                        </Button>
                      </>
                    ) : (
                      <span className="font-mono text-sm text-primary-light">×{total}</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="flex justify-end border-t border-border pt-3">
            <Button variant="outline" size="sm" className="border-border" onClick={() => setEntries([])}>
              Clear all
            </Button>
          </div>
        </EditorCard>
      )}

      {entries.length > 0 && editingId === null && (
        <p className="text-xs text-secondary">
          Tip: use the pencil-free list above to read totals; per-entry editing:
          {' '}tap a quantity on the entry row in “Entries” below.
        </p>
      )}

      {entries.length > 0 && (
        <EditorCard title="Entries" description="Edit quantities or remove individual additions.">
          <ul className="space-y-2">
            {entries.map((e) => (
              <li
                key={e.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-sm"
              >
                <span className="truncate">{e.item.replace(/_/g, ' ')}</span>
                <span className="flex items-center gap-2">
                  {editingId === e.id ? (
                    <>
                      <Input
                        type="number"
                        min={1}
                        value={editValue}
                        onChange={(ev) => setEditValue(ev.target.value)}
                        onKeyDown={(ev) => ev.key === 'Enter' && commitEdit()}
                        className="w-24"
                      />
                      <Button size="icon" variant="ghost" onClick={commitEdit} aria-label="Save">
                        <Check className="h-4 w-4 text-success" />
                      </Button>
                    </>
                  ) : (
                    <>
                      <span className="font-mono text-primary-light">×{e.count}</span>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => startEdit(e)}
                        aria-label={`Edit ${e.item}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    </>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => remove(e.id)}
                    aria-label={`Remove ${e.item}`}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        </EditorCard>
      )}
    </div>
  );
}
