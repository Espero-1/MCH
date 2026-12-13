import { z } from 'zod';
import { COMMON_ITEMS, usesComponents, type McVersion } from './minecraft-data';
import { getEnchant } from './enchantments';
import {
  styledSegmentSchema,
  snbtTextComponent,
  snbtTextComponentList,
  type StyledSegment,
} from './styled-text';

export const enchantmentEntrySchema = z.object({
  id: z.string().min(1),
  level: z.number().int().min(1).max(255),
});
export type EnchantmentEntry = z.infer<typeof enchantmentEntrySchema>;

export const attributeModifierSchema = z.object({
  id: z.string(),
  name: z.string().default(''),
  attribute: z.enum([
    'generic.max_health',
    'generic.movement_speed',
    'generic.attack_damage',
    'generic.armor',
    'generic.knockback_resistance',
  ]),
  amount: z.number(),
  operation: z.enum(['add_value', 'multiply', 'multiply_total']).default('add_value'),
});
export type AttributeModifier = z.infer<typeof attributeModifierSchema>;

export const giveDocSchema = z.object({
  item: z.string().min(1, 'Choose an item.'),
  count: z.number().int().min(1).max(6400).default(1),
  target: z.string().default('@s'),
  nameSegments: z.array(styledSegmentSchema).default([]),
  loreLines: z.array(z.array(styledSegmentSchema)).default([]),
  enchantments: z.array(enchantmentEntrySchema).default([]),
  unbreakable: z.boolean().default(false),
  hideFlags: z.number().int().min(0).max(255).default(0),
  attributeModifiers: z.array(attributeModifierSchema).default([]),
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

export function hasName(doc: GiveDoc): boolean {
  return doc.nameSegments.some((s) => s.text.trim());
}

export function hasLore(doc: GiveDoc): boolean {
  return doc.loreLines.some((line) => line.some((s) => s.text.trim()));
}

export function giveToCommand(doc: GiveDoc, version: McVersion): string {
  const item = normalizeItem(doc.item);
  const modern = usesComponents(version);

  const comps: string[] = [];

  if (doc.enchantments.length > 0) {
    const ench = doc.enchantments
      .map((e) => {
        const id = e.id.includes(':') ? e.id : `minecraft:${e.id}`;
        return modern ? `"${id}":${e.level}` : `{id:"${id}",lvl:${e.level}s}`;
      })
      .join(',');
    comps.push(modern ? `enchantments={levels:{${ench}}}` : `Enchantments:[${ench}]`);
  }

  const wantName = hasName(doc);
  const wantLore = hasLore(doc);
  if (modern) {
    if (wantName) comps.push(`custom_name=${snbtTextComponent(doc.nameSegments, version)}`);
    if (wantLore) comps.push(`lore=${snbtTextComponentList(doc.loreLines.flat(), version)}`);
    if (doc.unbreakable) comps.push('unbreakable={}');
  } else {
    // legacy display compound
    const displayParts: string[] = [];
    if (wantName) displayParts.push(`Name:${snbtTextComponent(doc.nameSegments, version)}`);
    if (wantLore) displayParts.push(`Lore:${snbtTextComponentList(doc.loreLines.flat(), version)}`);
    if (displayParts.length > 0) comps.push(`display:{${displayParts.join(',')}}`);
    if (doc.unbreakable) comps.push('Unbreakable:1b');
  }

  if (doc.attributeModifiers.length > 0) {
    const mods = doc.attributeModifiers
      .map((m) => {
        const name = m.name || `${m.attribute.split('.').pop()}_mod`;
        const attr = modern ? m.attribute.replace('generic.', '') : m.attribute;
        if (modern) {
          return `{type:${attr},amount:${m.amount},operation:"${m.operation}",name:"${name}"}`;
        }
        return `{AttributeName:"${m.attribute}",Name:"${name}",Amount:${m.amount},Operation:0}`;
      })
      .join(',');
    comps.push(modern ? `attribute_modifiers=[${mods}]` : `AttributeModifiers:[${mods}]`);
  }

  if (doc.hideFlags > 0) {
    comps.push(modern ? `hide_flags=${doc.hideFlags}` : `HideFlags:${doc.hideFlags}b`);
  }

  const part = comps.length > 0 ? (modern ? `[${comps.join(',')}]` : `{${comps.join(',')}}`) : '';
  const count = doc.count === 1 ? '' : ` ${doc.count}`;
  return `/give ${doc.target || '@s'} ${item}${part}${count}`;
}

export function validateGive(doc: GiveDoc): string[] {
  const errors: string[] = [];
  if (!doc.item.trim()) errors.push('Choose an item.');
  else if (!isValidItemName(doc.item))
    errors.push('Item must be a valid identifier like "diamond_sword".');
  if (doc.count < 1 || doc.count > 6400) errors.push('Amount must be between 1 and 6400.');
  for (const e of doc.enchantments) {
    if (!getEnchant(e.id)) errors.push(`Unknown enchantment "${e.id}".`);
  }
  for (const m of doc.attributeModifiers) {
    if (!m.name.trim()) continue;
  }
  return errors;
}

export interface GiveWarning {
  kind: 'overlevel' | 'incompatible' | 'category';
  message: string;
}

export function giveWarnings(doc: GiveDoc): GiveWarning[] {
  const warnings: GiveWarning[] = [];
  for (const e of doc.enchantments) {
    const def = getEnchant(e.id);
    if (!def) continue;
    if (e.level > def.maxLevel) {
      warnings.push({
        kind: 'overlevel',
        message: `${def.label} ${e.level} exceeds the vanilla maximum of ${def.maxLevel}. This works with commands but is not obtainable in survival.`,
      });
    }
    for (const other of doc.enchantments) {
      if (other.id === e.id) continue;
      if (def.incompatibleWith.includes(other.id) && e.id < other.id) {
        const otherDef = getEnchant(other.id);
        warnings.push({
          kind: 'incompatible',
          message: `${def.label} and ${otherDef?.label ?? other.id} cannot coexist in vanilla survival. Both are kept.`,
        });
      }
    }
  }
  return warnings;
}

export const suggestedItems = COMMON_ITEMS;

export type { StyledSegment };
