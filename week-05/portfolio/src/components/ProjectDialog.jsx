import { useEffect, useRef } from "react";
import Icon from "./Icon.jsx";
import Tags from "./Tags.jsx";

export default function ProjectDialog({ project, onClose }) {
  const dialog = useRef(null);
  const startedOnBackdrop = useRef(false);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  return (
    <dialog
      className="project-dialog"
      ref={dialog}
      aria-labelledby="detail-title"
      onPointerDown={(event) => {
        startedOnBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (startedOnBackdrop.current && event.target === event.currentTarget) {
          dialog.current.close();
        }
      }}
      onClose={onClose}
    >
      <div className="dialog-content">
        <div className="dialog-toolbar">
          <p className="eyebrow">{project.category} · {project.status}</p>
          <button className="icon-button" type="button" aria-label="Close project details" onClick={() => dialog.current.close()}>
            <Icon name="close" />
          </button>
        </div>
        <h2 id="detail-title">{project.title}</h2>
        <p>{project.description}</p>
        <h3>Implementation highlights</h3>
        <ul className="project-features">
          {project.features.map((feature) => <li key={feature}>{feature}</li>)}
        </ul>
        <h3>Technology stack</h3>
        <Tags items={project.stack} />
        <h3>Learning focus</h3>
        <p>{project.lesson}</p>
        {project.url && (
          <a className="text-link" href={project.url} target="_blank" rel="noopener">
            {project.linkLabel ?? "View source on GitHub"} <Icon name="arrowUpRight" size={17} />
          </a>
        )}
      </div>
    </dialog>
  );
}
