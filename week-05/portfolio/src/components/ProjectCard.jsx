import Tags from "./Tags.jsx";

function ProjectPreview({ type }) {
  let content;
  if (type === "orders" || type === "api") {
    content = (
      <>
        <div className="code-line line0">
          GET /{type === "orders" ? "orders" : "products"}
        </div>
        <div className="code-line line1">200 OK application/json</div>
        <div className="code-line line2">{'{  "status": "ready"  }'}</div>
      </>
    );
  } else if (type === "weather") {
    content = (
      <>
        <div className="weather-icon">☀</div>
        <div className="mock-title">Weather interface</div>
        <div className="mock-sub">City search / forecast</div>
      </>
    );
  } else {
    content = (
      <>
        <div className="mock-title">
          {type === "shop" ? "Product collection" : "Workspace"}
        </div>
        <div className="mock-blocks">
          <div />
          <div />
          <div />
        </div>
      </>
    );
  }
  return (
    <div className={"preview " + type} aria-hidden="true">
      <div className="preview-top">● ● ● / {type.toUpperCase()}</div>
      <div className="preview-inner">{content}</div>
      <div className="preview-label">CONCEPT PREVIEW</div>
    </div>
  );
}

export default function ProjectCard({ project, onSelect }) {
  return (
    <article className="project">
      <ProjectPreview type={project.type} />
      <div className="project-body">
        <p className="project-meta">
          {project.category} / {project.status}
        </p>
        <h3>{project.title}</h3>
        <p className="project-desc">{project.description}</p>
        <Tags items={project.stack} />
        <button
          className="case-link"
          aria-label={"View case study for " + project.title}
          onClick={() => onSelect(project)}
        >
          View case study ↗
        </button>
      </div>
    </article>
  );
}
