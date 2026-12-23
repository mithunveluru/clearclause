"use client";
import { AlertTriangle, ArrowLeft, FileText, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  documentFileUrl,
  getAiSummary,
  getClassification,
  getDocument,
  getExplorer,
  type AISummary,
  type Classification,
  type Doc,
  type ExplorerDoc,
} from "@/lib/api";
import { AnalysisProgress } from "@/components/AnalysisProgress";
import { AppShell } from "@/components/AppShell";
import DownloadReportButton from "@/components/DownloadReportButton";
import { Workspace } from "@/components/explorer/Workspace";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { daysLeft, docTypeLabel } from "@/lib/ui";

// Q&A lags report_ready by the embed stage
const fullyReady = (d: Doc) =>
  d.status === "failed" || (d.status === "report_ready" && d.qa_ready);

// A bad scan reads as "no risks found"
const isLowConfidenceScan = (d: Doc) =>
  d.ocr_confidence !== null && d.ocr_confidence < 60;

/** Same outline as the finished review, so nothing jumps when it arrives. */
function ReviewSkeleton() {
  return (
    <div role="status" aria-label="Loading review">
      <div className="border-b border-line bg-surface">
        <div className="mx-auto max-w-workspace space-y-3 px-5 py-7 sm:px-8">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-72 max-w-full" />
          <Skeleton className="h-4 w-48" />
        </div>
      </div>
      <div className="mx-auto grid max-w-workspace gap-12 px-5 pt-9 sm:px-8 lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        <Skeleton className="hidden h-72 lg:block" />
        <div className="space-y-8">
          <Skeleton className="h-44" />
          <Skeleton className="h-72" />
        </div>
      </div>
    </div>
  );
}

