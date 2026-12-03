import { useEffect, useRef } from "react";

export default function ProjectDialog({ project, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
  }, []);

  function dismissBackdrop(event) {
    if (event.target !== dialog.current) return;
    const box = dialog.current.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.current.close();
  }

  return (
    <dialog
      ref={dialog}
      id="detail"
      aria-labelledby="detail-title"
      onClick={dismissBackdrop}
      onClose={onClose}
    >
      <button
        id="close"
        aria-label="Close project details"
        onClick={() => dialog.current.close()}
      >
        ×
      </button>
      <p className="eyebrow">
        {project.category} / {project.status}
      </p>
      <h2 id="detail-title">{project.title}</h2>
      <p>{project.description}</p>
      <h3>Implementation highlights</h3>
      <ul>
        {project.features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      <h3>Technology stack</h3>
      <p>{project.stack.join(" · ")}</p>
      <h3>Learning focus</h3>
      <p>{project.lesson}</p>
      {project.url && (
        <a
          className="textlink"
          href={project.url}
          target="_blank"
          rel="noopener"
        >
          Live portfolio ↗
        </a>
      )}
    </dialog>
  );
}
