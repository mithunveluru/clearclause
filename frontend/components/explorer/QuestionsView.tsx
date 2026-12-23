"use client";
import { ArrowUp, Check, Copy, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { askQuestion, type Citation, type SuggestedQuestion } from "@/lib/api";
import { Button, ButtonLink } from "@/components/ui/Button";

/** `off` covers servers without live Q&A, which never report the index as ready. */
export type QaState = "ready" | "pending" | "off" | "sample";
type Msg = { role: "user" | "assistant"; content: string; citations?: Citation[] };

function citationLabel(c: Citation) {
  return [c.section, c.page != null && `page ${c.page}`].filter(Boolean).join(", ") || "Source clause";
}

function CopyAll({ questions }: { questions: SuggestedQuestion[] }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(questions.map((q, i) => `${i + 1}. ${q.question}`).join("\n"));
      setState("copied");
    } catch {
      setState("failed"); // clipboard needs https and permission
    }
    setTimeout(() => setState("idle"), 2500);
  }
  const Icon = state === "copied" ? Check : Copy;
  return (
    <Button variant="secondary" size="sm" onClick={copy} className="self-start">
      <Icon className="h-4 w-4" strokeWidth={2} aria-hidden />
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Couldn’t copy" : "Copy all"}</span>
    </Button>
  );
}

export function QuestionsView({
  docId,
  questions,
  qa,
}: {
  docId?: number;
  questions: SuggestedQuestion[];
  qa: QaState;
}) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const live = qa === "ready" && docId != null;

  useEffect(() => {
    if (messages.length) end.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);

  async function submit(question: string) {
    if (!live || busy || !question.trim()) return;
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setInput("");
    setBusy(true);
    try {
      const a = await askQuestion(docId, question);
      setMessages((prev) => [...prev, { role: "assistant", content: a.answer, citations: a.citations }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "That question couldn’t be answered just now. Try again in a moment." },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[1.5rem] leading-tight">Questions to ask</h2>
          <p className="mt-1.5 text-base text-ink-2">Put these to the other side before you sign, and get the answers in writing.</p>
        </div>
        {questions.length > 0 && <CopyAll questions={questions} />}
      </div>

      {questions.length > 0 ? (
        <ol className="panel mt-6 divide-y divide-line">
          {questions.map((q, i) => (
            <li key={q.question} className="flex flex-col gap-x-4 gap-y-2 px-5 py-4 sm:flex-row sm:items-baseline">
              <span className="flex flex-1 gap-3 text-[1.0625rem] leading-relaxed">
                <span className="w-5 shrink-0 font-semibold text-brand">{i + 1}.</span>
                {q.question}
              </span>
              {live && (
                <button
                  onClick={() => submit(q.question)}
                  disabled={busy}
                  className="link shrink-0 self-start text-[0.9375rem] disabled:opacity-50"
                >
                  Check the document<span className="sr-only"> for: {q.question}</span>
                </button>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p className="panel mt-6 px-5 py-5 text-base leading-relaxed text-ink-2">
          No specific questions came out of this review. If you’re unsure about anything in the
          document, ask for it to be explained in writing.
        </p>
      )}

      {qa === "sample" && (
        <div className="mt-8">
          <p className="text-base text-ink-2">In your own reviews, these come from the findings in your document.</p>
          <ButtonLink href="/register" className="mt-4">Create an account</ButtonLink>
        </div>
      )}

      {qa === "pending" && (
        <p className="mt-8 flex items-center gap-2.5 text-base text-ink-2" role="status">
          <Loader2 className="h-[18px] w-[18px] animate-spin text-brand" aria-hidden />
          Getting this document ready for your own questions…
        </p>
      )}

      {live && (
        <section aria-labelledby="ask-h" className="mt-10">
          <h3 id="ask-h" className="t-section">Ask your own question</h3>
          <p className="mt-1 text-base text-ink-2">Answers come only from this document and name the page they used.</p>

          <div className="mt-5 space-y-5" aria-live="polite">
            {messages.map((msg, i) =>
              msg.role === "user" ? (
                <p key={i} className="ml-auto w-fit max-w-[85%] animate-enter rounded-lg bg-brand px-4 py-3 text-base text-white">{msg.content}</p>
              ) : (
                <div key={i} className="max-w-[92%] animate-enter">
                  <p className="whitespace-pre-wrap text-base leading-relaxed">{msg.content}</p>
                  {msg.citations?.map((c, j) => (
                    <details key={j} className="mt-2 text-[0.9375rem]">
                      <summary className="w-fit cursor-pointer font-medium text-brand">{citationLabel(c)}</summary>
                      <p className="mt-2 font-contract text-[1.0625rem] leading-relaxed"><span className="marker">{c.snippet}</span></p>
                    </details>
                  ))}
                </div>
              ),
            )}
            {busy && (
              <p className="flex items-center gap-2 text-base text-ink-3">
                <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden /> Reading the document…
              </p>
            )}
            <div ref={end} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); submit(input); }} className="mt-5 flex gap-2.5">
            <input
              className="field flex-1"
              aria-label="Your question"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Can I cancel this agreement early?"
            />
            <Button disabled={busy || !input.trim()} aria-label="Ask">
              <ArrowUp className="h-5 w-5" strokeWidth={2.25} aria-hidden />
            </Button>
          </form>
        </section>
      )}
    </>
  );
}
