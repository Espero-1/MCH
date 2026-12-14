# Project memory

## Product intent & audience

- MCH platform: unified Minecraft Java Edition workspace — commands, planning, mod discovery, AI assistance, saved work. Tagline "Everything Minecraft. Made Easier."
- Audience: Minecraft Java players, beginners through advanced; approachable UI with deep customization.
- Stack: Next.js App Router, TypeScript, Tailwind, shadcn/ui, lucide-react, Supabase (spec was Lovable, built on Next.js).
- Two major sections now: Command Studio (generators + Command Library tab) and Survival Studio (6 tools).

## Brand personality & voice

- Premium SaaS-tool feel with subtle Minecraft accent; helpful, honest — never fabricate syntax, features, or "complete" status.
- No fake buttons/controls; "Coming soon" placeholders; clearly label incomplete data (e.g. missing recipe types, version support ranges).

## Visual design & UX direction

- Dark-green identity via CSS variables, dark theme, Inter typography; original SVG grass-block question-mark logo.
- Collapsible desktop sidebar (with Survival Studio entry) + mobile drawer, active-route highlighting, tooltips, loading skeletons, empty states with direct action, error retry, copy-to-clipboard feedback.
- Consistent cards, buttons, inputs, search bars across sections; tabbed tool pages (Survival Studio uses tabs); responsive throughout.
- Universal Text Style Editor (shared in Give + Summon): live styled preview, 16 vanilla colors + hex, formatting toggles, JSON view with copy.
- Give editor: searchable items, amount slider, styled name/lore, enchantment editor with level sliders and version-aware syntax; live output with copy/reset.
- Summon editor: entity search, coordinates, styled mob names, behavior toggles, attributes, equipment, multi-effect potions, entity-specific settings.
- Tellraw/title previews styled like Minecraft chat; mobile-first; only show properties supported by selected version.
- Settings: 9 preset themes, custom theme editor (8 color slots, live preview, import/export), interface/Minecraft/AI prefs, language selector with English fallback.

## Decisions, constraints & rationale

- Command engine is pure TypeScript in `lib/commands/` — deterministic generators + version-aware validators, zero UI deps.
- Versions: 1.21.4, 1.20.5 (components syntax), 1.20.4 (legacy NBT); per-version handling of `custom_name` vs `display:{Name}`, `levels` wrapping, `Enchantments`/byte flags.
- Data modules: `enchantments.ts` (39 enchantments, max levels, incompatibilities, item categories, version gating), `entity-data.ts`; `lib/survival/data.ts` for Survival Studio (22 recipes, 14 potions valid for Java 1.20.4–1.21.4).
- Validators warn (amber) on limit-exceeding/incompatible input; only true invalid input errors.
- Raw command editor must round-trip via SNBT parser; never overwrite user edits.
- Universal text style engine shared across editors — avoid duplicating style logic.
- Survival Studio is modular: data in `lib/survival/data.ts`, five components under `components/survival/`, real calculation logic (real 1:8 nether ratio; XP formula verified against wiki — 30 = 1,395 XP, 31→32 = 121). Command Studio/Library must not be modified.
- Enchantment Planner reuses Command Studio enchantment data — reuse structured data rather than duplicating.
- AI layer: server-side provider abstraction; no key → gracefully disabled; never use AI for command syntax. Settings must not expose keys. Keep auth requirements and references to secure storage; omit actual keys/tokens.
- Settings persistence: guest → localStorage; authenticated → Supabase account sync (RLS owner-scoped); sync errors handled gracefully. Account features deferred until accounts exist — no dead controls.
- Spec requires phase-by-phase development with approval gates and per-phase reports.
- Verified complete: Give v3, Summon v3, version-correctness tests, Survival Studio (all 6 tools), Command Library browsing — typecheck and production build pass.

## Open questions & assumptions

- Defaults assumed after unanswered approval prompts: AI disabled until key exists; version selector starts at 1.21.x; non-English languages selector-only until translations exist.
- Open: does user want Modrinth specifically for the mod finder? (Mod & Pack Finder deferred to Phase 7.)
- Testing gate: nothing marked complete unless verified — themes apply globally, import/export round-trips, persistence, auth sync.
- Survival Studio data is intentionally incomplete: crafting lacks smelting/trading/stonecutter recipes; potion data limited to 14 potions; user should be asked about expanding coverage.
- Pending (next up): full "Open in Generator" pre-fill handoff from Command Library; command explainer; categorized studio sidebar; raw-editor two-way sync; settings provider/UI/wiring; 10 Summon + 15-case generator tests; expanding crafting recipe data.