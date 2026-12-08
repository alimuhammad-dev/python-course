import { useState } from "react";
import { profile } from "../data.js";
import Icon from "./Icon.jsx";
import ResumeLink from "./ResumeLink.jsx";

export default function Contact() {
  const [copyStatus, setCopyStatus] = useState("");
  const emailLink = `mailto:${profile.email}`;

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyStatus("Email copied.");
    } catch {
      setCopyStatus("Select and copy the email address above.");
    }
  }

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="contact-panel">
        <div>
          <p className="eyebrow section-kicker">Get in touch</p>
          <h2 id="contact-title" tabIndex={-1}>Let’s <em>talk.</em></h2>
          <p>Open to software engineering roles and collaborations.</p>
          <div className="contact-actions">
            <a className="button button-primary" href={emailLink}>
              <Icon name="mail" size={19} /> Send an email
            </a>
            <button className="button button-secondary" type="button" onClick={copyEmail}>
              <Icon name={copyStatus === "Email copied." ? "check" : "copy"} size={18} /> Copy email
            </button>
          </div>
          <a className="contact-email" href={emailLink}>{profile.email}</a>
          <p className="copy-status" role="status">{copyStatus}</p>
        </div>
        <div className="contact-links">
          <a href={profile.github} target="_blank" rel="noopener">GitHub <Icon name="arrowUpRight" size={19} /></a>
          <a href={profile.linkedin} target="_blank" rel="noopener">LinkedIn <Icon name="arrowUpRight" size={19} /></a>
          <ResumeLink>Download résumé <Icon name="download" size={19} /></ResumeLink>
        </div>
      </div>
    </section>
  );
}
