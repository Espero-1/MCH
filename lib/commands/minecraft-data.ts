export const MC_VERSIONS = ['1.21.4', '1.20.5', '1.20.4'] as const;
export type McVersion = (typeof MC_VERSIONS)[number];

/** 1.20.5+ uses item components ([...]) instead of NBT ({...}) for /give. */
export function usesComponents(version: McVersion): boolean {
  return version !== '1.20.4';
}

/** 1.21.2+ renamed Attributes -> attributes and dropped the generic. prefix. */
export function usesLowercaseAttributes(version: McVersion): boolean {
  return version === '1.21.4';
}

/** 1.21.4+ custom_model_data takes a compound ({floats:[…]}); earlier takes an int. */
export function usesCustomModelDataObject(version: McVersion): boolean {
  return version === '1.21.4';
}

export const MC_COLORS = [
  'black',
  'dark_blue',
  'dark_green',
  'dark_aqua',
  'dark_red',
  'dark_purple',
  'gold',
  'gray',
  'dark_gray',
  'blue',
  'green',
  'aqua',
  'red',
  'light_purple',
  'yellow',
  'white',
] as const;
export type McColor = (typeof MC_COLORS)[number];

/** Hex values matching vanilla chat formatting, for previews. */
export const MC_COLOR_HEX: Record<McColor, string> = {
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

export const MC_FONTS = ['minecraft:default', 'minecraft:uniform', 'minecraft:mono'] as const;

/** Common items for /give, all valid for 1.20.5+ and 1.21.x. */
export const COMMON_ITEMS = [
  'diamond',
  'diamond_sword',
  'diamond_pickaxe',
  'netherite_sword',
  'netherite_pickaxe',
  'iron_sword',
  'golden_apple',
  'enchanted_golden_apple',
  'elytra',
  'totem_of_undying',
  'oak_log',
  'stone',
  'cobblestone',
  'glass',
  'torch',
  'chest',
  'crafting_table',
  'furnace',
  'bucket',
  'water_bucket',
  'arrow',
  'bow',
  'crossbow',
  'shield',
  'bread',
  'cooked_beef',
  'gold_ingot',
  'iron_ingot',
  'stick',
  'command_block',
  'barrier',
  'structure_block',
  'writable_book',
  'name_tag',
  'saddle',
  'ender_pearl',
  'eye_of_ender',
  'firework_rocket',
] as const;

/** Common entities for /summon, valid for 1.20.5+ and 1.21.x. */
export const COMMON_ENTITIES = [
  'minecraft:armor_stand',
  'minecraft:bat',
  'minecraft:cat',
  'minecraft:creeper',
  'minecraft:cow',
  'minecraft:chicken',
  'minecraft:pig',
  'minecraft:sheep',
  'minecraft:wolf',
  'minecraft:horse',
  'minecraft:villager',
  'minecraft:iron_golem',
  'minecraft:zombie',
  'minecraft:skeleton',
  'minecraft:spider',
  'minecraft:enderman',
  'minecraft:witch',
  'minecraft:blaze',
  'minecraft:ender_dragon',
  'minecraft:wither',
  'minecraft:warden',
  'minecraft:allay',
  'minecraft:bee',
  'minecraft:axolotl',
  'minecraft:camel',
  'minecraft:sniffer',
  'minecraft:boat',
  'minecraft:minecart',
  'minecraft:firework_rocket',
  'minecraft:item_display',
  'minecraft:block_display',
] as const;

export const BROADCAST_TARGETS = ['@a', '@p', '@s', '@e', '@r', '@everyone'] as const;
export type BroadcastTarget = (typeof BROADCAST_TARGETS)[number];
