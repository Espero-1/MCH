import { z } from 'zod';
import { MC_COLORS, MC_FONTS, type McColor } from './minecraft-data';

/** A styled text segment, shared by tellraw and title editors. */
export const textSegmentSchema = z.object({
  id: z.string(),
  text: z.string(),
  color: z.enum(MC_COLORS).default('white'),
  bold: z.boolean().default(false),
  italic: z.boolean().default(false),
  underlined: z.boolean().default(false),
  strikethrough: z.boolean().default(false),
  obfuscated: z.boolean().default(false),
  font: z.string().default(MC_FONTS[0]),
  insertion: z.string().default(''),
  clickEventType: z.enum(['none', 'open_url', 'run_command', 'suggest_command', 'copy_to_clipboard']).default('none'),
  clickEventValue: z.string().default(''),
  hoverEventType: z.enum(['none', 'show_text']).default('none'),
  hoverEventValue: z.string().default(''),
});
export type TextSegment = z.infer<typeof textSegmentSchema>;

export const tellrawDocSchema = z.object({
  segments: z.array(textSegmentSchema).min(1),
});
export type TellrawDoc = z.infer<typeof tellrawDocSchema>;

const sanitize = (s: string) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

/** Build one JSON text component from a segment. Omits default values. */
export function segmentToComponent(seg: TextSegment): Record<string, unknown> | string {
  const hasDefaultFont = seg.font === MC_FONTS[0];
  const hasAnyStyle =
    seg.bold || seg.italic || seg.underlined || seg.strikethrough || seg.obfuscated;

  const plain =
    seg.color === 'white' &&
    !hasAnyStyle &&
    hasDefaultFont &&
    !seg.insertion &&
    seg.clickEventType === 'none' &&
    seg.hoverEventType === 'none';

  if (plain) return seg.text;

  const comp: Record<string, unknown> = { text: seg.text };
  if (seg.color !== 'white') comp.color = seg.color;
  if (seg.bold) comp.bold = true;
  if (seg.italic) comp.italic = true;
  if (seg.underlined) comp.underlined = true;
  if (seg.strikethrough) comp.strikethrough = true;
  if (seg.obfuscated) comp.obfuscated = true;
  if (!hasDefaultFont) comp.font = seg.font;
  if (seg.insertion) comp.insertion = seg.insertion;
  if (seg.clickEventType !== 'none' && seg.clickEventValue) {
    comp.clickEvent = { action: seg.clickEventType, value: seg.clickEventValue };
  }
  if (seg.hoverEventType !== 'none' && seg.hoverEventValue) {
    comp.hoverEvent = {
      action: seg.hoverEventType,
      contents: seg.hoverEventValue,
      value: seg.hoverEventValue,
    };
  }
  return comp;
}

/** Full tellraw JSON document: string when a single plain segment. */
export function tellrawToJson(doc: TellrawDoc): string {
  const components = doc.segments.map(segmentToComponent);
  if (components.length === 1 && typeof components[0] === 'string') {
    return JSON.stringify(components[0]);
  }
  return JSON.stringify(components);
}

export function tellrawToCommand(doc: TellrawDoc, target = '@a'): string {
  return `/tellraw ${target} ${tellrawToJson(doc)}`;
}

/** Escape for embedding JSON inside a command string. */
export function jsonForCommand(json: string): string {
  return json;
}

export function newSegment(partial?: Partial<TextSegment>): TextSegment {
  return textSegmentSchema.parse({
    id: Math.random().toString(36).slice(2, 10),
    text: '',
    ...partial,
  });
}

export function colorLabel(color: McColor): string {
  return color.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
