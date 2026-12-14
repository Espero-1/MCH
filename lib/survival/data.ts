/** Structured Minecraft data for Survival Studio. */

// ── Blocks & stacks ─────────────────────────────────────────
export const COMMON_BLOCKS = [
  'cobblestone', 'stone', 'oak_planks', 'oak_log', 'glass', 'dirt', 'sand',
  'deepslate', 'iron_block', 'gold_block', 'diamond_block', 'white_wool',
  'bricks', 'quartz_block', 'oak_stairs', 'torch', 'ladder', 'oak_slab',
] as const;

/** Items that stack to 16 instead of 64. */
const STACK_16 = new Set(['snowball', 'egg', 'ender_pearl', 'sign', 'oak_sign', 'banner']);

export function stackSize(item: string): number {
  return STACK_16.has(item.replace('minecraft:', '')) ? 16 : 64;
}

export function formatStacks(total: number, size = 64): string {
  const stacks = Math.floor(total / size);
  const rem = total % size;
  if (stacks === 0) return `${total}`;
  if (rem === 0) return `${stacks} stack${stacks > 1 ? 's' : ''}`;
  return `${stacks} stack${stacks > 1 ? 's' : ''} + ${rem}`;
}

// ── Crafting recipes (Java 1.20.4 – 1.21.4 identical) ───────
export interface Recipe {
  id: string;
  label: string;
  output: number;
  /** Only craftable in recipes; smelting/other methods are not covered. */
  ingredients: { item: string; count: number }[];
}

export const RECIPES: Recipe[] = [
  { id: 'oak_planks', label: 'Oak Planks', output: 4, ingredients: [{ item: 'oak_log', count: 1 }] },
  { id: 'stick', label: 'Stick', output: 4, ingredients: [{ item: 'oak_planks', count: 2 }] },
  { id: 'crafting_table', label: 'Crafting Table', output: 1, ingredients: [{ item: 'oak_planks', count: 4 }] },
  { id: 'furnace', label: 'Furnace', output: 1, ingredients: [{ item: 'cobblestone', count: 8 }] },
  { id: 'chest', label: 'Chest', output: 1, ingredients: [{ item: 'oak_planks', count: 8 }] },
  { id: 'torch', label: 'Torch', output: 4, ingredients: [{ item: 'stick', count: 1 }, { item: 'coal', count: 1 }] },
  { id: 'ladder', label: 'Ladder', output: 3, ingredients: [{ item: 'stick', count: 7 }] },
  { id: 'oak_stairs', label: 'Oak Stairs', output: 4, ingredients: [{ item: 'oak_planks', count: 6 }] },
  { id: 'oak_slab', label: 'Oak Slab', output: 6, ingredients: [{ item: 'oak_planks', count: 3 }] },
  { id: 'glass_bottle', label: 'Glass Bottle', output: 3, ingredients: [{ item: 'glass', count: 3 }] },
  { id: 'iron_pickaxe', label: 'Iron Pickaxe', output: 1, ingredients: [{ item: 'iron_ingot', count: 3 }, { item: 'stick', count: 2 }] },
  { id: 'iron_sword', label: 'Iron Sword', output: 1, ingredients: [{ item: 'iron_ingot', count: 2 }, { item: 'stick', count: 1 }] },
  { id: 'diamond_pickaxe', label: 'Diamond Pickaxe', output: 1, ingredients: [{ item: 'diamond', count: 3 }, { item: 'stick', count: 2 }] },
  { id: 'diamond_sword', label: 'Diamond Sword', output: 1, ingredients: [{ item: 'diamond', count: 2 }, { item: 'stick', count: 1 }] },
  { id: 'bow', label: 'Bow', output: 1, ingredients: [{ item: 'stick', count: 3 }, { item: 'string', count: 3 }] },
  { id: 'arrow', label: 'Arrow', output: 4, ingredients: [{ item: 'stick', count: 1 }, { item: 'flint', count: 1 }, { item: 'feather', count: 1 }] },
  { id: 'shield', label: 'Shield', output: 1, ingredients: [{ item: 'oak_planks', count: 6 }, { item: 'iron_ingot', count: 1 }] },
  { id: 'bucket', label: 'Bucket', output: 1, ingredients: [{ item: 'iron_ingot', count: 3 }] },
  { id: 'shears', label: 'Shears', output: 1, ingredients: [{ item: 'iron_ingot', count: 2 }] },
  { id: 'flint_and_steel', label: 'Flint and Steel', output: 1, ingredients: [{ item: 'iron_ingot', count: 1 }, { item: 'flint', count: 1 }] },
  { id: 'compass', label: 'Compass', output: 1, ingredients: [{ item: 'iron_ingot', count: 4 }, { item: 'redstone', count: 1 }] },
  { id: 'map', label: 'Empty Map', output: 1, ingredients: [{ item: 'compass', count: 1 }, { item: 'paper', count: 8 }] },
];

/** Items with no crafting recipe on file (raw materials etc.). */
export function getRecipe(id: string): Recipe | undefined {
  return RECIPES.find((r) => r.id === id);
}

export interface CraftPlan {
  raw: Record<string, number>;
  crafts: { item: string; times: number }[];
}

/** Recursively expand an item into raw materials and intermediate crafts. */
export function planCrafting(item: string, quantity: number): CraftPlan | null {
  const recipe = getRecipe(item);
  if (!recipe) return null;
  const raw: Record<string, number> = {};
  const crafts: Record<string, number> = {};
  const walk = (id: string, needed: number) => {
    const r = getRecipe(id);
    if (!r) {
      raw[id] = (raw[id] ?? 0) + needed;
      return;
    }
    crafts[id] = (crafts[id] ?? 0) + Math.ceil(needed / r.output);
    for (const ing of r.ingredients) {
      walk(ing.item, Math.ceil((needed * ing.count) / r.output));
    }
  };
  walk(item, quantity);
  return {
    raw,
    crafts: Object.entries(crafts).map(([id, times]) => ({ item: id, times })),
  };
}

