import { useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Work from "./components/Work.jsx";
import About from "./components/About.jsx";
import Journey from "./components/Journey.jsx";
import Contact from "./components/Contact.jsx";
import "./tailwind.css";
import "./style.css";

function Portfolio() {
  useLayoutEffect(() => {
    // The browser can resolve the initial fragment before React has mounted its target.
    const id = window.location.hash.slice(1);
    if (id && window.scrollY === 0) {
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    }
  }, []);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" className="shell">
        <Hero />
        <Work />
        <About />
        <Journey />
        <Contact />
      </main>
      <footer className="shell footer">
        <span>© {new Date().getFullYear()} Ali Muhammad Saeed</span>
        <span>Designed with intent.</span>
        <a href="#home">Back to top ↑</a>
      </footer>
    </>
  );
}

createRoot(document.getElementById("root")).render(<Portfolio />);
