import { PageHeader, ComingSoon } from '@/components/layout/page-header';

export const metadata = { title: 'AI Assistant' };

export default function AiPage() {
  return (
    <div>
      <PageHeader
        title="AI Assistant"
        subtitle="Ask anything about Minecraft — commands, mechanics, planning and mod recommendations."
      />
      <ComingSoon
        title="The assistant is being wired up"
        description="Streaming chat, conversation history and command explanations arrive with the next phase of development."
      />
    </div>
  );
}
