import { PageHeader } from '@/components/layout/page-header';

export const metadata = { title: 'Privacy' };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-12 md:px-8">
      <PageHeader title="Privacy Policy" subtitle="How MCH handles your data." />
      <div className="mt-10 space-y-6 leading-relaxed text-secondary">
        <h2 className="text-xl font-semibold text-foreground">What we store</h2>
        <p>
          When you create an account, we store your email address, a username,
          and the content you choose to save: commands, projects, AI
          conversations and favorites. This data is private to your account and
          is never shown to other users unless you explicitly share it.
        </p>
        <h2 className="text-xl font-semibold text-foreground">AI messages</h2>
        <p>
          Messages you send to the MCH AI Assistant are stored as conversation
          history so you can revisit them in your workspace. They are also
          processed by our AI provider to generate responses.
        </p>
        <h2 className="text-xl font-semibold text-foreground">What we do not do</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>We do not sell your personal data.</li>
          <li>We do not show your private projects or commands to other users.</li>
          <li>We do not use your saved content to train AI models.</li>
        </ul>
        <h2 className="text-xl font-semibold text-foreground">Deleting your data</h2>
        <p>
          You can delete saved commands, projects and conversations from your
          workspace at any time. Deleting your account removes your personal
          data.
        </p>
      </div>
    </div>
  );
}
