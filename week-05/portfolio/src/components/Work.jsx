import { useRef, useState } from "react";
import { projects, projectCategories } from "../data.js";
import Icon from "./Icon.jsx";
import ProjectCard from "./ProjectCard.jsx";
import SectionHeading from "./SectionHeading.jsx";

const categories = ["All", ...projectCategories];

export default function Work({ onSelectProject }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const search = useRef(null);
  const terms = query.trim().toLowerCase().split(/\s+/);
  const visible = projects.filter((project) => {
    const content = [project.title, project.category, project.description, ...project.stack]
      .join(" ").toLowerCase();
    return (category === "All" || project.category === category)
      && terms.every((term) => content.includes(term));
  });

  function clearSearch() {
    setQuery("");
    search.current.focus();
  }

  function resetFilters() {
    setCategory("All");
    clearSearch();
  }

  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <SectionHeading
        id="work-title"
        label="Portfolio"
        description="Try a storefront, inspect a sample API response, or open a case study for the implementation details."
      >
        Selected <em>work.</em>
      </SectionHeading>
      <div className="project-toolbar">
        <div className="filters" role="group" aria-label="Filter projects">
          {categories.map((item) => (
            <button
              className="filter"
              key={item}
              type="button"
              aria-pressed={item === category}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="project-search">
          <Icon name="search" size={17} />
          <input
            ref={search}
            type="search"
            aria-label="Search projects"
            placeholder="Search projects"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button className="icon-button" type="button" aria-label="Clear project search" onClick={clearSearch}>
              <Icon name="close" size={16} />
            </button>
          )}
        </div>
      </div>
      <p className="project-count eyebrow" role="status" aria-label="Project results">
        {visible.length} {visible.length === 1 ? "project" : "projects"}
      </p>
      {visible.length ? (
        <div className="project-grid">
          {visible.map((project) => (
            <ProjectCard key={project.title} project={project} onSelect={onSelectProject} />
          ))}
        </div>
      ) : (
        <div className="empty-projects">
          <Icon name="search" size={25} />
          <h3>{query.trim() ? "No matching projects" : "No projects in this category yet"}</h3>
          <p>Clear the search and filters to see all projects.</p>
          <button className="button button-secondary" type="button" onClick={resetFilters}>Show all projects</button>
        </div>
      )}
    </section>
  );
}
