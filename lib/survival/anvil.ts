/**
 * Anvil enchantment planner engine (Java Edition).
 *
 * Sources for mechanics (Minecraft Wiki "Anvil mechanics", cross-checked with
 * community calculators):
 * - Anvil cost = enchantment cost + prior work penalty (target) + prior work penalty (sacrifice).
 * - Enchantment cost = final level × multiplier of every enchantment on the SACRIFICE.
 *   Enchanted books use the book multiplier (roughly half the item multiplier, min 1).
 * - Prior work penalty = 2^n − 1 where n = times the item has been through an anvil.
 * - Result work count = max(target, sacrifice) + 1.
 * - Incompatible enchantments on the sacrifice are dropped but still charge 1 level each.
 * - Survival mode refuses operations costing 40+ levels ("Too Expensive").
 *
 * Assumptions (documented in plans):
 * - One enchantment per book (the planner creates one book per selected enchantment).
 * - Renaming is not included (modern Java: 1 flat level, no prior-work increase).
 * - Repair costs are not included.
 */

import { getEnchant, itemCategory } from '@/lib/commands/enchantments';

/** Book multiplier per enchantment (Java). Keyed by namespaced id. */
export const ANVIL_BOOK_MULTIPLIERS: Record<string, number> = {
  // multiplier 1
  'minecraft:protection': 1,
  'minecraft:sharpness': 1,
  'minecraft:efficiency': 1,
  'minecraft:power': 1,
  'minecraft:piercing': 1,
  'minecraft:loyalty': 1,
  'minecraft:unbreaking': 1,
  'minecraft:smite': 1,
  'minecraft:bane_of_arthropods': 1,
  'minecraft:knockback': 1,
  'minecraft:fire_protection': 1,
  'minecraft:blast_protection': 1,
  'minecraft:projectile_protection': 1,
  'minecraft:feather_falling': 1,
  'minecraft:depth_strider': 1,
  'minecraft:aqua_affinity': 1,
  'minecraft:density': 1,
  // multiplier 2
  'minecraft:fire_aspect': 2,
  'minecraft:looting': 2,
  'minecraft:fortune': 2,
  'minecraft:mending': 2,
  'minecraft:punch': 2,
  'minecraft:riptide': 2,
  'minecraft:respiration': 2,
  'minecraft:luck_of_the_sea': 2,
  'minecraft:lure': 2,
  'minecraft:sweeping_edge': 2,
  'minecraft:flame': 2,
  'minecraft:impaling': 2,
  'minecraft:quick_charge': 2,
  'minecraft:frost_walker': 2,
  'minecraft:breach': 2,
  'minecraft:wind_burst': 2,
  // multiplier 4
  'minecraft:thorns': 4,
  'minecraft:silk_touch': 4,
  'minecraft:infinity': 4,
  'minecraft:soul_speed': 4,
  'minecraft:swift_sneak': 4,
  'minecraft:channeling': 4,
};

export const TOO_EXPENSIVE_LEVELS = 40;
/** Planner input limit: subsets are enumerated, so cap book count. */
export const MAX_BOOKS = 8;

const priorWorkPenalty = (workCount: number): number => Math.pow(2, workCount) - 1;

export interface BookInput {
  id: string; // namespaced enchantment id
  level: number;
}

export interface PlannerInput {
  /** e.g. "diamond_sword" — used for category compatibility. */
  item: string;
  /** Enchantments already on the item (not charged again). */
  existing: BookInput[];
  /** How many times the item has been through an anvil before. */
  priorWork: number;
  /** Fresh enchanted books, one enchantment each. */
  books: BookInput[];
}

export interface AnvilOp {
  step: number;
  kind: 'combine-books' | 'apply-book';
  targetLabel: string;
  sacrificeLabel: string;
  enchantCost: number;
  penaltyTarget: number;
  penaltySacrifice: number;
  total: number;
  workAfter: number;
  /** Enchantments dropped due to incompatibility in this operation. */
  dropped: string[];
}

