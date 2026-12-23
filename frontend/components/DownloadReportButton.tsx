"use client";
import { Download } from "lucide-react";
import { useState } from "react";
import { fetchReportBlob } from "@/lib/api";
import { Button } from "@/components/ui/Button";

export default function DownloadReportButton({ docId, name }: { docId: number; name: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function download() {
    setBusy(true);
    setErr("");
    try {
      const url = URL.createObjectURL(await fetchReportBlob(docId));
      // A download, not window.open: browsers block popups opened after an await
      const a = document.createElement("a");
      a.href = url;
      a.download = `${name.replace(/\.[^.]+$/, "")} - ClearClause report.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (e) {
      setErr((e as Error).message || "Request failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Button onClick={download} disabled={busy}>
        <Download className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden />
        {busy ? "Preparing…" : "Download report"}
      </Button>
      {err && (
        <p role="alert" className="mt-2 max-w-56 text-[0.875rem] text-risk-high">
          The report couldn’t be downloaded ({err}). Try again in a moment.
        </p>
      )}
    </div>
  );
}
