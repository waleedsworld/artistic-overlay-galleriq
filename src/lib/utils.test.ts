import { describe, it, expect } from "vitest";
import { cn, parseImageData, formatDate } from "./utils";

describe("cn", () => {
  it("joins multiple class names", () => {
    expect(cn("a", "b")).toBe("a b");
  });

  it("skips falsy values", () => {
    expect(cn("a", false, null, undefined, "b")).toBe("a b");
  });

  it("resolves conditional object syntax", () => {
    expect(cn("base", { active: true, hidden: false })).toBe("base active");
  });

  it("de-duplicates conflicting tailwind utilities (last wins)", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
  });
});

describe("parseImageData", () => {
  it("parses a valid JSON payload into the expected shape", () => {
    const payload = JSON.stringify({
      studentName: "Ada",
      grade: "10",
      title: "Sunset",
      type: "ai",
      aiGenerator: "Midjourney",
      aiPrompt: "a glowing sunset",
      fromCheckDashboard: true,
    });

    const parsed = parseImageData(payload);

    expect(parsed.studentName).toBe("Ada");
    expect(parsed.grade).toBe("10");
    expect(parsed.title).toBe("Sunset");
    expect(parsed.type).toBe("ai");
    expect(parsed.aiGenerator).toBe("Midjourney");
    expect(parsed.aiPrompt).toBe("a glowing sunset");
    expect(parsed.fromCheckDashboard).toBe(true);
  });

  it("returns safe defaults when the input is not valid JSON", () => {
    const parsed = parseImageData("definitely-not-json");

    expect(parsed).toEqual({
      studentName: "Unknown",
      grade: "Unknown",
      title: "Unknown",
      type: "handdrawn",
      fromCheckDashboard: false,
    });
  });

  it("returns safe defaults for an empty string", () => {
    const parsed = parseImageData("");
    expect(parsed.studentName).toBe("Unknown");
    expect(parsed.type).toBe("handdrawn");
  });

  it("preserves partial data when only some fields are present", () => {
    const parsed = parseImageData(JSON.stringify({ studentName: "Bob" }));
    expect(parsed.studentName).toBe("Bob");
    expect(parsed.grade).toBeUndefined();
  });
});

describe("formatDate", () => {
  it("renders an ISO date as a locale string", () => {
    const iso = "2026-06-15T12:00:00.000Z";
    const expected = new Date(iso).toLocaleString();
    expect(formatDate(iso)).toBe(expected);
  });

  it("produces a non-empty string for a valid date", () => {
    const result = formatDate("2026-01-01T00:00:00.000Z");
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });
});
