"use client";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { logout } from "@/lib/api";
import { Logo } from "@/components/ui/Logo";

const NAV = [
  { href: "/dashboard", label: "Documents", match: ["/dashboard", "/documents"] },
  { href: "/account", label: "Account", match: ["/account"] },
];

/** The signed-in frame: one bar, so every page below it gets the full width. */
export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();

  async function signOut() {
    await logout();
    router.push("/login");
  }

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded focus:bg-surface focus:px-4 focus:py-2.5 focus:shadow-raised">
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-surface print:hidden">
        <div className="mx-auto flex h-16 max-w-workspace items-center gap-5 px-5 sm:gap-9 sm:px-8">
          <Logo href="/dashboard" compact />
          <nav aria-label="Workspace" className="flex flex-1 gap-5 self-stretch sm:gap-7">
            {NAV.map(({ href, label, match }) => {
              const on = match.some((p) => path.startsWith(p));
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={on ? "page" : undefined}
                  className={`flex items-center border-y-[3px] border-t-transparent text-[0.9375rem] font-semibold transition-colors ${
                    on ? "border-b-brand text-ink" : "border-b-transparent text-ink-3 hover:text-ink"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
          <button
            onClick={signOut}
            className="-mr-2 inline-flex h-11 items-center gap-2 rounded px-2 text-[0.9375rem] font-medium text-ink-2 transition-colors hover:text-ink"
          >
            <LogOut className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
            <span className="sr-only sm:not-sr-only">Sign out</span>
          </button>
        </div>
      </header>
      <main id="main">{children}</main>
    </div>
  );
}
