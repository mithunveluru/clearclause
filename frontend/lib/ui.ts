import type { ExplorerClause, ExplorerDoc } from "@/lib/api";

export type SeverityKey = "critical" | "high" | "medium" | "low";

/**
 * The one definition of the risk palette. `tailwind.config.ts` builds the `risk-*`
 * utilities from it; inline styles read it where severity is only known at runtime.
 *
 * lib/ui.test.ts holds every pair to WCAG AA, on its own tint and on the page.
 */
export const RISK: Record<SeverityKey, { label: string; color: string; tint: string }> = {
  critical: { label: "Critical", color: "#86190f", tint: "#fbe3e0" },
  high: { label: "High", color: "#b42318", tint: "#fdecea" },
  medium: { label: "Medium", color: "#8a4b00", tint: "#fdf0dc" },
  low: { label: "Low", color: "#19683f", tint: "#e3f4ea" },
};

/** Surfaces and text. Yellow is the highlighter: it marks quoted wording. */
export const COLORS = {
  canvas: "#f4f6fa",
  surface: "#ffffff",
  sunken: "#e9edf4",
  ink: "#121a2e",
  ink2: "#434d64",
  ink3: "#566077",
  brand: "#2341c4",
  brandDeep: "#172c8f",
  mark: "#ffe45e",
};

const SEVERITY_ORDER: SeverityKey[] = ["critical", "high", "medium", "low"];

/** Score bands are the severity scale under other names, so derived, not restated. */
const BAND_SEVERITY: Record<string, SeverityKey> = {
  Low: "low",
  Moderate: "medium",
  High: "high",
  Critical: "critical",
};

export function severityMeta(s: string) {
  return RISK[s as SeverityKey] ?? RISK.low;
}

export function bandMeta(b: string) {
  const key = b in BAND_SEVERITY ? b : "Low";
  return { ...RISK[BAND_SEVERITY[key]], tone: `${key} risk` };
}

export type RankedFinding = ExplorerClause & { sectionId: string };

/** Every finding in the document, worst first. Ties keep the document's own order. */
export function rankFindings(explorer: ExplorerDoc): RankedFinding[] {
  const rank = (s: string) => {
    const i = SEVERITY_ORDER.indexOf(s as SeverityKey);
    return i === -1 ? SEVERITY_ORDER.length : i;
  };
  return explorer.sections
    .flatMap((s) => s.clauses.map((c) => ({ ...c, sectionId: s.id })))
    .sort((a, b) => rank(a.risk_level) - rank(b.risk_level));
}

function sentenceCase(s: string): string {
  const words = s.replace(/_/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1).toLowerCase();
}

export function issueLabel(issueType: string): string {
  return sentenceCase(issueType);
}

export function docTypeLabel(t: string | null | undefined): string {
  if (!t || t === "unknown") return "Unclassified";
  return sentenceCase(t);
}

/** Extracted amounts arrive as bare digits ("150000"); everything else is shown as found. */
export function formatFigure(value: string): string {
  return /^\d{3,}$/.test(value) ? `₹${Number(value).toLocaleString("en-IN")}` : value;
}

const RETENTION_DAYS = 7;

/** Whole days until automatic deletion, never negative. */
export function daysLeft(createdAt: string, now = Date.now()): number {
  const age = (now - new Date(createdAt).getTime()) / 86_400_000;
  return Math.max(0, Math.ceil(RETENTION_DAYS - age));
}
