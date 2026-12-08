import { profile, skills } from "../data.js";
import Icon from "./Icon.jsx";
import SectionHeading from "./SectionHeading.jsx";
import Tags from "./Tags.jsx";

export default function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <SectionHeading id="about-title" label="About & skills">
        How I <em>build.</em>
      </SectionHeading>
      <div className="about-layout">
        <div className="about-copy">
          <p className="about-lead">Software engineering graduate from SZABIST Islamabad.</p>
          <p>
            I started by turning Figma designs into responsive React interfaces
            and connecting them to APIs. Across two internships, I built reusable
            components and collaborated with Agile teams.
          </p>
          <p>
            I’m now extending that experience into Python, FastAPI, PostgreSQL,
            and AI integration through Forward Deployed Engineer training.
          </p>
          <a className="text-link" href={profile.linkedin} target="_blank" rel="noopener">
            Connect on LinkedIn <Icon name="arrowUpRight" size={17} />
          </a>
        </div>
        <div id="skills" className="skills">
          {skills.map(({ title, status, items, icon }) => (
            <article key={title} className="skill-group">
              <span className="skill-icon"><Icon name={icon} size={19} /></span>
              <h3>{title}</h3>
              <p>{status}</p>
              <Tags items={items} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
