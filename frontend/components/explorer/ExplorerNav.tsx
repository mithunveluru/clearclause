"use client";
import { Search } from "lucide-react";
import { useEffect, useRef } from "react";
import type { ExplorerDoc } from "@/lib/api";
import { issueLabel, severityMeta } from "@/lib/ui";

type Item = { id: string; label: string; count?: number; risk?: string };

/** A column beside the review on wide screens, a scrolling strip above it on narrow ones. */
export function ExplorerNav({
  explorer,
  active,
  onSelect,
  query,
  onQuery,
}: {
  explorer: ExplorerDoc;
  active: string;
  onSelect: (id: string) => void;
  query: string;
  onQuery: (q: string) => void;
}) {
  const strip = useRef<HTMLDivElement>(null);

  // Keep the current tab in sight when it was opened from elsewhere
  useEffect(() => {
    const box = strip.current;
    const tab = box?.querySelector<HTMLElement>("[aria-current]");
    if (box && tab) box.scrollLeft = tab.offsetLeft - box.clientWidth / 2 + tab.clientWidth / 2;
  }, [active]);

  const fin = explorer.financial_impact;
  const hasMoney = [fin.upfront_costs, fin.recurring_costs, fin.penalties, fin.hidden_risks].some((l) => l.length > 0);
  const groups: Item[][] = [
    [{ id: "overview", label: "Overview" }],
    explorer.sections.map((s) => ({ id: s.id, label: issueLabel(s.label), count: s.item_count, risk: s.risk_level })),
    [
      ...(hasMoney ? [{ id: "financial", label: "Money terms" }] : []),
      ...(explorer.timeline.length ? [{ id: "timeline", label: "Dates and periods" }] : []),
      { id: "questions", label: "Questions to ask" },
    ],
  ];

  return (
    <div className="sticky top-16 z-20 min-w-0 border-b border-line bg-canvas lg:static lg:border-0">
      <div className="lg:sticky lg:top-24 lg:pt-9">
        <div className="relative px-5 pt-3 sm:px-8 lg:px-0 lg:pt-0">
          <Search className="pointer-events-none absolute left-8 top-1/2 h-[18px] w-[18px] translate-y-[-20%] text-ink-3 sm:left-11 lg:left-3 lg:-translate-y-1/2" strokeWidth={1.75} aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search this review"
            aria-label="Search this review"
            className="field pl-10"
          />
        </div>
        <nav aria-label="Review sections">
          <div
            ref={strip}
            className="relative flex gap-1 overflow-x-auto px-5 scrollbar-none sm:px-8 lg:mt-5 lg:block lg:overflow-visible lg:px-0"
          >
            {groups.filter((g) => g.length > 0).map((group, i) => (
              <ul key={i} className="flex gap-1 lg:block lg:border-t lg:border-line lg:py-2.5 lg:first:border-t-0 lg:first:pt-0">
                {group.map(({ id, label, count, risk }) => {
                  const on = active === id;
                  return (
                    <li key={id} className="shrink-0">
                      <button
                        onClick={() => onSelect(id)}
                        aria-current={on ? "page" : undefined}
                        className={`flex h-12 w-full items-center gap-2.5 whitespace-nowrap border-b-[3px] px-2.5 text-left text-[0.9375rem] transition-colors lg:h-10 lg:rounded lg:border-b-0 lg:px-3 ${
                          on
                            ? "border-brand font-semibold text-ink lg:bg-brand-soft lg:text-brand"
                            : "border-transparent text-ink-2 hover:text-ink lg:hover:bg-sunken"
                        }`}
                      >
                        <span className="lg:flex-1">{label}</span>
                        {count != null && (
                          <span className="text-[0.875rem] font-semibold tabular-nums" style={{ color: severityMeta(risk ?? "").color }}>
                            {count}
                            <span className="sr-only"> findings, highest {severityMeta(risk ?? "").label.toLowerCase()}</span>
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
