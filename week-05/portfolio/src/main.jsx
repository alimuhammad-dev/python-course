import { MotionConfig } from "motion/react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles/fonts.css";
import "./styles/base.css";
import "./styles/home.css";
import "./styles/engineering-stack.css";
import "./styles/quick-search.css";
import "./styles/work.css";
import "./styles/project-previews.css";
import "./styles/sections.css";

createRoot(document.getElementById("root")).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
);
