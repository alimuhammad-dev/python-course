import SectionHeading from "./SectionHeading.jsx";
import { profile, skills } from "../data.js";
import Tags from "./Tags.jsx";

export default function About() {
  return (
    <section id="about" className="section">
      <SectionHeading
        label="02 / ABOUT & SKILLS"
        description="Software engineering graduate · SZABIST Islamabad · January 2026"
      >
        Beyond the <em>interface.</em>
      </SectionHeading>
      <div className="about-grid">
        <div className="about-copy">
          <p>
            I started with frontend development, turning Figma designs into
            responsive React interfaces and connecting them to real APIs. Two
            internships gave me experience with reusable components,
            collaboration and practical product development.
          </p>
          <p>
            Now I'm extending that foundation into Python, FastAPI, PostgreSQL
            and AI integration through hands-on Forward Deployed Engineer
            training.
          </p>
          <a
            className="textlink"
            href={profile.linkedin}
            target="_blank"
            rel="noopener"
          >
            Connect on LinkedIn ↗
          </a>
        </div>
        <div id="skills" className="skills">
          {skills.map(([title, status, items]) => (
            <div key={title} className="skill-group">
              <h3>{title}</h3>
              <p className="eyebrow">{status}</p>
              <Tags items={items} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
