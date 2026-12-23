"use client";
import { Check, ChevronRight } from "lucide-react";
import { SeverityTag } from "@/components/ui/Severity";
import type { ExplorerDoc } from "@/lib/api";
import { bandMeta, formatFigure, issueLabel, rankFindings } from "@/lib/ui";

// Same cut-offs as band() in backend/app/scoring/risk.py
const BANDS = ["Low", "Moderate", "High", "Critical"];

function Score({ score, band, summary, detail }: { score: number; band: string; summary: string; detail: string | null }) {
  const m = bandMeta(band);
  return (
    <section aria-label="Risk score" className="panel grid gap-6 p-6 sm:p-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-10">
      <p className="flex items-baseline gap-2" style={{ color: m.color }}>
        <span className="text-[4rem] font-bold leading-none tracking-[-0.04em] tabular-nums">{score}</span>
        <span className="text-[1.0625rem] text-ink-3">out of 100</span>
      </p>
      <div className="min-w-0">
        <p className="text-[1.25rem] font-semibold leading-snug">
          <span style={{ color: m.color }}>{m.tone}.</span> {summary}
        </p>
        {detail && <p className="mt-1.5 max-w-prose text-base leading-relaxed text-ink-2">{detail}</p>}
        <div className="relative mt-5" aria-hidden>
          <div className="grid grid-cols-4 gap-1">
            {BANDS.map((b) => (
              <div key={b}>
                <div className="h-2 rounded-sm" style={{ backgroundColor: bandMeta(b).color, opacity: b === band ? 1 : 0.2 }} />
                <p className={`mt-2 text-[0.875rem] ${b === band ? "font-semibold text-ink" : "text-ink-3"}`}>{b}</p>
              </div>
            ))}
          </div>
          <span
            className="absolute -top-1.5 h-5 w-1.5 -translate-x-1/2 rounded-full bg-ink ring-2 ring-surface"
            style={{ left: `${Math.min(99, Math.max(1, score))}%` }}
          />
        </div>
      </div>
    </section>
  );
}

function headline(total: number): string {
  if (total > 0) return `${total} ${total === 1 ? "point" : "points"} worth asking about before you sign.`;
  return "The checks for this document type found nothing to flag.";
}

export function OverviewView({
  explorer,
  onOpen,
}: {
  explorer: ExplorerDoc;
  onOpen: (section: string, findingId?: number | null) => void;
}) {
  const findings = rankFindings(explorer);
  const { strengths, entity_highlights: figures } = explorer;
  // Some document types repeat each finding's action here; show only what is new
  const covered = new Set(findings.map((f) => f.action_text));
  const recommendations = explorer.recommendations.filter((r) => !covered.has(r));
  const clear = findings.length === 0 && recommendations.length === 0;
  const aside = figures.length > 0 || strengths.length > 0;

  return (
    <div className="space-y-10">
      {explorer.risk_score != null && explorer.risk_band && (
        <Score score={explorer.risk_score} band={explorer.risk_band} summary={headline(findings.length)}
          // Property reviews only restate the score here, which is already on screen
          detail={explorer.analysis_summary?.includes("/100") ? null : explorer.analysis_summary} />
      )}

      <div className={aside ? "grid gap-10 xl:grid-cols-[minmax(0,1fr)_18rem] xl:gap-12" : ""}>
        <div className="min-w-0 space-y-10">
          {findings.length > 0 && (
            <section aria-labelledby="findings-h">
              <h2 id="findings-h" className="t-section">Findings, most serious first</h2>
              <ul className="panel mt-4 divide-y divide-line overflow-hidden">
                {findings.map((f, i) => (
                  <li key={f.finding_id ?? i}>
                    <button
                      onClick={() => onOpen(f.sectionId, f.finding_id)}
                      className="group flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-brand-soft/50 focus-visible:-outline-offset-2"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[1.0625rem] font-semibold">
                          {issueLabel(f.issue_type)} <SeverityTag level={f.risk_level} />
                        </span>
                        <span className="mt-1 block text-[0.9375rem] leading-relaxed text-ink-2">{f.plain_english}</span>
                      </span>
                      <ChevronRight className="h-5 w-5 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {recommendations.length > 0 && (
            <section aria-labelledby="actions-h">
              <h2 id="actions-h" className="t-section">Settle these before you sign</h2>
              <ul className="panel mt-4 divide-y divide-line">
                {recommendations.map((r) => (
                  <li key={r} className="px-5 py-4 text-base leading-relaxed">{r}</li>
                ))}
              </ul>
            </section>
          )}

          {clear && (
            <section className="panel p-6 sm:p-8">
              <h2 className="t-section">Nothing stood out</h2>
              <p className="mt-2 max-w-prose text-base leading-relaxed text-ink-2">
                That means none of our checks matched. It doesn’t guarantee the document is safe,
                so read anything about money, dates and cancelling before you sign.
              </p>
            </section>
          )}
        </div>

        {aside && (
          <aside className="grid content-start gap-10 sm:grid-cols-2 xl:grid-cols-1">
            {figures.length > 0 && (
              <section aria-labelledby="figures-h">
                <h2 id="figures-h" className="t-section">Key terms</h2>
                <dl className="mt-3 divide-y divide-line border-y border-line">
                  {figures.map((h) => (
                    <div key={h.label} className="flex items-baseline justify-between gap-4 py-3">
                      <dt className="text-[0.9375rem] text-ink-2">{issueLabel(h.label)}</dt>
                      <dd className="text-right text-[1.0625rem] font-semibold">{formatFigure(h.value)}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            {strengths.length > 0 && (
              <section aria-labelledby="strengths-h">
                <h2 id="strengths-h" className="t-section">In your favour</h2>
                <ul className="mt-3 space-y-3">
                  {strengths.map((s) => (
                    <li key={s} className="flex gap-2.5 text-[0.9375rem] leading-relaxed text-ink-2">
                      <Check className="mt-0.5 h-[18px] w-[18px] shrink-0 text-risk-low" strokeWidth={2.5} aria-hidden />
                      {s}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
