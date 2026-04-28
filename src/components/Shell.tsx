import type { ReactNode } from 'react';

type ShellProps = {
  children: ReactNode;
  className?: string;
};

export function Shell({ children, className = '' }: ShellProps) {
  return (
    <main className={`relative min-h-screen overflow-hidden bg-black text-white ${className}`}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_14%,rgba(255,255,255,0.13),transparent_28%),radial-gradient(circle_at_86%_72%,rgba(255,255,255,0.08),transparent_26%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.055),transparent_34%,rgba(255,255,255,0.035))]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
      <div className="relative z-10">{children}</div>
    </main>
  );
}
