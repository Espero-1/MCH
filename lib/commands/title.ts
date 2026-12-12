import { z } from 'zod';

export const titleDocSchema = z.object({
  mainTitle: z.string().default(''),
  subtitle: z.string().default(''),
  fadeIn: z.number().int().min(0).max(3600).default(10),
  stay: z.number().int().min(0).max(3600).default(70),
  fadeOut: z.number().int().min(0).max(3600).default(20),
  color: z.string().default('white'),
  bold: z.boolean().default(false),
  italic: z.boolean().default(false),
  target: z.string().default('@a'),
});
export type TitleDoc = z.infer<typeof titleDocSchema>;

const sanitize = (s: string) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

function jsonComponent(text: string, doc: TitleDoc): string {
  const style: Record<string, unknown> = { text };
  if (doc.color !== 'white') style.color = doc.color;
  if (doc.bold) style.bold = true;
  if (doc.italic) style.italic = true;
  const keys = Object.keys(style);
  if (keys.length === 1) return JSON.stringify(text);
  return JSON.stringify(style);
}

/** Generate the full /title command sequence (timing, subtitle, title). */
export function titleToCommands(doc: TitleDoc): string[] {
  const cmds: string[] = [];
  const t = doc.target || '@a';
  cmds.push(`/title ${t} times ${doc.fadeIn} ${doc.stay} ${doc.fadeOut}`);
  if (doc.subtitle.trim()) {
    cmds.push(`/title ${t} subtitle ${jsonComponent(doc.subtitle, doc)}`);
  }
  if (doc.mainTitle.trim()) {
    cmds.push(`/title ${t} title ${jsonComponent(doc.mainTitle, doc)}`);
  }
  return cmds;
}

export function validateTitle(doc: TitleDoc): string[] {
  const errors: string[] = [];
  if (!doc.mainTitle.trim() && !doc.subtitle.trim()) {
    errors.push('Enter a main title or a subtitle.');
  }
  if (doc.fadeIn + doc.stay + doc.fadeOut > 7200) {
    errors.push('Total display time exceeds the practical limit of 2 minutes.');
  }
  return errors;
}
