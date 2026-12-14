# Project memory

## Product intent & audience

- MCH platform: unified Minecraft Java Edition workspace — commands, planning, mod discovery, AI assistance, saved work. Tagline "Everything Minecraft. Made Easier."
- Audience: Minecraft Java players, beginners through advanced; approachable UI with deep customization.
- Stack: Next.js App Router, TypeScript, Tailwind, shadcn/ui, lucide-react, three.js (Build Studio), Supabase (spec was Lovable, built on Next.js).
- Three major sections: Command Studio (generators + Command Library), Survival Studio (6 tools), Build Studio (3D voxel editor).

## Brand personality & voice

- Premium SaaS-tool feel with subtle Minecraft accent; helpful, honest — never fabricate syntax, features, or "complete" status.
- No fake buttons/controls; "Coming soon" placeholders; clearly label incomplete data (missing recipe types, version support ranges).

## Visual design & UX direction

- Dark-green identity via CSS variables, dark theme, Inter typography; original SVG grass-block question-mark logo.
- Collapsible desktop sidebar (incl. Survival Studio entry) + mobile drawer, active-route highlighting, tooltips, loading skeletons, empty states with direct action, error retry, copy-to-clipboard feedback.
- Consistent cards, buttons, inputs, search bars; tabbed tool pages (Survival Studio uses tabs); responsive throughout.
- Universal Text Style Editor (shared Give + Summon): live styled preview, 16 vanilla colors + hex, formatting toggles, JSON view with copy.
- Give editor: searchable items, amount slider, styled name/lore, version-aware enchantment editor with level sliders; live output with copy/reset.
- Summon editor: entity search, coordinates, styled mob names, behavior toggles, attributes, equipment, multi-effect potions, entity-specific settings.
- Tellraw/title previews styled like Minecraft chat; mobile-first; show only properties supported by selected version.
- Build Studio: real 3D voxel editor (three.js) — orbit camera, zoom, grid, coordinate readout; 80-block palette with search/categories/color previews; place/remove/replace/pick tools, undo/redo, clear, grid toggle; blueprint panel (dimensions, block counts, live material list); save/load/rename/duplicate/delete builds persisted to Supabase database.
- Settings: 9 preset themes, custom theme editor (8 color slots, live preview, import/export), interface/Minecraft/AI prefs, language selector with English fallback.

## Decisions, constraints & rationale

- Command engine is pure TypeScript in `lib/commands/` — deterministic generators + version-aware validators, zero UI deps.
- Versions: 1.21.4, 1.20.5 (components syntax), 1.20.4 (legacy NBT); per-version handling of `custom_name` vs `display:{Name}`, `levels` wrapping, `Enchantments`/byte flags.
- Data modules: `enchantments.ts` (39 enchantments, max levels, incompatibilities, item categories, version gating), `entity-data.ts`; `lib/survival/data.ts` (22 recipes, 14 potions valid Java 1.20.4–1.21.4).
- Validators warn (amber) on limit-exceeding/incompatible input; only true invalid input errors.
- Raw command editor must round-trip via SNBT parser; never overwrite user edits.
- Universal text style engine shared across editors — avoid duplicating style logic.
- Survival Studio modular: data in `lib/survival/data.ts`, five components under `components/survival/`, real calc logic (1:8 nether ratio; XP formula verified vs wiki — 30 = 1,395 XP, 31→32 = 121). Command Studio/Library must not be modified.
- Enchantment Planner reuses Command Studio enchantment data — reuse structured data rather than duplicating.
- Build Studio: block palette data shared with Survival Studio where applicable; blueprint export/import is JSON (`.mch-blueprint`/`.json`); "Calculate Materials" hands block counts to Survival Studio's Material Calculator. Fixed root-cause bug where ground clicks produced NaN coordinates — saved builds silently drop corrupt blocks on load. Build Studio page is 276 kB (3D engine); do not lazy-load away its correctness.
- AI layer: server-side provider abstraction; no key → gracefully disabled; never use AI for command syntax. Settings must not expose keys. Keep auth requirements and secure-storage references; omit actual keys/tokens.
- Settings persistence: guest → localStorage; authenticated → Supabase account sync (RLS owner-scoped); sync errors handled gracefully. No dead controls — account features deferred until accounts exist.
- Spec requires phase-by-phase development with approval gates and per-phase reports.
- Verified complete: Give v3, Summon v3, version-correctness tests, Survival Studio (all 6 tools), Command Library browsing, Build Studio v1 — typecheck and production build pass.
- User hit a token/message limit mid-phase; continuation point is the remaining Build Studio–related work below.

## Open questions & assumptions

- Defaults assumed after unanswered approval prompts: AI disabled until key exists; version selector starts at 1.21.x; non-English languages selector-only until translations exist.
- Open: does user want Modrinth specifically for the mod finder? (Mod & Pack Finder deferred to Phase 7.)
- Open: expanding Survival Studio coverage — crafting lacks smelting/trading/stonecutter recipes; potion data limited to 14 potions.
- Open: Minecraft file-format imports (`.litematic`, `.schem`, `.schematic`, Structure `.nbt`) need a binary NBT parser — awaiting go-ahead; JSON import/export works today.
- Testing gate: nothing marked complete unless verified — themes apply globally, import/export round-trips, persistence, auth sync.
- Pending (next up, per user's latest request): brewing guide redesign (two-panel layout, step-by-step per potion); Enchanting & XP Planner (merged tool with real anvil-cost engine incl. prior-work penalties — largest remaining piece); the file-format imports above.