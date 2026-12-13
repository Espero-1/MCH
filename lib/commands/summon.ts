import { z } from 'zod';
import { usesLowercaseAttributes, usesComponents, type McVersion } from './minecraft-data';
import { styledSegmentSchema, type StyledSegment } from './styled-text';

export const effectEntrySchema = z.object({
  id: z.string().min(1),
  durationTicks: z.number().int().min(1).max(3_600_000).default(6000),
  amplifier: z.number().int().min(0).max(255).default(0),
});
export type EffectEntry = z.infer<typeof effectEntrySchema>;

export const attributeEntrySchema = z.object({
  attribute: z.string().min(1),
  value: z.number(),
});
export type AttributeEntry = z.infer<typeof attributeEntrySchema>;

export const equipmentSlotSchema = z.object({
  item: z.string().default(''),
});
export type EquipmentSlot = z.infer<typeof equipmentSlotSchema>;

export const summonDocSchema = z.object({
  entity: z.string().min(1, 'Choose an entity.'),
  useCoordinates: z.boolean().default(false),
  x: z.number().default(0),
  y: z.number().default(64),
  z: z.number().default(0),
  nameSegments: z.array(styledSegmentSchema).default([]),
  nameVisible: z.boolean().default(false),
  // behavior
  invulnerable: z.boolean().default(false),
  silent: z.boolean().default(false),
  noGravity: z.boolean().default(false),
  noAI: z.boolean().default(false),
  persistent: z.boolean().default(false),
  glowing: z.boolean().default(false),
  // stats
  health: z.number().min(1).max(1024).default(20),
  attributes: z.array(attributeEntrySchema).default([]),
  effects: z.array(effectEntrySchema).default([]),
  equipment: z
    .object({
      mainhand: z.string().default(''),
      offhand: z.string().default(''),
      head: z.string().default(''),
      chest: z.string().default(''),
      legs: z.string().default(''),
      feet: z.string().default(''),
    })
    .default({ mainhand: '', offhand: '', head: '', chest: '', legs: '', feet: '' }),
  // entity-specific
  isBaby: z.boolean().default(false),
  creeperCharged: z.boolean().default(false),
  villagerProfession: z.string().default(''),
});
export type SummonDoc = z.infer<typeof summonDocSchema>;

export function normalizeEntity(entity: string): string {
  const trimmed = entity.trim().toLowerCase().replace(/\s+/g, '_');
  if (trimmed.includes(':')) return trimmed;
  return `minecraft:${trimmed}`;
}

export function isValidEntityName(entity: string): boolean {
  return /^[a-z0-9_]+:[a-z0-9_]+$/.test(normalizeEntity(entity));
}

export function hasCustomName(doc: SummonDoc): boolean {
  return doc.nameSegments.some((s) => s.text.trim());
}

export const COMMON_ATTRIBUTES: { id: string; label: string; def: number; max: number }[] = [
  { id: 'max_health', label: 'Max health', def: 20, max: 1024 },
  { id: 'movement_speed', label: 'Movement speed', def: 0.25, max: 4 },
  { id: 'attack_damage', label: 'Attack damage', def: 3, max: 1024 },
  { id: 'armor', label: 'Armor', def: 2, max: 30 },
  { id: 'armor_toughness', label: 'Armor toughness', def: 0, max: 20 },
  { id: 'knockback_resistance', label: 'Knockback resistance', def: 0, max: 1 },
  { id: 'follow_range', label: 'Follow range', def: 32, max: 2048 },
  { id: 'attack_knockback', label: 'Attack knockback', def: 0, max: 5 },
];

export const COMMON_EFFECTS = [
  'speed',
  'slowness',
  'haste',
  'mining_fatigue',
  'strength',
  'instant_health',
  'instant_damage',
  'jump_boost',
  'nausea',
  'regeneration',
  'resistance',
  'fire_resistance',
  'water_breathing',
  'invisibility',
  'night_vision',
  'weakness',
  'poison',
  'wither',
  'health_boost',
  'absorption',
  'saturation',
  'glowing',
  'levitation',
  'luck',
  'darkness',
] as const;

const ATTRIBUTE_DEFAULTS: Record<string, number> = Object.fromEntries(
  COMMON_ATTRIBUTES.map((a) => [a.id, a.def])
);

