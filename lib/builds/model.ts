import type { Coords } from '@/lib/survival/data';

/** A single placed voxel: integer grid position + Minecraft block id. */
export interface Voxel {
  x: number;
  y: number;
  z: number;
  block: string;
}

export interface BuildDoc {
  name: string;
  /** Key is `${x},${y},${z}`; value is block id like "stone_bricks". */
  blocks: Record<string, string>;
}

export const keyOf = (x: number, y: number, z: number) => `${x},${y},${z}`;
export const parseKey = (key: string): Coords => {
  const [x, y, z] = key.split(',').map(Number);
  return { x, y, z };
};

export function emptyBuild(name = 'Untitled build'): BuildDoc {
  return { name, blocks: {} };
}

// ── Block palette ───────────────────────────────────────────
export interface BlockDef {
  id: string;
  label: string;
  /** Base color for rendering (Minecraft-inspired, not textures). */
  color: string;
  category: BlockCategory;
}

export type BlockCategory =
  | 'Natural'
  | 'Stone & Bricks'
  | 'Wood'
  | 'Building'
  | 'Decoration'
  | 'Glass & Light';

export const BLOCK_CATEGORIES: BlockCategory[] = [
  'Natural',
  'Stone & Bricks',
  'Wood',
  'Building',
  'Decoration',
  'Glass & Light',
];

