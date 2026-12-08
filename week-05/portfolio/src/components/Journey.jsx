import { certificates, modules, experience } from "../data.js";
import Icon from "./Icon.jsx";
import SectionHeading from "./SectionHeading.jsx";

const certificateDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export default function Journey() {
  const completed = modules.filter((module) => module.status === "Completed").length;

  return (
    <section id="journey" className="section" aria-labelledby="journey-title">
      <SectionHeading id="journey-title" label="Journey">
        Experience & <em>training.</em>
      </SectionHeading>
      <div className="journey-layout">
        <div id="experience" className="timeline">
          {experience.map(({ date, title, company, description }) => (
            <article key={company} className="timeline-row">
              <p className="eyebrow">{date}</p>
              <h3>{title}</h3>
              <p className="company">{company}</p>
              <p>{description}</p>
            </article>
          ))}
        </div>
        <article className="training">
          <p className="eyebrow training-status"><span className="status-dot" /> Currently training</p>
          <h3>Forward Deployed Engineer</h3>
          <p>Edversity</p>
          <div className="training-progress">
            <label htmlFor="module-progress">{completed} of {modules.length} modules complete</label>
            <progress id="module-progress" max={modules.length} value={completed} />
          </div>
          <div id="modules">
            {modules.map(({ number, title, status, description }) => (
              <details key={number} className="module">
                <summary>
                  <span className="module-num" aria-hidden="true">{number}</span>
                  <span>{title}</span>
                  <span className="module-status">{status}</span>
                  <Icon name="chevron" size={16} />
                </summary>
                <p>{description}</p>
              </details>
            ))}
          </div>
          <a className="text-link" href="https://fde-program.edversity.ai/" target="_blank" rel="noopener">
            Explore the program <Icon name="arrowUpRight" size={17} />
          </a>
        </article>
      </div>
      <section className="certificates" id="certifications" aria-labelledby="certificates-title">
        <h3 id="certificates-title">Coursera certificates</h3>
        <p>Courses authorized by Google and completed through Coursera.</p>
        <ul className="certificate-list">
          {certificates.map(({ title, date, url }) => (
            <li key={url}>
              <time className="eyebrow" dateTime={date}>{certificateDate.format(new Date(date))}</time>
              <h4>{title}</h4>
              <a className="text-link" href={url} target="_blank" rel="noopener" aria-label={`Verify ${title} on Coursera`}>
                Verify certificate <Icon name="arrowUpRight" size={16} />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}
