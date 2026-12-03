import { describe, expect, it } from "vitest";
import { asset, esc, external } from "../../src/html.js";
import catalog from "../../data/project-catalog.json";

describe("catalog integrity", () => {
  it("has stable unique identifiers and populated case-study entries", () => {
    expect(catalog.length).toBeGreaterThan(0);
    expect(new Set(catalog.map(p=>p.id)).size).toBe(catalog.length);
    for (const project of catalog) {
      expect(project.id).toMatch(/^[a-z0-9-]+$/);
      expect(project.title.trim()).toBeTruthy();
      expect(project.features.length).toBeGreaterThan(0);
      expect(project.technologies.length).toBeGreaterThan(0);
    }
  });
  it("has selected work in the full catalogue", () => {
    expect(catalog.some(project=>project.featured)).toBe(true);
  });
});
describe("HTML and asset rendering", () => {
  it("escapes text and handles absent values", () => {
    expect(esc('<a title="&">')).toBe('&lt;a title=&quot;&amp;&quot;&gt;');
    expect(esc(null)).toBe("");
  });
  it("hides empty and unsupported external destinations", () => {
    expect(external("Source",null)).toBe("");
    expect(external("Source","ftp://example.org/")).toBe("");
  });
  it("admits local resources under the assets directory", () => {
    expect(asset("assets/images/profile/ali.png")).toMatch(/assets\/images\/profile\/ali.png$/);
    expect(asset("assets/../private.pdf")).toBe("");
    expect(asset("https://example.org/photo.jpg")).toBe("");
  });
});
