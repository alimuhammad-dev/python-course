import { useEffect, useState } from "react";

export default function useActiveSection() {
  const [active, setActive] = useState("home");

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll("main > section[id]"),
    );
    const root = document.documentElement;
    let frame;

    function update() {
      frame = undefined;
      // Use the same reading position as native fragment navigation.
      const offset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      const atEnd =
        Math.ceil(window.scrollY + root.clientHeight) >= root.scrollHeight;
      const current = atEnd
        ? sections.at(-1)
        : sections.findLast(
            (section) => section.getBoundingClientRect().top <= offset + 1,
          );
      setActive(current?.id ?? "home");
    }

    function scheduleUpdate() {
      if (frame === undefined) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(scheduleUpdate);
    sections.forEach((section) => observer.observe(section));
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    update();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      cancelAnimationFrame(frame);
    };
  }, []);

  return active;
}
