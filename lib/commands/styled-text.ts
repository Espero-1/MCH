import { z } from 'zod';
import { MC_COLORS, usesComponents, type McVersion } from './minecraft-data';

const MC_COLOR_HEX: Record<string, string> = {
  black: '#000000',
  dark_blue: '#0000AA',
  dark_green: '#00AA00',
  dark_aqua: '#00AAAA',
  dark_red: '#AA0000',
  dark_purple: '#AA00AA',
  gold: '#FFAA00',
  gray: '#AAAAAA',
  dark_gray: '#555555',
  blue: '#5555FF',
  green: '#55FF55',
  aqua: '#55FFFF',
  red: '#FF5555',
  light_purple: '#FF55FF',
  yellow: '#FFFF55',
  white: '#FFFFFF',
};

/**
 * Styled text segment used everywhere (item names, lore, mob names,
 * tellraw, titles). Colors may be vanilla names or #rrggbb hex.
 */
export const styledSegmentSchema = z.object({
  id: z.string(),
  text: z.string(),
  color: z.string().default('white'),
  bold: z.boolean().default(false),
  italic: z.boolean().default(false),
  underlined: z.boolean().default(false),
  strikethrough: z.boolean().default(false),
  obfuscated: z.boolean().default(false),
});
export type StyledSegment = z.infer<typeof styledSegmentSchema>;

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export function isValidColor(color: string): boolean {
  return (MC_COLORS as readonly string[]).includes(color) || HEX_RE.test(color);
}

export function colorHex(color: string): string {
  if (HEX_RE.test(color)) return color;
  return MC_COLOR_HEX[color as McColor] ?? '#ffffff';
}

const MC_COLOR_HEX: Record<string, string> = {
  black: '#000000',
  dark_blue: '#0000AA',
  dark_green: '#00AA00',
  dark_aqua: '#00AAAA',
  dark_red: '#AA0000',
  dark_purple: '#AA00AA',
  gold: '#FFAA00',
  gray: '#AAAAAA',
  dark_gray: '#555555',
  blue: '#5555FF',
  green: '#55FF55',
  aqua: '#55FFFF',
  red: '#FF5555',
  light_purple: '#FF55FF',
  yellow: '#FFFF55',
  white: '#FFFFFF',
};

export function newStyledSegment(partial?: Partial<StyledSegment>): StyledSegment {
  return styledSegmentSchema.parse({
    id: Math.random().toString(36).slice(2, 10),
    text: '',
    ...partial,
  });
}

function styledComponentObject(seg: StyledSegment): Record<string, unknown> {
  const comp: Record<string, unknown> = { text: seg.text };
  const vanilla =
    (MC_COLORS as readonly string[]).includes(seg.color) || seg.color === 'white';
  if (!vanilla && HEX_RE.test(seg.color)) {
    comp.color = seg.color;
  } else if (seg.color !== 'white') {
    comp.color = seg.color;
  }
  if (seg.bold) comp.bold = true;
  if (seg.italic) comp.italic = true;
  if (seg.underlined) comp.underlined = true;
  if (seg.strikethrough) comp.strikethrough = true;
  if (seg.obfuscated) comp.obfuscated = true;
  return comp;
}

/**
 * JSON text component for a list of segments.
 * Returns a plain string when every segment is plain white text.
 */
export function styledSegmentsToJson(segments: StyledSegment[]): string {
  const isPlain = (s: StyledSegment) =>
    s.color === 'white' &&
    !s.bold && !s.italic && !s.underlined && !s.strikethrough && !s.obfuscated;

  if (segments.length === 0) return JSON.stringify('');
  if (segments.length === 1 && isPlain(segments[0])) {
    return JSON.stringify(segments[0].text);
  }
  return JSON.stringify(segments.map(styledComponentObject));
}

/**
 * SNBT-safe wrapper for embedding JSON inside a command.
 * 1.20.5+: custom_name / lore take text components directly:
 *   custom_name={text:"…"} or list form for multi-segment.
 * Legacy (1.20.4-): wrapped as '…' JSON strings inside display:{Name:…}
 */
export function snbtTextComponent(segments: StyledSegment[], version: McVersion): string {
  const json = styledSegmentsToJson(segments);
  if (!usesComponents(version)) {
    return `'${json.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  }
  // single plain string becomes {text:"…"} style; else list of compounds
  const parsed: unknown = JSON.parse(json);
  if (typeof parsed === 'string') {
    return `{text:${snbtString(parsed)}}`;
  }
  const arr = parsed as Record<string, unknown>[];
  if (arr.length === 1) {
    return snbtCompound(arr[0]);
  }
  return `[${arr.map(snbtCompound).join(',')}]`;
}

/** SNBT text component list (for lore: always an array). */
export function snbtTextComponentList(segments: StyledSegment[], version: McVersion): string {
  if (!usesComponents(version)) {
    const json = styledSegmentsToJson(segments.length === 1 ? segments : segments);
    const arr = JSON.parse(json);
    const list = Array.isArray(arr) ? arr : [arr];
    return `[${list
      .map((c) => `'${JSON.stringify(c).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`)
      .join(',')}]`;
  }
  const json = styledSegmentsToJson(segments);
  const parsed: unknown = JSON.parse(json);
  if (typeof parsed === 'string') {
    return `[{text:${snbtString(parsed)}}]`;
  }
  return `[${(parsed as Record<string, unknown>[]).map(snbtCompound).join(',')}]`;
}

function snbtString(s: string): string {
  return `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

/** Serialize a flat JSON text component object into SNBT compound form. */
function snbtCompound(obj: Record<string, unknown>): string {
  const parts = Object.entries(obj).map(([k, v]) => {
    if (typeof v === 'boolean') return `${k}:${v ? '1b' : '0b'}`;
    if (typeof v === 'string') return `${k}:${snbtString(v)}`;
    return `${k}:${JSON.stringify(v)}`;
  });
  return `{${parts.join(',')}}`;
}

/** React preview style for a segment. */
export function segmentStyle(seg: StyledSegment): React.CSSProperties {
  const deco: string[] = [];
  if (seg.underlined) deco.push('underline');
  if (seg.strikethrough) deco.push('line-through');
  return {
    color: colorHex(seg.color),
    fontWeight: seg.bold ? 700 : 400,
    fontStyle: seg.italic ? 'italic' : 'normal',
    textDecoration: deco.join(' ') || 'none',
  };
}

/** Render obfuscated segments with a scramble effect character set. */
export function obfuscateText(text: string): string {
  const glyphs = '░▒▓#@%&$?!';
  return text
    .split('')
    .map((ch) => (ch === ' ' ? ' ' : glyphs[Math.floor(Math.random() * glyphs.length)]))
    .join('');
}
