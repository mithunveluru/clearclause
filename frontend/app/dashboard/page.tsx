"use client";
import { RotateCcw, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { deleteDocument, DOCUMENTS_PAGE_SIZE, listDocuments, type Doc } from "@/lib/api";
import { AppShell } from "@/components/AppShell";
import UploadDropzone from "@/components/UploadDropzone";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { daysLeft, docTypeLabel } from "@/lib/ui";

const FILTERS = [
  ["all", "All"],
  ["ready", "Ready"],
  ["active", "Reviewing"],
  ["failed", "Failed"],
] as const;
type Filter = (typeof FILTERS)[number][0];

const bucket = (s: string): Filter => (s === "report_ready" ? "ready" : s === "failed" ? "failed" : "active");

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function deletionLabel(iso: string) {
  const d = daysLeft(iso);
  return d === 0 ? "due for deletion" : d === 1 ? "deleted within a day" : `deleted in ${d} days`;
}

const COLUMNS = "lg:grid-cols-[minmax(0,1fr)_10rem_11rem_7rem_2.75rem]";

export default function Dashboard() {
  const router = useRouter();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteErr, setDeleteErr] = useState("");
  // A full page back means there may be more
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => { document.title = "Your documents | ClearClause"; }, []);

  // 401s are handled (refresh, then /login) inside api.ts; anything else is shown here
  const refresh = useCallback(() => {
    setLoading(true);
    setLoadErr("");
    listDocuments()
      .then((page) => {
        setDocs(page);
        setHasMore(page.length === DOCUMENTS_PAGE_SIZE);
      })
      .catch((e) => setLoadErr((e as Error).message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  // Keep in-flight rows honest without a reload. Only the first page is re-read, so
  // older pages loaded via "Load older" are merged rather than replaced.
  const anyActive = docs.some((d) => bucket(d.status) === "active");
  useEffect(() => {
    if (!anyActive) return;
    const id = setInterval(() => {
      listDocuments()
        .then((page) => {
          const fresh = new Map(page.map((d) => [d.id, d]));
          setDocs((prev) => prev.map((d) => fresh.get(d.id) ?? d));
        })
        .catch(() => {});
    }, 5000);
    return () => clearInterval(id);
  }, [anyActive]);

  async function loadMore() {
    setLoadingMore(true);
    try {
      const page = await listDocuments(docs.length);
      setDocs((prev) => [...prev, ...page]);
      setHasMore(page.length === DOCUMENTS_PAGE_SIZE);
    } catch {
      // Leave the list intact; the button stays available
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleDelete(id: number) {
    setDeleting(true);
    setDeleteErr("");
    try {
      await deleteDocument(id);
      setDocs((prev) => prev.filter((d) => d.id !== id));
      setConfirmDelete(null);
    } catch (e) {
      setDeleteErr((e as Error).message);
    } finally {
      setDeleting(false);
    }
  }

  // ponytail: filters what's loaded, not the server; add a ?q= param when users pass one page
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return docs.filter(
      (d) =>
        (filter === "all" || bucket(d.status) === filter) &&
        (!q || d.original_filename.toLowerCase().includes(q) || docTypeLabel(d.classified_type).toLowerCase().includes(q)),
    );
  }, [docs, query, filter]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: docs.length, ready: 0, active: 0, failed: 0 };
    docs.forEach((d) => c[bucket(d.status)]++);
    return c;
  }, [docs]);

  const empty = !loading && !loadErr && docs.length === 0;

  return (
    <AppShell>
      <div className="mx-auto max-w-content px-5 pb-24 pt-8 sm:px-8 sm:pt-11">
        <h1 className="t-page">{empty ? "Add your first document" : "Your documents"}</h1>
        {empty && (
          <p className="mt-2 max-w-prose text-[1.0625rem] leading-relaxed text-ink-2">
            Use a loan, credit card, subscription, rental or sale agreement, or a patta. You’ll see
            the clauses worth questioning next to their original wording.
          </p>
        )}

        <section aria-label="Add a document" className="mt-6">
          <UploadDropzone tall={empty} onUploaded={(doc) => router.push(`/documents/${doc.id}`)} />
        </section>

        {empty && (
          <p className="mt-6 text-base text-ink-2">
            Nothing to hand? <Link href="/sample" className="link">Look through a sample review</Link>
          </p>
        )}

        {!empty && (
          <section aria-label="Documents" className="mt-10">
            {docs.length > 0 && (
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div role="group" aria-label="Filter by status" className="-mx-5 flex gap-5 overflow-x-auto px-5 scrollbar-none sm:mx-0 sm:gap-6 sm:px-0">
                  {FILTERS.map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => setFilter(id)}
                      aria-pressed={filter === id}
                      className={`h-11 shrink-0 border-b-[3px] text-[0.9375rem] font-semibold transition-colors ${
                        filter === id ? "border-brand text-ink" : "border-transparent text-ink-3 hover:text-ink"
                      }`}
                    >
                      {label} <span className="ml-0.5 font-normal tabular-nums">{counts[id]}{id === "all" && hasMore ? "+" : ""}</span>
                    </button>
                  ))}
                </div>
                <div className="relative md:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-3" strokeWidth={1.75} aria-hidden />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by name or type"
                    aria-label="Search documents by name or type"
                    className="field pl-10"
                  />
                </div>
              </div>
            )}

            <div className="mt-4">
              {loading ? (
                <div className="panel divide-y divide-line" aria-busy="true" aria-label="Loading documents">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center justify-between gap-6 px-5 py-5">
                      <Skeleton className="h-5 w-2/5" />
                      <Skeleton className="h-5 w-20" />
                    </div>
                  ))}
                </div>
              ) : loadErr ? (
                <div className="panel p-6 sm:p-8">
                  <h2 className="t-section">Your documents couldn’t be loaded</h2>
                  <p className="mt-1.5 text-base text-ink-2">They’re still there. Check your connection and try again. ({loadErr})</p>
                  <Button variant="secondary" className="mt-5" onClick={refresh}>
                    <RotateCcw className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden /> Try again
                  </Button>
                </div>
              ) : shown.length === 0 ? (
                <div className="panel p-6 sm:p-8">
                  <p className="t-section">Nothing matches{query.trim() && ` “${query.trim()}”`}</p>
                  {hasMore && <p className="mt-1.5 text-base text-ink-2">Only the documents loaded so far are searched.</p>}
                  <Button variant="secondary" className="mt-5" onClick={() => { setQuery(""); setFilter("all"); }}>Show all documents</Button>
                </div>
              ) : (
                <>
                  <div aria-hidden className={`hidden gap-6 px-5 pb-2 text-[0.875rem] text-ink-3 lg:grid ${COLUMNS}`}>
                    <span>Name</span><span>Type</span><span>Added</span><span>Status</span>
                  </div>
                  <ul className="panel divide-y divide-line">
                    {shown.map((d) => (
                      <li key={d.id}>
                        {confirmDelete === d.id ? (
                          <div className="flex flex-col gap-4 bg-risk-high-tint px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
                            <div className="min-w-0">
                              <p className="text-base">Delete <span className="break-words font-semibold">{d.original_filename}</span>?</p>
                              <p className="text-[0.9375rem] text-ink-2">This removes the file, its review and its report. It can’t be undone.</p>
                              {deleteErr && <p role="alert" className="mt-1 text-[0.9375rem] font-medium text-risk-high">{deleteErr}</p>}
                            </div>
                            <div className="flex shrink-0 gap-2.5">
                              <Button variant="secondary" size="sm" autoFocus onClick={() => { setConfirmDelete(null); setDeleteErr(""); }}>Keep it</Button>
                              <Button variant="danger" size="sm" onClick={() => handleDelete(d.id)} disabled={deleting}>{deleting ? "Deleting…" : "Delete"}</Button>
                            </div>
                          </div>
                        ) : (
                          // The link stretches over the row; the delete button sits above it
                          <div className={`relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-5 py-4 transition-colors hover:bg-brand-soft/50 lg:gap-x-6 lg:py-3.5 ${COLUMNS}`}>
                            <Link
                              href={`/documents/${d.id}`}
                              title={d.original_filename}
                              className="truncate text-[1.0625rem] font-semibold after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-brand"
                            >
                              {d.original_filename}
                            </Link>
                            <span className="col-start-1 row-start-2 text-[0.9375rem] text-ink-2 lg:col-start-auto lg:row-start-auto">
                              {!d.classified_type && bucket(d.status) === "active" ? "Identifying…" : docTypeLabel(d.classified_type)}
                            </span>
                            <span className="col-start-1 row-start-3 text-[0.9375rem] text-ink-2 lg:col-start-auto lg:row-start-auto">
                              <time dateTime={d.created_at}>{fmtDate(d.created_at)}</time>
                              <span className="text-[0.875rem] text-ink-3 before:content-[',_'] lg:block lg:before:content-none">{deletionLabel(d.created_at)}</span>
                            </span>
                            <span className="col-start-2 row-start-1 lg:col-start-auto lg:row-start-auto"><StatusBadge status={d.status} /></span>
                            <button
                              onClick={() => { setDeleteErr(""); setConfirmDelete(d.id); }}
                              aria-label={`Delete ${d.original_filename}`}
                              className="relative z-10 col-start-2 row-span-2 row-start-2 -mr-2.5 flex h-11 w-11 items-center justify-center justify-self-end rounded text-ink-3 transition-colors hover:bg-risk-high-tint hover:text-risk-high lg:col-start-auto lg:row-span-1 lg:row-start-auto"
                            >
                              <Trash2 className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
                            </button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            {hasMore && !loadErr && (
              <Button variant="secondary" className="mt-6" onClick={loadMore} disabled={loadingMore}>
                {loadingMore ? "Loading…" : "Load older documents"}
              </Button>
            )}
          </section>
        )}
      </div>
    </AppShell>
  );
}
