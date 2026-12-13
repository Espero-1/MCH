'use client';

import { useState } from 'react';
import { Copy, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  styledSegmentsToJson,
  segmentStyle,
  obfuscateText,
  colorHex,
  newStyledSegment,
  type StyledSegment,
} from '@/lib/commands/styled-text';
import { MC_COLORS } from '@/lib/commands/minecraft-data';
import { CopyButton } from '@/components/tools/copy-button';

const COLOR_SWATCHES = [...MC_COLORS];

interface StyledTextEditorProps {
  segments: StyledSegment[];
  onChange: (next: StyledSegment[]) => void;
  /** Optional label, e.g. "Item name" or "Lore line 2". */
  label?: string;
  singleLine?: boolean;
}

export function StyledTextEditor({ segments, onChange, label = 'Text' }: StyledTextEditorProps) {
  const [showJson, setShowJson] = useState(false);
  const [selected, setSelected] = useState(0);

  const current = segments[selected];

  const update = (patch: Partial<StyledSegment>) => {
    onChange(segments.map((s, i) => (i === selected ? { ...s, ...patch } : s)));
  };

  const addSegment = () => {
    onChange([...segments, newStyledSegment()]);
    setSelected(segments.length);
  };

  const removeSegment = (idx: number) => {
    const next = segments.filter((_, i) => i !== idx);
    onChange(next);
    setSelected(Math.min(selected, Math.max(0, next.length - 1)));
  };

  const json = styledSegmentsToJson(segments.filter((s) => s.text.trim()));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <div className="flex gap-1.5">
          <Button variant="ghost" size="sm" onClick={() => setShowJson((v) => !v)} className="h-7 gap-1 px-2 text-xs text-secondary">
            {showJson ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showJson ? 'Hide JSON' : 'JSON'}
          </Button>
          <CopyButton text={json} label="Copy JSON" className="h-7 px-2 text-xs" />
        </div>
      </div>

      {/* segment list */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-[#12180f] p-2">
        {segments.map((seg, i) => (
          <span
            key={seg.id}
            className="group relative inline-flex"
            onClick={() => setSelected(i)}
          >
            <button
              type="button"
              className={`rounded px-1.5 py-0.5 text-sm transition-colors ${
                i === selected ? 'ring-1 ring-primary' : 'opacity-80 hover:opacity-100'
              }`}
              style={segmentStyle(seg)}
            >
              {seg.obfuscated ? obfuscateText(seg.text || '░░') : seg.text || '(empty)'}
            </button>
            {segments.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeSegment(i);
                }}
                className="absolute -right-1.5 -top-1.5 hidden rounded-full border border-border bg-card p-0.5 text-secondary group-hover:block hover:text-destructive"
                aria-label="Remove segment"
              >
                <Trash2 className="h-2.5 w-2.5" />
              </button>
            )}
          </span>
        ))}
        <button
          type="button"
          onClick={addSegment}
          className="ml-1 rounded border border-dashed border-border p-1 text-secondary hover:border-primary/50 hover:text-primary-light"
          aria-label="Add text segment"
        >
          <Plus className="h-3 w-3" />
        </button>
      </div>

      {/* editor for selected segment */}
      {current && (
        <div className="space-y-3 rounded-lg border border-border bg-card-elevated p-3">
          <div className="space-y-2">
            <Label className="text-xs">Segment {selected + 1} text</Label>
            <Input
              value={current.text}
              onChange={(e) => update({ text: e.target.value })}
              placeholder="Text…"
              className="h-8"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Color</Label>
            <div className="flex flex-wrap items-center gap-1">
              {COLOR_SWATCHES.map((c) => (
                <button
                  key={c}
                  type="button"
                  title={c}
                  onClick={() => update({ color: c })}
                  className="h-5 w-5 rounded border-2"
                  style={{
                    backgroundColor: colorHex(c),
                    borderColor: current.color === c ? '#f0f5f1' : 'transparent',
                  }}
                  aria-label={c}
                />
              ))}
              <Input
                value={current.color.startsWith('#') ? current.color : ''}
                onChange={(e) => {
                  const v = e.target.value;
                  if (/^#[0-9a-fA-F]{0,6}$/.test(v)) update({ color: v || 'white' });
                }}
                placeholder="#RRGGBB"
                className="h-6 w-24 font-mono text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {(
              [
                ['bold', 'Bold'],
                ['italic', 'Italic'],
                ['underlined', 'Underline'],
                ['strikethrough', 'Strikethrough'],
                ['obfuscated', 'Obfuscated'],
              ] as const
            ).map(([key, lbl]) => (
              <label key={key} className="flex items-center gap-1.5 rounded border border-border px-2 py-1.5 text-xs">
                <Switch checked={current[key]} onCheckedChange={(v) => update({ [key]: v })} aria-label={lbl} />
                {lbl}
              </label>
            ))}
          </div>
        </div>
      )}

      {showJson && (
        <pre className="overflow-x-auto rounded-lg border border-border bg-[#0a0a0a] p-3 font-mono text-xs text-primary-light">
          {json}
        </pre>
      )}
    </div>
  );
}

/** Minecraft-styled live preview of styled segments. */
export function StyledTextPreview({
  segments,
  className,
}: {
  segments: StyledSegment[];
  className?: string;
}) {
  return (
    <div className={`rounded-lg border border-border bg-[#1e1f22] px-3 py-2 ${className ?? ''}`}>
      {segments.filter((s) => s.text.trim()).length === 0 ? (
        <span className="text-sm text-[#555]">(no text)</span>
      ) : (
        segments
          .filter((s) => s.text.trim())
          .map((seg) => (
            <span key={seg.id} style={segmentStyle(seg)} className="text-sm">
              {seg.obfuscated ? obfuscateText(seg.text) : seg.text}
            </span>
          ))
      )}
    </div>
  );
}
