// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bindContact, contactSection } from "../../src/contact.js";

const endpoint = "https://formspree.io/f/testing";
const fields = {name:"Sample Sender",email:"recruiter@example.com",subject:"Engineering role",message:"Please share more information."};
beforeEach(() => {
  vi.stubEnv("VITE_CONTACT_ENDPOINT", endpoint);
  document.body.innerHTML = contactSection();
  bindContact(document.body);
  for (const [name,value] of Object.entries(fields)) {
    document.querySelector('[name="' + name + '"]').value = value;
  }
});
afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
describe("contact service integration with intercepted fetch", () => {
  it("reports confirmed success and clears fields", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ok:true,json:async()=>({ok:true})});
    vi.stubGlobal("fetch",fetchMock);
    document.querySelector("button[type=submit]").click();
    await vi.waitFor(() => expect(document.querySelector("#contact-status").textContent).toMatch(/accepted/i));
    expect(fetchMock.mock.calls[0][0]).toBe(endpoint);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual(fields);
    expect(document.querySelector("[name=email]").value).toBe("");
  });
  it.each([
    {ok:false,json:async()=>({ok:false})},
    {ok:true,json:async()=>({})},
  ])("preserves the draft for unconfirmed replies", async response => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
    document.querySelector("button[type=submit]").click();
    await vi.waitFor(() => expect(document.querySelector("#contact-status a")?.protocol).toBe("mailto:"));
    expect(document.querySelector("[name=message]").value).toBe(fields.message);
    expect(document.querySelector("button[type=submit]").disabled).toBe(false);
  });
  it("falls back to an email draft on network failure", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Offline")));
    document.querySelector("button[type=submit]").click();
    await vi.waitFor(() => expect(document.querySelector("#contact-status a")?.protocol).toBe("mailto:"));
  });
  it("rejects endpoints outside the supported form service", () => {
    vi.stubEnv("VITE_CONTACT_ENDPOINT","https://example.org/f/unexpected");
    document.body.innerHTML = contactSection();
    expect(document.querySelector("button[type=submit]").textContent).toMatch(/draft/i);
  });
});