// ── Potion brewing (Java 1.20.4 – 1.21.4 identical) ─────────
export interface PotionRecipe {
  id: string;
  label: string;
  effect: string;
  /** Secondary ingredient added to an Awkward Potion (or water bottle for a few). */
  ingredient: string;
  normalDuration: string;
  extendedDuration: string;
  /** Redstone extends; glowstone upgrades to level II where supported. */
  levelIISupported: boolean;
  notes?: string;
}

export const POTION_BASE_STEPS = [
  'Fill 1–3 glass bottles with water (right-click a water source).',
  'Add Blaze Powder as fuel for the brewing stand.',
  'Place a Nether Wart in the top slot → Awkward Potion (base for almost every effect).',
  'Add the effect ingredient in the top slot to finish the potion.',
  'Optional: Redstone extends duration, Glowstone upgrades to Level II (where supported).',
  'Optional: Gunpowder makes it a splash potion; splash + Dragon\u2019s Breath makes it lingering.',
];

export const POTIONS: PotionRecipe[] = [
  { id: 'night_vision', label: 'Night Vision', effect: 'See in the dark', ingredient: 'Golden Carrot', normalDuration: '3:00', extendedDuration: '8:00', levelIISupported: false },
  { id: 'invisibility', label: 'Invisibility', effect: 'Players invisible (no armor)', ingredient: 'Fermented Spider Eye', normalDuration: '3:00', extendedDuration: '8:00', levelIISupported: false, notes: 'Brew from Night Vision potion.' },
  { id: 'speed', label: 'Speed', effect: '+20% movement speed', ingredient: 'Sugar', normalDuration: '3:00', extendedDuration: '8:00', levelIISupported: true },
  { id: 'slowness', label: 'Slowness', effect: '−15% movement speed', ingredient: 'Fermented Spider Eye', normalDuration: '1:30', extendedDuration: '4:00', levelIISupported: true },
  { id: 'strength', label: 'Strength', effect: '+3 melee damage', ingredient: 'Blaze Powder', normalDuration: '3:00', extendedDuration: '8:00', levelIISupported: true },
  { id: 'fire_resistance', label: 'Fire Resistance', effect: 'Immune to fire and lava', ingredient: 'Magma Cream', normalDuration: '3:00', extendedDuration: '8:00', levelIISupported: false },
  { id: 'water_breathing', label: 'Water Breathing', effect: 'Breathe underwater', ingredient: 'Pufferfish', normalDuration: '3:00', extendedDuration: '8:00', levelIISupported: false },
  { id: 'leaping', label: 'Leaping', effect: 'Higher jumps', ingredient: 'Rabbit\u2019s Foot', normalDuration: '3:00', extendedDuration: '8:00', levelIISupported: true },
  { id: 'regeneration', label: 'Regeneration', effect: 'Heal over time', ingredient: 'Ghast Tear', normalDuration: '0:45', extendedDuration: '1:30', levelIISupported: true },
  { id: 'healing', label: 'Healing', effect: 'Instant health restore', ingredient: 'Glistering Melon Slice', normalDuration: 'instant', extendedDuration: '—', levelIISupported: true },
  { id: 'harming', label: 'Harming', effect: 'Instant damage', ingredient: 'Fermented Spider Eye', normalDuration: 'instant', extendedDuration: '—', levelIISupported: true, notes: 'Brew from Healing or Poison potion.' },
  { id: 'poison', label: 'Poison', effect: 'Damage over time (never kills)', ingredient: 'Spider Eye', normalDuration: '0:45', extendedDuration: '1:30', levelIISupported: true },
  { id: 'slow_falling', label: 'Slow Falling', effect: 'No fall damage', ingredient: 'Phantom Membrane', normalDuration: '1:30', extendedDuration: '4:00', levelIISupported: false },
  { id: 'turtle_master', label: 'Turtle Master', effect: 'Slowness IV + Resistance III', ingredient: 'Turtle Shell', normalDuration: '0:20', extendedDuration: '0:40', levelIISupported: true },
];

// ── Coordinate conversion (Overworld ↔ Nether, 1:8) ─────────
export interface Coords {
  x: number;
  y: number;
  z: number;
}

export function toNether(c: Coords): Coords {
  return { x: Math.floor(c.x / 8), y: c.y, z: Math.floor(c.z / 8) };
}

export function toOverworld(c: Coords): Coords {
  return { x: c.x * 8, y: c.y, z: c.z * 8 };
}

// ── XP (Java Edition level cost formula) ────────────────────
/** XP needed to advance from level L to L+1. */
export function xpForNextLevel(level: number): number {
  if (level < 0) return 0;
  if (level <= 15) return 2 * level + 7;
  if (level <= 30) return 5 * level - 38;
  return 9 * level - 158;
}

/** Total XP held at a given level (sum of all level costs). */
export function totalXpAtLevel(level: number): number {
  let sum = 0;
  for (let l = 0; l < level; l++) sum += xpForNextLevel(l);
  return sum;
}

/** XP needed to go from `from` to `to` levels. */
export function xpBetweenLevels(from: number, to: number): number {
  if (to <= from) return 0;
  return totalXpAtLevel(to) - totalXpAtLevel(from);
}
