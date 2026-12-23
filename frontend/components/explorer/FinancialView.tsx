import type { FinancialImpact } from "@/lib/api";
import { formatFigure, issueLabel } from "@/lib/ui";

function Terms({ title, items }: { title: string; items: { label: string; value: string }[] }) {
  if (!items.length) return null;
  return (
    <section className="panel overflow-hidden">
      <h3 className="border-b border-line bg-canvas px-5 py-3 text-base">{title}</h3>
      <dl className="divide-y divide-line">
        {items.map((item, i) => (
          <div key={i} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-4">
            <dt className="text-base text-ink-2">{issueLabel(item.label)}</dt>
            <dd className="text-[1.1875rem] font-semibold">{formatFigure(item.value)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function FinancialView({ impact }: { impact: FinancialImpact }) {
  const empty = [impact.upfront_costs, impact.recurring_costs, impact.penalties, impact.hidden_risks].every((l) => !l.length);

  return (
    <>
      <h2 className="text-[1.5rem] leading-tight">Money terms</h2>
      <p className="mt-1.5 text-base text-ink-2">Every amount and rate found in the document.</p>
      {empty ? (
        <p className="panel mt-6 px-5 py-5 text-base text-ink-2">No amounts or rates were found in this document.</p>
      ) : (
        <div className="mt-6 space-y-5">
          <Terms title="Paid upfront" items={impact.upfront_costs} />
          <Terms title="Paid regularly" items={impact.recurring_costs} />
          <Terms title="Charged if something goes wrong, or you leave early" items={impact.penalties} />
          {impact.hidden_risks.length > 0 && (
            <section className="panel overflow-hidden">
              <h3 className="border-b border-line bg-canvas px-5 py-3 text-base">Costs the document doesn’t spell out</h3>
              <ul className="divide-y divide-line">
                {impact.hidden_risks.map((r, i) => (
                  <li key={i} className="px-5 py-4 text-base leading-relaxed">{r}</li>
                ))}
              </ul>
            </section>
          )}
          {impact.total_note && <p className="max-w-prose text-[0.9375rem] leading-relaxed text-ink-3">{impact.total_note}</p>}
        </div>
      )}
    </>
  );
}
