# Project memory

## Product intent & audience

- MCH platform: unified Minecraft Java Edition workspace — commands, planning, mod discovery, AI assistance, saved work. Tagline "Everything Minecraft. Made Easier."
- Audience: Minecraft Java players, beginners through advanced; approachable UI with deep customization.
- Stack: Next.js App Router, TypeScript, Tailwind, shadcn/ui, lucide-react, Supabase (spec was Lovable, built on Next.js).

## Brand personality & voice

- Premium SaaS-tool feel with subtle Minecraft accent; helpful, honest — never fabricate syntax, features, or "complete" status.
- No fake buttons/controls; "Coming soon" placeholders; warnings visually distinct from errors; honest labeling for missing translations and disabled AI.

## Visual design & UX direction

- Dark-green identity via CSS variables, dark theme, Inter typography; original SVG grass-block question-mark logo.
- Collapsible desktop sidebar (12 items) + mobile drawer, active-route highlighting, tooltips, loading skeletons, empty states with direct action, error retry, copy-to-clipboard feedback.
- Advanced editors use collapsible expandable sections; tooltips explain advanced properties.
- Give enchantment editor: searchable list, per-enchantment level slider + remove, Vanilla/Custom toggle; Custom = 1–255 with roman-numeral presets + free entry; levels never silently reduced; live item preview.
- Tellraw preview styled like Minecraft chat; /title uses screen preview. Mobile-first; only show properties supported by the selected version.
- Settings (in progress): 9 preset themes (MCH Default, Emerald, Forest, Ocean, Crimson, Purple Void, Obsidian, Nether, End), custom theme editor (8 color slots, live preview, save/rename/delete, JSON import/export), interface prefs (density, sidebar, animations, hover, sounds, font size, reduced motion), Minecraft prefs, AI prefs, language selector with English fallback.

## Decisions, constraints & rationale

- Command engine is pure TypeScript in `lib/commands/` — deterministic generators + version-aware validators, zero UI deps.
- Versions: 1.21.4, 1.20.5 (components syntax), 1.20.4 (legacy NBT); `custom_name` vs `display:{Name}` handled per version; `active_effects` in both modern versions.
- Data modules: `enchantments.ts` (39 enchantments, max levels, incompatibilities, item categories, version gating) and `entity-data.ts` (attributes, effects, slots, per-entity settings).
- Validators warn (amber) on limit-exceeding/incompatible/item-mismatch input; only true invalid input errors.
- Raw command editor must round-trip via SNBT parser; never overwrite user edits.
- AI layer: server-side provider abstraction (streaming, Zod, per-user rate limiting); no key configured → AI gracefully disabled; never use AI for command syntax. Settings must not expose keys.
- Settings architecture decision: standalone typed settings config module (themes, prefs, language list, validated import/export schema) built and type-checked; provider + page UI + wiring remain.
- Settings persistence plan: guest → localStorage; authenticated → account sync (Supabase auth, RLS owner-scoped policies on 9 tables); handle sync errors gracefully. Account features (username, avatar, password change, data export, deletion) deferred until accounts exist — no dead controls.
- Mod & Pack Finder deferred to Phase 7; plan is Modrinth API.
- Spec requires phase-by-phase development with approval gates and per-phase reports.

## Open questions & assumptions

- Defaults assumed after unanswered approval prompts: AI disabled until key exists; version selector starts at 1.21.x with 1.20.5 as prior release; non-English languages ship as selector-only (honestly labeled) until translations exist.
- Open: does user want Modrinth specifically for the mod finder?
- Settings build order agreed: provider (storage + CSS-variable application) → Settings page UI → studio wiring (default version/item amount, sidebar collapsed pref) → languages → account sync.
- Testing gate: nothing marked complete unless verified — themes apply globally, import/export round-trips, persistence across refresh/nav, auth sync works.
- Done: Phase 1, Command Studio MVP (4 editors), data modules, Settings-page crash fix, advanced Give enchantment editor; settings config module (themes + prefs model, type-checked).
- Pending: settings provider/UI/wiring, raw-editor two-way sync, Summon studio, 10 Summon + 15-case generator tests.