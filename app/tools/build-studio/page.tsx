import { PageHeader, ComingSoon } from '@/components/layout/page-header';

export const metadata = { title: 'Build Studio' };

export default function BuildStudioPage() {
  return (
    <div>
      <PageHeader
        title="Build Studio"
        subtitle="Plan buildings with construction stages, material lists and progress tracking."
      />
      <ComingSoon
        title="Construction planning is on the way"
        description="Create building projects, break them into stages, generate material lists and track your progress — with AI planning from a simple description."
      />
    </div>
  );
}
