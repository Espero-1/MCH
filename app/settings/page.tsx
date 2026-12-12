import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';

export const metadata = { title: 'Settings' };

export default function SettingsPage() {
  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Account preferences will arrive with accounts (Phase 5)."
      />
      <div className="mx-auto max-w-3xl px-4 py-10 md:px-8">
        <Card className="p-6">
          <h2 className="font-semibold">No settings yet</h2>
          <p className="mt-2 text-sm text-secondary">
            Once accounts are live, this page will let you choose your theme,
            default Minecraft version and preferred mod loader. Everything else
            on the site works right now.
          </p>
        </Card>
      </div>
    </div>
  );
}
