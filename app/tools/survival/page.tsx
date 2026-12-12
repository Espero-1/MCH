import { PageHeader, ComingSoon } from '@/components/layout/page-header';

export const metadata = { title: 'Survival Assistant' };

export default function SurvivalPage() {
  return (
    <div>
      <PageHeader
        title="Survival Assistant"
        subtitle="Survival projects, resource checklists, crafting calculations, farming plans and goal tracking."
      />
      <ComingSoon
        title="Survival planning is on the way"
        description="Set survival goals, generate resource checklists, calculate crafting needs and track your progress across seasons."
      />
    </div>
  );
}
