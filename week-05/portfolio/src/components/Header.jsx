import { useEffect, useRef, useState } from "react";
import { navigationSections } from "../data.js";
import useActiveSection from "../hooks/useActiveSection.js";
import useTheme from "../hooks/useTheme.js";
import Icon from "./Icon.jsx";
import QuickSearch from "./QuickSearch.jsx";
import ResumeLink from "./ResumeLink.jsx";

const desktop = "(min-width: 801px)";

export default function Header({ onSelectProject }) {
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
  const { light, toggleTheme } = useTheme();
  const menu = useRef(null);

  useEffect(() => {
    const viewport = window.matchMedia(desktop);
    function closeOnDesktop(event) {
      if (event.matches) setOpen(false);
    }
    viewport.addEventListener("change", closeOnDesktop);
    return () => viewport.removeEventListener("change", closeOnDesktop);
  }, []);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <a className="brand" href="#home" onClick={closeMenu} aria-label="Ali Muhammad Saeed, home">
          <span className="brand-mark" aria-hidden="true">as<span>.</span></span>
          <span className="brand-name">Ali M. Saeed</span>
        </a>
        <div
          className="navigation"
          onKeyDown={(event) => {
            if (open && event.key === "Escape") {
              closeMenu();
              menu.current.focus();
            }
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) closeMenu();
          }}
        >
          <button
            className="icon-button menu-button"
            ref={menu}
            type="button"
            aria-expanded={open}
            aria-controls="main-navigation"
            aria-label="Toggle navigation"
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
          <nav id="main-navigation" aria-label="Main navigation" className={open ? "open" : ""}>
            {navigationSections.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active === id ? "location" : undefined}
                onClick={closeMenu}
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
        <div className="header-actions">
          <QuickSearch onSelectProject={onSelectProject} />
          <button className="icon-button theme-button" type="button" aria-label="Light theme" aria-pressed={light} onClick={toggleTheme}>
            <Icon name={light ? "moon" : "sun"} size={19} />
          </button>
          <ResumeLink className="button button-secondary resume" label="Résumé">
            <span>Résumé</span> <Icon name="download" size={17} />
          </ResumeLink>
        </div>
      </div>
      <div className="scroll-progress" aria-hidden="true" />
    </header>
  );
}
