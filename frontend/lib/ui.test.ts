import { describe, expect, it } from "vitest";
import type { ExplorerDoc } from "./api";
import { COLORS, daysLeft, formatFigure, rankFindings, RISK } from "./ui";

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("palette", () => {
  const { canvas, surface, sunken, ink, ink2, ink3, brand, brandDeep, mark } = COLORS;
  it.each([
    ...Object.entries(RISK).flatMap(([k, r]) => [
      [`${k} on its tint`, r.color, r.tint],
      [`${k} on canvas`, r.color, canvas],
      [`white on ${k}`, "#ffffff", r.color],
    ]),
    ...[ink, ink2, ink3, brand].flatMap((c) => [canvas, surface, sunken].map((bg) => [`${c} on ${bg}`, c, bg])),
    ["ink on highlighter", ink, mark],
    ["white on brand", "#ffffff", brand],
    ["highlighter on deep brand", mark, brandDeep],
  ])("%s meets WCAG AA", (_name, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("rankFindings", () => {
  it("puts the worst first and keeps the section to open", () => {
    const doc = {
      sections: [
        { id: "a", clauses: [{ issue_type: "x", risk_level: "low" }, { issue_type: "y", risk_level: "high" }] },
        { id: "b", clauses: [{ issue_type: "z", risk_level: "critical" }, { issue_type: "w", risk_level: "high" }] },
      ],
    } as unknown as ExplorerDoc;
    expect(rankFindings(doc).map((f) => [f.issue_type, f.sectionId])).toEqual([
      ["z", "b"], ["y", "a"], ["w", "b"], ["x", "a"],
    ]);
  });
});

describe("formatFigure", () => {
  it("formats bare amounts and leaves everything else alone", () => {
    expect(formatFigure("150000")).toBe("₹1,50,000");
    expect(formatFigure("11 months")).toBe("11 months");
    expect(formatFigure("2%")).toBe("2%");
    expect(formatFigure("₹500")).toBe("₹500");
  });
});

describe("daysLeft", () => {
  const now = Date.parse("2026-01-10T12:00:00Z");
  it("counts down from seven and stops at zero", () => {
    expect(daysLeft("2026-01-10T12:00:00Z", now)).toBe(7);
    expect(daysLeft("2026-01-04T12:00:00Z", now)).toBe(1);
    expect(daysLeft("2025-12-01T12:00:00Z", now)).toBe(0);
  });
});
