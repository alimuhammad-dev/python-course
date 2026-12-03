import SectionHeading from "./SectionHeading.jsx";
import { useState } from "react";
import { projects, projectCategories } from "../data.js";
import ProjectCard from "./ProjectCard.jsx";
import ProjectDialog from "./ProjectDialog.jsx";

const categories = ["All", ...projectCategories];

export default function Work() {
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState(null);
  const visible = projects.filter(
    (project) => category === "All" || category === project.category,
  );
  return (
    <section id="work" className="section">
      <SectionHeading
        label="01 / SELECTED WORK"
        description="From responsive interfaces to database-backed services. A selection of practical engineering work."
      >
        Built to <em>solve.</em>
      </SectionHeading>
      <div className="filters" role="group" aria-label="Filter projects">
        {categories.map((item) => (
          <button
            className="filter"
            key={item}
            aria-pressed={item === category}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="project-grid">
        {visible.map((project) => (
          <ProjectCard
            key={project.title}
            project={project}
            onSelect={setSelected}
          />
        ))}
        {!visible.length && (
          <p className="empty" role="status">
            No projects published in this category yet.
          </p>
        )}
      </div>
      {selected && (
        <ProjectDialog project={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
