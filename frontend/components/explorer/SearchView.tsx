import { KIND_LABEL, type SearchHit } from "@/lib/search";

/** The snippet with its match marked. Built from offsets rather than a regex replace, so a
 *  query containing regex characters cannot break the output. */
function Highlighted({ hit }: { hit: SearchHit }) {
  const { snippet, matchStart, matchLength } = hit;
  return (
    <>
      {snippet.slice(0, matchStart)}
      <mark className="rounded-[2px] bg-mark text-ink">{snippet.slice(matchStart, matchStart + matchLength)}</mark>
      {snippet.slice(matchStart + matchLength)}
    </>
  );
}

export function SearchView({
  query,
  hits,
  onSelect,
}: {
  query: string;
  hits: SearchHit[];
  onSelect: (sectionId: string) => void;
}) {
  return (
    <>
      <h2 className="text-[1.5rem] leading-tight" role="status">
        {hits.length === 0 ? "No results" : `${hits.length} ${hits.length === 1 ? "result" : "results"}`} for “{query}”
      </h2>
      {hits.length === 0 ? (
        <p className="mt-3 max-w-prose text-base leading-relaxed text-ink-2">
          Search covers this review: findings, amounts, dates and questions. Try a single word,
          such as “deposit” or “renewal”.
        </p>
      ) : (
        <ul className="panel mt-6 divide-y divide-line overflow-hidden">
          {hits.map((h, i) => (
            <li key={i}>
              <button
                onClick={() => onSelect(h.sectionId)}
                className="w-full px-5 py-4 text-left transition-colors hover:bg-brand-soft/50 focus-visible:-outline-offset-2"
              >
                <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="text-[1.0625rem] font-semibold">{h.title}</span>
                  <span className="text-[0.875rem] text-ink-3">{KIND_LABEL[h.kind]}</span>
                </span>
                <span className="mt-1 block text-[0.9375rem] leading-relaxed text-ink-2"><Highlighted hit={h} /></span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
