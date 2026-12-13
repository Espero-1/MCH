'use client';

import { useState } from 'react';
import { Plus, Trash2, Search, RotateCcw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { COMMON_ENTITIES, type McVersion } from '@/lib/commands/minecraft-data';
import {
  summonToCommand,
  validateSummon,
  hasCustomName,
  COMMON_ATTRIBUTES,
  COMMON_EFFECTS,
  type SummonDoc,
} from '@/lib/commands/summon';
import { newStyledSegment } from '@/lib/commands/styled-text';
import { StyledTextEditor, StyledTextPreview } from '@/components/tools/styled-text-editor';
import { CopyButton } from '@/components/tools/copy-button';
import { ErrorList, ValidBadge } from '@/components/tools/editor-utils';
import { Collapsible } from '@/components/tools/give-generator';

const ENTITY_CATEGORIES: { label: string; match: (id: string) => boolean }[] = [
  { label: 'Passive', match: (e) => /cow|pig|sheep|chicken|horse|cat|wolf|bee|axolotl|camel|sniffer|villager|allay/.test(e) },
  { label: 'Hostile', match: (e) => /zombie|skeleton|spider|creeper|witch|blaze|enderman|warden|wither/.test(e) },
  { label: 'Utility', match: (e) => /iron_golem|armor_stand|snow_golem/.test(e) },
  { label: 'Other', match: () => true },
];

const PROFESSIONS = ['armorer', 'butcher', 'cartographer', 'cleric', 'farmer', 'fisherman', 'fletcher', 'leatherworker', 'librarian', 'mason', 'shepherd', 'toolsmith', 'weaponsmith'];

interface SummonGeneratorProps {
  doc: SummonDoc;
  onChange: (doc: SummonDoc) => void;
  version: McVersion;
  onReset?: () => void;
}

export function SummonGenerator({ doc, onChange, version, onReset }: SummonGeneratorProps) {
  const errors = validateSummon(doc);
  const command = errors.length === 0 ? summonToCommand(doc, version) : '';
  const set = (patch: Partial<SummonDoc>) => onChange({ ...doc, ...patch });

  const isZombie = doc.entity.includes('zombie');
  const isCreeper = doc.entity.includes('creeper');
  const isVillager = doc.entity.includes('villager');

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <div className="space-y-4">
        <Collapsible title="Entity & position" defaultOpen>
          <EntitySearch value={doc.entity} onChange={(entity) => set({ entity })} />
          <div className="mt-4 space-y-3">
            <label className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
              Use exact coordinates
              <Switch checked={doc.useCoordinates} onCheckedChange={(v) => set({ useCoordinates: v })} />
            </label>
            {doc.useCoordinates && (
              <div className="grid grid-cols-3 gap-2">
                {(['x', 'y', 'z'] as const).map((axis) => (
                  <div key={axis} className="space-y-1">
                    <Label className="text-xs uppercase">{axis}</Label>
                    <Input
                      type="number"
                      value={doc[axis]}
                      onChange={(e) => set({ [axis]: Number(e.target.value) || 0 })}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </Collapsible>

        <Collapsible title="Custom name" badge={hasCustomName(doc) ? 'set' : undefined}>
          <StyledTextEditor
            segments={doc.nameSegments.length ? doc.nameSegments : [newStyledSegment()]}
            onChange={(segs) => set({ nameSegments: segs })}
            label="Mob name"
          />
          <div className="mt-3 space-y-2">
            <StyledTextPreview segments={doc.nameSegments} />
            <label className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
              Always visible (nameplate)
              <Switch checked={doc.nameVisible} onCheckedChange={(v) => set({ nameVisible: v })} />
            </label>
          </div>
        </Collapsible>

        <Collapsible title="Behavior">
          <div className="space-y-2">
            {(
              [
                ['invulnerable', 'Invulnerable'],
                ['silent', 'Silent (no sounds)'],
                ['noGravity', 'No gravity'],
                ['noAI', 'No AI (frozen)'],
                ['persistent', 'Never despawns'],
                ['glowing', 'Glowing outline'],
              ] as const
            ).map(([key, lbl]) => (
              <label key={key} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                {lbl}
                <Switch checked={doc[key]} onCheckedChange={(v) => set({ [key]: v })} />
              </label>
            ))}
          </div>
        </Collapsible>

        <Collapsible title="Attributes" badge={doc.attributes.length > 0 ? `${doc.attributes.length}` : undefined}>
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Health</Label>
                <span className="text-sm text-secondary">{doc.health} ({doc.health / 2} hearts)</span>
              </div>
              <Slider
                value={[doc.health]}
                min={1}
                max={1024}
                onValueChange={([v]) => {
                  const attrs = doc.attributes.filter((a) => a.attribute !== 'max_health');
                  set({ health: v, attributes: [...attrs, { attribute: 'max_health', value: v }] });
                }}
              />
            </div>
            {doc.attributes
              .filter((a) => a.attribute !== 'max_health')
              .map((a, i) => (
                <div key={a.attribute} className="flex items-end gap-2 rounded-lg border border-border p-3">
                  <div className="flex-1 space-y-1">
                    <Label className="text-xs">
                      {COMMON_ATTRIBUTES.find((c) => c.id === a.attribute)?.label ?? a.attribute}
                    </Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={a.value}
                      onChange={(e) => {
                        const value = Number(e.target.value) || 0;
                        set({
                          attributes: doc.attributes.map((x, j) => (j === i ? { ...x, value } : x)),
                        });
                      }}
                    />
                    <p className="text-[11px] text-secondary">
                      Default: {COMMON_ATTRIBUTES.find((c) => c.id === a.attribute)?.def ?? '—'}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-secondary hover:text-destructive"
                    onClick={() => set({ attributes: doc.attributes.filter((_, j) => j !== i) })}
                    aria-label="Remove attribute"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            <AddAttributeMenu
              existing={doc.attributes.map((a) => a.attribute)}
              onAdd={(attribute) => {
                const def = COMMON_ATTRIBUTES.find((c) => c.id === attribute);
                set({ attributes: [...doc.attributes, { attribute, value: def?.def ?? 1 }] });
              }}
            />
          </div>
        </Collapsible>

        <Collapsible title="Equipment" badge={Object.values(doc.equipment).some(Boolean) ? 'set' : undefined}>
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                ['mainhand', 'Main hand'],
                ['offhand', 'Off hand'],
                ['head', 'Helmet'],
                ['chest', 'Chestplate'],
                ['legs', 'Leggings'],
                ['feet', 'Boots'],
              ] as const
            ).map(([slot, lbl]) => (
              <div key={slot} className="space-y-1">
                <Label className="text-xs">{lbl}</Label>
                <Input
                  value={doc.equipment[slot]}
                  onChange={(e) => set({ equipment: { ...doc.equipment, [slot]: e.target.value } })}
                  placeholder="empty"
                  className="font-mono text-xs"
                />
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-secondary">
            Enter an item id like "diamond_sword" or leave empty for nothing.
          </p>
        </Collapsible>

        <Collapsible title="Effects" badge={doc.effects.length > 0 ? `${doc.effects.length}` : undefined}>
          <div className="space-y-3">
            {doc.effects.map((e, i) => (
              <div key={i} className="flex items-end gap-2 rounded-lg border border-border p-3">
                <div className="flex-1 space-y-2">
                  <Select
                    value={e.id}
                    onValueChange={(id) =>
                      set({ effects: doc.effects.map((x, j) => (j === i ? { ...x, id } : x)) })
                    }
                  >
                    <SelectTrigger className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COMMON_EFFECTS.map((f) => (
                        <SelectItem key={f} value={f}>
                          {f.replace(/_/g, ' ')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-[11px]">Duration (ticks)</Label>
                      <Input
                        type="number"
                        value={e.durationTicks}
                        onChange={(ev) =>
                          set({
                            effects: doc.effects.map((x, j) =>
                              j === i ? { ...x, durationTicks: Number(ev.target.value) || 1 } : x
                            ),
                          })
                        }
                        className="h-7 text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-[11px]">Amplifier (0 = I)</Label>
                      <Input
                        type="number"
                        min={0}
                        max={127}
                        value={e.amplifier}
                        onChange={(ev) =>
                          set({
                            effects: doc.effects.map((x, j) =>
                              j === i ? { ...x, amplifier: Number(ev.target.value) || 0 } : x
                            ),
                          })
                        }
                        className="h-7 text-xs"
                      />
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-secondary hover:text-destructive"
                  onClick={() => set({ effects: doc.effects.filter((_, j) => j !== i) })}
                  aria-label="Remove effect"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              className="border-border gap-1.5"
              onClick={() =>
                set({ effects: [...doc.effects, { id: 'speed', durationTicks: 6000, amplifier: 0 }] })
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Add effect
            </Button>
          </div>
        </Collapsible>

        {(isZombie || isCreeper || isVillager) && (
          <Collapsible title="Entity-specific" badge="detected">
            <div className="space-y-3">
              {isZombie && (
                <label className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                  Baby zombie
                  <Switch checked={doc.isBaby} onCheckedChange={(v) => set({ isBaby: v })} />
                </label>
              )}
              {isCreeper && (
                <label className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                  Charged (lightning)
                  <Switch checked={doc.creeperCharged} onCheckedChange={(v) => set({ creeperCharged: v })} />
                </label>
              )}
              {isVillager && (
                <div className="space-y-2">
                  <Label>Profession</Label>
                  <Select
                    value={doc.villagerProfession || 'none'}
                    onValueChange={(v) => set({ villagerProfession: v === 'none' ? '' : v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None (unemployed)</SelectItem>
                      {PROFESSIONS.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </Collapsible>
        )}
      </div>

      {/* right column */}
      <div className="space-y-6">
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-3 font-semibold">Command</h3>
          {errors.length > 0 && <ErrorList errors={errors} />}
          {errors.length === 0 && <ValidBadge errors={errors} />}
          <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border bg-[#0a0a0a] p-3 font-mono text-xs text-primary-light">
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

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-3 font-semibold">Summary</h3>
          <ul className="space-y-1 text-sm text-secondary">
            <li>Entity: {doc.entity}</li>
            {hasCustomName(doc) && <li>Custom name set</li>}
            {doc.health !== 20 && <li>Health: {doc.health}</li>}
            {doc.attributes.length > 0 && <li>Attributes modified: {doc.attributes.length}</li>}
            {doc.effects.length > 0 && <li>Effects: {doc.effects.length}</li>}
            {Object.values(doc.equipment).some(Boolean) && <li>Equipment: set</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}

function EntitySearch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [query, setQuery] = useState('');
  const filtered = COMMON_ENTITIES.filter((e) => e.replace('minecraft:', '').includes(query.trim().toLowerCase()));

  return (
    <div className="space-y-2">
      <Label>Entity</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="minecraft:creeper" className="font-mono" />
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-secondary" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search entities…" className="h-8 pl-8 text-sm" />
      </div>
      <div className="max-h-40 overflow-y-auto rounded-lg border border-border p-2">
        <div className="flex flex-wrap gap-1">
          {filtered.map((e) => (
            <button
              key={e}
              onClick={() => onChange(e)}
              className={`rounded px-2 py-0.5 text-xs transition-colors ${
                value === e ? 'bg-primary/20 text-primary-light' : 'text-secondary hover:bg-accent hover:text-foreground'
              }`}
            >
              {e.replace('minecraft:', '').replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function AddAttributeMenu({ existing, onAdd }: { existing: string[]; onAdd: (id: string) => void }) {
  const available = COMMON_ATTRIBUTES.filter((a) => !existing.includes(a.id));
  if (available.length === 0) return null;
  return (
    <Select value="" onValueChange={onAdd}>
      <SelectTrigger className="border-dashed">
        <span className="flex items-center gap-2 text-sm text-secondary">
          <Plus className="h-4 w-4" /> Add attribute
        </span>
      </SelectTrigger>
      <SelectContent>
        {available.map((a) => (
          <SelectItem key={a.id} value={a.id}>
            {a.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
