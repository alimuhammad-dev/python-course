import { useEffect, useRef, useState } from "react";
import useActiveSection from "../useActiveSection.js";
import ResumeLink from "./ResumeLink.jsx";

const sections = ["Work", "About", "Journey", "Contact"];

export default function Header() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
  const [light, setLight] = useState(
    document.documentElement.dataset.theme === "light",
  );
  const menu = useRef(null);

  useEffect(() => {
    if (!open) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === 0) setOpen(false);
    });
    observer.observe(menu.current);
    return () => observer.disconnect();
  }, [open]);

  function handleKeyDown(event) {
    if (open && event.key === "Escape") {
      setOpen(false);
      menu.current.focus();
    }
  }

  function toggleTheme() {
    const theme = light ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    setLight(!light);
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // The selected theme still applies when storage is unavailable.
    }
  }

  return (
    <header className="shell nav flex items-center justify-between">
      <a className="brand" href="#home" onClick={() => setOpen(false)}>
        as<span>.</span>
        <small> / ENGINEERING</small>
      </a>
      <div
        className="navigation"
        onKeyDown={handleKeyDown}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setOpen(false);
        }}
      >
        <button
          ref={menu}
          id="menu"
          aria-expanded={open}
          aria-controls="nav"
          aria-label="Toggle navigation"
          onClick={() => setOpen(!open)}
        >
          <span aria-hidden="true">{"\u2630"}</span>
        </button>
        <nav
          id="nav"
          aria-label="Main navigation"
          className={open ? "open" : ""}
        >
          {sections.map((label) => {
            const id = label.toLowerCase();
            return (
              <a
                key={id}
                href={"#" + id}
                aria-current={active === id ? "location" : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </a>
            );
          })}
        </nav>
      </div>
      <div className="nav-actions flex items-center">
        <button
          id="theme"
          aria-label="Light theme"
          aria-pressed={light}
          onClick={toggleTheme}
        >
          ◐
        </button>
        <ResumeLink className="outline resume">
          Résumé ↗
        </ResumeLink>
      </div>
    </header>
  );
}
