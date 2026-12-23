"use client";
import { useEffect } from "react";
import { Mark } from "@/components/ui/Logo";
import { Button, ButtonLink } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-5">
      <Mark className="h-10 w-10" />
      <h1 className="t-title mt-6">This page stopped working</h1>
      <p className="mt-3 text-base leading-relaxed text-ink-2">
        Something unexpected went wrong here. Your documents are unaffected.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Button onClick={reset}>Try again</Button>
        <ButtonLink href="/dashboard" variant="secondary">Go to your documents</ButtonLink>
      </div>
    </main>
  );
}
