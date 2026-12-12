import { PageHeader, ComingSoon } from '@/components/layout/page-header';

export const metadata = { title: 'Creator Studio' };

export default function CreatorStudioPage() {
  return (
    <div>
      <PageHeader
        title="Creator Studio"
        subtitle="Video ideas, titles, descriptions, thumbnail concepts, lore and naming for Minecraft content creators."
      />
      <ComingSoon
        title="Creator tools are on the way"
        description="Generate video ideas, titles and descriptions, name your items, write lore and stories, and concept your resource packs."
      />
    </div>
  );
}
