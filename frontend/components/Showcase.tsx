import { FileText } from "lucide-react";
import { SeverityTag } from "@/components/ui/Severity";
import { SAMPLE } from "@/lib/sample";
import { bandMeta, issueLabel } from "@/lib/ui";

/** The product in one picture: a contract page with its margin notes, built from the same
 *  sample the /sample review uses. Unmarked passages are filler, not analysed text. */

const CLAUSES = SAMPLE.sections.flatMap((s) => s.clauses);

const PAGE: (string | number)[] = [
  "4.1 The Borrower shall repay the Loan in equated monthly instalments on the due date set out in Schedule I.",
  1, // processing fee
  2, // foreclosure
  "4.4 All payments shall be made by electronic debit from the account nominated by the Borrower.",
  3, // discretionary revision
];

export function Showcase() {
  const band = bandMeta(SAMPLE.risk_band ?? "Low");
  return (
    <figure className="overflow-hidden rounded-lg bg-surface text-ink shadow-page">
      <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-5 py-3.5 text-[0.9375rem] sm:px-8">
        <FileText className="h-[18px] w-[18px] text-ink-3" strokeWidth={1.75} aria-hidden />
        <span className="font-semibold">Personal Loan Agreement.pdf</span>
        <span className="text-ink-3">Sample document</span>
        <span className="font-semibold sm:ml-auto" style={{ color: band.color }}>
          {SAMPLE.risk_score}/100, {band.tone.toLowerCase()}
        </span>
      </figcaption>
      <div className="py-5 sm:py-8">
        {PAGE.map((p, i) => {
          const c = typeof p === "number" ? CLAUSES[p] : null;
          return (
            <div key={i} className="grid px-5 sm:px-8 md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] md:gap-10">
              <p className={`py-3 font-contract text-[1.125rem] leading-[1.75] md:text-[1.25rem] ${c ? "" : "text-ink-3"}`}>
                {c ? (
                  <span className="marker animate-sweep" style={{ animationDelay: `${350 + i * 220}ms` }}>
                    {c.original_text}
                  </span>
                ) : (
                  (p as string)
                )}
              </p>
              {c && (
                <div className="mb-4 border-l-2 border-brand pl-4 md:my-3">
                  <p className="flex flex-wrap items-center gap-2.5 text-base font-semibold">
                    {issueLabel(c.issue_type)} <SeverityTag level={c.risk_level} />
                  </p>
                  <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-2">{c.why_it_matters}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </figure>
  );
}
