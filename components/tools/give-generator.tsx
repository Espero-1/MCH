'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronRight, RotateCcw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { COMMON_ITEMS, type McVersion } from '@/lib/commands/minecraft-data';
import {
  giveToCommand,
  validateGive,
  giveWarnings,
  hasName,
  hasLore,
  type GiveDoc,
  type StyledSegment,
} from '@/lib/commands/give';
import { getEnchant, itemCategory, enchantmentsForVersion } from '@/lib/commands/enchantments';
import { newStyledSegment } from '@/lib/commands/styled-text';
import { StyledTextEditor, StyledTextPreview } from '@/components/tools/styled-text-editor';
import { CopyButton } from '@/components/tools/copy-button';
import { ErrorList, ValidBadge } from '@/components/tools/editor-utils';
import { toRoman } from '@/components/tools/enchantment-editor';

const ITEM_CATEGORIES: { label: string; match: (id: string) => boolean }[] = [
  { label: 'Weapons', match: (i) => /sword|axe|bow|crossbow|trident|mace/.test(i) },
  { label: 'Tools', match: (i) => /pickaxe|shovel|hoe/.test(i) },
  { label: 'Armor', match: (i) => /helmet|chestplate|leggings|boots|elytra|shield/.test(i) },
  { label: 'Food', match: (i) => /apple|bread|beef|porkchop|carrot|potato/.test(i) },
  { label: 'Blocks', match: (i) => /stone|log|glass|chest|table|furnace|torch/.test(i) },
  { label: 'Other', match: () => true },
];

export function Collapsible({
  title,
  children,
  defaultOpen = false,
  badge,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  badge?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-border bg-card">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <span className="flex items-center gap-2 font-medium">
          {title}
          {badge && (
            <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-secondary">
              {badge}
            </span>
          )}
        </span>
        {open ? <ChevronDown className="h-4 w-4 text-secondary" /> : <ChevronRight className="h-4 w-4 text-secondary" />}
      </button>
      {open && <div className="border-t border-border p-4">{children}</div>}
    </div>
  );
}

export function ItemSearch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMMON_ITEMS.filter((i) => i.includes(q));
  }, [query]);

  return (
    <div className="space-y-2">
      <Label>Item</Label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="diamond_sword"
        className="font-mono"
      />
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search items…"
        className="h-8 text-sm"
      />
      <div className="max-h-40 overflow-y-auto rounded-lg border border-border">
        <div className="flex flex-wrap gap-1 p-2">
          {filtered.map((i) => (
            <button
              key={i}
              onClick={() => onChange(i)}
              className={`rounded px-2 py-0.5 text-xs transition-colors ${
                value === i ? 'bg-primary/20 text-primary-light' : 'text-secondary hover:bg-accent hover:text-foreground'
              }`}
            >
              {i.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface GiveGeneratorProps {
  doc: GiveDoc;
  onChange: (doc: GiveDoc) => void;
  version: McVersion;
  onReset?: () => void;
}

export function GiveGenerator({ doc, onChange, version, onReset }: GiveGeneratorProps) {
  const errors = validateGive(doc);
  const warnings = giveWarnings(doc);
  const command = errors.length === 0 ? giveToCommand(doc, version) : '';
  const set = (patch: Partial<GiveDoc>) => onChange({ ...doc, ...patch });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <div className="space-y-4">
        <Collapsible title="Basic" defaultOpen>
          <div className="space-y-4">
            <ItemSearch value={doc.item} onChange={(item) => set({ item })} />
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Amount</Label>
                <span className="text-sm text-secondary">{doc.count}</span>
              </div>
              <Slider value={[doc.count]} min={1} max={64} onValueChange={([v]) => set({ count: v })} />
            </div>
          </div>
        </Collapsible>

        <Collapsible title="Custom name" badge={hasName(doc) ? 'set' : undefined}>
          <StyledTextEditor
            segments={doc.nameSegments.length ? doc.nameSegments : [newStyledSegment()]}
            onChange={(segs: StyledSegment[]) => set({ nameSegments: segs })}
            label="Name"
          />
          <div className="mt-3">
            <StyledTextPreview segments={doc.nameSegments} />
          </div>
        </Collapsible>

        <Collapsible title="Lore" badge={hasLore(doc) ? `${doc.loreLines.length} lines` : undefined}>
          <div className="space-y-3">
            {doc.loreLines.map((line, i) => (
              <div key={i} className="rounded-lg border border-border p-3">
                <div className="mb-2 flex items-center justify-between">
                  <Label className="text-xs">Line {i + 1}</Label>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-secondary hover:text-destructive"
                    onClick={() => set({ loreLines: doc.loreLines.filter((_, j) => j !== i) })}
                    aria-label={`Remove lore line ${i + 1}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
                <StyledTextEditor
                  segments={line}
                  onChange={(segs) =>
                    set({ loreLines: doc.loreLines.map((l, j) => (j === i ? segs : l)) })
                  }
                />
                <StyledTextPreview segments={line} className="mt-2" />
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              className="border-border gap-1.5"
              onClick={() => set({ loreLines: [...doc.loreLines, [newStyledSegment({ text: 'New line' })]] })}
            >
              <Plus className="h-3.5 w-3.5" />
              Add lore line
            </Button>
          </div>
        </Collapsible>

        <Collapsible
          title="Enchantments"
          badge={doc.enchantments.length > 0 ? `${doc.enchantments.length}` : undefined}
        >
          <EnchantmentEditorV2
            enchantments={doc.enchantments}
            item={doc.item}
            version={version}
            onChange={(enchantments) => set({ enchantments })}
            warnings={warnings}
          />
        </Collapsible>

        <Collapsible title="Properties">
          <div className="space-y-3">
            <label className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
              Unbreakable
              <Switch checked={doc.unbreakable} onCheckedChange={(v) => set({ unbreakable: v })} />
            </label>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label className="flex-1">Hide tooltip parts</Label>
              </div>
              <p className="text-xs text-secondary">
                Bitmask controlling what the tooltip hides: 2 = enchantments, 4 = modifiers,
                8 = unbreakable, 16 = can destroy/place, 32 = others.
              </p>
              <Input
                type="number"
                min={0}
                max={255}
                value={doc.hideFlags}
                onChange={(e) => set({ hideFlags: Math.max(0, Math.min(255, Number(e.target.value) || 0)) })}
                className="font-mono"
              />
            </div>
          </div>
        </Collapsible>
      </div>

      {/* right column */}
      <div className="space-y-6">
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-3 font-semibold">Command</h3>
          {errors.length > 0 && <ErrorList errors={errors} />}
          {errors.length === 0 && <ValidBadge errors={errors} />}
          <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border bg-[#0a0a0a] p-3 font-mono text-xs text-primary-light">
            {command || 'The command appears here.'}
          </pre>
          <div className="mt-3 flex justify-end gap-2">
            {onReset && (
              <Button variant="outline" size="sm" onClick={onReset} className="border-border gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}
            <CopyButton text={command} label="Copy command" />
          </div>
        </div>

        {/* warnings */}
        {warnings.length > 0 && (
          <div className="space-y-2 rounded-xl border border-warning/30 bg-warning/5 p-4">
            {warnings.map((w, i) => (
              <p key={i} className="text-xs text-warning">{w.message}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* Reuse the existing enchantment editor from the previous phase. */
import { EnchantmentEditor } from '@/components/tools/enchantment-editor';
function EnchantmentEditorV2(props: Parameters<typeof EnchantmentEditor>[0]) {
  return <EnchantmentEditor {...props} />;
}
