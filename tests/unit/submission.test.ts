import { describe, expect, test } from "vitest";
import { issueBody, issueLabels, issueTitle } from "@/lib/github-issue";
import { bookSubmissionSchema, type BookSubmission } from "@/lib/submission-schema";

function parsed(overrides: Record<string, unknown> = {}): BookSubmission {
  return bookSubmissionSchema.parse({
    submissionType: "request-book",
    title: "  The Pragmatic Programmer  ",
    outcome: "Still the best first book on craft.",
    notes: "Read chapters 1 to 3 first.",
    ...overrides,
  });
}

describe("bookSubmissionSchema", () => {
  test("trims fields and defaults visibility, context, handle and honeypot", () => {
    expect(parsed()).toEqual({
      submissionType: "request-book",
      visibility: "public",
      title: "The Pragmatic Programmer",
      outcome: "Still the best first book on craft.",
      notes: "Read chapters 1 to 3 first.",
      context: "",
      handle: "",
      website: "",
    });
  });

  test("reports type, length and honeypot violations by field", () => {
    const result = bookSubmissionSchema.safeParse({
      submissionType: "hack",
      title: "x",
      outcome: "short",
      notes: "short",
      context: "c".repeat(1001),
      handle: "h".repeat(121),
      website: "bot",
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(Object.keys(result.error.flatten().fieldErrors).sort()).toEqual(
      ["context", "handle", "notes", "outcome", "submissionType", "title", "website"],
    );
  });
});

describe("issue formatting", () => {
  test("title is prefixed by type and compacted to 78 chars", () => {
    const title = issueTitle(parsed({ title: "word ".repeat(20) }));
    expect(title.startsWith("[books-radar:request-book] ")).toBe(true);
    expect(title.endsWith("...")).toBe(true);
    expect(title.length).toBe("[books-radar:request-book] ".length + 78);
  });

  test("labels carry repo, triage, type and visibility", () => {
    expect(issueLabels(parsed({ visibility: "private" }))).toEqual([
      "books-radar",
      "source-repo:books-radar",
      "status:needs-triage",
      "type:request-book",
      "visibility:private",
    ]);
  });

  test("body shows placeholders for missing handle and context", () => {
    const body = issueBody(parsed());
    expect(body).toContain("**Type:** Request book");
    expect(body).toContain("**Handle:** _Anonymous / not provided_");
    expect(body).toContain("## Link or context\n\n_Not provided_");
    expect(body).toContain("## Title\n\nThe Pragmatic Programmer");
    expect(body).toContain("## Rough note or request\n\nRead chapters 1 to 3 first.");
    expect(body).toContain("**Visibility:** Public GitHub issue");
  });
});
