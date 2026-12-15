/** Sanity tests for the anvil planner engine. Run: npx tsx scripts/test-anvil.ts */
import { planAnvil } from '../lib/survival/anvil';

let failures = 0;
function check(name: string, cond: boolean, detail?: string) {
  if (cond) {
    console.log(`PASS ${name}`);
  } else {
    failures++;
    console.error(`FAIL ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

const e = (id: string, level: number) => ({ id, level });

// 1. Single book, fresh item: Sharpness V on diamond_sword = 5 levels, 1 op.
{
  const r = planAnvil({ item: 'diamond_sword', existing: [], priorWork: 0, books: [e('minecraft:sharpness', 5)] });
  check('single book cost 5', r.best.totalLevels === 5, `got ${r.best.totalLevels}`);
  check('single book 1 op', r.best.operations === 1);
  check('single book not too expensive', !r.best.tooExpensive);
}

// 2. Two books: best plan should be cheaper than sequential (combined book first).
{
  const books = [e('minecraft:sharpness', 5), e('minecraft:looting', 3)];
  const r = planAnvil({ item: 'diamond_sword', existing: [], priorWork: 0, books });
  // optimal: apply Sharpness V book (5), then Looting III book (6 + penalty 1) = 12
  check('two-book optimal = 12', r.best.totalLevels === 12, `got ${r.best.totalLevels}`);
  check('two-book ops = 2', r.best.operations === 2);
  check('optimal not worse than sequential', r.best.totalLevels <= r.sequentialLevels, `seq ${r.sequentialLevels}`);
}

// 3. Prior work penalty: item used twice adds 3 levels.
{
  const a = planAnvil({ item: 'diamond_pickaxe', existing: [], priorWork: 2, books: [e('minecraft:efficiency', 5)] });
  check('prior work 2 adds 3', a.best.totalLevels === 5 + 3, `got ${a.best.totalLevels}`);
}

// 4. Too Expensive: 6 prior works = 63 penalty alone.
{
  const r = planAnvil({ item: 'diamond_sword', existing: [], priorWork: 6, books: [e('minecraft:sharpness', 5)] });
  check('too expensive flagged', r.best.tooExpensive, `total ${r.best.totalLevels}`);
}

// 5. Incompatible books: Sharpness + Smite — one gets dropped, charged 1.
{
  const r = planAnvil({
    item: 'diamond_sword',
    existing: [],
    priorWork: 0,
    books: [e('minecraft:sharpness', 5), e('minecraft:smite', 5)],
  });
  check('incompat warning present', r.warnings.some((w) => w.includes('incompatible')));
  check('one dropped', r.best.dropped.length === 1, `dropped ${r.best.dropped.length}`);
}

// 6. Existing enchantment not recharged: item already has Unbreaking III.
{
  const r = planAnvil({
    item: 'diamond_sword',
    existing: [e('minecraft:unbreaking', 3)],
    priorWork: 0,
    books: [e('minecraft:sharpness', 5)],
  });
  check('existing ignored in cost', r.best.totalLevels === 5, `got ${r.best.totalLevels}`);
  check('final has both', r.best.finalEnchants.length === 2);
}

// 7. Classic 5-book sword plan should be well under sequential.
{
  const r = planAnvil({
    item: 'diamond_sword',
    existing: [],
    priorWork: 0,
    books: [
      e('minecraft:sharpness', 5),
      e('minecraft:looting', 3),
      e('minecraft:unbreaking', 3),
      e('minecraft:fire_aspect', 2),
      e('minecraft:mending', 1),
    ],
  });
  check('5-book plan found', r.best.operations >= 5, `ops ${r.best.operations}`);
  check('5-book cheaper than sequential', r.best.totalLevels < r.sequentialLevels, `opt ${r.best.totalLevels} seq ${r.sequentialLevels}`);
  check('5-book under cap', !r.best.tooExpensive, `total ${r.best.totalLevels}`);
  console.log(`  5-book sword optimal: ${r.best.totalLevels} levels, sequential: ${r.sequentialLevels}`);
}

// 8. Mending + Infinity conflict on bow.
{
  const r = planAnvil({
    item: 'bow',
    existing: [],
    priorWork: 0,
    books: [e('minecraft:infinity', 1), e('minecraft:mending', 1)],
  });
  check('bow conflict detected', r.warnings.some((w) => w.includes('incompatible')));
}

if (failures > 0) {
  console.error(`\n${failures} test(s) failed.`);
  process.exit(1);
}
console.log('\nAll anvil planner tests passed.');
