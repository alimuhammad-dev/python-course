import { useLayoutEffect, useState } from "react";
import About from "./components/About.jsx";
import Contact from "./components/Contact.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Icon from "./components/Icon.jsx";
import Journey from "./components/Journey.jsx";
import ProjectDialog from "./components/ProjectDialog.jsx";
import Work from "./components/Work.jsx";

export default function App() {
  const [selectedProject, setSelectedProject] = useState(null);

  useLayoutEffect(() => {
    // The browser may resolve the fragment before React mounts its target.
    const id = window.location.hash.slice(1);
    if (id && window.scrollY === 0) {
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    }
  }, []);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header onSelectProject={setSelectedProject} />
      <main id="main" className="shell" tabIndex={-1}>
        <Hero />
        <Work onSelectProject={setSelectedProject} />
        <About />
        <Journey />
        <Contact />
      </main>
      <footer className="shell footer">
        <span>© {new Date().getFullYear()} Ali Muhammad Saeed</span>
        <a href="#home">Back to top <Icon name="arrowUp" size={16} /></a>
      </footer>
      {selectedProject && (
        <ProjectDialog project={selectedProject} onClose={() => setSelectedProject(null)} />
      )}
    </>
  );
}