export const BLOCK_PALETTE: BlockDef[] = [
  // Natural
  { id: 'grass_block', label: 'Grass Block', color: '#7CBD6B', category: 'Natural' },
  { id: 'dirt', label: 'Dirt', color: '#8B6D4B', category: 'Natural' },
  { id: 'coarse_dirt', label: 'Coarse Dirt', color: '#7A5B3E', category: 'Natural' },
  { id: 'sand', label: 'Sand', color: '#E7DDA8', category: 'Natural' },
  { id: 'gravel', label: 'Gravel', color: '#9A9A9A', category: 'Natural' },
  { id: 'clay', label: 'Clay', color: '#A3A8B5', category: 'Natural' },
  { id: 'snow_block', label: 'Snow Block', color: '#F2FAFA', category: 'Natural' },
  { id: 'moss_block', label: 'Moss Block', color: '#6A7F35', category: 'Natural' },
  { id: 'mud', label: 'Mud', color: '#5C5148', category: 'Natural' },
  // Stone & Bricks
  { id: 'stone', label: 'Stone', color: '#8C8C8C', category: 'Stone & Bricks' },
  { id: 'cobblestone', label: 'Cobblestone', color: '#7E7E76', category: 'Stone & Bricks' },
  { id: 'mossy_cobblestone', label: 'Mossy Cobblestone', color: '#6B7A5C', category: 'Stone & Bricks' },
  { id: 'stone_bricks', label: 'Stone Bricks', color: '#7B7B7B', category: 'Stone & Bricks' },
  { id: 'mossy_stone_bricks', label: 'Mossy Stone Bricks', color: '#6E7A6A', category: 'Stone & Bricks' },
  { id: 'cracked_stone_bricks', label: 'Cracked Stone Bricks', color: '#6F6F6F', category: 'Stone & Bricks' },
  { id: 'deepslate', label: 'Deepslate', color: '#4C4E55', category: 'Stone & Bricks' },
  { id: 'deepslate_bricks', label: 'Deepslate Bricks', color: '#484A50', category: 'Stone & Bricks' },
  { id: 'blackstone', label: 'Blackstone', color: '#2E2A2F', category: 'Stone & Bricks' },
  { id: 'polished_blackstone', label: 'Polished Blackstone', color: '#322E33', category: 'Stone & Bricks' },
  { id: 'granite', label: 'Granite', color: '#9B6B53', category: 'Stone & Bricks' },
  { id: 'diorite', label: 'Diorite', color: '#BCBCBE', category: 'Stone & Bricks' },
  { id: 'andesite', label: 'Andesite', color: '#84888A', category: 'Stone & Bricks' },
  { id: 'calcite', label: 'Calcite', color: '#DFDFDA', category: 'Stone & Bricks' },
  { id: 'tuff', label: 'Tuff', color: '#6D6E67', category: 'Stone & Bricks' },
  { id: 'terracotta', label: 'Terracotta', color: '#985D42', category: 'Stone & Bricks' },
  { id: 'netherrack', label: 'Netherrack', color: '#773939', category: 'Stone & Bricks' },
  { id: 'end_stone', label: 'End Stone', color: '#DBDE9E', category: 'Stone & Bricks' },
  // Wood
  { id: 'oak_planks', label: 'Oak Planks', color: '#B8945F', category: 'Wood' },
  { id: 'spruce_planks', label: 'Spruce Planks', color: '#7A5537', category: 'Wood' },
  { id: 'birch_planks', label: 'Birch Planks', color: '#D7C185', category: 'Wood' },
  { id: 'jungle_planks', label: 'Jungle Planks', color: '#A8704C', category: 'Wood' },
  { id: 'acacia_planks', label: 'Acacia Planks', color: '#BA6337', category: 'Wood' },
  { id: 'dark_oak_planks', label: 'Dark Oak Planks', color: '#4F3218', category: 'Wood' },
  { id: 'mangrove_planks', label: 'Mangrove Planks', color: '#773934', category: 'Wood' },
  { id: 'cherry_planks', label: 'Cherry Planks', color: '#E2A5A5', category: 'Wood' },
  { id: 'bamboo_planks', label: 'Bamboo Planks', color: '#C3B466', category: 'Wood' },
  { id: 'crimson_planks', label: 'Crimson Planks', color: '#7B3B51', category: 'Wood' },
  { id: 'warped_planks', label: 'Warped Planks', color: '#3A8E8C', category: 'Wood' },
  { id: 'oak_log', label: 'Oak Log', color: '#9C7F4E', category: 'Wood' },
  { id: 'spruce_log', label: 'Spruce Log', color: '#6B5637', category: 'Wood' },
  { id: 'stripped_oak_log', label: 'Stripped Oak Log', color: '#C4A568', category: 'Wood' },
  // Building
  { id: 'white_concrete', label: 'White Concrete', color: '#CFD5D6', category: 'Building' },
  { id: 'light_gray_concrete', label: 'Light Gray Concrete', color: '#9BA2A0', category: 'Building' },
  { id: 'gray_concrete', label: 'Gray Concrete', color: '#565B5D', category: 'Building' },
  { id: 'black_concrete', label: 'Black Concrete', color: '#1B1C21', category: 'Building' },
  { id: 'red_concrete', label: 'Red Concrete', color: '#B02E26', category: 'Building' },
  { id: 'orange_concrete', label: 'Orange Concrete', color: '#E06500', category: 'Building' },
  { id: 'yellow_concrete', label: 'Yellow Concrete', color: '#F1AF15', category: 'Building' },
  { id: 'lime_concrete', label: 'Lime Concrete', color: '#70B919', category: 'Building' },
  { id: 'green_concrete', label: 'Green Concrete', color: '#4A3315', category: 'Building' },
  { id: 'cyan_concrete', label: 'Cyan Concrete', color: '#167E86', category: 'Building' },
  { id: 'blue_concrete', label: 'Blue Concrete', color: '#2C3F9E', category: 'Building' },
  { id: 'purple_concrete', label: 'Purple Concrete', color: '#64209C', category: 'Building' },
  { id: 'magenta_concrete', label: 'Magenta Concrete', color: '#C544B4', category: 'Building' },
  { id: 'pink_concrete', label: 'Pink Concrete', color: '#D5A7BC', category: 'Building' },
  { id: 'brown_concrete', label: 'Brown Concrete', color: '#603C20', category: 'Building' },
  { id: 'white_wool', label: 'White Wool', color: '#E9ECEC', category: 'Building' },
  { id: 'red_wool', label: 'Red Wool', color: '#B02E26', category: 'Building' },
  { id: 'blue_wool', label: 'Blue Wool', color: '#3C44A9', category: 'Building' },
  { id: 'iron_block', label: 'Iron Block', color: '#D8D8D8', category: 'Building' },
  { id: 'gold_block', label: 'Gold Block', color: '#F5CE42', category: 'Building' },
  { id: 'diamond_block', label: 'Diamond Block', color: '#4AEDD9', category: 'Building' },
  { id: 'emerald_block', label: 'Emerald Block', color: '#3DD84C', category: 'Building' },
  { id: 'netherite_block', label: 'Netherite Block', color: '#453F42', category: 'Building' },
  { id: 'copper_block', label: 'Copper Block', color: '#C16E45', category: 'Building' },
  { id: 'quartz_block', label: 'Quartz Block', color: '#ECE9E4', category: 'Building' },
  { id: 'purpur_block', label: 'Purpur Block', color: '#A97BA5', category: 'Building' },
  { id: 'prismarine', label: 'Prismarine', color: '#639A8C', category: 'Building' },
  { id: 'dark_prismarine', label: 'Dark Prismarine', color: '#33624A', category: 'Building' },
  // Decoration
  { id: 'bookshelf', label: 'Bookshelf', color: '#8A6E43', category: 'Decoration' },
  { id: 'crafting_table', label: 'Crafting Table', color: '#9C734F', category: 'Decoration' },
  { id: 'furnace', label: 'Furnace', color: '#767676', category: 'Decoration' },
  { id: 'hay_block', label: 'Hay Bale', color: '#C09B32', category: 'Decoration' },
  { id: 'melon', label: 'Melon', color: '#7FB520', category: 'Decoration' },
  { id: 'pumpkin', label: 'Pumpkin', color: '#C77E26', category: 'Decoration' },
  { id: 'red_mushroom_block', label: 'Red Mushroom Block', color: '#B84B4B', category: 'Decoration' },
  { id: 'sponge', label: 'Sponge', color: '#C7C74B', category: 'Decoration' },
  // Glass & Light
  { id: 'glass', label: 'Glass', color: '#B8D2D5', category: 'Glass & Light' },
  { id: 'tinted_glass', label: 'Tinted Glass', color: '#4A4453', category: 'Glass & Light' },
  { id: 'white_stained_glass', label: 'White Stained Glass', color: '#D8E4E5', category: 'Glass & Light' },
  { id: 'sea_lantern', label: 'Sea Lantern', color: '#BFD8D6', category: 'Glass & Light' },
  { id: 'glowstone', label: 'Glowstone', color: '#C9A568', category: 'Glass & Light' },
  { id: 'shroomlight', label: 'Shroomlight', color: '#F0A85B', category: 'Glass & Light' },
  { id: 'jack_o_lantern', label: 'Jack o\u2019Lantern', color: '#D39A2E', category: 'Glass & Light' },
];

