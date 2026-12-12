import { z } from 'zod';
import type { McVersion } from './minecraft-data';

export const summonDocSchema = z.object({
  entity: z.string().min(1, 'Choose an entity.'),
  useCoordinates: z.boolean().default(false),
  x: z.number().default(0),
  y: z.number().default(0),
  z: z.number().default(0),
  customName: z.string().default(''),
  invulnerable: z.boolean().default(false),
  noAI: z.boolean().default(false),
  glowing: z.boolean().default(false),
  persistent: z.boolean().default(false),
});
export type SummonDoc = z.infer<typeof summonDocSchema>;

const sanitize = (s: string) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

export function normalizeEntity(entity: string): string {
  const trimmed = entity.trim().toLowerCase().replace(/\s+/g, '_');
  if (trimmed.includes(':')) return trimmed;
  return `minecraft:${trimmed}`;
}

export function isValidEntityName(entity: string): boolean {
  return /^[a-z0-9_]+:[a-z0-9_]+$/.test(normalizeEntity(entity));
}

function nbt(doc: SummonDoc, version: McVersion): string {
  const tags: string[] = [];
  if (doc.customName.trim()) {
    const nameJson = JSON.stringify(doc.customName);
    if (usesComponents(version)) {
      tags.push(`CustomName:'${nameJson}'`);
    } else {
      tags.push(`CustomName:'${nameJson}'`);
    }
  }
  if (doc.invulnerable) tags.push('Invulnerable:1b');
  if (doc.noAI) tags.push('NoAI:1b');
  if (doc.glowing) tags.push('Glowing:1b');
  if (doc.persistent) tags.push('PersistenceRequired:1b');
  if (tags.length === 0) return '';
  return ` {${tags.join(',')}}`;
}

function usesComponents(version: McVersion): boolean {
  return true;
}

export function summonToCommand(doc: SummonDoc, version: McVersion): string {
  const entity = normalizeEntity(doc.entity);
  const coords = doc.useCoordinates
    ? `${doc.x} ${doc.y} ${doc.z}`
    : '~ ~ ~';
  return `/summon ${entity} ${coords}${nbt(doc, version)}`;
}

export function validateSummon(doc: SummonDoc): string[] {
  const errors: string[] = [];
  if (!doc.entity.trim()) errors.push('Choose an entity.');
  else if (!isValidEntityName(doc.entity))
    errors.push('Entity must be a valid identifier like "minecraft:creeper".');
  if (doc.useCoordinates && (doc.y < -64 || doc.y > 320)) {
    errors.push('Y coordinate must be between -64 and 320.');
  }
  return errors;
}

export const suggestedEntities = [
  'minecraft:armor_stand',
  'minecraft:creeper',
  'minecraft:villager',
  'minecraft:zombie',
  'minecraft:sheep',
  'minecraft:cow',
  'minecraft:horse',
  'minecraft:warden',
];
