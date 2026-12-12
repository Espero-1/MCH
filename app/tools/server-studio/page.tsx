import { PageHeader, ComingSoon } from '@/components/layout/page-header';

export const metadata = { title: 'Server Studio' };

export default function ServerStudioPage() {
  return (
    <div>
      <PageHeader
        title="Server Studio"
        subtitle="Ranks, economy, rules, announcements and scoreboard planning for server owners."
      />
      <ComingSoon
        title="Server planning is on the way"
        description="Design your server's ranks and economy, write rules, generate announcements and keep every server project organized in one place."
      />
    </div>
  );
}
