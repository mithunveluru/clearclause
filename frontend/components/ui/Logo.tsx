import Link from "next/link";

/** A page with a folded corner and one highlighted line: the product in a glyph. */
export function Mark({ className = "h-7 w-7", onBrand = false }: { className?: string; onBrand?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none">
      <path d="M4 2h11l5 5v15H4z" className={onBrand ? "fill-white" : "fill-brand"} />
      <path d="M15 2v5h5z" className={onBrand ? "fill-[#b9c4f3]" : "fill-brand-deep"} />
      <path d="M7 10.5h10v1.8H7zM7 18h6v1.8H7z" className={onBrand ? "fill-brand/50" : "fill-white/70"} />
      <path d="M6 13.6h12v3H6z" className="fill-mark" />
    </svg>
  );
}

export function Logo({
  href = "/",
  onBrand = false,
  compact = false,
}: {
  href?: string;
  onBrand?: boolean;
  /** Hides the wordmark on small screens. */
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label="ClearClause"
      className={`inline-flex shrink-0 items-center gap-2 rounded ${onBrand ? "text-white" : "text-ink"}`}
    >
      <Mark onBrand={onBrand} />
      <span className={`text-[1.125rem] font-bold tracking-[-0.025em] ${compact ? "hidden sm:inline" : ""}`}>
        ClearClause
      </span>
    </Link>
  );
}
