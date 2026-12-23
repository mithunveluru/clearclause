import { severityMeta } from "@/lib/ui";

/** Word plus colour, never colour alone. */
export function SeverityTag({ level }: { level: string }) {
  const m = severityMeta(level);
  return (
    <span
      className="inline-flex shrink-0 items-center rounded px-2 py-0.5 text-[0.8125rem] font-semibold"
      style={{ color: m.color, backgroundColor: m.tint }}
    >
      {m.label}
    </span>
  );
}
