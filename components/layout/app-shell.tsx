'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Terminal,
  Hammer,
  Server,
  Clapperboard,
  PackageSearch,
  HeartPulse,
  Sparkles,
  FolderKanban,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Home,
  Info,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { MchWordmark } from '@/components/brand/mch-logo';
import { toolNav, accountNav, type ToolNavItem } from '@/lib/navigation';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

const iconMap: Record<string, LucideIcon> = {
  Terminal,
  Hammer,
  Server,
  Clapperboard,
  PackageSearch,
  HeartPulse,
  Sparkles,
  FolderKanban,
  Settings,
  Home,
  Info,
};

function NavItem({ item, collapsed }: { item: ToolNavItem; collapsed: boolean }) {
  const pathname = usePathname();
  const Icon = iconMap[item.icon] ?? Sparkles;
  const active = pathname === item.href || pathname.startsWith(item.href + '/');

  const link = (
    <Link
      href={item.href}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
        active
          ? 'bg-primary/10 text-primary-light'
          : 'text-secondary hover:bg-accent hover:text-foreground',
        item.comingSoon && 'opacity-60'
      )}
    >
      <Icon className="h-[18px] w-[18px] shrink-0" />
      {!collapsed && (
        <span className="flex-1 truncate">
          {item.label}
          {item.comingSoon && (
            <span className="ml-2 rounded border border-border px-1 py-0.5 text-[10px] uppercase tracking-wide text-secondary">
              Soon
            </span>
          )}
        </span>
      )}
    </Link>
  );

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{link}</TooltipTrigger>
        <TooltipContent side="right">{item.label}</TooltipContent>
      </Tooltip>
    );
  }
  return link;
}

function SidebarContent({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="flex h-full flex-col gap-6 overflow-y-auto p-3">
      <div className={cn('flex items-center px-2 pt-2', collapsed && 'justify-center px-0')}>
        {collapsed ? (
          <Link href="/" aria-label="MCH home">
            <MchWordmark className="hidden" />
          </Link>
        ) : (
          <Link href="/" aria-label="MCH home">
            <MchWordmark />
          </Link>
        )}
      </div>

      <nav className="flex flex-col gap-1">
        <NavItem item={{ label: 'Home', href: '/', icon: 'Home', description: '' }} collapsed={collapsed} />
        <NavItem item={{ label: 'Tools', href: '/tools', icon: 'Info', description: '' }} collapsed={collapsed} />
      </nav>

      <div>
        {!collapsed && (
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-secondary">
            Tools
          </p>
        )}
        <nav className="flex flex-col gap-1">
          {toolNav.map((item) => (
            <NavItem key={item.href} item={item} collapsed={collapsed} />
          ))}
        </nav>
      </div>

      <div className="mt-auto">
        {!collapsed && (
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-secondary">
            Account
          </p>
        )}
        <nav className="flex flex-col gap-1">
          {accountNav.map((item) => (
            <NavItem key={item.href} item={item} collapsed={collapsed} />
          ))}
        </nav>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-surface transition-all duration-200 md:flex',
          collapsed ? 'w-16' : 'w-64'
        )}
      >
        <SidebarContent collapsed={collapsed} />
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="absolute -right-3 top-6 rounded-full border border-border bg-card-elevated p-1.5 text-secondary transition-colors hover:text-foreground"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-3.5 w-3.5" />
          ) : (
            <PanelLeftClose className="h-3.5 w-3.5" />
          )}
        </button>
      </aside>

      {/* Mobile sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="fixed left-3 top-3 z-40 md:hidden"
            aria-label="Open navigation"
          >
            <PanelLeftOpen className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 border-border bg-surface p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <div onClick={() => setMobileOpen(false)}>
            <SidebarContent collapsed={false} />
          </div>
        </SheetContent>
      </Sheet>

      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
