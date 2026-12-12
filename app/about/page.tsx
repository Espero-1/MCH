import { PageHeader } from '@/components/layout/page-header';

export const metadata = { title: 'About' };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-12 md:px-8">
      <PageHeader
        title="About MCH"
        subtitle="MCH — Minecraft Helper. Everything Minecraft. Made Easier."
      />
      <div className="mt-10 space-y-6 leading-relaxed text-secondary">
        <p>
          MCH is a unified workspace for Minecraft Java Edition players.
          Instead of scattered single-purpose websites, MCH combines command
          generation, build planning, server design, content creation tools,
          resource discovery and an AI assistant into one platform — where
          everything you make is saved to your personal workspace.
        </p>
        <h2 className="pt-4 text-xl font-semibold text-foreground">Our principles</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>Deterministic tools first: command generators produce real, version-aware syntax — not guesses.</li>
          <li>AI as a helper: the assistant explains, plans and reviews, but never silently rewrites your work.</li>
          <li>Honest compatibility: we never invent mod compatibility or host unauthorized downloads.</li>
          <li>Your data is yours: private projects stay private.</li>
        </ul>
        <p className="text-sm">
          MCH is an independent project and is not affiliated with, endorsed by,
          or associated with Mojang Studios or Microsoft. Minecraft is a
          trademark of Mojang Studios.
        </p>
      </div>
    </div>
  );
}
