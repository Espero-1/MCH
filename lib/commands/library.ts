import type { GiveDoc } from './give';
import type { SummonDoc } from './summon';
import type { TellrawDoc } from './tellraw';
import type { TitleDoc } from './title';

export type LibraryCategory =
  | 'Gameplay'
  | 'Items'
  | 'Entities'
  | 'World & Environment'
  | 'Messages & Display'
  | 'Fun & Special';

export type GeneratorKind = 'give' | 'summon' | 'tellraw' | 'title';

export interface LibraryEntry {
  id: string;
  name: string;
  description: string;
  syntax: string;
  category: LibraryCategory;
  /** Versions the syntax is verified for. */
  versions: string[];
  parameters: { name: string; explanation: string }[];
  generator?: GeneratorKind;
  /** Pre-filled doc for "Open in Generator". */
  preset?: Partial<GiveDoc> | Partial<SummonDoc> | Partial<TellrawDoc> | Partial<TitleDoc>;
}

export const LIBRARY_CATEGORIES: LibraryCategory[] = [
  'Gameplay',
  'Items',
  'Entities',
  'World & Environment',
  'Messages & Display',
  'Fun & Special',
];

export const COMMAND_LIBRARY: LibraryEntry[] = [
  // ── Gameplay ──────────────────────────────────────────────
  {
    id: 'tp-nearest',
    name: 'Teleport to nearest player',
    description: 'Teleports the executing entity to the closest player.',
    syntax: '/tp @s @p',
    category: 'Gameplay',
    versions: ['1.21.4', '1.20.5', '1.20.4'],
    parameters: [
      { name: '@s', explanation: 'The entity being teleported (the command executor).' },
      { name: '@p', explanation: 'The nearest player to the executor.' },
    ],
  },
  {
    id: 'gamemode-adventure',
    name: 'Switch to adventure mode',
    description: 'Changes your own game mode to adventure.',
    syntax: '/gamemode adventure @s',
    category: 'Gameplay',
    versions: ['1.21.4', '1.20.5', '1.20.4'],
    parameters: [
      { name: 'adventure', explanation: 'Target game mode (survival, creative, adventure, spectator).' },
      { name: '@s', explanation: 'Who to apply it to.' },
    ],
  },
  {
    id: 'time-noon',
    name: 'Set time to noon',
    description: 'Sets the world time to midday (6000 ticks).',
    syntax: '/time set noon',
    category: 'Gameplay',
    versions: ['1.21.4', '1.20.5', '1.20.4'],
    parameters: [{ name: 'noon', explanation: 'One of day/noon/night/midnight, or a tick number (0–24000).' }],
  },
  {
    id: 'weather-clear',
    name: 'Clear the weather',
    description: 'Stops rain and thunder.',
    syntax: '/weather clear',
    category: 'Gameplay',
    versions: ['1.21.4', '1.20.5', '1.20.4'],
    parameters: [{ name: 'clear', explanation: 'Also accepts rain or thunder.' }],
  },
  {
    id: 'difficulty-hard',
    name: 'Set difficulty to hard',
    description: 'Raises world difficulty for everyone.',
    syntax: '/difficulty hard',
    category: 'Gameplay',
    versions: ['1.21.4', '1.20.5', '1.20.4'],
    parameters: [{ name: 'hard', explanation: 'peaceful, easy, normal or hard.' }],
  },
  {
    id: 'effect-speed',
    name: 'Give speed to everyone',
    description: 'Gives all players Speed II for 5 minutes without particles.',
    syntax: '/effect give @a minecraft:speed 600 1 true',
    category: 'Gameplay',
    versions: ['1.21.4', '1.20.5', '1.20.4'],
    parameters: [
      { name: '@a', explanation: 'All players.' },
      { name: '600', explanation: 'Duration in ticks (600 = 30s; here 600t = 30s). Use 600 for 30 seconds.' },
      { name: '1', explanation: 'Amplifier 1 = Level II (0 would be Level I).' },
      { name: 'true', explanation: 'Hide particles.' },
    ],
  },

  // ── Items ─────────────────────────────────────────────────
  {
    id: 'give-enchanted-sword',
    name: 'Custom enchanted sword',
    description: 'A diamond sword with Sharpness 255, Looting 255, Unbreaking 255 and Fire Aspect 255.',
    syntax: '/give @s minecraft:diamond_sword[enchantments={levels:{"minecraft:sharpness":255,"minecraft:looting":255,"minecraft:unbreaking":255,"minecraft:fire_aspect":255}}] 1',
    category: 'Items',
    versions: ['1.21.4', '1.20.5'],
    parameters: [
      { name: 'enchantments={levels:{…}}', explanation: 'The 1.20.5+ component form: enchantment id mapped to level.' },
      { name: '255', explanation: 'Levels above vanilla maxima work here because commands allow it.' },
    ],
    generator: 'give',
    preset: {
      item: 'diamond_sword',
      count: 1,
      enchantments: [
        { id: 'minecraft:sharpness', level: 255 },
        { id: 'minecraft:looting', level: 255 },
        { id: 'minecraft:unbreaking', level: 255 },
        { id: 'minecraft:fire_aspect', level: 255 },
      ],
    },
  },
  {
    id: 'give-legacy-enchanted',
    name: 'Enchanted sword (legacy)',
    description: 'The same god sword in pre-1.20.5 NBT format.',
    syntax: '/give @s minecraft:diamond_sword{Enchantments:[{id:"minecraft:sharpness",lvl:255s},{id:"minecraft:looting",lvl:255s}]} 1',
    category: 'Items',
    versions: ['1.20.4'],
    parameters: [
      { name: 'Enchantments', explanation: 'Legacy list-of-compounds form; each entry needs id and lvl.' },
      { name: 'lvl:255s', explanation: 'The s suffix marks a signed short — required in legacy NBT.' },
    ],
    generator: 'give',
    preset: {
      item: 'diamond_sword',
      enchantments: [
        { id: 'minecraft:sharpness', level: 255 },
        { id: 'minecraft:looting', level: 255 },
      ],
    },
  },
  {
    id: 'give-unbreakable-elytra',
    name: 'Unbreakable elytra',
    description: 'Elytra that never loses durability.',
    syntax: '/give @s minecraft:elytra[unbreakable={}] 1',
    category: 'Items',
    versions: ['1.21.4', '1.20.5'],
    parameters: [{ name: 'unbreakable={}', explanation: 'Empty component — its presence alone makes the item unbreakable.' }],
    generator: 'give',
    preset: { item: 'elytra', unbreakable: true },
  },
  {
    id: 'give-named-sword',
    name: 'Named sword with lore',
    description: 'A golden sword with a styled name and two lore lines.',
    syntax: '/give @s minecraft:golden_sword[custom_name={text:"Sunblade",color:"gold",italic:false},lore=[{text:"Forged in the desert",color:"gray"}]] 1',
    category: 'Items',
    versions: ['1.21.4', '1.20.5'],
    parameters: [
      { name: 'custom_name', explanation: 'A text component; italic:false stops vanilla auto-italicizing names.' },
      { name: 'lore', explanation: 'A list of text components shown under the name.' },
    ],
    generator: 'give',
    preset: {
      item: 'golden_sword',
      nameSegments: [
        { id: 'sunblade', text: 'Sunblade', color: 'gold', bold: false, italic: false, underlined: false, strikethrough: false, obfuscated: false },
      ],
      loreLines: [
        [{ id: 'lore1', text: 'Forged in the desert', color: 'gray', bold: false, italic: false, underlined: false, strikethrough: false, obfuscated: false }],
      ],
    },
  },

  // ── Entities ──────────────────────────────────────────────
  {
    id: 'summon-named-zombie',
    name: 'Custom-named zombie',
    description: 'A zombie named in dark red whose nameplate is always visible.',
    syntax: '/summon minecraft:zombie ~ ~ ~ {CustomName:[{text:"Gravelord",color:"dark_red"}],CustomNameVisible:true}',
    category: 'Entities',
    versions: ['1.21.4', '1.20.5'],
    parameters: [
      { name: 'CustomName', explanation: 'A text component; the name survives even without a name tag.' },
      { name: 'CustomNameVisible:true', explanation: 'Show the nameplate through walls and at distance.' },
    ],
    generator: 'summon',
    preset: {
      entity: 'minecraft:zombie',
      nameSegments: [
        { id: 'gravelord', text: 'Gravelord', color: 'dark_red', bold: false, italic: false, underlined: false, strikethrough: false, obfuscated: false },
      ],
      nameVisible: true,
    },
  },
  {
    id: 'summon-boss-zombie',
    name: 'Boss zombie (100 HP)',
    description: 'A zombie with 100 max health, higher attack damage and iron gear.',
    syntax: '/summon minecraft:zombie ~ ~ ~ {Health:100f,attributes:[{id:"minecraft:max_health",base:100},{id:"minecraft:attack_damage",base:8}],equipment:{head:{id:"minecraft:iron_helmet",count:1}}}',
    category: 'Entities',
    versions: ['1.21.4'],
    parameters: [
      { name: 'Health:100f', explanation: 'Current health as a float.' },
      { name: 'attributes', explanation: '1.21.2+ form: lowercase, id without the generic. prefix.' },
      { name: 'equipment', explanation: '1.21.5+ merged equipment map (older versions use HandItems/ArmorItems).' },
    ],
    generator: 'summon',
    preset: {
      entity: 'minecraft:zombie',
      health: 100,
      attributes: [
        { attribute: 'max_health', value: 100 },
        { attribute: 'attack_damage', value: 8 },
      ],
      equipment: { mainhand: '', offhand: '', head: 'iron_helmet', chest: '', legs: '', feet: '' },
    },
  },
  {
    id: 'summon-armed-skeleton',
    name: 'Skeleton with enchanted bow',
    description: 'A skeleton holding a Power III bow.',
    syntax: '/summon minecraft:skeleton ~ ~ ~ {equipment:{mainhand:{id:"minecraft:bow",count:1,components:{"minecraft:enchantments":{levels:{"minecraft:power":3}}}}}}',
    category: 'Entities',
    versions: ['1.21.4'],
    parameters: [
      { name: 'components', explanation: 'Item components can be nested inside equipment items.' },
    ],
  },
  {
    id: 'summon-invisible-creeper',
    name: 'Invisible creeper',
    description: 'A creeper with an invisibility effect — spooky trap.',
    syntax: '/summon minecraft:creeper ~ ~ ~ {active_effects:[{id:"minecraft:invisibility",duration:1000000,amplifier:0b}]}',
    category: 'Entities',
    versions: ['1.21.4', '1.20.5'],
    parameters: [{ name: 'active_effects', explanation: 'Lowercase since 1.20.5; duration in ticks.' }],
    generator: 'summon',
    preset: {
      entity: 'minecraft:creeper',
      effects: [{ id: 'minecraft:invisibility', durationTicks: 1000000, amplifier: 0 }],
    },
  },

  // ── World & Environment ───────────────────────────────────
  {
    id: 'setblock-stone',
    name: 'Place a block',
    description: 'Replaces the block at your position with stone.',
    syntax: '/setblock ~ ~ ~ minecraft:stone',
    category: 'World & Environment',
    versions: ['1.21.4', '1.20.5', '1.20.4'],
    parameters: [
      { name: '~ ~ ~', explanation: 'Relative coordinates (offsets from the executor).' },
      { name: 'minecraft:stone', explanation: 'The block id to place.' },
    ],
  },
  {
    id: 'fill-glass',
    name: 'Fill an area with glass',
    description: 'Fills a 5×5×5 cube of glass relative to you.',
    syntax: '/fill ~ ~ ~ ~5 ~5 ~5 minecraft:glass',
    category: 'World & Environment',
    versions: ['1.21.4', '1.20.5', '1.20.4'],
    parameters: [
      { name: 'two corner positions', explanation: 'The two opposite corners of the region to fill.' },
    ],
  },
  {
    id: 'clone-region',
    name: 'Copy a region',
    description: 'Clones the region between two corners to the current position.',
    syntax: '/clone ~ ~ ~ ~10 ~10 ~10 ~ ~ ~',
    category: 'World & Environment',
    versions: ['1.21.4', '1.20.5', '1.20.4'],
    parameters: [
      { name: 'begin end target', explanation: 'Two source corners, then the destination corner.' },
    ],
  },

  // ── Messages & Display ────────────────────────────────────
  {
    id: 'tellraw-clickable',
    name: 'Clickable link message',
    description: 'A chat message that opens a URL when clicked.',
    syntax: '/tellraw @a {"text":"Visit our site","color":"aqua","underlined":true,"clickEvent":{"action":"open_url","value":"https://minecraft.net"},"hoverEvent":{"action":"show_text","value":"Click me"}}',
    category: 'Messages & Display',
    versions: ['1.21.4', '1.20.5', '1.20.4'],
    parameters: [
      { name: 'clickEvent', explanation: 'open_url, run_command, suggest_command or copy_to_clipboard.' },
      { name: 'hoverEvent', explanation: 'Shows a tooltip when the mouse rests on the text.' },
    ],
    generator: 'tellraw',
    preset: {
      segments: [
        {
          id: 'visit', text: 'Visit our site', color: 'aqua', bold: false, italic: false,
          underlined: true, strikethrough: false, obfuscated: false,
          font: 'minecraft:default', insertion: '',
          clickEventType: 'open_url', clickEventValue: 'https://minecraft.net',
          hoverEventType: 'show_text', hoverEventValue: 'Click me',
        },
      ],
    },
  },
  {
    id: 'title-welcome',
    name: 'Welcome title',
    description: 'Big centered title with a subtitle.',
    syntax: '/title @a times 10 100 20\n/title @a subtitle {"text":"Enjoy your stay","color":"gold"}\n/title @a title {"text":"Welcome!","color":"green","bold":true}',
    category: 'Messages & Display',
    versions: ['1.21.4', '1.20.5', '1.20.4'],
    parameters: [
      { name: 'times', explanation: 'fadeIn, stay, fadeOut — all in ticks.' },
      { name: 'subtitle before title', explanation: 'Set the subtitle first so it displays with the title.' },
    ],
    generator: 'title',
    preset: {
      mainTitle: 'Welcome!',
      subtitle: 'Enjoy your stay',
      fadeIn: 10,
      stay: 100,
      fadeOut: 20,
      color: 'green',
      bold: true,
      italic: false,
      target: '@a',
    },
  },
  {
    id: 'actionbar-hi',
    name: 'Actionbar message',
    description: 'Shows text above the hotbar instead of center-screen.',
    syntax: '/title @a actionbar {"text":"Quest updated","color":"yellow"}',
    category: 'Messages & Display',
    versions: ['1.21.4', '1.20.5', '1.20.4'],
    parameters: [{ name: 'actionbar', explanation: 'One of title, subtitle or actionbar.' }],
  },

  // ── Fun & Special ─────────────────────────────────────────
  {
    id: 'fun-sheep-rain',
    name: 'Sheep rain',
    description: 'Summons 10 sheep 10 blocks above you. Use responsibly.',
    syntax: '/summon minecraft:sheep ~ ~10 ~',
    category: 'Fun & Special',
    versions: ['1.21.4', '1.20.5', '1.20.4'],
    parameters: [{ name: '~ ~10 ~', explanation: 'Ten blocks above the executor.' }],
  },
  {
    id: 'fun-confetti',
    name: 'Firework confetti',
    description: 'A small explosion of colored firework sparks.',
    syntax: '/summon minecraft:firework_rocket ~ ~ ~ {LifeTime:1,FireworksItem:{id:"minecraft:firework_rocket",count:1,components:{"minecraft:fireworks":{explosions:[{type:"small_ball",colors:[I;16711680,65280]}]}}}}',
    category: 'Fun & Special',
    versions: ['1.21.4'],
    parameters: [{ name: 'explosions', explanation: 'Shape and colors of the firework burst.' }],
  },
  {
    id: 'fun-dancing-armor-stand',
    name: 'Spinning armor stand',
    description: 'An armor stand with a huge rotation speed for effect builds.',
    syntax: '/summon minecraft:armor_stand ~ ~ ~ {NoGravity:true,Invulnerable:true,Rotation:[90f,0f]}',
    category: 'Fun & Special',
    versions: ['1.21.4', '1.20.5', '1.20.4'],
    parameters: [{ name: 'Rotation', explanation: '[yaw, pitch] in degrees.' }],
  },
];
