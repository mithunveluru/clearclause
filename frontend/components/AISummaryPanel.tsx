import type { AISummary } from "@/lib/api";

// The only two constructs the model emits
function Bold({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i} className="font-semibold text-ink">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function AISummaryPanel({ summary }: { summary: AISummary }) {
  const lines = summary.content
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <section aria-labelledby="summary-h" className="panel mt-10 p-6 sm:p-8">
      <h2 id="summary-h" className="t-section">Written summary</h2>
      <p className="mt-1 text-[0.9375rem] text-ink-3">AI-written. It restates the findings above and adds none of its own.</p>

      <div className="mt-4 max-w-prose space-y-2.5 text-base leading-relaxed text-ink-2">
        {lines.map((line, i) => {
          const bullet = line.match(/^[*-]\s+(.*)$/);
          return bullet ? (
            <p key={i} className="flex gap-2.5 pl-1">
              <span aria-hidden>•</span>
              <span><Bold text={bullet[1]} /></span>
            </p>
          ) : (
            <p key={i}><Bold text={line} /></p>
          );
        })}
      </div>
    </section>
  );
}
