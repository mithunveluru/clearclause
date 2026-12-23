import { ExternalLink } from "lucide-react";
import { SeverityTag } from "@/components/ui/Severity";
import { documentFileUrl, type ExplorerClause } from "@/lib/api";
import { issueLabel } from "@/lib/ui";

/** What the reader is doing: understanding the clause, or preparing to push back on it. */
export type Lens = "explain" | "negotiate";

const NEGOTIATION_TIPS: Record<string, string> = {
  processing_fee: "Often negotiable — ask for a 0.5–1% reduction or waiver for existing customers.",
  late_fee: "Request a longer grace period (7 days instead of 3) and a lower penalty cap.",
  prepayment_penalty: "RBI guidelines limit prepayment penalties on floating-rate loans — check if this applies.",
  foreclosure_charge: "Ask for a waiver after the first year, or a sliding-scale charge that reduces over time.",
  auto_renew_trap: "Insist on a written cancellation confirmation and a 30-day reminder before auto-renewal.",
  hard_cancellation: "Ask for a termination window with a fixed exit fee instead of an indefinite lock-in.",
  bundled_addon: "Request an itemized price without the add-on — you may not legally need to accept it.",
  implied_consent: "Ask for an explicit opt-in checkbox for every material term, not an opt-out default.",
  vague_pricing_revision: "Negotiate a cap (e.g. max 5% per year) and a 30-day advance-notice requirement.",
  hidden_fee: "Request a signed 'no hidden charges' declaration before you proceed.",
  missing_cost_disclosure: "Demand a written total-cost disclosure (APR and total repayable) before agreeing.",
  service_fee: "Ask whether this fee is waived for online processing or for customers above a certain value.",
};

/** The wording a finding rests on, shown beside it so nothing has to be taken on faith. */
function Source({ quote, page, docId }: { quote: string; page: number | null; docId?: number }) {
  return (
    <div className="border-b border-line bg-[#fdfdfb] px-5 py-6 sm:px-7 xl:border-b-0 xl:border-r">
      <blockquote className="font-contract text-[1.1875rem] leading-[1.75]">
        <span className="marker">{quote}</span>
      </blockquote>
      {(page != null || docId != null) && (
        <p className="mt-5 flex flex-wrap items-center gap-x-4 text-[0.9375rem] text-ink-3">
          {page != null && <span>Page {page}</span>}
          {docId != null && (
            <a href={documentFileUrl(docId, page)} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1.5">
              See it in the document
              <ExternalLink className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </p>
      )}
    </div>
  );
}

export function ClauseCard({
  clause,
  lens,
  docId,
  highlighted = false,
}: {
  clause: ExplorerClause;
  lens: Lens;
  docId?: number;
  /** Set when the reader jumped straight to this finding. */
  highlighted?: boolean;
}) {
  const tip = NEGOTIATION_TIPS[clause.issue_type];
  return (
    <article
      id={clause.finding_id != null ? `finding-${clause.finding_id}` : undefined}
      className={`grid overflow-hidden rounded-lg border bg-surface ${
        clause.original_text ? "xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]" : ""
      } ${
        highlighted ? "border-brand ring-2 ring-brand/25" : "border-line"
      }`}
    >
      {clause.original_text && <Source quote={clause.original_text} page={clause.page_number} docId={docId} />}
      <div className="px-5 py-6 sm:px-7">
        <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[1.1875rem]">
          {issueLabel(clause.issue_type)} <SeverityTag level={clause.risk_level} />
        </h3>
        {lens === "explain" ? (
          <>
            <p className="mt-3 text-base leading-relaxed">{clause.plain_english}</p>
            {clause.why_it_matters && <p className="mt-2 text-base leading-relaxed text-ink-2">{clause.why_it_matters}</p>}
            <p className="mt-5 border-t border-line pt-4 text-base leading-relaxed">
              <span className="font-semibold">What to do: </span>
              {clause.action_text}
            </p>
          </>
        ) : (
          <>
            <p className="mt-3 text-base leading-relaxed">
              <span className="font-semibold">Ask for: </span>
              {clause.action_text}
            </p>
            {tip && (
              <p className="mt-4 border-t border-line pt-4 text-base leading-relaxed">
                <span className="font-semibold">Room to negotiate: </span>
                {tip}
              </p>
            )}
          </>
        )}
        <p className="mt-4 text-[0.875rem] text-ink-3">{Math.round(clause.confidence * 100)}% match confidence
          {!clause.original_text && ". Based on the document as a whole, so there is no single passage to quote."}
        </p>
      </div>
    </article>
  );
}
