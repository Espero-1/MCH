import { PageHeader, ComingSoon } from '@/components/layout/page-header';

export const metadata = { title: 'Mod & Pack Finder' };

export default function ModsPage() {
  return (
    <div>
      <PageHeader
        title="Mod & Pack Finder"
        subtitle="Search mods, modpacks, resource packs, shaders and data packs for Minecraft Java Edition."
      />
      <ComingSoon
        title="Resource discovery is on the way"
        description="Filter by Minecraft version and mod loader (NeoForge, Forge, Fabric, Quilt), view dependencies and compatibility, and save favorites."
      />
    </div>
  );
}
