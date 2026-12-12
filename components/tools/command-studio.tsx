'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { MC_COLORS, MC_COLOR_HEX, MC_VERSIONS } from '@/lib/commands/minecraft-data';
import { newSegment, tellrawToCommand, type TellrawDoc, type TextSegment } from '@/lib/commands/tellraw';
import { giveToCommand, validateGive, giveWarnings, type GiveDoc } from '@/lib/commands/give';
import { titleToCommands, validateTitle, type TitleDoc } from '@/lib/commands/title';
import { summonToCommand, validateSummon, type SummonDoc } from '@/lib/commands/summon';
import { CopyButton } from '@/components/tools/copy-button';
import { EditorCard, ErrorList, ValidBadge } from '@/components/tools/editor-utils';
import { SegmentEditor, TellrawPreview } from '@/components/tools/tellraw-editor';
import { EnchantmentEditor, toRoman } from '@/components/tools/enchantment-editor';
import { Plus, Trash2, RotateCcw, Wand2, AlertCircle } from 'lucide-react';
import type { McVersion } from '@/lib/commands/minecraft-data';
import { getEnchant } from '@/lib/commands/enchantments';

const initialTellraw: TellrawDoc = { segments: [newSegment({ text: 'Hello, world!' })] };

export function CommandStudio() {
  const [version, setVersion] = useState<string>(MC_VERSIONS[0]);
  const [tab, setTab] = useState('tellraw');

  return (
    <div className="space-y-6">
      <Tabs value={tab} onValueChange={setTab}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="tellraw">/tellraw</TabsTrigger>
            <TabsTrigger value="title">/title</TabsTrigger>
            <TabsTrigger value="give">/give</TabsTrigger>
            <TabsTrigger value="summon">/summon</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-3">
            <Label className="text-xs text-secondary">Minecraft version</Label>
            <Select value={version} onValueChange={setVersion}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MC_VERSIONS.map((v) => (
                  <SelectItem key={v} value={v}>
                    Java {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value="tellraw" className="mt-6">
          <TellrawTab version={version} />
        </TabsContent>
        <TabsContent value="title" className="mt-6">
          <TitleTab version={version} />
        </TabsContent>
        <TabsContent value="give" className="mt-6">
          <GiveTab version={version} />
        </TabsContent>
        <TabsContent value="summon" className="mt-6">
          <SummonTab version={version} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CommandOutput({
  command,
  errors,
  onReset,
}: {
  command: string;
  errors: string[];
  onReset: () => void;
}) {
  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold">Command</h3>
        <div className="flex items-center gap-2">
          <ValidBadge errors={errors} />
          <Button variant="outline" size="sm" onClick={onReset} className="border-border gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </div>
      {errors.length > 0 && <ErrorList errors={errors} />}
      <div className="rounded-lg border border-border bg-[#0a0a0a] p-4 font-mono text-sm text-primary-light">
        {command || <span className="text-secondary">The command appears here as you edit.</span>}
      </div>
      <div className="mt-3 flex justify-end">
        <CopyButton text={command} label="Copy command" />
      </div>
    </Card>
  );
}

function TellrawTab({ version }: { version: string }) {
  const [doc, setDoc] = useState<TellrawDoc>(initialTellraw);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [target, setTarget] = useState('@a');

  const errors: string[] = [];
  if (doc.segments.length === 0) errors.push('Add at least one text segment.');
  if (doc.segments.every((s) => !s.text.trim()))
    errors.push('Enter text in at least one segment.');

  const command = errors.length === 0 ? tellrawToCommand(doc, target) : '';

  const selected = doc.segments[selectedIdx];

  const updateSegment = (updated: TextSegment) => {
    setDoc((d) => ({
      segments: d.segments.map((s, i) => (i === selectedIdx ? updated : s)),
    }));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <div className="space-y-6">
        <EditorCard
          title="Message segments"
          description="Build your message from styled sections. Click a segment to edit it."
        >
          <div className="space-y-2">
            {doc.segments.map((seg, i) => (
              <button
                key={seg.id}
                onClick={() => setSelectedIdx(i)}
                className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm transition-colors ${
                  i === selectedIdx
                    ? 'border-primary/50 bg-primary/5'
                    : 'border-border hover:bg-accent'
                }`}
              >
                <span className="truncate font-medium">{seg.text || '(empty)'}</span>
                <span className="flex items-center gap-2">
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-white/20"
                    style={{ backgroundColor: MC_COLOR_HEX[seg.color] }}
                  />
                  {doc.segments.length > 1 && (
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        setDoc((d) => ({ segments: d.segments.filter((_, j) => j !== i) }));
                        setSelectedIdx(0);
                      }}
                      className="rounded p-1 text-secondary hover:text-destructive"
                      aria-label="Delete segment"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </span>
                  )}
                </span>
              </button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="border-border gap-1.5"
            onClick={() => {
              setDoc((d) => ({ segments: [...d.segments, newSegment()] }));
              setSelectedIdx(doc.segments.length);
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Add segment
          </Button>
        </EditorCard>

        {selected ? (
          <EditorCard title={`Editing segment ${selectedIdx + 1}`}>
            <SegmentEditor segment={selected} onChange={updateSegment} />
          </EditorCard>
        ) : (
          <EditorCard title="Editing">
            <p className="text-sm text-secondary">
              No segments yet. Add one to start building your message.
            </p>
          </EditorCard>
        )}
      </div>

      <div className="space-y-6">
        <EditorCard title="Recipient">
          <div className="space-y-2">
            <Label>Send to</Label>
            <Select value={target} onValueChange={setTarget}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {['@a', '@p', '@s'].map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </EditorCard>

        <TellrawPreview doc={doc} target={target} />

        <CommandOutput
          command={command}
          errors={errors}
          onReset={() => {
            setDoc(initialTellraw);
            setSelectedIdx(0);
          }}
        />
      </div>
    </div>
  );
}

function TitleTab({ version }: { version: string }) {
  const [doc, setDoc] = useState<TitleDoc>({
    mainTitle: '',
    subtitle: '',
    fadeIn: 10,
    stay: 70,
    fadeOut: 20,
    color: 'white',
    bold: false,
    italic: false,
    target: '@a',
  });

  const errors = validateTitle(doc);
  const commands = errors.length === 0 ? titleToCommands(doc) : [];
  const command = commands.join('\n');

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <div className="space-y-6">
        <EditorCard title="Titles" description="The big centered text players see on screen.">
          <div className="space-y-2">
            <Label>Main title</Label>
            <Input
              value={doc.mainTitle}
              onChange={(e) => setDoc({ ...doc, mainTitle: e.target.value })}
              placeholder="Chapter I"
            />
          </div>
          <div className="space-y-2">
            <Label>Subtitle</Label>
            <Input
              value={doc.subtitle}
              onChange={(e) => setDoc({ ...doc, subtitle: e.target.value })}
              placeholder="The Beginning"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="grid grid-cols-8 gap-1.5">
                {MC_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    title={color.replace(/_/g, ' ')}
                    onClick={() => setDoc({ ...doc, color })}
                    className="h-7 rounded-md border-2 transition-transform hover:scale-110"
                    style={{
                      backgroundColor: MC_COLOR_HEX[color],
                      borderColor: doc.color === color ? '#F0F5F1' : 'transparent',
                    }}
                    aria-label={color}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-end gap-4 pb-1">
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={doc.bold} onCheckedChange={(v) => setDoc({ ...doc, bold: v })} />
                Bold
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={doc.italic} onCheckedChange={(v) => setDoc({ ...doc, italic: v })} />
                Italic
              </label>
            </div>
          </div>
        </EditorCard>

        <EditorCard title="Timing" description="Fades and duration, in game ticks (20 ticks = 1 second).">
          {(
            [
              ['fadeIn', 'Fade in'],
              ['stay', 'Stay'],
              ['fadeOut', 'Fade out'],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="space-y-2">
              <div className="flex justify-between text-sm">
                <Label>{label}</Label>
                <span className="text-secondary">{doc[key]}t</span>
              </div>
              <Slider
                value={[doc[key]]}
                min={0}
                max={200}
                step={5}
                onValueChange={([v]) => setDoc({ ...doc, [key]: v })}
              />
            </div>
          ))}
        </EditorCard>
      </div>

      <div className="space-y-6">
        <EditorCard title="Recipient">
          <Select value={doc.target} onValueChange={(v) => setDoc({ ...doc, target: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {['@a', '@p', '@s'].map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </EditorCard>

        <Card className="p-5">
          <p className="mb-3 text-[11px] uppercase tracking-wide text-secondary">
            Screen preview
          </p>
          <div className="flex h-40 flex-col items-center justify-center gap-1.5 rounded-lg border border-border bg-[#0a0a0a]">
            {doc.mainTitle.trim() && (
              <p
                className="text-xl font-medium"
                style={{
                  color: MC_COLOR_HEX[doc.color as keyof typeof MC_COLOR_HEX],
                  fontWeight: doc.bold ? 700 : 400,
                  fontStyle: doc.italic ? 'italic' : 'normal',
                }}
              >
                {doc.mainTitle}
              </p>
            )}
            {doc.subtitle.trim() && (
              <p
                className="text-sm"
                style={{
                  color: MC_COLOR_HEX[doc.color as keyof typeof MC_COLOR_HEX],
                  fontWeight: doc.bold ? 700 : 400,
                  fontStyle: doc.italic ? 'italic' : 'normal',
                }}
              >
                {doc.subtitle}
              </p>
            )}
            {!doc.mainTitle.trim() && !doc.subtitle.trim() && (
              <p className="text-sm text-secondary">Titles appear here.</p>
            )}
          </div>
        </Card>

        <CommandOutput
          command={command}
          errors={errors}
          onReset={() =>
            setDoc({
              mainTitle: '',
              subtitle: '',
              fadeIn: 10,
              stay: 70,
              fadeOut: 20,
              color: 'white',
              bold: false,
              italic: false,
              target: '@a',
            })
          }
        />
      </div>
    </div>
  );
}

function GiveTab({ version }: { version: string }) {
  const [doc, setDoc] = useState<GiveDoc>({
    item: 'diamond_sword',
    count: 1,
    customName: '',
    target: '@s',
    enchantments: [],
  });

  const errors = validateGive(doc);
  const warnings = giveWarnings(doc);
  const command = errors.length === 0 ? giveToCommand(doc, version as McVersion) : '';

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <div className="space-y-6">
        <EditorCard title="Item" description="What to give, and how much.">
          <div className="space-y-2">
            <Label>Item identifier</Label>
            <Input
              value={doc.item}
              onChange={(e) => setDoc({ ...doc, item: e.target.value })}
              placeholder="diamond_sword"
              className="font-mono"
            />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>Amount</Label>
              <span className="text-sm text-secondary">{doc.count}</span>
            </div>
            <Slider
              value={[doc.count]}
              min={1}
              max={64}
              step={1}
              onValueChange={([v]) => setDoc({ ...doc, count: v })}
            />
          </div>
          <div className="space-y-2">
            <Label>Custom name (optional)</Label>
            <Input
              value={doc.customName}
              onChange={(e) => setDoc({ ...doc, customName: e.target.value })}
              placeholder="Blade of the Dawn"
            />
          </div>
        </EditorCard>

        <EditorCard title="Enchantments" description="Add multiple enchantments with custom levels.">
          <EnchantmentEditor
            enchantments={doc.enchantments}
            item={doc.item}
            version={version as McVersion}
            warnings={warnings}
            onChange={(enchantments) => setDoc({ ...doc, enchantments })}
          />
        </EditorCard>
      </div>

      <div className="space-y-6">
        <EditorCard title="Recipient">
          <Select value={doc.target} onValueChange={(v) => setDoc({ ...doc, target: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {['@s', '@a', '@p'].map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </EditorCard>

        <Card className="p-5">
          <h3 className="mb-3 font-semibold">Item preview</h3>
          {errors.length > 0 ? (
            <p className="text-sm text-secondary">Fix the errors to see the item.</p>
          ) : (
            <div className="rounded-lg border border-border bg-[#1e1f22] p-4">
              <p className="font-medium text-white">
                {doc.customName || doc.item.replace('minecraft:', '').replace(/_/g, ' ')}
              </p>
              {doc.enchantments.length > 0 && (
                <ul className="mt-2 space-y-0.5 text-sm text-[#7f7f7f]">
                  {doc.enchantments.map((e) => (
                    <li key={e.id} className="text-[#8f8fd0]">
                      {getEnchant(e.id)?.label ?? e.id} {toRoman(e.level)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Card>

        <CommandOutput
          command={command}
          errors={errors}
          onReset={() =>
            setDoc({
              item: 'diamond_sword',
              count: 1,
              customName: '',
              target: '@s',
              enchantments: [],
            })
          }
        />
      </div>
    </div>
  );
}

function SummonTab({ version }: { version: string }) {
  const [doc, setDoc] = useState<SummonDoc>({
    entity: 'minecraft:creeper',
    useCoordinates: false,
    x: 0,
    y: 64,
    z: 0,
    customName: '',
    invulnerable: false,
    noAI: false,
    glowing: false,
    persistent: false,
  });

  const errors = validateSummon(doc);
  const command = errors.length === 0 ? summonToCommand(doc, version as never) : '';

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <EditorCard title="Entity" description="What to summon and where.">
        <div className="space-y-2">
          <Label>Entity identifier</Label>
          <Input
            value={doc.entity}
            onChange={(e) => setDoc({ ...doc, entity: e.target.value })}
            placeholder="minecraft:creeper"
            className="font-mono"
          />
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border p-3">
          <Label>Use exact coordinates</Label>
          <Switch
            checked={doc.useCoordinates}
            onCheckedChange={(v) => setDoc({ ...doc, useCoordinates: v })}
          />
        </div>
        {doc.useCoordinates && (
          <div className="grid grid-cols-3 gap-3">
            {(['x', 'y', 'z'] as const).map((axis) => (
              <div key={axis} className="space-y-2">
                <Label className="uppercase">{axis}</Label>
                <Input
                  type="number"
                  value={doc[axis]}
                  onChange={(e) =>
                    setDoc({ ...doc, [axis]: Number(e.target.value) || 0 })
                  }
                />
              </div>
            ))}
          </div>
        )}
      </EditorCard>

      <div className="space-y-6">
        <EditorCard title="Properties">
          <div className="space-y-2">
            <Label>Custom name (optional)</Label>
            <Input
              value={doc.customName}
              onChange={(e) => setDoc({ ...doc, customName: e.target.value })}
              placeholder="Moby"
            />
          </div>
          {(
            [
              ['invulnerable', 'Invulnerable'],
              ['noAI', 'No AI (frozen in place)'],
              ['glowing', 'Glowing outline'],
              ['persistent', 'Never despawns'],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center justify-between rounded-lg border border-border p-3 text-sm"
            >
              {label}
              <Switch
                checked={doc[key]}
                onCheckedChange={(v) => setDoc({ ...doc, [key]: v })}
              />
            </label>
          ))}
        </EditorCard>

        <CommandOutput
          command={command}
          errors={errors}
          onReset={() =>
            setDoc({
              entity: 'minecraft:creeper',
              useCoordinates: false,
              x: 0,
              y: 64,
              z: 0,
              customName: '',
              invulnerable: false,
              noAI: false,
              glowing: false,
              persistent: false,
            })
          }
        />
      </div>
    </div>
  );
}