function nameTag(doc: SummonDoc, version: McVersion): string {
  const modern = usesComponents(version);
  const value = modern
    ? // SNBT text component (single compound or list)
      summonNameComponent(doc, version)
    : `'${JSON.stringify(summonNameJson(doc)).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  return `CustomName:${value}`;
}

function summonNameJson(doc: SummonDoc): unknown {
  const segs = doc.nameSegments.filter((s) => s.text.trim());
  if (segs.length === 0) return { text: '' };
  if (segs.length === 1) {
    const s = segs[0];
    const plain = s.color === 'white' && !s.bold && !s.italic && !s.underlined && !s.strikethrough && !s.obfuscated;
    if (plain) return { text: s.text };
  }
  return segs.map((s) => {
    const comp: Record<string, unknown> = { text: s.text };
    if (s.color !== 'white') comp.color = s.color;
    if (s.bold) comp.bold = true;
    if (s.italic) comp.italic = true;
    if (s.underlined) comp.underlined = true;
    if (s.strikethrough) comp.strikethrough = true;
    if (s.obfuscated) comp.obfuscated = true;
    return comp;
  });
}

function summonNameComponent(doc: SummonDoc, version: McVersion): string {
  const json = summonNameJson(doc);
  if (typeof json === 'string') return `{text:"${json}"}`;
  if (!Array.isArray(json)) {
    const obj = json as Record<string, unknown>;
    const parts = Object.entries(obj).map(([k, v]) => `${k}:${JSON.stringify(v)}`);
    return `{${parts.join(',')}}`;
  }
  const list = json as Record<string, unknown>[];
  return `[${list
    .map((obj) => `{${Object.entries(obj).map(([k, v]) => `${k}:${JSON.stringify(v)}`).join(',')}}`)
    .join(',')}]`;
}

export function summonToCommand(doc: SummonDoc, version: McVersion): string {
  const entity = normalizeEntity(doc.entity);
  const modern = usesComponents(version);
  const lowerAttr = usesLowercaseAttributes(version);

  const tags: string[] = [];

  if (hasCustomName(doc)) {
    tags.push(nameTag(doc, version));
    if (doc.nameVisible) tags.push(modern ? 'CustomNameVisible:true' : 'CustomNameVisible:1b');
  }

  if (doc.invulnerable) tags.push(modern ? 'Invulnerable:true' : 'Invulnerable:1b');
  if (doc.silent) tags.push(modern ? 'Silent:true' : 'Silent:1b');
  if (doc.noGravity) tags.push(modern ? 'NoGravity:true' : 'NoGravity:1b');
  if (doc.noAI) tags.push(modern ? 'NoAI:true' : 'NoAI:1b');
  if (doc.persistent) tags.push('PersistenceRequired:1b');
  if (doc.glowing) tags.push(modern ? 'Glowing:true' : 'Glowing:1b');

  // health: write attribute + current Health when above default
  if (doc.health !== 20) {
    tags.push(`Health:${doc.health}f`);
  }
  if (doc.health !== 20 || doc.attributes.some((a) => a.attribute === 'max_health')) {
    const id = lowerAttr ? 'minecraft:max_health' : 'minecraft:generic.max_health';
    const attr = lowerAttr
      ? `{id:"${id}",base:${doc.health}d}`
      : `{Name:"${id}",Base:${doc.health}d}`;
    if (!doc.attributes.some((a) => a.attribute === 'max_health')) {
      tags.push(lowerAttr ? `attributes:[${attr}]` : `Attributes:[${attr}]`);
    }
  }

  const otherAttrs = doc.attributes.filter((a) => a.attribute !== 'max_health' && a.attribute !== ATTRIBUTE_DEFAULTS[a.attribute]);
  if (otherAttrs.length > 0) {
    const list = otherAttrs
      .map((a) => {
        const id = lowerAttr ? `minecraft:${a.attribute}` : `minecraft:generic.${a.attribute}`;
        return lowerAttr ? `{id:"${id}",base:${a.value}d}` : `{Name:"${id}",Base:${a.value}d}`;
      })
      .join(',');
    tags.push(lowerAttr ? `attributes:[${list}]` : `Attributes:[${list}]`);
  }

  // effects
  if (doc.effects.length > 0) {
    const list = doc.effects
      .map((e) => {
        const id = e.id.includes(':') ? e.id : `minecraft:${e.id}`;
        return `{id:"${id}",amplifier:${e.amplifier}b,duration:${e.durationTicks}}`;
      })
      .join(',');
    tags.push(`active_effects:[${list}]`);
  }

  // equipment
  const eq: string[] = [];
  const slotEntries: [string, string][] = [
    ['mainhand', doc.equipment.mainhand],
    ['offhand', doc.equipment.offhand],
    ['head', doc.equipment.head],
    ['chest', doc.equipment.chest],
    ['legs', doc.equipment.legs],
    ['feet', doc.equipment.feet],
  ];
  const filled = slotEntries.filter(([, item]) => item.trim());
  if (filled.length > 0) {
    for (const [slot, item] of filled) {
      const itemId = item.includes(':') ? item : `minecraft:${item}`;
      eq.push(`${slot}:{id:"${itemId}",count:1}`);
    }
    tags.push(`equipment:{${eq.join(',')}}`);
  }

  // entity-specific
  if (doc.isBaby) tags.push('IsBaby:1b');
  if (doc.creeperCharged) tags.push('powered:1b');
  if (doc.villagerProfession) {
    tags.push(`VillagerData:{profession:"minecraft:${doc.villagerProfession}"}`);
  }

  const nbt = tags.length > 0 ? ` {${tags.join(',')}}` : '';
  const coords = doc.useCoordinates ? `${doc.x} ${doc.y} ${doc.z}` : '~ ~ ~';
  return `/summon ${entity} ${coords}${nbt}`;
}

export function validateSummon(doc: SummonDoc): string[] {
  const errors: string[] = [];
  if (!doc.entity.trim()) errors.push('Choose an entity.');
  else if (!isValidEntityName(doc.entity))
    errors.push('Entity must be a valid identifier like "minecraft:creeper".');
  if (doc.useCoordinates && (doc.y < -64 || doc.y > 320))
    errors.push('Y coordinate must be between -64 and 320.');
  for (const e of doc.effects) {
    if (e.durationTicks < 1) errors.push('Effect duration must be at least 1 tick.');
    if (e.amplifier > 127) errors.push('Effect amplifier must be 0-127 (level I = 0).');
  }
  for (const a of doc.attributes) {
    if (!Number.isFinite(a.value)) errors.push(`Attribute ${a.attribute} needs a numeric value.`);
  }
  return errors;
}
