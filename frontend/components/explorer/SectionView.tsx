"use client";
import { useEffect, useState } from "react";
import type { ExplorerSection } from "@/lib/api";
import { issueLabel } from "@/lib/ui";
import { ClauseCard, type Lens } from "./ClauseCard";

const LENSES: [Lens, string][] = [["explain", "Explain"], ["negotiate", "Negotiate"]];

export function SectionView({
  section,
  docId,
  focus,
}: {
  section: ExplorerSection;
  docId?: number;
  /** Finding to scroll to, when the reader came from a specific one. */
  focus: number | null;
}) {
  const [lens, setLens] = useState<Lens>("explain");

  useEffect(() => {
    if (focus != null) document.getElementById(`finding-${focus}`)?.scrollIntoView({ block: "center" });
  }, [focus]);

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[1.5rem] leading-tight">{issueLabel(section.label)}</h2>
          <p className="mt-1.5 text-base text-ink-2">{section.summary}</p>
        </div>
        <div role="group" aria-label="Show each finding as" className="flex shrink-0 self-start rounded-md bg-sunken p-1 sm:self-auto">
          {LENSES.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setLens(id)}
              aria-pressed={lens === id}
              className={`h-9 rounded px-4 text-[0.9375rem] font-semibold transition-colors ${
                lens === id ? "bg-surface text-ink shadow-sm" : "text-ink-2 hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6 space-y-5">
        {section.clauses.map((c, i) => (
          <ClauseCard key={c.finding_id ?? i} clause={c} lens={lens} docId={docId} highlighted={focus != null && c.finding_id === focus} />
        ))}
      </div>
    </>
  );
}
