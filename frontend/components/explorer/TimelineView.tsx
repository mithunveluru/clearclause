import type { TimelineEvent } from "@/lib/api";
import { formatFigure, issueLabel } from "@/lib/ui";

const ORDER = ["period", "deadline", "recurring", "payment", "obligation", "rights"];

/** The extractor records that a clause exists, not its text, as the word "present". */
const showValue = (v: string) => (v.toLowerCase() === "present" ? "Included" : formatFigure(v));

export function TimelineView({ events }: { events: TimelineEvent[] }) {
  const sorted = [...events].sort((a, b) => ORDER.indexOf(a.event_type) - ORDER.indexOf(b.event_type));

  return (
    <>
      <h2 className="text-[1.5rem] leading-tight">Dates and periods</h2>
      <p className="mt-1.5 text-base text-ink-2">How long you’re committed, and what falls due.</p>
      {sorted.length === 0 ? (
        <p className="panel mt-6 px-5 py-5 text-base text-ink-2">No dates or periods were found in this document.</p>
      ) : (
        <dl className="panel mt-6 divide-y divide-line">
          {sorted.map((e, i) => (
            <div key={i} className="grid gap-x-8 gap-y-1 px-5 py-5 sm:grid-cols-[11rem_minmax(0,1fr)]">
              <dt className="sm:order-2">
                <span className="text-[1.0625rem] font-semibold">{issueLabel(e.label)}</span>
                <span className="mt-0.5 block text-[0.9375rem] leading-relaxed text-ink-2">{e.description}</span>
              </dt>
              <dd className="text-[1.3125rem] font-bold leading-snug tracking-[-0.015em] text-brand sm:order-1">
                {showValue(e.value)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );
}
