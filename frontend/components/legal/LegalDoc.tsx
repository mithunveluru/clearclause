import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";

export const LEGAL_DOCS = [
  { href: "/legal/terms", label: "Terms of Service" },
  { href: "/legal/privacy", label: "Privacy Policy" },
  { href: "/legal/ai-disclaimer", label: "AI Disclaimer" },
  { href: "/legal/security", label: "Security" },
  { href: "/legal/cookies", label: "Cookie Policy" },
  { href: "/legal/contact", label: "Contact" },
];

export type LegalSection = { id: string; title: string; body: ReactNode };

export function LegalDoc({
  title,
  updated,
  intro,
  sections,
  current,
}: {
  title: string;
  updated: string;
  intro?: ReactNode;
  sections: LegalSection[];
  current: string;
}) {
  return (
    <Container className="py-12 md:py-16">
      <div className="grid gap-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16">
        <aside className="print:hidden">
          <div className="space-y-9 lg:sticky lg:top-24">
            <nav aria-label="Policies">
              <ul className="-mx-5 flex gap-5 overflow-x-auto px-5 scrollbar-none lg:mx-0 lg:block lg:space-y-1 lg:px-0">
                {LEGAL_DOCS.map((d) => (
                  <li key={d.href} className="shrink-0">
                    <Link
                      href={d.href}
                      aria-current={d.href === current ? "page" : undefined}
                      className={`block border-b-2 py-1.5 text-[0.9375rem] transition-colors lg:border-b-0 lg:border-l-2 lg:pl-3 ${
                        d.href === current
                          ? "border-brand font-semibold text-ink"
                          : "border-transparent text-ink-2 hover:text-ink"
                      }`}
                    >
                      {d.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="On this page" className="hidden border-t border-line pt-6 lg:block">
              <p className="mb-2 text-[0.9375rem] font-semibold">On this page</p>
              <ol className="space-y-0.5">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="block py-1 text-[0.875rem] leading-snug text-ink-2 hover:text-brand">
                      {i + 1}. {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </aside>

        <main className="max-w-[68ch]">
          <h1 className="t-title">{title}</h1>
          <p className="mt-3 text-[0.9375rem] text-ink-3">Last updated {updated}</p>
          {intro && <div className="prose-legal mt-8">{intro}</div>}
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="mt-12">
              <h2 className="text-[1.3125rem]">
                {i + 1}. {s.title}
              </h2>
              <div className="prose-legal mt-3">{s.body}</div>
            </section>
          ))}
          <p className="mt-16 border-t border-line pt-6 text-[0.875rem] leading-relaxed text-ink-3">
            ClearClause is a demonstration product built to showcase document-intelligence
            engineering. It is not offered as a commercial service, and the contact addresses
            on these pages are illustrative.
          </p>
        </main>
      </div>
    </Container>
  );
}
