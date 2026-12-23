"use client";
import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { SeverityTag } from "@/components/ui/Severity";
import { Logo } from "@/components/ui/Logo";
import { SAMPLE } from "@/lib/sample";
import { issueLabel } from "@/lib/ui";

const EXAMPLE = SAMPLE.sections[1].clauses[0];

/** Form on the left, one worked example on the right. Shared by every sign-in screen. */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col bg-surface px-5 sm:px-10">
        <header className="py-6">
          <Logo />
        </header>
        <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">
          <h1 className="t-title">{title}</h1>
          {subtitle && <p className="mt-3 text-base leading-relaxed text-ink-2">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-8 text-[0.9375rem] text-ink-2">{footer}</p>}
        </main>
        <footer className="flex gap-5 py-6 text-[0.875rem] text-ink-3">
          <Link href="/legal/terms" className="hover:text-ink">Terms</Link>
          <Link href="/legal/privacy" className="hover:text-ink">Privacy</Link>
          <Link href="/legal/security" className="hover:text-ink">Security</Link>
        </footer>
      </div>

      <aside aria-label="Example finding" className="on-brand hidden items-center justify-center bg-brand px-12 lg:flex">
        <div className="w-full max-w-lg">
          <figure className="rounded bg-surface px-9 py-10 shadow-page">
            <blockquote className="font-contract text-[1.25rem] leading-[1.75]">
              <span className="marker animate-sweep [animation-delay:250ms]">{EXAMPLE.original_text}</span>
            </blockquote>
          </figure>
          <div className="mt-7 border-l-2 border-mark pl-5 text-white">
            <p className="flex items-center gap-3 text-[1.125rem] font-semibold">
              {issueLabel(EXAMPLE.issue_type)} <SeverityTag level={EXAMPLE.risk_level} />
            </p>
            <p className="mt-2 text-base leading-relaxed text-white/85">{EXAMPLE.plain_english}</p>
          </div>
        </div>
      </aside>
    </div>
  );
}

type FieldProps = { label: string; hint?: string; error?: string } & ComponentProps<"input">;

function describe(fid: string, hint?: string, error?: string) {
  return error ? `${fid}-err` : hint ? `${fid}-hint` : undefined;
}

function FieldNote({ fid, hint, error }: { fid: string; hint?: string; error?: string }) {
  if (error) return <p id={`${fid}-err`} className="mt-1.5 text-[0.875rem] font-medium text-risk-high">{error}</p>;
  if (hint) return <p id={`${fid}-hint`} className="mt-1.5 text-[0.875rem] text-ink-3">{hint}</p>;
  return null;
}

export function Field({ label, hint, error, id, ...props }: FieldProps) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <div>
      <label htmlFor={fid} className="label">{label}</label>
      <input id={fid} className="field" aria-invalid={!!error} aria-describedby={describe(fid, hint, error)} {...props} />
      <FieldNote fid={fid} hint={hint} error={error} />
    </div>
  );
}

export function PasswordField({ label, hint, error, id, ...props }: FieldProps) {
  const auto = useId();
  const fid = id ?? auto;
  const [show, setShow] = useState(false);
  const Icon = show ? EyeOff : Eye;
  return (
    <div>
      <label htmlFor={fid} className="label">{label}</label>
      <div className="relative">
        <input
          id={fid}
          type={show ? "text" : "password"}
          className="field pr-12"
          aria-invalid={!!error}
          aria-describedby={describe(fid, hint, error)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label="Show password"
          aria-pressed={show}
          className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded text-ink-3 hover:text-ink"
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
        </button>
      </div>
      <FieldNote fid={fid} hint={hint} error={error} />
    </div>
  );
}

/** Form-level message (server errors, success notes). Announced when it appears. */
export function Notice({ tone = "error", children }: { tone?: "error" | "success"; children: ReactNode }) {
  if (!children) return null;
  const err = tone === "error";
  const Icon = err ? AlertCircle : CheckCircle2;
  return (
    <div
      role={err ? "alert" : "status"}
      className={`flex animate-enter items-start gap-2.5 rounded-md px-3.5 py-3 text-[0.9375rem] leading-snug ${
        err ? "bg-risk-high-tint text-risk-high" : "bg-risk-low-tint text-risk-low"
      }`}
    >
      <Icon className="mt-px h-[18px] w-[18px] shrink-0" strokeWidth={2} aria-hidden />
      <span>{children}</span>
    </div>
  );
}
