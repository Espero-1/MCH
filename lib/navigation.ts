export interface ToolNavItem {
  label: string;
  href: string;
  icon: string;
  description: string;
  comingSoon?: boolean;
}

export const toolNav: ToolNavItem[] = [
  {
    label: 'Command Studio',
    href: '/tools/commands',
    icon: 'Terminal',
    description: 'Build commands visually with live preview',
  },
  {
    label: 'Build Studio',
    href: '/tools/build-studio',
    icon: 'Hammer',
    description: 'Plan buildings, stages and materials',
    comingSoon: true,
  },
  {
    label: 'Server Studio',
    href: '/tools/server-studio',
    icon: 'Server',
    description: 'Ranks, economy and server planning',
    comingSoon: true,
  },
  {
    label: 'Creator Studio',
    href: '/tools/creator-studio',
    icon: 'Clapperboard',
    description: 'Content ideas for creators',
    comingSoon: true,
  },
  {
    label: 'Mod & Pack Finder',
    href: '/mods',
    icon: 'PackageSearch',
    description: 'Discover mods, packs and shaders',
    comingSoon: true,
  },
  {
    label: 'Survival Studio',
    href: '/tools/survival',
    icon: 'HeartPulse',
    description: 'Materials, crafting, brewing, enchanting and travel',
  },
  {
    label: 'AI Assistant',
    href: '/ai',
    icon: 'Sparkles',
    description: 'Ask anything about Minecraft',
  },
];

export const accountNav: ToolNavItem[] = [
  {
    label: 'My Workspace',
    href: '/workspace',
    icon: 'FolderKanban',
    description: 'Your saved projects and commands',
  },
  {
    label: 'Settings',
    href: '/settings',
    icon: 'Settings',
    description: 'Account preferences',
  },
];