export default function DocumentDetail() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const docId = Number(id);

  const [doc, setDoc] = useState<Doc | null>(null);
  const [explorer, setExplorer] = useState<ExplorerDoc | null>(null);
  const [aiSummary, setAiSummary] = useState<AISummary | null>(null);
  const [classification, setClassification] = useState<Classification | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [explorerFailed, setExplorerFailed] = useState(false);
  // The index never arrives on servers without live Q&A
  const [qaGaveUp, setQaGaveUp] = useState(false);

  // Section in the URL keeps Back refresh and links working
  const params = useSearchParams();
  const active = params.get("section") || "overview";
  const setActive = useCallback(
    (id: string) => {
      const qs = id === "overview" ? "" : `?section=${encodeURIComponent(id)}`;
      router.push(`/documents/${docId}${qs}`, { scroll: false });
    },
    [router, docId]
  );

  const loadExplorer = useCallback(async () => {
    setExplorerFailed(false);
    const e = await getExplorer(docId);
    if (e) setExplorer(e);
    else setExplorerFailed(true);
  }, [docId]);

  // Only produced when AI_MODE is summary_only or full
  useEffect(() => {
    if (doc?.ai_summary_ready && !aiSummary) getAiSummary(docId).then(setAiSummary).catch(() => {});
  }, [doc?.ai_summary_ready, aiSummary, docId]);

  useEffect(() => {
    document.title = doc
      ? `${doc.original_filename} | ClearClause`
      : "Document | ClearClause";
  }, [doc?.original_filename]);

  useEffect(() => {
    getDocument(docId).then(setDoc).catch((e) => setLoadErr((e as Error).message));
  }, [docId]);

  useEffect(() => {
    if (doc?.status === "report_ready" && !explorer) loadExplorer();
  }, [doc?.status, explorer, loadExplorer]);

  // Weak classifier signal is surfaced, not presented as fact
  useEffect(() => {
    if (doc?.classified_type && !classification) getClassification(docId).then(setClassification);
  }, [doc?.classified_type, classification, docId]);

  useEffect(() => {
    if (!doc || fullyReady(doc)) return;
    // Backoff, capped at 10s
    const DELAYS = [2500, 3500, 5000, 7500, 10000];
    let tick = 0;
    let afterReport = 0;
    let id: ReturnType<typeof setTimeout>;
    const poll = async () => {
      const d = await getDocument(docId);
      setDoc(d);
      if (fullyReady(d)) return;
      // Stop if embeddings never arrive
      if (d.status === "report_ready" && ++afterReport > 12) {
        setQaGaveUp(true);
        return;
      }
      id = setTimeout(poll, DELAYS[Math.min(tick++, DELAYS.length - 1)]);
    };
    id = setTimeout(poll, DELAYS[0]);
    return () => clearTimeout(id);
  }, [doc?.status, doc?.qa_ready, docId]);

  const back = (
    <Link href="/dashboard" className="mb-2 inline-flex items-center gap-1.5 text-[0.9375rem] font-medium text-ink-3 hover:text-brand">
      <ArrowLeft className="h-4 w-4" aria-hidden /> Your documents
    </Link>
  );

  if (!doc) {
    return (
      <AppShell>
        {loadErr ? (
          <div className="mx-auto max-w-lg px-5 py-24">
            <h1 className="t-page">This document isn’t available</h1>
            <p className="mt-3 text-base leading-relaxed text-ink-2">
              It may have been deleted, or removed after the seven-day retention period. ({loadErr})
            </p>
            <ButtonLink href="/dashboard" className="mt-6">Go to your documents</ButtonLink>
          </div>
        ) : (
          <ReviewSkeleton />
        )}
      </AppShell>
    );
  }

  const failed = doc.status === "failed";
  const left = daysLeft(doc.created_at);
  const subtitle = (
    <span className="flex flex-wrap gap-x-5 gap-y-1">
      <span>
        {doc.classified_type ? docTypeLabel(doc.classified_type) : "Type not identified yet"}
        {/* A weak match is said out loud, not presented as fact */}
        {classification && classification.routing_action !== "auto" && doc.classified_type !== "unknown" && " (best guess)"}
      </span>
      <span className="text-ink-3">{left === 0 ? "Due for deletion" : `Deleted in ${left} ${left === 1 ? "day" : "days"}`}</span>
    </span>
  );

  if (doc.status !== "report_ready") {
    return (
      <AppShell>
        <div className="mx-auto max-w-2xl px-5 py-10 sm:px-8 sm:py-14">
          {back}
          <h1 className="t-page break-words">{doc.original_filename}</h1>
          <section className="panel mt-8 p-6 sm:p-9">
            <h2 className={`text-[1.25rem] ${failed ? "text-risk-high" : ""}`} aria-live="polite">
              {failed ? "The review didn’t finish" : "Reviewing your document"}
            </h2>
            {!failed && (
              <p className="mb-8 mt-1.5 text-base text-ink-2">This page updates by itself. You can leave and come back.</p>
            )}
            <div className={failed ? "mt-2" : ""}>
              <AnalysisProgress
                docId={docId}
                status={doc.status}
                onRetried={() => setDoc((d) => (d ? { ...d, status: "uploaded" } : d))}
              />
            </div>
          </section>
        </div>
      </AppShell>
    );
  }

  if (!explorer) {
    return (
      <AppShell>
        {explorerFailed ? (
          <div className="mx-auto max-w-lg px-5 py-24">
            <h1 className="t-page">The findings couldn’t be loaded</h1>
            <p className="mt-3 text-base text-ink-2">The review finished, but its results didn’t arrive.</p>
            <Button className="mt-6" onClick={loadExplorer}>
              <RotateCcw className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden /> Try again
            </Button>
          </div>
        ) : (
          <ReviewSkeleton />
        )}
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Workspace
        explorer={explorer}
        title={doc.original_filename}
        subtitle={subtitle}
        back={back}
        active={active}
        onActive={setActive}
        docId={docId}
        qa={doc.qa_ready ? "ready" : qaGaveUp ? "off" : "pending"}
        aiSummary={aiSummary}
        actions={
          <>
            <a
              href={documentFileUrl(docId)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-md border border-line-strong bg-surface px-4 text-[0.9375rem] font-semibold transition-colors hover:border-ink-3 hover:bg-canvas"
            >
              <FileText className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
              Original
              <span className="sr-only"> document (opens in a new tab)</span>
            </a>
            <DownloadReportButton docId={docId} name={doc.original_filename} />
          </>
        }
        banner={
          isLowConfidenceScan(doc) && (
            <div role="status" className="mb-8 flex gap-3 rounded-lg bg-risk-moderate-tint px-5 py-4">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-risk-moderate" strokeWidth={2} aria-hidden />
              <p className="text-base leading-relaxed">
                <span className="font-semibold">This scan was hard to read.</span> Some text may have
                been missed, so this review could be incomplete. A clearer scan or the original PDF
                will give a more reliable result.
              </p>
            </div>
          )
        }
      />
    </AppShell>
  );
}
