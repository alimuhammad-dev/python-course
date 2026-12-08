import { Command } from "cmdk";
import { FolderKanban, Search, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { navigationSections, projects } from "../data.js";

export default function QuickSearch({ onSelectProject }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef(null);
  const input = useRef(null);
  const startedOnBackdrop = useRef(false);

  useEffect(() => {
    function handleShortcut(event) {
      if (
        event.key.toLowerCase() !== "k" ||
        (!event.ctrlKey && !event.metaKey) ||
        event.altKey ||
        event.repeat
      ) return;

      const palette = dialog.current;
      if (document.querySelector("dialog[open]:not(.quick-search)")) return;
      event.preventDefault();
      if (palette.open) palette.close();
      else setOpen(true);
    }

    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, []);

  useLayoutEffect(() => {
    if (!open || dialog.current.open) return;
    dialog.current.showModal();
    input.current.focus({ preventScroll: true });
  }, [open]);

  function goToSection(id) {
    dialog.current.close();
    const target = document.getElementById(id);
    if (window.location.hash === "#" + id) target.scrollIntoView();
    else window.location.hash = id;
    target.querySelector("h2")?.focus({ preventScroll: true });
  }

  function openProject(project) {
    dialog.current.close();
    onSelectProject(project);
  }

  return (
    <>
      <button
        type="button"
        className="button button-secondary quick-search-trigger"
        aria-label="Quick search"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        onClick={() => setOpen(true)}
      >
        <Search size={17} aria-hidden="true" />
        <kbd aria-hidden="true">Ctrl / ⌘ K</kbd>
      </button>
      <dialog
        ref={dialog}
        className="quick-search"
        aria-label="Quick search"
        onClose={() => setOpen(false)}
        onPointerDown={(event) => {
          startedOnBackdrop.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          if (startedOnBackdrop.current && event.target === event.currentTarget) dialog.current.close();
        }}
      >
        {open && (
          <Command label="Search projects and sections" loop>
            <div className="quick-search-field">
              <Search size={20} aria-hidden="true" />
              <Command.Input ref={input} placeholder="Search projects and sections…" />
              <button className="icon-button" type="button" aria-label="Close quick search" onClick={() => dialog.current.close()}>
                <X size={19} aria-hidden="true" />
              </button>
            </div>
            <Command.List>
              <Command.Empty>No results. Try a project title, technology, or section.</Command.Empty>
              <Command.Group heading="Sections">
                {navigationSections.map(({ id, label }) => (
                  <Command.Item key={id} value={label} onSelect={() => goToSection(id)}>
                    <span>{label}</span>
                  </Command.Item>
                ))}
              </Command.Group>
              <Command.Group heading="Case studies">
                {projects.map((project) => (
                  <Command.Item
                    key={project.title}
                    value={project.title}
                    keywords={[project.category, ...project.stack]}
                    onSelect={() => openProject(project)}
                  >
                    <FolderKanban size={16} aria-hidden="true" />
                    <span>{project.title}</span>
                    <small>{project.category}</small>
                  </Command.Item>
                ))}
              </Command.Group>
            </Command.List>
          </Command>
        )}
      </dialog>
    </>
  );
}
