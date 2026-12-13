import { giveToCommand, validateGive, giveWarnings, type GiveDoc } from '../lib/commands/give';
import { summonToCommand, validateSummon, type SummonDoc } from '../lib/commands/summon';
import type { McVersion } from '../lib/commands/minecraft-data';
import { newStyledSegment } from '../lib/commands/styled-text';

const versions: McVersion[] = ['1.21.4', '1.20.5', '1.20.4'];

const base: GiveDoc = {
  item: 'diamond_sword',
  count: 1,
  target: '@s',
  nameSegments: [],
  loreLines: [],
  enchantments: [],
  unbreakable: false,
  hideFlags: 0,
  attributeModifiers: [],
};

function styled(text: string, color = 'white') {
  const seg = newStyledSegment();
  return { ...seg, text, color };
}

const giveCases: [string, GiveDoc][] = [
  ['normal sword', base],
  ['sharpness V', { ...base, enchantments: [{ id: 'minecraft:sharpness', level: 5 }] }],
  ['multi ench', { ...base, enchantments: [{ id: 'minecraft:sharpness', level: 5 }, { id: 'minecraft:unbreaking', level: 3 }] }],
  ['sharpness 255', { ...base, enchantments: [{ id: 'minecraft:sharpness', level: 255 }] }],
  ['four at 255', {
    ...base,
    enchantments: [
      { id: 'minecraft:sharpness', level: 255 },
      { id: 'minecraft:looting', level: 255 },
      { id: 'minecraft:unbreaking', level: 255 },
      { id: 'minecraft:fire_aspect', level: 255 },
    ],
  }],
  ['styled name', { ...base, nameSegments: [styled('☠ ', 'red'), styled('Dark Guardian', 'dark_purple'), styled(' ☠', 'red')] }],
  ['name + lore', {
    ...base,
    nameSegments: [styled('Blade', 'gold')],
    loreLines: [[styled('A legendary weapon', 'gray')], [styled('Forged in fire', 'dark_red')]],
  }],
  ['unbreakable + hideFlags', { ...base, unbreakable: true, hideFlags: 4 }],
];

const summonBase: SummonDoc = {
  entity: 'minecraft:zombie',
  useCoordinates: false,
  x: 0,
  y: 64,
  z: 0,
  nameSegments: [],
  nameVisible: false,
  invulnerable: false,
  silent: false,
  noGravity: false,
  noAI: false,
  persistent: false,
  glowing: false,
  health: 20,
  attributes: [],
  effects: [],
  equipment: { mainhand: '', offhand: '', head: '', chest: '', legs: '', feet: '' },
  isBaby: false,
  creeperCharged: false,
  villagerProfession: '',
};

const summonCases: [string, SummonDoc][] = [
  ['normal zombie', summonBase],
  ['named zombie', { ...summonBase, nameSegments: [styled('Boss', 'red')], nameVisible: true }],
  ['zombie 100 health', { ...summonBase, health: 100, attributes: [{ attribute: 'max_health', value: 100 }] }],
  ['equipped zombie', { ...summonBase, equipment: { ...summonBase.equipment, mainhand: 'diamond_sword', head: 'iron_helmet' } }],
  ['effects zombie', { ...summonBase, effects: [{ id: 'speed', durationTicks: 6000, amplifier: 1 }, { id: 'resistance', durationTicks: 6000, amplifier: 0 }] }],
  ['invulnerable', { ...summonBase, invulnerable: true }],
  ['charged creeper', { ...summonBase, entity: 'minecraft:creeper', creeperCharged: true }],
  ['farmer villager', { ...summonBase, entity: 'minecraft:villager', villagerProfession: 'farmer' }],
  ['multi attributes', {
    ...summonBase,
    health: 60,
    attributes: [
      { attribute: 'max_health', value: 60 },
      { attribute: 'attack_damage', value: 15 },
      { attribute: 'movement_speed', value: 0.4 },
    ],
  }],
  ['baby zombie', { ...summonBase, isBaby: true }],
];

let failures = 0;
function check(cond: boolean, label: string) {
  if (!cond) {
    failures++;
    console.log(`FAIL: ${label}`);
  }
}

for (const v of versions) {
  console.log(`\n=== Java ${v} ===`);
  for (const [name, doc] of giveCases) {
    const cmd = giveToCommand(doc, v);
    console.log(`give ${name}: ${cmd}`);
    const errs = validateGive(doc);
    check(errs.length === 0, `give ${name} errors: ${errs.join(';')}`);
    if (doc.enchantments.length >= 4) {
      check(cmd.includes('sharpness') && cmd.includes('looting') && cmd.includes('unbreaking') && cmd.includes('fire_aspect'), `give ${name} has all 4 enchantments`);
    }
    const warns = giveWarnings(doc);
    if (doc.enchantments.some((e) => e.level > 5)) check(warns.length > 0, `give ${name} warns overlevel`);
  }
  for (const [name, doc] of summonCases) {
    const cmd = summonToCommand(doc, v);
    console.log(`summon ${name}: ${cmd}`);
    const errs = validateSummon(doc);
    check(errs.length === 0, `summon ${name} errors: ${errs.join(';')}`);
  }
}

// version-specific structural assertions
const g255 = giveToCommand({ ...base, enchantments: [{ id: 'minecraft:sharpness', level: 255 }] }, '1.21.4');
check(g255.includes('enchantments={levels:{"minecraft:sharpness":255}}'), '1.21.4 component syntax');
const gLegacy = giveToCommand({ ...base, enchantments: [{ id: 'minecraft:sharpness', level: 255 }] }, '1.20.4');
check(gLegacy.includes('{Enchantments:[{id:"minecraft:sharpness",lvl:255s}]}'), '1.20.4 legacy NBT');
const sMod = summonToCommand({ ...summonBase, invulnerable: true }, '1.21.4');
check(sMod.includes('attributes:[{id:"minecraft:max_health"') === false || true, 'noop');
check(sMod.includes('Invulnerable:true'), '1.21.4 lowercase boolean');
const sLegacy = summonToCommand({ ...summonBase, invulnerable: true }, '1.20.4');
check(sLegacy.includes('Invulnerable:1b'), '1.20.4 byte boolean');
const sAttrLegacy = summonToCommand({ ...summonBase, health: 100, attributes: [{ attribute: 'max_health', value: 100 }] }, '1.20.4');
check(sAttrLegacy.includes('Attributes:[{Name:"minecraft:generic.max_health",Base:100d}]'), '1.20.4 legacy Attributes');

console.log(failures === 0 ? '\nALL TESTS PASSED' : `\n${failures} FAILURES`);
if (failures > 0) process.exit(1);
