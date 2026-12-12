import { giveToCommand, validateGive, giveWarnings, type GiveDoc } from '../lib/commands/give';
import type { McVersion } from '../lib/commands/minecraft-data';

const versions: McVersion[] = ['1.21.4', '1.20.5', '1.20.4'];
const base: GiveDoc = { item: 'diamond_sword', count: 1, customName: '', target: '@s', enchantments: [] };

const cases: [string, GiveDoc][] = [
  ['normal sword', base],
  ['sharpness V', { ...base, enchantments: [{ id: 'minecraft:sharpness', level: 5 }] }],
  ['multi ench', { ...base, enchantments: [{ id: 'minecraft:sharpness', level: 5 }, { id: 'minecraft:unbreaking', level: 3 }] }],
  ['sharpness 255', { ...base, enchantments: [{ id: 'minecraft:sharpness', level: 255 }] }],
  ['four at 255', { ...base, enchantments: [
    { id: 'minecraft:sharpness', level: 255 },
    { id: 'minecraft:looting', level: 255 },
    { id: 'minecraft:unbreaking', level: 255 },
    { id: 'minecraft:fire_aspect', level: 255 },
  ] }],
  ['named', { ...base, customName: 'Blade of Dawn' }],
  ['named + ench', { ...base, customName: 'Blade', enchantments: [{ id: 'minecraft:sharpness', level: 10 }] }],
  ['bogus ench', { ...base, enchantments: [{ id: 'minecraft:not_real', level: 5 }] }],
];

for (const v of versions) {
  console.log(`\n=== Java ${v} ===`);
  for (const [name, doc] of cases) {
    console.log(`${name}: ${giveToCommand(doc, v)}`);
    const errs = validateGive(doc);
    if (errs.length) console.log(`  errors: ${errs.join('; ')}`);
    const warns = giveWarnings(doc);
    if (warns.length) console.log(`  warnings: ${warns.map(w => w.kind).join(', ')}`);
  }
}
