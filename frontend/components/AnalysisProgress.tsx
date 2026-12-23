"use client";
import { Check, Loader2, RotateCcw } from "lucide-react";
import { useState } from "react";
import { reprocessDocument } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Form";

/** One entry per real backend status, in the order `pipeline.py` writes them, so a slow
 *  document never looks further along than it is. */
const STAGES = [
  { status: "uploaded", label: "Document received", sub: "Stored and waiting its turn" },
  { status: "ocr_processing", label: "Reading the pages", sub: "Extracting the text, including from scans" },
  { status: "ocr_done", label: "Identifying the document", sub: "Matching its wording to a document type" },
  { status: "analysis_processing", label: "Checking the clauses", sub: "Looking for fees, penalties and missing protections" },
  { status: "analysis_done", label: "Writing up the review", sub: "Scoring the findings and preparing the report" },
];

export function AnalysisProgress({
  docId,
  status,
  onRetried,
}: {
  docId: number;
  status: string;
  /** Polling stops on `failed`, so the page has to be told to start watching again. */
  onRetried: () => void;
}) {
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState("");

  async function retry() {
    setError("");
    setRetrying(true);
    try {
      await reprocessDocument(docId);
      onRetried();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRetrying(false);
    }
  }

  if (status === "failed") {
    return (
      <div className="space-y-5">
        <p className="max-w-prose text-base leading-relaxed text-ink-2">
          This is usually temporary. Trying again runs the whole review from the start, and you
          don’t need to upload the file a second time.
        </p>
        <Button onClick={retry} disabled={retrying}>
          <RotateCcw className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden />
          {retrying ? "Starting…" : "Try again"}
        </Button>
        <Notice>{error}</Notice>
      </div>
    );
  }

  // An unknown status is still in flight, so hold at the first step
  const current = Math.max(0, STAGES.findIndex((s) => s.status === status));

  return (
    <ol>
      {STAGES.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s.status} aria-current={active ? "step" : undefined} className="relative flex gap-4 pb-7 last:pb-0">
            {i < STAGES.length - 1 && (
              <span aria-hidden className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 ${done ? "bg-brand" : "bg-line"}`} />
            )}
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[0.875rem] font-semibold ${
                done ? "bg-brand text-white" : active ? "bg-brand-soft text-brand" : "bg-sunken text-ink-3"
              }`}
            >
              {done ? <Check className="h-4 w-4" strokeWidth={3} aria-label="Done" /> : active ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} aria-label="In progress" /> : i + 1}
            </span>
            <div className="pt-1">
              <p className={`text-[1.0625rem] leading-snug ${active ? "font-semibold" : done ? "text-ink" : "text-ink-3"}`}>{s.label}</p>
              {active && <p className="mt-1 text-[0.9375rem] text-ink-2">{s.sub}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
