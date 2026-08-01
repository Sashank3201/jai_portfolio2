export function Footer() {
  return (
    <footer className="bg-raised px-5 sm:px-8 lg:px-16">
      <div className="font-data mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 border-t border-[rgba(242,244,247,0.08)] py-7 text-[11px] uppercase tracking-[0.16em] text-ink-dim">
        <div className="flex items-center gap-3">
          <span className="font-display hairline inline-flex h-8 w-8 items-center justify-center text-sm text-ink">
            JK
          </span>
          <span>© 2026 Jai Karthik</span>
        </div>
        <span>Designed &amp; built with precision</span>
        <a
          href="#top"
          className="transition-colors duration-200 hover:text-ink focus-visible:text-ink"
        >
          Back to top ▴
        </a>
      </div>
    </footer>
  );
}
