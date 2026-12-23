"use client";
import { Download, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { deleteAccount, exportAccount } from "@/lib/api";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { Notice, PasswordField } from "@/components/ui/Form";

export default function AccountPage() {
  const router = useRouter();
  const [exporting, setExporting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [password, setPassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => { document.title = "Account | ClearClause"; }, []);

  async function download() {
    setErr("");
    setExporting(true);
    try {
      const data = await exportAccount();
      // Built in the browser: the export is already in memory, and routing it
      // back through a server would be a second copy of the same private data
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `clearclause-export-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setExporting(false);
    }
  }

  async function erase(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setDeleting(true);
    try {
      await deleteAccount(password);
      router.push("/");
    } catch (e) {
      setErr((e as Error).message);
      setDeleting(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-5 pb-24 pt-8 sm:px-8 sm:pt-11">
        <h1 className="t-page">Account</h1>
        <p className="mt-2 max-w-prose text-base leading-relaxed text-ink-2">
          Documents are deleted automatically seven days after upload. These controls cover
          everything else we hold.
        </p>

        {err && <div className="mt-6"><Notice>{err}</Notice></div>}

        <section className="mt-9 border-t border-line-strong pt-7">
          <h2 className="t-section">Download your data</h2>
          <p className="mt-1.5 max-w-prose text-base leading-relaxed text-ink-2">
            A JSON file with your account details and every document we still hold, including its
            findings, extracted terms and scores.
          </p>
          <Button variant="secondary" className="mt-5" disabled={exporting} onClick={download}>
            <Download className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden />
            {exporting ? "Preparing…" : "Download data"}
          </Button>
        </section>

        <section className="mt-10 border-t border-line-strong pt-7">
          <h2 className="t-section">Delete your account</h2>
          <p className="mt-1.5 max-w-prose text-base leading-relaxed text-ink-2">
            Removes your account, every document you uploaded and every report made from them. This
            can’t be undone, so download your data first if you want a copy.
          </p>
          {confirming ? (
            <form onSubmit={erase} className="mt-5 max-w-md space-y-5 rounded-lg bg-risk-high-tint p-5 sm:p-6">
              <PasswordField
                label="Enter your password to confirm"
                required
                autoFocus
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <div className="flex flex-wrap gap-2.5">
                <Button variant="danger" disabled={deleting}>{deleting ? "Deleting…" : "Delete my account"}</Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={deleting}
                  onClick={() => { setConfirming(false); setPassword(""); setErr(""); }}
                >
                  Keep my account
                </Button>
              </div>
            </form>
          ) : (
            <Button variant="secondary" className="mt-5 text-risk-high" onClick={() => setConfirming(true)}>
              <Trash2 className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden />
              Delete account
            </Button>
          )}
        </section>
      </div>
    </AppShell>
  );
}
