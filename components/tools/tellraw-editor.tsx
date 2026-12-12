'use client';

import { useMemo } from 'react';
import type { TextSegment, TellrawDoc } from '@/lib/commands/tellraw';
import { MC_COLOR_HEX, MC_FONTS, type McColor } from '@/lib/commands/minecraft-data';
import { segmentToComponent } from '@/lib/commands/tellraw';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MC_COLORS } from '@/lib/commands/minecraft-data';

interface SegmentEditorProps {
  segment: TextSegment;
  onChange: (updated: TextSegment) => void;
}

export function SegmentEditor({ segment, onChange }: SegmentEditorProps) {
  const set = (patch: Partial<TextSegment>) => onChange({ ...segment, ...patch });

  const hasClickEvent = segment.clickEventType !== 'none';
  const hasHoverEvent = segment.hoverEventType !== 'none';

  return (
    <div className="space-y-4 rounded-lg border border-border bg-card-elevated p-4">
      <div className="space-y-2">
        <Label htmlFor={`text-${segment.id}`}>Text</Label>
        <Input
          id={`text-${segment.id}`}
          value={segment.text}
          onChange={(e) => set({ text: e.target.value })}
          placeholder="Type the message text…"
        />
      </div>

      <div className="space-y-2">
        <Label>Color</Label>
        <div className="grid grid-cols-8 gap-1.5">
          {MC_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              title={color.replace(/_/g, ' ')}
              onClick={() => set({ color })}
              className="h-7 rounded-md border-2 transition-transform hover:scale-110"
              style={{
                backgroundColor: MC_COLOR_HEX[color as McColor],
                borderColor: segment.color === color ? '#F0F5F1' : 'transparent',
              }}
              aria-label={color}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {(
          [
            ['bold', 'Bold'],
            ['italic', 'Italic'],
            ['underlined', 'Underline'],
            ['strikethrough', 'Strikethrough'],
            ['obfuscated', 'Obfuscated'],
          ] as const
        ).map(([key, label]) => (
          <label
            key={key}
            className="flex items-center gap-2 rounded-md border border-border px-2.5 py-2 text-xs"
          >
            <Switch
              checked={segment[key]}
              onCheckedChange={(v) => set({ [key]: v })}
              aria-label={label}
            />
            {label}
          </label>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Click event</Label>
          <Select
            value={segment.clickEventType}
            onValueChange={(v) => set({ clickEventType: v as TextSegment['clickEventType'] })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="open_url">Open URL</SelectItem>
              <SelectItem value="run_command">Run command</SelectItem>
              <SelectItem value="suggest_command">Suggest command</SelectItem>
              <SelectItem value="copy_to_clipboard">Copy to clipboard</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Hover event</Label>
          <Select
            value={segment.hoverEventType}
            onValueChange={(v) => set({ hoverEventType: v as TextSegment['hoverEventType'] })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="show_text">Show text</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {(hasClickEvent || hasHoverEvent) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {hasClickEvent && (
            <div className="space-y-2">
              <Label>Click value</Label>
              <Input
                value={segment.clickEventValue}
                onChange={(e) => set({ clickEventValue: e.target.value })}
                placeholder={
                  segment.clickEventType === 'open_url'
                    ? 'https://example.com'
                    : '/say hello'
                }
              />
            </div>
          )}
          {hasHoverEvent && (
            <div className="space-y-2">
              <Label>Hover text</Label>
              <Input
                value={segment.hoverEventValue}
                onChange={(e) => set({ hoverEventValue: e.target.value })}
                placeholder="Text shown on hover"
              />
            </div>
          )}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Font</Label>
          <Select value={segment.font} onValueChange={(v) => set({ font: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MC_FONTS.map((f) => (
                <SelectItem key={f} value={f}>
                  {f.split(':')[1]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Insertion (Shift+click text)</Label>
          <Input
            value={segment.insertion}
            onChange={(e) => set({ insertion: e.target.value })}
            placeholder="Optional text inserted on Shift+click"
          />
        </div>
      </div>
    </div>
  );
}

/** Minecraft-chat-styled live preview of the whole document. */
export function TellrawPreview({ doc, target }: { doc: TellrawDoc; target: string }) {
  const rendered = useMemo(
    () =>
      doc.segments.map((seg) => {
        const comp = segmentToComponent(seg);
        const text = typeof comp === 'string' ? comp : String((comp as { text?: string }).text ?? '');
        const style: React.CSSProperties = {
          color: MC_COLOR_HEX[seg.color as McColor],
          fontWeight: seg.bold ? 700 : 400,
          fontStyle: seg.italic ? 'italic' : 'normal',
          textDecoration: [
            seg.underlined ? 'underline' : '',
            seg.strikethrough ? 'line-through' : '',
          ]
            .filter(Boolean)
            .join(' ') || 'none',
          fontFamily: seg.font === 'minecraft:mono' ? 'monospace' : undefined,
        };
        return (
          <span key={seg.id} style={style} title={seg.hoverEventValue || undefined}>
            {text || ' '}
          </span>
        );
      }),
    [doc.segments]
  );

  return (
    <div className="rounded-lg border border-border bg-[#0a0a0a] p-4">
      <p className="mb-2 text-[11px] uppercase tracking-wide text-[#555]">
        Chat preview
      </p>
      <div className="rounded bg-[#1e1f22] px-3 py-2 font-mono text-sm leading-relaxed">
        <span className="text-[#a0a0a0]">{target} </span>
        {rendered}
      </div>
    </div>
  );
}
