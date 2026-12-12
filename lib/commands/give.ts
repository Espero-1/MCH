import { z } from 'zod';
import { COMMON_ITEMS, usesComponents, type McVersion } from './minecraft-data';
import { getEnchant, itemCategory } from './enchantments';

export const enchantmentEntrySchema = z.object({
  id: z.string().min(1),
  level: z.number().int().min(1).max(255),
});
export type EnchantmentEntry = z.infer<typeof enchantmentEntrySchema>;

export const giveDocSchema = z.object({
  item: z.string().min(1, 'Choose an item.'),
  count: z.number().int().min(1).max(6400).default(1),
  customName: z.string().default(''),
  target: z.string().default('@s'),
  enchantments: z.array(enchantmentEntrySchema).default([]),
});
export type GiveDoc = z.infer<typeof giveDocSchema>;

function normalizeItem(item: string): string {
  const trimmed = item.trim().toLowerCase().replace(/\s+/g, '_');
  if (trimmed.includes(':')) return trimmed;
  return `minecraft:${trimmed}`;
}

export function isValidItemName(item: string): boolean {
  return /^[a-z0-9_]+(:[a-z0-9_]+)?$/.test(item.trim());
}

/** SNBT single-quoted string with safe escaping for embedded JSON. */
function snbtString(json: string): string {
  return `'${json.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function nameJson(text: string): string {
  return JSON.stringify({ text, italic: false });
}

/**
 * Deterministic /give generation, version-aware.
 * 1.20.4 and earlier: legacy NBT — {Enchantments:[{id:"…",lvl:Ns}],display:{Name:…}}
 * 1.20.5–1.21.4: components — [enchantments={levels:{"…":N}},custom_name='…']
 */
export function giveToCommand(doc: GiveDoc, version: McVersion): string {
  const item = normalizeItem(doc.item);
  const components = usesComponents(version);

  const enchEntries = doc.enchantments.map((e) => {
    const id = e.id.includes(':') ? e.id : `minecraft:${e.id}`;
    return components ? `"${id}":${e.level}` : `{id:"${id}",lvl:${e.level}s}`;
  });

  let part = '';
  if (components) {
    const comps: string[] = [];
    if (enchEntries.length > 0) comps.push(`enchantments={levels:{${enchEntries.join(',')}}}`);
    if (doc.customName.trim()) comps.push(`custom_name=${snbtString(nameJson(doc.customName))}`);
    if (comps.length > 0) part = `[${comps.join(',')}]`;
  } else {
    const tags: string[] = [];
    if (enchEntries.length > 0) tags.push(`Enchantments:[${enchEntries.join(',')}]`);
    if (doc.customName.trim()) tags.push(`display:{Name:${snbtString(nameJson(doc.customName))}}`);
    if (tags.length > 0) part = `{${tags.join(',')}}`;
  }

  const count = doc.count === 1 ? '' : ` ${doc.count}`;
  return `/give ${doc.target || '@s'} ${item}${part}${count}`;
}

export function validateGive(doc: GiveDoc): string[] {
  const errors: string[] = [];
  if (!doc.item.trim()) errors.push('Choose an item.');
  else if (!isValidItemName(doc.item))
    errors.push('Item must be a valid identifier like "diamond_sword" or "minecraft:diamond".');
  if (doc.count < 1 || doc.count > 6400)
    errors.push('Amount must be between 1 and 6400.');
  for (const e of doc.enchantments) {
    if (!getEnchant(e.id)) {
      errors.push(`Unknown enchantment "${e.id}".`);
    } else if (!Number.isInteger(e.level) || e.level < 1 || e.level > 255) {
      errors.push(`${labelOf(e.id)} level must be a whole number between 1 and 255.`);
    }
  }
  const dupes = doc.enchantments.filter(
    (e, i, arr) => arr.findIndex((o) => o.id === e.id) !== i
  );
  if (dupes.length > 0) errors.push(`${labelOf(dupes[0].id)} is listed more than once.`);
  return errors;
}

function labelOf(id: string): string {
  return getEnchant(id)?.label ?? id;
}

export interface GiveWarning {
  kind: 'overlevel' | 'incompatible' | 'category';
  message: string;
}

/** Non-blocking warnings: overlevel, vanilla-incompatible pairs, odd item matches. */
export function giveWarnings(doc: GiveDoc): GiveWarning[] {
  const warnings: GiveWarning[] = [];
  const cat = itemCategory(doc.item);

  for (const e of doc.enchantments) {
    const def = getEnchant(e.id);
    if (def && e.level > def.maxLevel) {
      warnings.push({
        kind: 'overlevel',
        message: `${def.label} ${e.level} exceeds the vanilla maximum of ${def.maxLevel}. This works with commands but is not obtainable in survival.`,
      });
    }
    if (def && cat !== 'unknown' && !def.categories.includes('any') && !def.categories.includes(cat)) {
      warnings.push({
        kind: 'category',
        message: `${def.label} does not normally apply to ${doc.item.replace('minecraft:', '')}. The command will still work.`,
      });
    }
  }

  for (let i = 0; i < doc.enchantments.length; i++) {
    for (let j = i + 1; j < doc.enchantments.length; j++) {
      const a = getEnchant(doc.enchantments[i].id);
      const b = getEnchant(doc.enchantments[j].id);
      if (a && b && (a.incompatibleWith.includes(b.id) || b.incompatibleWith.includes(a.id))) {
        warnings.push({
          kind: 'incompatible',
          message: `${a.label} and ${b.label} cannot coexist on one item in vanilla survival. Both are kept because you may want them anyway.`,
        });
      }
    }
  }
  return warnings;
}

export const suggestedItems = COMMON_ITEMS;
