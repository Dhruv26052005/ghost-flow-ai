/**
 * Header Component
 * Displays app branding and live status indicator
 */

export interface HeaderProps {}

export function Header() {
  return (
    <header className="border-b border-border-subtle bg-background-panel/80 backdrop-blur-xl sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-8 py-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-hero-gradient flex items-center justify-center glow-primary shadow-xl">
              <span className="text-4xl">👻</span>
            </div>
            <div>
              <h1 className="text-5xl font-bold tracking-tight text-gradient mb-1">
                GhostFlow AI
              </h1>
              <p className="text-base text-text-secondary font-medium">
                Self-Healing Backends with Time-Travel Observability
              </p>
            </div>
          </div>
          <div className="px-5 py-3 rounded-xl border-2 border-accent-primary/40 bg-accent-primary/15 text-sm text-accent-primary font-bold flex items-center gap-3 shadow-lg">
            <div className="w-2.5 h-2.5 rounded-full bg-accent-primary animate-pulse glow-primary"></div>
            <span className="tracking-wide">LIVE • MOTIA WORKFLOW</span>
          </div>
        </div>
      </div>
    </header>
  );
}
