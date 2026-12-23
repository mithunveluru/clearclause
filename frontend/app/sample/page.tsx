"use client";
import { useState } from "react";
import { Workspace } from "@/components/explorer/Workspace";
import { SiteHeader } from "@/components/SiteChrome";
import { ButtonLink } from "@/components/ui/Button";
import { SAMPLE } from "@/lib/sample";

export default function SamplePage() {
  const [active, setActive] = useState("overview");
  return (
    <>
      <SiteHeader />
      <main>
        <Workspace
          explorer={SAMPLE}
          title="Personal Loan Agreement.pdf"
          subtitle="Sample document. The findings are for illustration."
          active={active}
          onActive={setActive}
          qa="sample"
          actions={<ButtonLink href="/register">Review your own</ButtonLink>}
        />
      </main>
    </>
  );
}
