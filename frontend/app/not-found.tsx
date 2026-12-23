import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <div className="on-brand flex min-h-screen flex-col bg-brand px-5 text-white sm:px-10">
      <header className="py-6"><Logo onBrand /></header>
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center pb-24">
        <h1 className="t-display">This page is <span className="marker-display animate-sweep">missing.</span></h1>
        <p className="mt-6 max-w-md text-[1.125rem] leading-relaxed text-white/90">
          The link may be mistyped, or the document may have been deleted.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/dashboard" variant="mark">Go to your documents</ButtonLink>
          <ButtonLink href="/" variant="outline">Home page</ButtonLink>
        </div>
      </main>
    </div>
  );
}
