import type { McVersion } from './minecraft-data';

export interface EnchantDef {
  id: string;
  label: string;
  maxLevel: number;
  /** Item categories this enchantment applies to in vanilla survival. */
  categories: ('sword' | 'pickaxe' | 'axe' | 'shovel' | 'hoe' | 'bow' | 'crossbow' | 'trident' | 'armor' | 'helmet' | 'boots' | 'any' | 'fishing_rod' | 'mace')[];
  /** Enchantments vanilla disallows on the same item. */
  incompatibleWith: string[];
  /** Versions in which this enchantment exists. */
  minVersion?: McVersion;
}

export const ENCHANTMENTS: EnchantDef[] = [
  { id: 'minecraft:protection', label: 'Protection', maxLevel: 4, categories: ['armor'], incompatibleWith: ['minecraft:blast_protection', 'minecraft:fire_protection', 'minecraft:projectile_protection'] },
  { id: 'minecraft:aqua_affinity', label: 'Aqua Affinity', maxLevel: 1, categories: ['helmet'], incompatibleWith: [] },
  { id: 'minecraft:bane_of_arthropods', label: 'Bane of Arthropods', maxLevel: 5, categories: ['sword', 'axe'], incompatibleWith: ['minecraft:sharpness', 'minecraft:smite'] },
  { id: 'minecraft:blast_protection', label: 'Blast Protection', maxLevel: 4, categories: ['armor'], incompatibleWith: ['minecraft:protection', 'minecraft:fire_protection', 'minecraft:projectile_protection'] },
  { id: 'minecraft:channeling', label: 'Channeling', maxLevel: 1, categories: ['trident'], incompatibleWith: ['minecraft:riptide'] },
  { id: 'minecraft:depth_strider', label: 'Depth Strider', maxLevel: 3, categories: ['boots'], incompatibleWith: ['minecraft:frost_walker'] },
  { id: 'minecraft:efficiency', label: 'Efficiency', maxLevel: 5, categories: ['pickaxe', 'axe', 'shovel', 'hoe'], incompatibleWith: [] },
  { id: 'minecraft:feather_falling', label: 'Feather Falling', maxLevel: 4, categories: ['boots'], incompatibleWith: [] },
  { id: 'minecraft:fire_aspect', label: 'Fire Aspect', maxLevel: 2, categories: ['sword'], incompatibleWith: [] },
  { id: 'minecraft:fire_protection', label: 'Fire Protection', maxLevel: 4, categories: ['armor'], incompatibleWith: ['minecraft:protection', 'minecraft:blast_protection', 'minecraft:projectile_protection'] },
  { id: 'minecraft:flame', label: 'Flame', maxLevel: 1, categories: ['bow'], incompatibleWith: [] },
  { id: 'minecraft:fortune', label: 'Fortune', maxLevel: 3, categories: ['pickaxe', 'axe', 'shovel', 'hoe'], incompatibleWith: ['minecraft:silk_touch'] },
  { id: 'minecraft:frost_walker', label: 'Frost Walker', maxLevel: 2, categories: ['boots'], incompatibleWith: ['minecraft:depth_strider'] },
  { id: 'minecraft:impaling', label: 'Impaling', maxLevel: 5, categories: ['trident'], incompatibleWith: [] },
  { id: 'minecraft:infinity', label: 'Infinity', maxLevel: 1, categories: ['bow'], incompatibleWith: ['minecraft:mending'] },
  { id: 'minecraft:knockback', label: 'Knockback', maxLevel: 2, categories: ['sword'], incompatibleWith: [] },
  { id: 'minecraft:looting', label: 'Looting', maxLevel: 3, categories: ['sword'], incompatibleWith: [] },
  { id: 'minecraft:loyalty', label: 'Loyalty', maxLevel: 3, categories: ['trident'], incompatibleWith: ['minecraft:riptide'] },
  { id: 'minecraft:luck_of_the_sea', label: 'Luck of the Sea', maxLevel: 3, categories: ['fishing_rod'], incompatibleWith: [] },
  { id: 'minecraft:lure', label: 'Lure', maxLevel: 3, categories: ['fishing_rod'], incompatibleWith: [] },
  { id: 'minecraft:mending', label: 'Mending', maxLevel: 1, categories: ['any'], incompatibleWith: ['minecraft:infinity'] },
  { id: 'minecraft:multishot', label: 'Multishot', maxLevel: 1, categories: ['crossbow'], incompatibleWith: ['minecraft:piercing'] },
  { id: 'minecraft:piercing', label: 'Piercing', maxLevel: 4, categories: ['crossbow'], incompatibleWith: ['minecraft:multishot'] },
  { id: 'minecraft:power', label: 'Power', maxLevel: 5, categories: ['bow'], incompatibleWith: [] },
  { id: 'minecraft:projectile_protection', label: 'Projectile Protection', maxLevel: 4, categories: ['armor'], incompatibleWith: ['minecraft:protection', 'minecraft:blast_protection', 'minecraft:fire_protection'] },
  { id: 'minecraft:punch', label: 'Punch', maxLevel: 2, categories: ['bow'], incompatibleWith: [] },
  { id: 'minecraft:respiration', label: 'Respiration', maxLevel: 3, categories: ['helmet'], incompatibleWith: [] },
  { id: 'minecraft:riptide', label: 'Riptide', maxLevel: 3, categories: ['trident'], incompatibleWith: ['minecraft:channeling', 'minecraft:loyalty'] },
  { id: 'minecraft:sharpness', label: 'Sharpness', maxLevel: 5, categories: ['sword', 'axe'], incompatibleWith: ['minecraft:smite', 'minecraft:bane_of_arthropods'] },
  { id: 'minecraft:silk_touch', label: 'Silk Touch', maxLevel: 1, categories: ['pickaxe', 'axe', 'shovel', 'hoe'], incompatibleWith: ['minecraft:fortune'] },
  { id: 'minecraft:smite', label: 'Smite', maxLevel: 5, categories: ['sword', 'axe'], incompatibleWith: ['minecraft:sharpness', 'minecraft:bane_of_arthropods'] },
  { id: 'minecraft:soul_speed', label: 'Soul Speed', maxLevel: 3, categories: ['boots'], incompatibleWith: [] },
  { id: 'minecraft:sweeping_edge', label: 'Sweeping Edge', maxLevel: 3, categories: ['sword'], incompatibleWith: [] },
  { id: 'minecraft:swift_sneak', label: 'Swift Sneak', maxLevel: 3, categories: ['any'], incompatibleWith: [] },
  { id: 'minecraft:thorns', label: 'Thorns', maxLevel: 3, categories: ['armor'], incompatibleWith: [] },
  { id: 'minecraft:unbreaking', label: 'Unbreaking', maxLevel: 3, categories: ['any'], incompatibleWith: [] },
  { id: 'minecraft:wind_burst', label: 'Wind Burst', maxLevel: 3, categories: ['mace'], incompatibleWith: [], minVersion: '1.20.5' },
  { id: 'minecraft:density', label: 'Density', maxLevel: 5, categories: ['mace'], incompatibleWith: [], minVersion: '1.20.5' },
  { id: 'minecraft:breach', label: 'Breach', maxLevel: 4, categories: ['mace'], incompatibleWith: [], minVersion: '1.20.5' },
];

