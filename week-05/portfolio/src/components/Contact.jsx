import { profile } from "../data.js";
import { useState } from "react";
import ResumeLink from "./ResumeLink.jsx";

export default function Contact() {
  const [status, setStatus] = useState("");
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus("Email copied.");
    } catch {
      setStatus("Copy this address: " + profile.email);
    }
  }
  return (
    <section id="contact" className="section contact">
      <p className="eyebrow">04 / GET IN TOUCH</p>
      <h2>
        Let's build
        <br />
        <em>something.</em>
      </h2>
      <p>
        Interested in software engineering opportunities, collaborations and
        meaningful technical challenges.
      </p>
      <div className="actions">
        <a className="primary" href={"mailto:" + profile.email}>
          Say hello ↗
        </a>
        <button className="outline" id="copy" onClick={copyEmail}>
          Copy email
        </button>
      </div>
      <p id="copy-status" role="status">
        {status}
      </p>
      <div className="contact-links">
        <a href={profile.github}>GitHub ↗</a>
        <a href={profile.linkedin}>LinkedIn ↗</a>
        <ResumeLink>
          Download CV ↗
        </ResumeLink>
      </div>
    </section>
  );
}
