"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./connectedOrders.module.css";

const stages = [
  { kind: "phone", name: "Guest phone", caption: "Table 04 places the order from its QR menu.", heading: "Table 04", status: "Order received" },
  { kind: "barista", name: "Barista station", caption: "The drink and its recipe arrive together.", heading: "Espresso bar", status: "Preparing" },
  { kind: "cashier", name: "Cashier", caption: "The cashier sees the item and closes the table’s bill.", heading: "Table 04 receipt", status: "Paid · €3.50" },
] as const;

export default function ConnectedOrders({ machine }: { machine?: ReactNode }) {
  const board = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const packet = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const track = board.current;
    const line = rail.current;
    const traveler = packet.current;
    if (!track || !line || !traveler) return;
    const anchors = [...track.querySelectorAll<HTMLElement>("[data-stop]")];
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let started = false;
    let release: (() => void) | undefined;

    async function connect(track: HTMLDivElement, line: HTMLDivElement, traveler: HTMLSpanElement) {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      release = () => media.revert();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        let points: { x: number; y: number }[] = [];
        let active = -1;
        let frame = 0;

        function measure() {
          const origin = track.getBoundingClientRect();
          points = anchors.map(anchor => {
            const stop = anchor.getBoundingClientRect();
            return { x: stop.left + stop.width / 2 - origin.left - track.clientLeft, y: stop.top + stop.height / 2 - origin.top - track.clientTop };
          });
          const first = points[0];
          const last = points[points.length - 1];
          const dx = last.x - first.x;
          const dy = last.y - first.y;
          line.style.width = `${Math.hypot(dx, dy)}px`;
          line.style.transform = `translate3d(${first.x}px, ${first.y}px, 0) rotate(${Math.atan2(dy, dx)}rad)`;
        }

        function paint(progress: number) {
          if (document.hidden) return;
          const position = progress * (points.length - 1);
          const segment = Math.min(Math.floor(position), points.length - 2);
          const start = points[segment];
          const end = points[segment + 1];
          const fraction = position - segment;
          const x = start.x + (end.x - start.x) * fraction;
          const y = start.y + (end.y - start.y) * fraction;
          traveler.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
          const next = Math.round(position);
          if (next !== active) {
            active = next;
            track.dataset.station = stages[next].kind;
          }
        }

        measure();
        const trigger = ScrollTrigger.create({
          trigger: track,
          start: "top 78%",
          end: "bottom 56%",
          onUpdate: self => paint(self.progress),
          onRefresh: self => { measure(); paint(self.progress); },
        });
        const redraw = () => paint(trigger.progress);
        const resize = new ResizeObserver(() => {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => trigger.refresh());
        });
        resize.observe(track);
        document.addEventListener("visibilitychange", redraw);
        redraw();
        track.dataset.orderMotion = "true";

        return () => {
          trigger.kill();
          resize.disconnect();
          cancelAnimationFrame(frame);
          document.removeEventListener("visibilitychange", redraw);
          delete track.dataset.orderMotion;
          delete track.dataset.station;
        };
      });
    }

    const start = () => {
      if (started || preference.matches) return;
      started = true;
      void connect(track, line, traveler).catch(error => console.warn("The order journey is shown without animation.", error));
    };
    start();
    preference.addEventListener("change", start);
    return () => {
      disposed = true;
      preference.removeEventListener("change", start);
      release?.();
    };
  }, []);

  return (
    <section id="connected-orders" className={styles.chapter} aria-labelledby="connected-orders-title">
      <div className={styles.intro} data-machine={machine ? "true" : undefined}>
        <div className={styles.copy}>
          <p className="eyebrow"><span className="rule" />Connected orders</p>
          <h2 id="connected-orders-title">Every order. <em>Perfectly connected.</em></h2>
          <p>Follow a sample double espresso from the guest’s phone to the barista and cashier.</p>
        </div>
        {machine}
      </div>
      <div className={styles.board} ref={board}>
        <p className={styles.boardHeading}>Sample order journey</p>
        <div className={styles.rail} ref={rail} aria-hidden="true" />
        <span className={styles.packet} ref={packet} aria-hidden="true"><span>Table</span><strong>04</strong></span>
        <ol className={styles.stages}>
          {stages.map(({ kind, name, caption, heading, status }) => (
            <li className={styles.step} key={kind} data-kind={kind}>
              <span className={styles.stop} aria-hidden="true" data-stop />
              <div className={styles.station}>
                <div className={styles.visual}>
                  <div className={styles.device}>
                    <p>{heading}</p>
                    <strong>Double espresso</strong>
                    <span>{status}</span>
                  </div>
                </div>
                <div className={styles.description}>
                  <h3>{name}</h3>
                  <p>{caption}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
