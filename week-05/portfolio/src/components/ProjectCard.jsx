import { motion, useReducedMotion } from "motion/react";
import Icon from "./Icon.jsx";
import ProjectPreview from "./ProjectPreview.jsx";
import Tags from "./Tags.jsx";

export default function ProjectCard({ project, onSelect }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.article className="project" layout={reduceMotion ? false : "position"}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.23, ease: "easeOut" }}>
      <ProjectPreview project={project} />
      <div className="project-body">
        <p className="project-meta eyebrow">
          <span>{project.category}</span>
          <span className="project-status">{project.status}</span>
        </p>
        <h3>{project.title}</h3>
        <p className="project-description">{project.description}</p>
        <Tags items={project.stack} />
        <button
          className="case-link"
          type="button"
          aria-label={`View case study for ${project.title}`}
          onClick={() => onSelect(project)}
        >
          View case study <span><Icon name="arrowUpRight" size={19} /></span>
        </button>
      </div>
    </motion.article>
  );
}
