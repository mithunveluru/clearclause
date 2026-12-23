"use client";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";

const NAV = [
  ["How it works", "/#how-it-works"],
  ["Documents we read", "/#documents"],
  ["Sample review", "/sample"],
] as const;

/** `onBrand` sits on the landing page's blue opening; everywhere else it is a white bar. */
export function SiteHeader({ onBrand = false }: { onBrand?: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const text = onBrand ? "text-white/85 hover:text-white" : "text-ink-2 hover:text-ink";

  return (
    <header
      className={`z-40 print:hidden ${onBrand ? "on-brand relative bg-brand" : "sticky top-0 border-b border-line bg-surface"}`}
    >
      <Container className="flex h-16 items-center gap-8">
        <Logo onBrand={onBrand} />
        <nav aria-label="Main" className="hidden flex-1 items-center gap-7 lg:flex">
          {NAV.map(([label, href]) => (
            <Link key={href} href={href} className={`text-[0.9375rem] font-medium transition-colors ${text}`}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-6 lg:flex">
          <Link href="/login" className={`text-[0.9375rem] font-medium transition-colors ${text}`}>Sign in</Link>
          <ButtonLink href="/dashboard" size="sm" variant={onBrand ? "mark" : "primary"}>Review a document</ButtonLink>
        </div>
        <button
          className={`-mr-2.5 ml-auto flex h-11 w-11 items-center justify-center lg:hidden ${onBrand ? "text-white" : "text-ink"}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
        </button>
      </Container>
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="absolute inset-x-0 top-full animate-enter border-b border-line bg-surface text-ink shadow-raised lg:hidden"
        >
          <Container className="py-3">
            {[...NAV, ["Sign in", "/login"] as const].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="block border-b border-line py-3.5 text-[1.0625rem] font-medium"
              >
                {label}
              </Link>
            ))}
            <ButtonLink href="/dashboard" className="my-4 w-full">Review a document</ButtonLink>
          </Container>
        </nav>
      )}
    </header>
  );
}

const FOOTER: { title: string; links: [string, string][] }[] = [
  {
    title: "Product",
    links: [
      ["How it works", "/#how-it-works"],
      ["Documents we read", "/#documents"],
      ["Sample review", "/sample"],
      ["Your documents", "/dashboard"],
    ],
  },
  {
    title: "Policies",
    links: [
      ["Terms", "/legal/terms"],
      ["Privacy", "/legal/privacy"],
      ["Cookies", "/legal/cookies"],
      ["AI disclaimer", "/legal/ai-disclaimer"],
    ],
  },
  {
    title: "Company",
    links: [
      ["Security", "/legal/security"],
      ["Contact", "/legal/contact"],
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface print:hidden">
      <Container className="grid grid-cols-2 gap-10 py-14 md:grid-cols-[1.6fr_repeat(3,1fr)]">
        <div className="col-span-2 md:col-span-1">
          <Logo />
          <p className="mt-4 max-w-xs text-[0.9375rem] leading-relaxed text-ink-2">
            ClearClause points out clauses worth asking about. It does not give legal or
            financial advice.
          </p>
          <p className="mt-6 text-[0.875rem] text-ink-3">© {new Date().getFullYear()} ClearClause</p>
        </div>
        {FOOTER.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="text-[0.9375rem] font-semibold">{col.title}</p>
            <ul className="mt-3 space-y-2.5">
              {col.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-[0.9375rem] text-ink-2 transition-colors hover:text-brand">{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
    </footer>
  );
}
