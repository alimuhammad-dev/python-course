import SectionHeading from "./SectionHeading.jsx";
import { modules, experience } from "../data.js";

export default function Journey() {
  return (
    <section id="journey" className="section">
      <SectionHeading
        label="03 / EXPERIENCE & LEARNING"
        description="Professional experience and the next chapter of my engineering journey."
      >
        Always <em>building.</em>
      </SectionHeading>
      <div className="training">
        <div>
          <p className="eyebrow">
            <i></i> CURRENTLY TRAINING
          </p>
          <h3>
            Forward Deployed
            <br />
            Engineer
          </h3>
          <p>Edversity · Ongoing</p>
          <a
            className="textlink"
            href="https://fde-program.edversity.ai/"
            target="_blank"
            rel="noopener"
          >
            Explore program ↗
          </a>
        </div>
        <div id="modules">
          {modules.map(([number, title, status, description]) => (
            <details key={number} className="module">
              <summary>
                <span className="module-num">{number}</span>
                <span>{title}</span>
                <small>{status}</small>
              </summary>
              <p>{description}</p>
            </details>
          ))}
        </div>
      </div>
      <div className="timeline" id="experience">
        {experience.map(([date, title, company, description]) => (
          <article key={company} className="timeline-row">
            <div className="eyebrow">{date}</div>
            <div>
              <h3>{title}</h3>
              <p className="company">{company}</p>
              <p>{description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
