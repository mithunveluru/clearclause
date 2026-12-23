"use client";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { WalkthroughStep } from "@/lib/api";

/** A native modal dialog: the browser supplies the focus trap, Escape and focus return. */
export function GuidedWalkthrough({
  steps,
  onClose,
  onGo,
}: {
  steps: WalkthroughStep[];
  onClose: () => void;
  onGo: (sectionId: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [idx, setIdx] = useState(0);
  const step = steps[idx];
  const last = idx === steps.length - 1;

  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="tour-h"
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl bg-surface p-0 text-ink shadow-page backdrop:bg-ink/50"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <p className="text-[0.9375rem] tabular-nums text-ink-3">{idx + 1} of {steps.length}</p>
          <button onClick={onClose} aria-label="Close guide" className="-mr-2.5 -mt-1 flex h-11 w-11 items-center justify-center rounded text-ink-3 hover:text-ink">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div aria-live="polite" className="min-h-[11rem]">
          <h2 id="tour-h" className="text-[1.5rem] leading-tight">{step.title}</h2>
          <p className="mt-2.5 text-[1.0625rem] leading-relaxed">{step.description}</p>
          <p className="mt-2.5 text-base leading-relaxed text-ink-2">{step.insight}</p>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" onClick={() => onGo(step.section_id)}>Go to this part</Button>
          <span className="ml-auto flex gap-2.5">
            {idx > 0 && <Button variant="ghost" onClick={() => setIdx(idx - 1)}>Back</Button>}
            <Button onClick={() => (last ? onClose() : setIdx(idx + 1))}>{last ? "Finish" : "Next"}</Button>
          </span>
        </div>
      </div>
    </dialog>
  );
}
