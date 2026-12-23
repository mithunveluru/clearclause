"use client";
import { FileText, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { uploadDocument, type Doc } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Form";
import { ACCEPTED_EXTS, MAX_UPLOAD_MB, validateFile } from "@/lib/upload";

function fmtSize(b: number) {
  return b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`;
}

export default function UploadDropzone({
  onUploaded,
  tall = false,
}: {
  onUploaded: (doc: Doc) => void;
  /** The empty workspace, where uploading is the only thing to do. */
  tall?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [err, setErr] = useState("");

  function pick(f: File | undefined) {
    if (!f || busy) return;
    const problem = validateFile(f);
    setErr(problem);
    setFile(problem ? null : f);
    if (input.current) input.current.value = "";
  }

  async function submit() {
    if (!file || busy) return; // guards double submission
    setErr("");
    setBusy(true);
    try {
      onUploaded(await uploadDocument(file));
    } catch (e) {
      const msg = (e as Error).message;
      setErr(msg === "Failed to fetch" ? "The upload didn’t reach the server. Check your connection and try again." : msg);
      setBusy(false);
    }
  }

  const shape = `rounded-lg px-5 sm:px-7 ${tall ? "min-h-64 py-10" : "min-h-28 py-6"}`;

  return (
    <div>
      {file ? (
        <div className={`relative flex flex-col justify-center gap-5 overflow-hidden border-2 border-brand bg-surface sm:flex-row sm:items-center ${shape}`}>
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <FileText className="h-8 w-8 shrink-0 text-brand" strokeWidth={1.5} aria-hidden />
            <div className="min-w-0">
              <p className="truncate text-[1.0625rem] font-semibold">{file.name}</p>
              <p className="text-[0.9375rem] text-ink-2" aria-live="polite">
                {busy ? "Uploading. The review starts as soon as it arrives." : fmtSize(file.size)}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <Button onClick={submit} disabled={busy}>{busy ? "Uploading…" : "Start review"}</Button>
            {!busy && (
              <Button variant="ghost" onClick={() => setFile(null)} aria-label={`Remove ${file.name}`} className="w-11 !px-0">
                <X className="h-5 w-5" aria-hidden />
              </Button>
            )}
          </div>
          {busy && (
            // fetch can't report upload progress, so this is honestly indeterminate
            <div className="absolute inset-x-0 bottom-0 h-1 bg-brand-soft" role="progressbar" aria-label="Uploading">
              <div className="h-full w-1/3 animate-slide bg-brand" />
            </div>
          )}
        </div>
      ) : (
        <label
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
          className={`flex cursor-pointer items-center gap-5 border-2 border-dashed transition-colors focus-within:border-brand focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand ${shape} ${
            tall ? "flex-col justify-center text-center" : ""
          } ${drag ? "border-brand bg-brand-soft" : "border-line-strong bg-surface hover:border-brand"}`}
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand text-white">
            <Upload className="h-[22px] w-[22px]" strokeWidth={2} aria-hidden />
          </span>
          <span>
            <span className="block text-[1.0625rem] font-semibold">
              {drag ? "Let go to add this file" : <>Drop an agreement here, or <span className="text-brand underline underline-offset-[3px]">choose a file</span></>}
            </span>
            <span className="mt-1 block text-[0.9375rem] text-ink-2">
              PDF, PNG or JPG, up to {MAX_UPLOAD_MB} MB. Deleted automatically after seven days.
            </span>
          </span>
          <input ref={input} type="file" accept={ACCEPTED_EXTS.join(",")} className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
        </label>
      )}
      {err && <div className="mt-3"><Notice>{err}</Notice></div>}
    </div>
  );
}