const paletteMap = new Map(BLOCK_PALETTE.map((b) => [b.id, b]));

export function getBlockDef(id: string): BlockDef {
  return (
    paletteMap.get(id) ?? { id, label: id.replace(/_/g, ' '), color: '#8C8C8C', category: 'Building' }
  );
}

export function searchBlocks(query: string): BlockDef[] {
  const q = query.trim().toLowerCase();
  if (!q) return BLOCK_PALETTE;
  return BLOCK_PALETTE.filter(
    (b) => b.label.toLowerCase().includes(q) || b.id.includes(q)
  );
}

// ── Operations (pure, for undo/redo) ────────────────────────
export function placeBlock(doc: BuildDoc, x: number, y: number, z: number, block: string): BuildDoc {
  const k = keyOf(x, y, z);
  if (doc.blocks[k] === block) return doc;
  return { ...doc, blocks: { ...doc.blocks, [k]: block } };
}

export function removeBlock(doc: BuildDoc, x: number, y: number, z: number): BuildDoc {
  const k = keyOf(x, y, z);
  if (!(k in doc.blocks)) return doc;
  const next = { ...doc.blocks };
  delete next[k];
  return { ...doc, blocks: next };
}

export function replaceBlock(doc: BuildDoc, x: number, y: number, z: number, block: string): BuildDoc {
  return placeBlock(doc, x, y, z, block);
}

// ── Statistics ──────────────────────────────────────────────
export interface BuildStats {
  total: number;
  byBlock: { block: string; count: number }[];
  dimensions: { width: number; height: number; length: number } | null;
  min: Coords | null;
}

export function buildStats(doc: BuildDoc): BuildStats {
  const counts = new Map<string, number>();
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  let total = 0;

  for (const key of Object.keys(doc.blocks)) {
    const { x, y, z } = parseKey(key);
    minX = Math.min(minX, x); minY = Math.min(minY, y); minZ = Math.min(minZ, z);
    maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); maxZ = Math.max(maxZ, z);
    const b = doc.blocks[key];
    counts.set(b, (counts.get(b) ?? 0) + 1);
    total++;
  }

  if (total === 0) {
    return { total: 0, byBlock: [], dimensions: null, min: null };
  }

  return {
    total,
    byBlock: Array.from(counts.entries())
      .map(([block, count]) => ({ block, count }))
      .sort((a, b) => b.count - a.count),
    dimensions: { width: maxX - minX + 1, height: maxY - minY + 1, length: maxZ - minZ + 1 },
    min: { x: minX, y: minY, z: minZ },
  };
}

// ── Serialization (blueprint import/export prep) ────────────
export const BLUEPRINT_FORMAT_VERSION = 1;

export interface BlueprintFile {
  format: 'mch-blueprint';
  version: number;
  name: string;
  blocks: Record<string, string>;
  exportedAt: string;
}

export function toBlueprint(doc: BuildDoc): BlueprintFile {
  return {
    format: 'mch-blueprint',
    version: BLUEPRINT_FORMAT_VERSION,
    name: doc.name,
    blocks: doc.blocks,
    exportedAt: new Date().toISOString(),
  };
}

export function parseBlueprint(json: string): { doc: BuildDoc } | { error: string } {
  try {
    const raw = JSON.parse(json) as Partial<BlueprintFile>;
    if (raw.format !== 'mch-blueprint' || typeof raw.blocks !== 'object' || raw.blocks === null) {
      return { error: 'This does not look like an MCH blueprint file.' };
    }
    const blocks: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw.blocks)) {
      if (!/^-?\d+,-?\d+,-?\d+$/.test(k) || typeof v !== 'string' || !v.trim()) {
        return { error: 'Blueprint block data is invalid.' };
      }
      blocks[k] = v.trim();
    }
    return { doc: { name: raw.name?.trim() || 'Imported build', blocks } };
  } catch {
    return { error: 'Blueprint file is not valid JSON.' };
  }
}