export interface AnvilPlan {
  ops: AnvilOp[];
  totalLevels: number;
  operations: number;
  tooExpensive: boolean;
  finalEnchants: BookInput[];
  itemWorkAfter: number;
  dropped: string[];
  /** Notes about what this plan assumes / any limitations hit. */
  notes: string[];
}

export interface PlanResult {
  best: AnvilPlan;
  alternative: AnvilPlan | null;
  /** Sequential "one book at a time" cost, for comparison. */
  sequentialLevels: number;
  warnings: string[];
}

function label(enchants: BookInput[]): string {
  if (enchants.length === 0) return 'empty book';
  return enchants
    .map((e) => {
      const def = getEnchant(e.id);
      const roman = ['I', 'II', 'III', 'IV', 'V'][e.level - 1] ?? String(e.level);
      return `${def?.label ?? e.id} ${roman}`;
    })
    .join(', ');
}

function bookMult(id: string): number {
  return ANVIL_BOOK_MULTIPLIERS[id] ?? 1;
}

function incompatible(a: string, b: string): boolean {
  return getEnchant(a)?.incompatibleWith.includes(b) ?? false;
}

interface ParetoState {
  cost: number;
  work: number;
  ops: Omit<AnvilOp, 'step'>[];
}

function dominates(a: ParetoState, b: ParetoState): boolean {
  return a.cost <= b.cost && a.work <= b.work;
}

function prune(states: ParetoState[]): ParetoState[] {
  const kept: ParetoState[] = [];
  for (const s of states) {
    if (kept.some((k) => dominates(k, s))) continue;
    // drop existing states dominated by s
    for (let i = kept.length - 1; i >= 0; i--) {
      if (dominates(s, kept[i])) kept.splice(i, 1);
    }
    kept.push(s);
  }
  return kept;
}

/**
 * Optimal anvil plan for applying a set of one-enchant books to an item.
 * Enumeration is over book subsets, so books are capped at MAX_BOOKS.
 */