export function enchantmentsForVersion(version: McVersion): EnchantDef[] {
  return ENCHANTMENTS.filter((e) => !e.minVersion || version >= e.minVersion);
}

export function getEnchant(id: string): EnchantDef | undefined {
  return ENCHANTMENTS.find((e) => e.id === id || e.id === `minecraft:${id}`);
}

/** Infer the item category from an item id, for compatibility warnings. */
export function itemCategory(item: string): EnchantDef['categories'][number] | 'unknown' {
  const it = item.replace('minecraft:', '');
  if (it.endsWith('_sword')) return 'sword';
  if (it.endsWith('_pickaxe')) return 'pickaxe';
  if (it.endsWith('_axe')) return 'axe';
  if (it.endsWith('_shovel')) return 'shovel';
  if (it.endsWith('_hoe')) return 'hoe';
  if (it === 'bow') return 'bow';
  if (it === 'crossbow') return 'crossbow';
  if (it === 'trident') return 'trident';
  if (it === 'fishing_rod') return 'fishing_rod';
  if (it === 'mace') return 'mace';
  if (it.endsWith('_helmet')) return 'helmet';
  if (it.endsWith('_chestplate') || it.endsWith('elytra') || it.endsWith('_leggings')) return 'armor';
  if (it.endsWith('_boots')) return 'boots';
  if (it === 'shield' || it === 'shears' || it === 'flint_and_steel') return 'any';
  return 'unknown';
}
