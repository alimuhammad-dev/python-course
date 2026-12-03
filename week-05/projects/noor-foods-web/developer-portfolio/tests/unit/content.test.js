import { describe, it, expect } from "vitest";
import { filterProjects, validateContact, buildMailto, safeUrl } from "../../src/content-utils.js";

const projects = [
  { id: "one", category: "Backend" },
  { id: "two", category: "Frontend" },
];
const message = {
  name: "Ali Developer",
  email: "recruiter@example.com",
  subject: "Engineering role & timeline",
  message: "Can we schedule a conversation about this role?",
};

describe("project index", () => {
  it("preserves the order of all entries", () => {
    expect(filterProjects(projects, "All")).toEqual(projects);
  });
  it("returns only entries matching the selected discipline", () => {
    expect(filterProjects(projects, "Frontend")).toEqual([projects[1]]);
  });
  it("returns empty results for an unrepresented discipline", () => {
    expect(filterProjects(projects, "AI and Automation")).toEqual([]);
  });
});
describe("contact", () => {
  it("accepts a complete enquiry", () => {
    expect(validateContact(message)).toEqual({});
  });
  it("rejects whitespace-only values and malformed email", () => {
    const errors = validateContact({ name: " ", email: "a@", subject: " ", message: " " });
    for (const field of ["name", "email", "subject", "message"]) {
      expect(errors[field]).toBeTruthy();
    }
  });
  it("encodes subject and body as distinct mailto fields", () => {
    const draft = new URL(buildMailto("portfolio@example.com", message));
    expect(draft.protocol).toBe("mailto:");
    expect(draft.pathname).toBe("portfolio@example.com");
    expect(draft.searchParams.get("subject")).toBe(message.subject);
    expect(draft.searchParams.get("body")).toContain(message.message);
    expect(draft.searchParams.get("body")).toContain(message.email);
  });
});
describe("external link handling", () => {
  it.each(["", "javascript:alert(1)", "http://example.com", "data:text/html,example"])(
    "omits unavailable or unsuitable URL %s", (input) => expect(safeUrl(input)).toBe(""),
  );
  it("retains an absolute HTTPS project link", () => {
    expect(safeUrl("https://example.com/project")).toBe("https://example.com/project");
  });
});
