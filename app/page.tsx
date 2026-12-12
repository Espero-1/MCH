import Link from 'next/link';
import {
  Terminal,
  Sparkles,
  ArrowRight,
  Search,
  Hammer,
  Server,
  Clapperboard,
  PackageSearch,
  HeartPulse,
  type LucideIcon,
} from 'lucide-react';
import { MchLogo } from '@/components/brand/mch-logo';
import { Button } from '@/components/ui/button';

const tools: {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
  badge?: string;
}[] = [
  {
    href: '/tools/commands',
    icon: Terminal,
    title: 'Command Studio',
    description:
      'Build /tellraw, /title, /give and /summon commands visually, with live preview and version-aware syntax.',
  },
  {
    href: '/ai',
    icon: Sparkles,
    title: 'AI Assistant',
    description:
      'Ask anything about Minecraft — commands, mechanics, mod recommendations and planning help.',
  },
  {
    href: '/tools/build-studio',
    icon: Hammer,
    title: 'Build Studio',
    description:
      'Plan builds with construction stages, material lists and progress tracking.',
    badge: 'Soon',
  },
  {
    href: '/tools/server-studio',
    icon: Server,
    title: 'Server Studio',
    description:
      'Design ranks, economies, rules and announcements for your server.',
    badge: 'Soon',
  },
  {
    href: '/tools/creator-studio',
    icon: Clapperboard,
    title: 'Creator Studio',
    description:
      'Video ideas, titles, lore and thumbnail concepts for content creators.',
    badge: 'Soon',
  },
  {
    href: '/mods',
    icon: PackageSearch,
    title: 'Mod & Pack Finder',
    description:
      'Search mods, modpacks, resource packs, shaders and data packs by version and loader.',
    badge: 'Soon',
  },
  {
    href: '/tools/survival',
    icon: HeartPulse,
    title: 'Survival Assistant',
    description:
      'Survival projects, resource checklists, farming plans and goal tracking.',
    badge: 'Soon',
  },
];

const categories = [
  { label: 'Commands & technical', count: 'For command enthusiasts' },
  { label: 'Building & planning', count: 'For builders' },
  { label: 'Server management', count: 'For admins' },
  { label: 'Survival & progression', count: 'For survival players' },
  { label: 'Content creation', count: 'For creators' },
  { label: 'Mods & packs', count: 'For everyone' },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-16 md:px-8 md:pt-24">
      {/* Hero */}
      <section className="flex flex-col items-center text-center">
        <MchLogo size={72} className="mb-6 drop-shadow-[0_0_24px_rgba(53,185,111,0.35)]" />
        <h1 className="max-w-2xl text-4xl font-bold leading-[1.2] tracking-tight md:text-6xl">
          Everything Minecraft.{' '}
          <span className="text-primary-light">Made Easier.</span>
        </h1>
        <p className="mt-5 max-w-xl text-base text-secondary md:text-lg">
          Your all-in-one workspace for Minecraft tools, projects and AI
          assistance.
        </p>

        <div className="mt-8 w-full max-w-xl">
          <Link
            href="/tools"
            className="group flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-left transition-colors hover:border-primary/40"
          >
            <Search className="h-5 w-5 shrink-0 text-secondary" />
            <span className="flex-1 truncate text-secondary">
              What do you want to do in Minecraft?
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-secondary transition-transform group-hover:translate-x-0.5 group-hover:text-primary-light" />
          </Link>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {[
              'Generate a command',
              'Find a NeoForge mod',
              'Plan a survival base',
              'Create a server announcement',
            ].map((s) => (
              <span
                key={s}
                className="rounded-full border border-border bg-card px-3 py-1 text-xs text-secondary"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="font-semibold">
            <Link href="/tools">
              Explore Tools
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="border-border font-semibold">
            <Link href="/ai">Ask MCH AI</Link>
          </Button>
        </div>
      </section>

      {/* Popular tools */}
      <section className="mt-24">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Popular tools</h2>
            <p className="mt-1 text-sm text-secondary">
              Start with the tools players use most.
            </p>
          </div>
          <Link
            href="/tools"
            className="hidden text-sm font-medium text-primary-light hover:underline sm:block"
          >
            View all tools
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="group relative rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
            >
              {tool.badge && (
                <span className="absolute right-4 top-4 rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-secondary">
                  {tool.badge}
                </span>
              )}
              <tool.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-4 font-semibold">{tool.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-secondary">
                {tool.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mt-20">
        <h2 className="text-2xl font-bold tracking-tight">Browse by category</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.label}
              href="/tools"
              className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3.5 transition-colors hover:border-primary/40"
            >
              <div>
                <p className="font-medium">{c.label}</p>
                <p className="text-xs text-secondary">{c.count}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-secondary" />
            </Link>
          ))}
        </div>
      </section>

      {/* AI intro */}
      <section className="mt-20 overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-[#16231a] via-[#132419] to-[#0e1a12] p-8 md:p-12">
        <div className="max-w-xl">
          <Sparkles className="h-7 w-7 text-primary" />
          <h2 className="mt-4 text-2xl font-bold tracking-tight md:text-3xl">
            An AI that actually knows Minecraft
          </h2>
          <p className="mt-3 leading-relaxed text-secondary">
            Explain a command, diagnose an error, plan a base, design a server
            economy or find the right mod. The MCH Assistant understands the
            game and connects you to the right tool.
          </p>
          <Button asChild className="mt-6 font-semibold">
            <Link href="/ai">
              Start chatting
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-24 border-t border-border pt-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-secondary">
            MCH — Minecraft Helper. Not affiliated with Mojang or Microsoft.
          </p>
          <div className="flex gap-6 text-sm text-secondary">
            <Link href="/about" className="hover:text-foreground">
              About
            </Link>
            <Link href="/privacy" className="hover:text-foreground">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
