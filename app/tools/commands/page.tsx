import { PageHeader } from '@/components/layout/page-header';
import { CommandStudio } from '@/components/tools/command-studio';

export const metadata = { title: 'Command Studio' };

export default function CommandStudioPage() {
  return (
    <div>
      <PageHeader
        title="Command Studio"
        subtitle="Build Minecraft Java Edition commands visually. Version-aware generation, live preview, deterministic output."
      />
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">
        <CommandStudio />
      </div>
    </div>
  );
}
