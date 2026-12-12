import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ErrorList({ errors }: { errors: string[] }) {
  if (errors.length === 0) return null;
  return (
    <ul className="space-y-1.5">
      {errors.map((e) => (
        <li key={e} className="flex items-start gap-2 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {e}
        </li>
      ))}
    </ul>
  );
}

export function ValidBadge({ errors }: { errors: string[] }) {
  if (errors.length > 0) return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">
      <CheckCircle2 className="h-3.5 w-3.5" />
      Valid syntax
    </span>
  );
}

export function EditorCard({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('rounded-xl border border-border bg-card p-5', className)}>
      <h3 className="font-semibold">{title}</h3>
      {description && <p className="mt-0.5 text-sm text-secondary">{description}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </div>
  );
}