export function planAnvil(input: PlannerInput): PlanResult {
  const warnings: string[] = [];
  const notes = [
    'Java Edition mechanics: enchantment cost = final level × book multiplier, charged for the sacrificed item; prior work penalty = 2ⁿ − 1 per side; result keeps the higher work count + 1.',
    'One enchantment per book is assumed; renaming and unit repair are not included.',
    'Book multipliers are the Java values from the Minecraft Wiki anvil cost table.',
  ];

  if (input.books.length > MAX_BOOKS) {
    return {
      best: emptyPlan([...notes, `Planning is limited to ${MAX_BOOKS} books per calculation.`]),
      alternative: null,
      sequentialLevels: 0,
      warnings: [`Too many books (limit ${MAX_BOOKS}).`],
    };
  }

  // Compat warnings between selected enchants (existing + books)
  const all = [...input.existing, ...input.books];
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      if (incompatible(all[i].id, all[j].id)) {
        const a = getEnchant(all[i].id)?.label ?? all[i].id;
        const b = getEnchant(all[j].id)?.label ?? all[j].id;
        warnings.push(`${a} and ${b} are incompatible — one will be dropped by the anvil (charged 1 level).`);
      }
    }
  }
  // Category check
  const cat = itemCategory(input.item);
  if (cat !== 'unknown' && cat !== 'any') {
    for (const b of input.books) {
      const def = getEnchant(b.id);
      if (def && !def.categories.includes(cat as never) && !def.categories.includes('any')) {
        warnings.push(`${def.label} does not fit this item in vanilla survival — the anvil will refuse it.`);
      }
    }
  }

  const n = input.books.length;
  const enchantCostOf = (mask: number): { cost: number; dropped: string[] } => {
    // cost of sacrificing the books in mask onto an item whose current enchants
    // are existing + all books in `applied` — computed at use site; here we need
    // context, so this helper is defined inside the loop below instead.
    void mask;
    return { cost: 0, dropped: [] };
  };
  void enchantCostOf;

  // Pareto DP for merging any subset of books into one book.
  // bookPareto[mask] = minimal (cost, work) states to merge those books into one.
  const bookPareto: ParetoState[][] = Array.from({ length: 1 << n }, () => []);
  for (let mask = 1; mask < 1 << n; mask++) {
    const states: ParetoState[] = [];
    const bits = Array.from({ length: n }, (_, i) => i).filter((i) => mask & (1 << i));
    if (bits.length === 1) {
      // fresh book, no anvil use yet
      states.push({ cost: 0, work: 0, ops: [] });
    } else {
      for (let sub = (mask - 1) & mask; sub > 0; sub = (sub - 1) & mask) {
        const other = mask & ~sub;
        if (sub > other) continue; // each unordered partition once
        for (const a of bookPareto[sub]) {
          for (const b of bookPareto[other]) {
            // sacrifice = other (b); target = sub (a)
            const sacrificeBooks = bitsOf(other, n).map((i) => input.books[i]);
            const targetBooks = bitsOf(sub, n).map((i) => input.books[i]);
            let enchCost = 0;
            const dropped: string[] = [];
            for (const sb of sacrificeBooks) {
              if (targetBooks.some((t) => incompatible(t.id, sb.id))) {
                dropped.push(sb.id);
                enchCost += 1;
              } else {
                enchCost += sb.level * bookMult(sb.id);
              }
            }
            states.push({
              cost: a.cost + b.cost + enchCost + priorWorkPenalty(a.work) + priorWorkPenalty(b.work),
              work: Math.max(a.work, b.work) + 1,
              ops: [
                ...a.ops,
                ...b.ops,
                {
                  kind: 'combine-books',
                  targetLabel: label(targetBooks),
                  sacrificeLabel: label(sacrificeBooks),
                  enchantCost: enchCost,
                  penaltyTarget: priorWorkPenalty(a.work),
                  penaltySacrifice: priorWorkPenalty(b.work),
                  total: enchCost + priorWorkPenalty(a.work) + priorWorkPenalty(b.work),
                  workAfter: Math.max(a.work, b.work) + 1,
                  dropped,
                },
              ],
            });
          }
        }
      }
    }
    bookPareto[mask] = prune(states);
  }

  // Item DP: item has consumed books in `mask`.
  const itemStates: ParetoState[][] = Array.from({ length: 1 << n }, () => []);
  itemStates[0].push({ cost: 0, work: input.priorWork, ops: [] });
  for (let mask = 1; mask < 1 << n; mask++) {
    const states: ParetoState[] = [];
    for (let prev = (mask - 1) & mask; prev > 0 || (mask !== 0 && prev === 0 && false); prev = (prev - 1) & mask) {
      const group = mask & ~prev;
      // apply merged book `group` to item state `prev`
      const appliedBefore = bitsOf(prev, n).map((i) => input.books[i]);
      for (const bp of bookPareto[group]) {
        for (const s of itemStates[prev]) {
          const groupBooks = bitsOf(group, n).map((i) => input.books[i]);
          let enchCost = 0;
          const dropped: string[] = [];
          for (const gb of groupBooks) {
            if (
              appliedBefore.some((t) => incompatible(t.id, gb.id)) ||
              input.existing.some((t) => incompatible(t.id, gb.id))
            ) {
              dropped.push(gb.id);
              enchCost += 1;
            } else {
              enchCost += gb.level * bookMult(gb.id);
            }
          }
          const pT = priorWorkPenalty(s.work);
          const pB = priorWorkPenalty(bp.work);
          states.push({
            cost: s.cost + bp.cost + enchCost + pT + pB,
            work: Math.max(s.work, bp.work) + 1,
            ops: [
              ...s.ops,
              ...bp.ops,
              {
                kind: 'apply-book',
                targetLabel: `your ${input.item.replace(/_/g, ' ')}`,
                sacrificeLabel: label(groupBooks),
                enchantCost: enchCost,
                penaltyTarget: pT,
                penaltySacrifice: pB,
                total: enchCost + pT + pB,
                workAfter: Math.max(s.work, bp.work) + 1,
                dropped,
              },
            ],
          });
        }
      }
      if (prev === 0) break;
    }
    // prev === 0 case (all books in one merged group applied to fresh item)
    if (n > 0) {
      const group = mask;
      for (const bp of bookPareto[group]) {
        const groupBooks = bitsOf(group, n).map((i) => input.books[i]);
        let enchCost = 0;
        const dropped: string[] = [];
        for (const gb of groupBooks) {
          if (input.existing.some((t) => incompatible(t.id, gb.id))) {
            dropped.push(gb.id);
            enchCost += 1;
          } else {
            enchCost += gb.level * bookMult(gb.id);
          }
        }
        const pT = priorWorkPenalty(input.priorWork);
        const pB = priorWorkPenalty(bp.work);
        states.push({
          cost: bp.cost + enchCost + pT + pB,
          work: Math.max(input.priorWork, bp.work) + 1,
          ops: [
            ...bp.ops,
            {
              kind: 'apply-book',
              targetLabel: `your ${input.item.replace(/_/g, ' ')}`,
              sacrificeLabel: label(groupBooks),
              enchantCost: enchCost,
              penaltyTarget: pT,
              penaltySacrifice: pB,
              total: enchCost + pT + pB,
              workAfter: Math.max(input.priorWork, bp.work) + 1,
              dropped,
            },
          ],
        });
      }
    }
    itemStates[mask] = prune(states);
  }

  const full = (1 << n) - 1;
  const finals = [...itemStates[full]].sort((a, b) => a.cost - b.cost);
  const bestState = finals[0];
  if (!bestState) {
    return {
      best: emptyPlan([...notes, 'Nothing to plan — add at least one enchanted book.']),
      alternative: null,
      sequentialLevels: 0,
      warnings,
    };
  }

  const toPlan = (s: ParetoState): AnvilPlan => ({
    ops: s.ops.map((op, i) => ({ ...op, step: i + 1 })),
    totalLevels: s.cost,
    operations: s.ops.length,
    tooExpensive: s.ops.some((op) => op.total >= TOO_EXPENSIVE_LEVELS),
    finalEnchants: [...input.existing, ...input.books].filter(
      (e) => !s.ops.some((op) => op.dropped.includes(e.id))
    ),
    itemWorkAfter: s.work,
    dropped: Array.from(new Set(s.ops.flatMap((op) => op.dropped))),
    notes,
  });

  const best = toPlan(bestState);
  const second = finals.find((s) => s !== bestState && s.cost <= bestState.cost + 15);
  const alternative = second ? toPlan(second) : null;

  // Sequential baseline: apply each book one at a time in given order.
  let seqCost = 0;
  let seqWork = input.priorWork;
  const seqActive = [...input.existing];
  for (const b of input.books) {
    const ench = seqActive.some((t) => incompatible(t.id, b.id)) ? 1 : b.level * bookMult(b.id);
    seqCost += ench + priorWorkPenalty(seqWork) + 0;
    seqWork = Math.max(seqWork, 0) + 1;
    if (!seqActive.some((t) => incompatible(t.id, b.id))) seqActive.push(b);
  }

  return { best, alternative, sequentialLevels: seqCost, warnings };
}

function bitsOf(mask: number, n: number): number[] {
  return Array.from({ length: n }, (_, i) => i).filter((i) => mask & (1 << i));
}

function emptyPlan(notes: string[]): AnvilPlan {
  return {
    ops: [],
    totalLevels: 0,
    operations: 0,
    tooExpensive: false,
    finalEnchants: [],
    itemWorkAfter: 0,
    dropped: [],
    notes,
  };
}
