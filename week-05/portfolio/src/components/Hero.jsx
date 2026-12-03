import { profile } from "../data.js";
export default function Hero() {
  return (
    <section id="home" className="hero">
      <div className="hero-copy">
        <p className="eyebrow">
          <i></i> SOFTWARE ENGINEER / PAKISTAN
        </p>
        <h1>
          Engineering
          <br />
          with <em>purpose.</em>
        </h1>
        <p className="intro">
          I'm <strong>Ali Muhammad Saeed</strong> — a software engineering
          graduate building thoughtful interfaces, reliable APIs and the
          foundation for intelligent applications.
        </p>
        <div className="actions">
          <a className="primary" href="#work">
            Explore my work <span>↘</span>
          </a>
          <a
            className="textlink"
            href={profile.github}
            target="_blank"
            rel="noopener"
          >
            GitHub ↗
          </a>
        </div>
      </div>
      <div
        className="hero-art"
        aria-label="Illustration of engineering disciplines"
      >
        <div className="art-top">
          <span>AMS / 2026</span>
          <span>FIG. 01</span>
        </div>
        <svg
          viewBox="0 0 400 320"
          role="img"
          aria-label="Abstract interconnected frontend, backend and AI layers"
        >
          <defs>
            <pattern
              id="dots"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="1" cy="1" r=".7" fill="currentColor" opacity=".25" />
            </pattern>
          </defs>
          <rect width="400" height="320" fill="url(#dots)" />
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <path
              opacity=".4"
              d="M200 10V305 M25 160H375 M70 48L330 272 M330 48L70 272"
            />
            <circle cx="200" cy="160" r="120" opacity=".3" />
            <circle cx="200" cy="160" r="145" opacity=".2" />
            <path
              d="M55 185L200 110 345 185 200 260Z M55 145L200 70 345 145 200 220Z M55 105L200 30 345 105 200 180Z"
              fill="var(--surface)"
            />
            <path
              stroke="var(--accent)"
              strokeWidth="2"
              d="M55 105L200 30 345 105 200 180Z M200 180V260 M55 105V185 M345 105V185"
            />
            <path
              opacity=".65"
              d="M127 67L272 142 M127 142L272 67 M127 182L272 107"
            />
          </g>
          <g fill="var(--accent)">
            <circle cx="200" cy="30" r="4" />
            <circle cx="55" cy="105" r="4" />
            <circle cx="345" cy="105" r="4" />
            <circle cx="200" cy="260" r="4" />
          </g>
          <g fontSize="11" fontFamily="monospace" fill="currentColor">
            <text x="15" y="95">
              01 / UI
            </text>
            <text x="280" y="210">
              02 / API
            </text>
            <text x="215" y="282">
              03 / AI
            </text>
          </g>
        </svg>
        <div className="art-bottom">
          <span>BUILD / CONNECT / EVOLVE</span>
          <span>●</span>
        </div>
      </div>
      <div className="hero-strip">
        <span>01 / FRONTEND</span>
        <span>02 / BACKEND</span>
        <span>
          03 / AI ENGINEERING <small>IN PROGRESS</small>
        </span>
      </div>
    </section>
  );
}
