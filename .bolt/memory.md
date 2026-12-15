# Project memory

## Product intent & audience

- MCH platform: unified Minecraft Java Edition workspace — commands, planning, mod discovery, AI assistance, saved work. Tagline "Everything Minecraft. Made Easier."
- Audience: Minecraft Java players, beginners through advanced; approachable UI with deep customization.
- Stack: Next.js App Router, TypeScript, Tailwind, shadcn/ui, lucide-react, three.js (Build Studio), Supabase.
- Three major sections: Command Studio (generators + Command Library), Survival Studio (tools), Build Studio (3D voxel editor).

## Brand personality & voice

- Premium SaaS-tool feel with subtle Minecraft accent; helpful, honest — never fabricate syntax, features, or "complete" status.
- No fake buttons/controls; "Coming soon" placeholders; clearly label incomplete data (missing recipe types, version support ranges).

## Visual design & UX direction

- Dark-green identity via CSS variables, dark theme, Inter typography; original SVG grass-block question-mark logo.
- Collapsible desktop sidebar (incl. Survival Studio entry) + mobile drawer, active-route highlighting, tooltips, loading skeletons, empty states with direct action, error retry, copy-to-clipboard feedback.
- Consistent cards, buttons, inputs, search bars; tabbed tool pages; responsive throughout.
- Universal Text Style Editor (shared Give + Summon): live styled preview, 16 vanilla colors + hex, formatting toggles, JSON view with copy.
- Give editor: searchable items, amount slider, styled name/lore, version-aware enchantment editor with level sliders; live output with copy/reset.
- Summon editor: entity search, coordinates, styled mob names, behavior toggles, attributes, equipment, multi-effect potions, entity-specific settings.
- Tellraw/title previews styled like Minecraft chat; show only properties supported by selected version.
- Build Studio: three.js voxel editor — orbit camera, zoom, grid, coordinate readout; 80-block palette with search/categories; place/remove/replace/pick tools, undo/redo, clear, grid toggle; blueprint panel (dimensions, block counts, live material list); save/load/rename/duplicate/delete builds persisted to Supabase.
- Settings: 9 preset themes, custom theme editor (8 color slots, live preview, import/export), interface/Minecraft/AI prefs, language selector with English fallback.
- Merged "Enchanting & XP" tab: unified inputs (equipment, book sliders, existing enchants, prior-work slider), per-step anvil plan breakdown with costs and rationale, savings vs. naive order, compatibility warnings, XP points converter.

## Decisions, constraints & rationale

- Command engine is pure TypeScript in `lib/commands/` — deterministic generators + version-aware validators, zero UI deps.
- Versions: 1.21.4, 1.20.5 (components syntax), 1.20.4 (legacy NBT); per-version handling of `custom_name` vs `display:{Name}`, `levels` wrapping, `Enchantments`/byte flags.
- Data modules: `enchantments.ts` (39 enchantments, max levels, incompatibilities, item categories, version gating), `entity-data.ts`; `lib/survival/data.ts` (22 recipes, 14 potions valid 1.20.4–1.21.4).
- Validators warn (amber) on limit-exceeding/incompatible input; only true invalid input errors.
- Raw command editor must round-trip via SNBT parser; never overwrite user edits.
- Universal text style engine shared across editors — no duplicated style logic.
- Survival Studio modular: data in `lib/survival/data.ts`, components under `components/survival/`; Command Studio/Library must not be modified.
- Anvil engine implements real Java mechanics: cost = final level × book multiplier (charged for sacrificed item), Prior Work Penalty 2ⁿ−1 per side, result work count = max+1, +1 for dropped incompatibles, 40-level "Too Expensive" cap. Searches combination orders for cheapest plan (e.g., classic sword: 31 optimized vs 46 naive). Verified by automated test script (17 checks) — engine was correct, test expectations for two-book ordering were wrong and fixed.
- Old XP Calculator and Enchantment Planner components remain on disk unimported; delete after user approves merged tool.
- Build Studio: shared block palette with Survival Studio; blueprint export/import JSON (`.mch-blueprint`/`.json`); "Calculate Materials" hands counts to Material Calculator. Fixed ground-click NaN bug — saved builds silently drop corrupt blocks on load. Page is 276 kB; do not lazy-load away correctness.
- AI layer: server-side provider abstraction; no key → gracefully disabled; never use AI for command syntax. Keep auth requirements and secure-storage references; omit actual keys/tokens.
- Settings persistence: guest → localStorage; authenticated → Supabase account sync (RLS owner-scoped); sync errors handled gracefully. No dead controls.
- Spec requires phase-by-phase development with approval gates and per-phase reports.
- Verified complete: Give v3, Summon v3, Survival Studio, Command Library, Build Studio v1, merged Enchanting & XP Planner — typecheck and production build pass.

## Open questions & assumptions

- Defaults assumed after unanswered approval prompts: AI disabled until key exists; version selector starts at 1.21.x; non-English languages selector-only until translations exist.
- Open: does user want Modrinth specifically for the mod finder? (Mod & Pack Finder deferred.)
- Open: Survival Studio coverage gaps — crafting lacks smelting/trading/stonecutter recipes; only 14 potions.
- Open: `.litematic`/`.schem`/`.schematic`/Structure `.nbt` imports need a binary NBT parser — awaiting go-ahead; JSON import/export works today.
- Merged planner remaining work: version selector for enchantment data (pinned to 1.21.4), alternative near-cost plans, rename/repair costs, >8 books, polished step explanations.
- Testing gate: nothing marked complete unless verified — themes apply globally, import/export round-trips, persistence, auth sync.