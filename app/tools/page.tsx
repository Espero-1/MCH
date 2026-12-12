import Link from 'next/link';
import {
  Terminal,
  Hammer,
  Server,
  Clapperboard,
  PackageSearch,
  HeartPulse,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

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

export const metadata = { title: 'Tools' };

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-12 md:px-8">
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Tools</h1>
      <p className="mt-2 max-w-xl text-secondary">
        Every MCH tool, in one place. Tools work together — save your output to
        your workspace and pick up where you left off.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
            <h2 className="mt-4 font-semibold">{tool.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-secondary">
              {tool.description}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
