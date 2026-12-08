import { useState } from "react";
import {
  Braces, CodeXml, Database, Monitor, Play, Smartphone, Sparkles, Terminal,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { modules, projects } from "../data.js";

const categories = ["Frontend", "Backend", "Full-Stack"];
const projectCounts = Object.fromEntries(
  categories.map((category) => [
    category, projects.filter((project) => project.category === category).length,
  ]),
);
const completedModules = modules.filter((module) => module.status === "Completed").length;

const deviceOptions = [
  { id: "desktop", label: "Desktop", icon: Monitor },
  { id: "mobile", label: "Mobile", icon: Smartphone },
];

function SegmentedControl({ label, value, options, onSelect }) {
  return (
    <div className="lab-segmented" role="group" aria-label={label}>
      {options.map(({ id, label: optionLabel, icon: Icon }) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onSelect(id)}>
          {Icon && <Icon size={15} aria-hidden="true" />}
          {optionLabel}
        </button>
      ))}
    </div>
  );
}

function InterfaceDemo() {
  const [device, setDevice] = useState("desktop");

  return (
    <>
      <div className="lab-toolbar">
        <span className="lab-label">Viewport</span>
        <SegmentedControl
          label="Preview viewport" value={device} options={deviceOptions} onSelect={setDevice}
        />
      </div>
      <div className="lab-stage">
        <div className="lab-preview-browser" data-viewport={device}>
          <div className="lab-browser-bar">
            <span className="lab-window-dots" aria-hidden="true"><i /><i /><i /></span>
            <span>portfolio / overview</span>
          </div>
          <div className="lab-preview-content">
            <div className="lab-preview-projects">
              {categories.map((category) => (
                <div key={category} className="lab-preview-metric">
                  <span>{category} projects</span>
                  <strong>{projectCounts[category]}</strong>
                </div>
              ))}
            </div>
            <div className="lab-preview-training">
              <span>Training modules</span>
              <progress value={completedModules} max={modules.length} aria-label="Training modules completed" />
              <strong>{completedModules}/{modules.length}</strong>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const endpoints = {
  "/projects": () => ({ total: projects.length, projects: projectCounts }),
  "/training": () => ({ completed: completedModules, total: modules.length, inProgress: modules.length - completedModules }),
};

function ApiDemo() {
  const [endpoint, setEndpoint] = useState("/projects");
  const [result, setResult] = useState(null);

  function runRequest(event) {
    event.preventDefault();
    setResult(endpoints[endpoint]());
  }

  return (
    <>
      <form className="lab-toolbar lab-request" onSubmit={runRequest}>
        <span className="lab-label">GET</span>
        <select
          aria-label="Demo endpoint"
          value={endpoint}
          onChange={(event) => {
            setEndpoint(event.target.value);
            setResult(null);
          }}
        >
          {Object.keys(endpoints).map((path) => <option key={path}>{path}</option>)}
        </select>
        <button type="submit">
          <Play size={14} aria-hidden="true" /> Run
        </button>
      </form>
      <div className="lab-stage">
        <div className="lab-output" aria-live="polite">
          <div className="lab-console-bar">
            <span><Braces size={15} aria-hidden="true" /> JSON response</span>
            {result && <span className="lab-response-code">200 OK</span>}
          </div>
          {result
            ? <pre><code>{JSON.stringify(result, null, 2)}</code></pre>
            : <p>Run the request to inspect the local JSON response.</p>}
        </div>
      </div>
    </>
  );
}

const briefOptions = [
  { id: "portfolio", label: "Portfolio" },
  { id: "training", label: "Training" },
];

function BriefDemo() {
  const [brief, setBrief] = useState("portfolio");

  return (
    <>
      <div className="lab-toolbar">
        <span className="lab-label">Summarize</span>
        <SegmentedControl label="Summary topic" value={brief} options={briefOptions} onSelect={setBrief} />
      </div>
      <div className="lab-stage">
        <div className="lab-output lab-brief" aria-live="polite">
          <div className="lab-console-bar">
            <span><Sparkles size={15} aria-hidden="true" /> Project brief</span>
            <span className="lab-brief-type">Rule-based</span>
          </div>
          {brief === "portfolio" ? (
            <p>
              The portfolio includes {projectCounts.Frontend} frontend, {projectCounts.Backend} backend and
              {" "}{projectCounts["Full-Stack"]} full-stack projects, including systems for restaurant ordering and inventory.
            </p>
          ) : (
            <p>
              {completedModules} of {modules.length} training modules are complete.
              The current focus is database-backed APIs using PostgreSQL, Docker, and SQLModel.
            </p>
          )}
        </div>
      </div>
    </>
  );
}

const layers = [
  {
    id: "frontend",
    label: "Frontend",
    icon: CodeXml,
    Demo: InterfaceDemo,
    detail: "Responsive interfaces with React and JavaScript.",
  },
  {
    id: "backend",
    label: "Backend",
    icon: Database,
    Demo: ApiDemo,
    detail: "Database-backed APIs with FastAPI and PostgreSQL.",
  },
  {
    id: "ai",
    label: "AI",
    icon: Sparkles,
    Demo: BriefDemo,
    detail: "Currently training in AI integrations and workflows.",
  },
];

export default function EngineeringStack() {
  const [layer, setLayer] = useState(layers[0]);
  const reducedMotion = useReducedMotion();
  const Demo = layer.Demo;

  return (
    <aside className="engineering-lab" data-layer={layer.id} aria-labelledby="engineering-lab-title">
      <div className="lab-header">
        <h2 id="engineering-lab-title"><Terminal size={17} aria-hidden="true" /> Engineering lab</h2>
        <span className="lab-status">Local demo</span>
      </div>
      <div className="lab-focus" role="group" aria-label="Explore engineering focus">
        {layers.map((item) => {
          const LayerIcon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={`${item.label} focus`}
              aria-pressed={item === layer}
              onClick={() => setLayer(item)}
            >
              <LayerIcon size={18} aria-hidden="true" /> {item.label}
            </button>
          );
        })}
      </div>
      <motion.div
        className="lab-demo"
        key={layer.id}
        initial={reducedMotion ? false : { opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.2, ease: "easeOut" }}
      >
        <Demo />
      </motion.div>
      <p className="lab-detail" aria-live="polite">{layer.detail}</p>
    </aside>
  );
}
