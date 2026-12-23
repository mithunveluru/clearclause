"use client";
import { Compass } from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";
import type { AISummary, ExplorerDoc } from "@/lib/api";
import { searchExplorer } from "@/lib/search";
import { AISummaryPanel } from "@/components/AISummaryPanel";
import { Button } from "@/components/ui/Button";
import { ExplorerNav } from "./ExplorerNav";
import { FinancialView } from "./FinancialView";
import { GuidedWalkthrough } from "./GuidedWalkthrough";
import { OverviewView } from "./OverviewView";
import { QuestionsView, type QaState } from "./QuestionsView";
import { SearchView } from "./SearchView";
import { SectionView } from "./SectionView";
import { TimelineView } from "./TimelineView";

/** The review itself. The signed-in page and the public sample both render this, so the
 *  sample cannot drift from the product. */
export function Workspace({
  explorer,
  title,
  subtitle,
  back,
  actions,
  banner,
  active,
  onActive,
  docId,
  qa,
  aiSummary,
}: {
  explorer: ExplorerDoc;
  title: string;
  subtitle: ReactNode;
  back?: ReactNode;
  actions?: ReactNode;
  banner?: ReactNode;
  active: string;
  onActive: (id: string) => void;
  /** Omitted by the sample, which has no stored file to link to. */
  docId?: number;
  qa: QaState;
  aiSummary?: AISummary | null;
}) {
  const [query, setQuery] = useState("");
  const [walkthrough, setWalkthrough] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);

  const open = useCallback(
    (section: string, findingId: number | null = null) => {
      setQuery("");
      setFocus(findingId);
      onActive(section);
      if (findingId == null) window.scrollTo({ top: 0 });
    },
    [onActive],
  );

  const section = explorer.sections.find((s) => s.id === active);
  const searching = query.trim();
  // One step is a pointer, not a tour
  const hasTour = explorer.walkthrough.length > 1;

  let view: ReactNode;
  if (searching) view = <SearchView query={searching} hits={searchExplorer(explorer, query)} onSelect={open} />;
  else if (section) view = <SectionView section={section} docId={docId} focus={focus} />;
  else if (active === "financial") view = <FinancialView impact={explorer.financial_impact} />;
  else if (active === "timeline") view = <TimelineView events={explorer.timeline} />;
  else if (active === "questions" || active === "qa")
    view = <QuestionsView docId={docId} questions={explorer.suggested_questions} qa={qa} />;
  else
    view = (
      <>
        <OverviewView explorer={explorer} onOpen={open} />
        {aiSummary && <AISummaryPanel summary={aiSummary} />}
      </>
    );

  return (
    <>
      <div className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-workspace flex-col gap-5 px-5 py-6 sm:px-8 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            {back}
            <h1 className="t-page break-words">{title}</h1>
            <div className="mt-1.5 text-[0.9375rem] text-ink-2">{subtitle}</div>
          </div>
          <div className="flex shrink-0 flex-wrap items-start gap-2.5">
            {hasTour && (
              <Button variant="ghost" onClick={() => setWalkthrough(true)}>
                <Compass className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
                Guide me
              </Button>
            )}
            {actions}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-workspace lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-12 lg:px-8">
        <ExplorerNav explorer={explorer} active={searching ? "" : active} onSelect={open} query={query} onQuery={setQuery} />
        <div className="min-w-0 px-5 pb-24 pt-7 sm:px-8 lg:px-0 lg:pt-9">
          {banner}
          <div key={searching ? "search" : active} className="animate-enter">{view}</div>
        </div>
      </div>

      {walkthrough && (
        <GuidedWalkthrough
          steps={explorer.walkthrough}
          onClose={() => setWalkthrough(false)}
          onGo={(id) => { setWalkthrough(false); open(id); }}
        />
      )}
    </>
  );
}
