import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Showcase } from "@/components/Showcase";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { MAX_UPLOAD_MB } from "@/lib/upload";

const STEPS = [
  ["Upload the agreement", "A PDF, or a photo of the pages. The review starts as soon as it arrives."],
  ["We work out what it is", "The text is read and matched to a document type, then checked against rules written for that type."],
  ["Read it with the risks marked", "Every finding sits beside the wording that caused it, with what to ask before you sign."],
];

const TYPES = [
  ["Loan", "Processing fees, foreclosure charges, rate revisions and bundled insurance"],
  ["Credit card", "How clearly fees and interest are disclosed"],
  ["Subscription", "Automatic renewal, cancellation terms and recurring debits"],
  ["Rental agreement", "Deposit, lock-in, rent increases and exit terms"],
  ["Sale agreement", "Protections a buyer needs that are missing"],
  ["Patta", "Whether the fields a valid land record should carry are present"],
];

const PROMISES = [
  ["Nothing without evidence", "Findings come from fixed rules applied to your document’s text. Each one shows its source, or tells you what is missing."],
  ["A finding is a question, not a verdict", "It marks something worth asking about. It is not a legal conclusion, and a clean review is not a guarantee."],
  ["Bad scans are called out", "If the text was hard to read, the review says it may be incomplete."],
  ["Your file doesn’t stay", "Documents are deleted automatically seven days after upload. You can delete one sooner, or your whole account."],
];

const FAQ = [
  [
    "Does this replace a lawyer or financial adviser?",
    "No. It shows you which clauses to ask about and why. The review is informational and is not legal or financial advice.",
  ],
  [
    "Where do the findings come from?",
    "From rules written for each document type, applied to the text of your document. Where an optional written summary is shown, it only restates those findings.",
  ],
  [
    "What if my document isn’t one of the six types?",
    "It still gets a general check for fees, penalties and consent wording, and is labelled as unclassified.",
  ],
  [
    "What if my scan is hard to read?",
    "The review warns you when text extraction confidence is low, because a poor scan can hide clauses. A clearer scan or the original PDF gives a more reliable result.",
  ],
  ["Which files can I upload?", `PDF, PNG or JPG, up to ${MAX_UPLOAD_MB} MB per document.`],
];

export default function Home() {
  return (
    <>
      <SiteHeader onBrand />
      <main>
        <section className="relative">
          {/* The blue stops behind the page, so the contract sits across the edge */}
          <div className="absolute inset-x-0 top-0 h-[calc(100%-9rem)] bg-brand" aria-hidden />
          <Container className="relative pb-20 pt-12 md:pt-16">
            <div className="on-brand grid gap-8 text-white lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
              <h1 className="t-display">
                Know what you’re <span className="marker-display animate-sweep">signing.</span>
              </h1>
              <div>
                <p className="max-w-md text-[1.1875rem] leading-relaxed text-white/90">
                  Upload a loan, rental or property agreement. ClearClause highlights the
                  clauses that could cost you and explains each one beside the original wording.
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <ButtonLink href="/dashboard" size="lg" variant="mark">Review a document</ButtonLink>
                  <ButtonLink href="/sample" size="lg" variant="outline">See a sample review</ButtonLink>
                </div>
              </div>
            </div>
            <div className="mt-12 md:mt-14">
              <Showcase />
            </div>
          </Container>
        </section>

        <section id="how-it-works" className="scroll-mt-10">
          <Container className="pb-24 pt-8 md:pb-32">
            <h2 className="t-title max-w-2xl">From upload to answers, without reading every page first.</h2>
            <ol className="mt-12 grid gap-8 md:grid-cols-3 md:gap-10">
              {STEPS.map(([title, body], i) => (
                <li key={title} className="border-t-2 border-ink pt-5">
                  <h3 className="text-[1.25rem]">
                    <span className="mr-2 text-brand">{i + 1}.</span>
                    {title}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-ink-2">{body}</p>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        <section id="documents" className="scroll-mt-4 bg-surface">
          <Container className="py-20 md:py-28">
            <h2 className="t-title max-w-2xl">Six kinds of document, each with its own checks.</h2>
            <dl className="mt-12 border-t border-line-strong">
              {TYPES.map(([name, checks]) => (
                <div
                  key={name}
                  className="grid gap-x-10 gap-y-1 border-b border-line py-5 md:grid-cols-[1fr_1.7fr] lg:gap-x-20 md:items-baseline"
                >
                  <dt className="text-[1.25rem] font-semibold tracking-[-0.015em]">{name}</dt>
                  <dd className="text-[1.0625rem] leading-relaxed text-ink-2">{checks}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </section>

        <section>
          <Container className="grid gap-12 py-20 md:py-28 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
            <div>
              <h2 className="t-title">What you can rely on, and what you can’t.</h2>
              <p className="mt-5 text-base text-ink-2">
                <Link href="/legal/security" className="link">How documents are protected</Link>
              </p>
            </div>
            <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
              {PROMISES.map(([t, b]) => (
                <div key={t}>
                  <h3 className="text-[1.1875rem] leading-snug">{t}</h3>
                  <p className="mt-2 text-base leading-relaxed text-ink-2">{b}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>

        <section className="border-t border-line bg-surface">
          <Container className="grid gap-10 py-20 md:py-28 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
            <h2 className="t-title">Before you upload</h2>
            <div className="border-t border-line">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[1.125rem] font-semibold hover:text-brand [&::-webkit-details-marker]:hidden">
                    {q}
                    <ChevronDown className="h-5 w-5 shrink-0 text-ink-3 transition-transform duration-200 group-open:rotate-180" aria-hidden />
                  </summary>
                  <p className="max-w-2xl pb-6 text-base leading-relaxed text-ink-2">{a}</p>
                </details>
              ))}
            </div>
          </Container>
        </section>

        <section className="on-brand bg-brand text-white">
          <Container className="flex flex-col gap-8 py-16 md:flex-row md:items-center md:justify-between md:py-20">
            <h2 className="t-title max-w-xl">Read the fine print before it costs you.</h2>
            <ButtonLink href="/register" size="lg" variant="mark">Create an account</ButtonLink>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
