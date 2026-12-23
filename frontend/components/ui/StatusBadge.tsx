import { AlertCircle, Check, Loader2 } from "lucide-react";

// Icon and text carry the meaning; colour only reinforces it
const META: Record<string, { label: string; cls: string; icon: typeof Check }> = {
  report_ready: { label: "Ready", cls: "text-risk-low", icon: Check },
  failed: { label: "Failed", cls: "text-risk-high", icon: AlertCircle },
  _default: { label: "Reviewing", cls: "text-brand", icon: Loader2 },
};

export function StatusBadge({ status }: { status: string }) {
  const { label, cls, icon: Icon } = META[status] ?? META._default;
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 text-[0.875rem] font-semibold ${cls}`}>
      <Icon className={`h-4 w-4 ${Icon === Loader2 ? "animate-spin [animation-duration:1.6s]" : ""}`} strokeWidth={2.25} aria-hidden />
      {label}
    </span>
  );
}
