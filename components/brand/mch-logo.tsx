import { cn } from '@/lib/utils';

interface MchLogoProps {
  size?: number;
  className?: string;
}

/**
 * Original MCH mark: a Minecraft-style grass block with a question mark
 * on its front face. Drawn as inline SVG so it scales cleanly.
 */
export function MchLogo({ size = 32, className }: MchLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      {/* dirt body */}
      <path d="M4 9h24v19H4z" fill="#5C4230" />
      <path d="M4 9h24v19H4z" fill="url(#dirtShade)" />
      {/* grass top */}
      <path d="M2 6h28v5H2z" fill="#3FA864" />
      <path d="M2 6h28v2H2z" fill="#4CBE74" />
      {/* grass drip edge */}
      <path d="M5 11h3v2H5zM11 11h3v3h-3zM17 11h3v2h-3zM23 11h4v3h-4z" fill="#3FA864" />
      {/* dirt speckles */}
      <path d="M7 15h2v2H7zM13 18h2v2h-2zM20 14h2v2h-2zM24 20h2v2h-2zM9 22h2v2H9zM16 24h2v2h-2z" fill="#4A3627" />
      {/* question mark */}
      <path
        d="M13.2 15.6c0-1.9 1.4-3.1 3.2-3.1 1.9 0 3.3 1.2 3.3 3 0 1.4-.7 2.1-1.6 2.7-.9.6-1.2 1-1.2 1.9v.4h-2.1v-.6c0-1.4.6-2.1 1.5-2.7.8-.6 1.2-1 1.2-1.7 0-.8-.6-1.3-1.4-1.3-.9 0-1.4.6-1.5 1.4h-2.4zm2.4 8.9v-2.2h2.2v2.2h-2.2z"
        fill="#8FE6AE"
      />
      <defs>
        <linearGradient id="dirtShade" x1="4" y1="9" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6B4E38" stopOpacity="0.5" />
          <stop offset="1" stopColor="#3E2D20" stopOpacity="0.4" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function MchWordmark({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <MchLogo size={30} />
      <div className="leading-none">
        <span className="text-lg font-bold tracking-tight text-foreground">MCH</span>
        <span className="block text-[10px] font-medium uppercase tracking-widest text-secondary">
          Minecraft Helper
        </span>
      </div>
    </div>
  );
}
