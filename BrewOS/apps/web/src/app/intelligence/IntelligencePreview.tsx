"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import styles from "./intelligence.module.css";

const serviceDays = [
  { name: "Monday", label: "Mon", orders: 31 },
  { name: "Tuesday", label: "Tue", orders: 34 },
  { name: "Wednesday", label: "Wed", orders: 41 },
  { name: "Thursday", label: "Thu", orders: 39 },
  { name: "Friday", label: "Fri", orders: 48 },
  { name: "Saturday", label: "Sat", orders: 61 },
  { name: "Sunday", label: "Sun", orders: 66 },
] as const;

const totalOrders = serviceDays.reduce((sum, day) => sum + day.orders, 0);
const stockKg = 2.4;
const espressoDoseKg = 0.018;
const dailyUseKg = totalOrders * espressoDoseKg / serviceDays.length;
const serviceDaysLeft = stockKg / dailyUseKg;

const chartLeft = 30;
const chartRight = 415;
const chartBottom = 178;
const chartWidth = chartRight - chartLeft;
const plotY = (orders: number) => chartBottom - orders * 2.35;
const columnX = (index: number) => chartLeft + (index + 0.5) * chartWidth / serviceDays.length;

function createBeanTargets() {
  let seed = 22171;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  return serviceDays.flatMap((day, column) => {
    const count = Math.ceil(day.orders / 4);
    return Array.from({ length: count }, (_, index) => {
      const angle = random() * Math.PI * 2;
      const spread = Math.sqrt(random());
      return {
        x: 217 + Math.cos(angle) * (40 + spread * 130),
        y: 93 + Math.sin(angle) * (20 + spread * 56),
        turn: random() * 156 - 78,
        size: 0.36 + random() * 0.45,
        delay: random() * 0.17,
        targetX: columnX(column) + (index % 3 - 1) * 7.3,
        targetY: plotY(day.orders * (index + 0.5) / count),
      };
    });
  });
}

const beanTargets = createBeanTargets();

function ease(progress: number, start: number, end: number) {
  const t = Math.min(1, Math.max(0, (progress - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function mix(start: number, end: number, progress: number) {
  return start + (end - start) * progress;
}

function beanTransform(bean: typeof beanTargets[number], progress: number) {
  const flight = ease(progress, bean.delay, 0.68 + bean.delay);
  const x = mix(bean.x, bean.targetX, flight);
  const y = mix(bean.y, bean.targetY, flight) - Math.sin(flight * Math.PI) * 13;
  const width = mix(bean.size, 0.34, flight);
  const height = mix(bean.size, 0.225, flight);
  return `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(bean.turn * (1 - flight)).toFixed(2)}) scale(${width.toFixed(3)} ${height.toFixed(3)})`;
}

export default function IntelligencePreview() {
  const root = useRef<HTMLElement>(null);
  const chart = useRef<HTMLElement>(null);
  const insight = useRef<HTMLDivElement>(null);
  const mask = useRef<SVGPathElement>(null);
  const glint = useRef<SVGPathElement>(null);
  const id = useId();
  const barPaint = `${id}-bars`;
  const beanPaint = `${id}-bean-paint`;
  const beanGlyph = `${id}-bean`;
  const insightMask = `${id}-insight-mask`;

  useEffect(() => {
    const section = root.current;
    const plot = chart.current;
    const panel = insight.current;
    const clip = mask.current;
    const edge = glint.current;
    if (!section || !plot || !panel || !clip || !edge) return;

    const beans = Array.from(plot.querySelectorAll<SVGGElement>("[data-bean]"));
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let stopped = false;
    let started = false;
    let reachedSection = typeof IntersectionObserver === "undefined";
    let media: ReturnType<typeof import("gsap").gsap.matchMedia> | undefined;
    let observer: IntersectionObserver | undefined;

    function drawChart(progress: number) {
      if (!plot) return;
      beans.forEach((bean, index) => bean.setAttribute("transform", beanTransform(beanTargets[index], progress)));
      plot.style.setProperty("--bar-amount", ease(progress, 0.42, 0.94).toFixed(3));
      plot.style.setProperty("--bean-seam", (1 - ease(progress, 0.2, 0.64)).toFixed(3));
    }

    function drawInsight(progress: number) {
      if (!clip || !edge) return;
      const reveal = ease(progress, 0.15, 0.93);
      const front = mix(-0.11, 1.13, reveal);
      const wave = Math.sin(reveal * Math.PI) * 0.145;
      const boundary = [
        `C ${front + wave * 0.9} .10 ${front + wave} .21 ${front + wave * 0.62} .32`,
        `C ${front + wave * 0.22} .48 ${front - wave} .55 ${front - wave * 0.55} .72`,
        `C ${front - wave * 0.21} .80 ${front + wave * 0.45} .91 ${front + wave * 0.17} 1`,
      ].join(" ");
      clip.setAttribute("d", `M -1 0 H ${front} ${boundary} H -1 Z`);
      edge.setAttribute("d", `M ${front} 0 ${boundary}`);
      edge.style.opacity = Math.sin(reveal * Math.PI).toFixed(3);
    }

    const start = () => {
      if (started || !reachedSection || preference.matches) return;
      started = true;
      observer?.disconnect();
      void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
        if (stopped) return;
        gsap.registerPlugin(ScrollTrigger);
        media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
          const sales = ScrollTrigger.create({
            trigger: plot,
            start: "top 96%",
            end: "bottom 55%",
            onRefresh: event => drawChart(event.progress),
            onUpdate: event => drawChart(event.progress),
          });
          const reveal = ScrollTrigger.create({
            trigger: panel,
            start: "top 92%",
            end: "top 12%",
            onRefresh: event => drawInsight(event.progress),
            onUpdate: event => drawInsight(event.progress),
          });
          drawChart(sales.progress);
          drawInsight(reveal.progress);
          section.dataset.motion = "active";
          return () => {
            sales.kill();
            reveal.kill();
            delete section.dataset.motion;
            plot.style.removeProperty("--bar-amount");
            plot.style.removeProperty("--bean-seam");
          };
        });
      }).catch((error: unknown) => {
        if (process.env.NODE_ENV === "development") console.warn("Intelligence motion could not initialize.", error);
        media?.revert();
        delete section.dataset.motion;
      });
    };

    if (reachedSection) {
      start();
    } else {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          reachedSection = true;
          observer?.disconnect();
          start();
        }
      }, { rootMargin: "350px 0px" });
      observer.observe(section);
    }
    preference.addEventListener("change", start);

    return () => {
      stopped = true;
      observer?.disconnect();
      preference.removeEventListener("change", start);
      media?.revert();
    };
  }, []);

  return (
    <section ref={root} className={styles.chapter} id="intelligence" aria-labelledby="intelligence-title">
      <div className={styles.inner}>
        <header className={styles.heading}>
          <p className="eyebrow"><span className="rule" aria-hidden="true" />Intelligence behind the brew</p>
          <h2 id="intelligence-title">Your business.<br /><em>One step ahead.</em></h2>
          <p className={styles.lead}>See which drinks are selling and how long the beans on hand could last.</p>
        </header>

        <div className={styles.workbench}>
          <figure ref={chart} className={styles.chart} aria-labelledby="espresso-sales-title">
            <figcaption className={styles.chartHeader}>
              <span className={styles.chartCaption}>
                <span id="espresso-sales-title">Espresso orders</span>
                <small>Sample sales · 7 service days</small>
              </span>
              <span className={styles.total}><strong>{totalOrders}</strong><span>orders</span></span>
            </figcaption>
            <svg className={styles.plot} viewBox="0 0 420 185" aria-hidden="true" focusable="false">
              <defs>
                <linearGradient id={barPaint} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#e4b77e" />
                  <stop offset="100%" stopColor="#855338" />
                </linearGradient>
                <linearGradient id={beanPaint} x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0%" stopColor="#c78c59" />
                  <stop offset="58%" stopColor="#915739" />
                  <stop offset="100%" stopColor="#5a3425" />
                </linearGradient>
                <g id={beanGlyph}>
                  <path d="M -.4 -9.7 C 4.4 -10.1 7.2 -5.2 6.7 .3 C 6 6.4 2.8 10 -1.9 9.3 C -6.2 8.7 -7.8 3.4 -6.6 -2 C -5.8 -5.8 -3.8 -9.2 -.4 -9.7 Z" />
                </g>
              </defs>
              {[0, 20, 40, 60].map(value => (
                <g key={value} className={styles.gridline}>
                  <text x="1" y={plotY(value) + 3}>{value}</text>
                  <path d={`M ${chartLeft} ${plotY(value)} H ${chartRight}`} />
                </g>
              ))}
              <g className={styles.bars} fill={`url(#${barPaint})`}>
                {serviceDays.map((day, index) => <rect key={day.name} x={columnX(index) - 17} y={plotY(day.orders)} width="34" height={chartBottom - plotY(day.orders)} rx="3" />)}
              </g>
              <g className={styles.beans}>
                {beanTargets.map((bean, index) => (
                  <g key={index} data-bean="" transform={beanTransform(bean, 0)}>
                    <use href={`#${beanGlyph}`} className={styles.beanBody} fill={`url(#${beanPaint})`} />
                    <path className={styles.beanSeam} d="M 1.4 -8.1 C -2.5 -5.8 2.2 -1.5 -.8 1.4 C -2.8 3.4 -.7 5.8 -2.5 7.7" />
                  </g>
                ))}
              </g>
            </svg>
            <dl className={styles.dayValues} aria-label="Espresso orders by day">
              {serviceDays.map(day => (
                <div key={day.name}><dt><span aria-hidden="true">{day.label}</span><span className="sr-only">{day.name}</span></dt><dd>{day.orders}</dd></div>
              ))}
            </dl>
          </figure>

          <div ref={insight} className={styles.insight}>
            <svg className={styles.liquidEdge} viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <defs><clipPath id={insightMask} clipPathUnits="objectBoundingBox"><path ref={mask} d="M 0 0 H 1 V 1 H 0 Z" /></clipPath></defs>
              <path ref={glint} className={styles.glint} vectorEffect="non-scaling-stroke" />
            </svg>
            <article className={styles.note} style={{ "--insight-clip": `url("#${insightMask}")` } as CSSProperties} aria-labelledby="espresso-insight-title">
              <div className={styles.noteHeader}><span>Copilot preview</span><span>Sample insight</span></div>
              <h3 id="espresso-insight-title">About {serviceDaysLeft.toFixed(1)} days of espresso beans left.</h3>
              <p className={styles.recommendation}>Check the open bag and confirm your supplier’s lead time before the next rush.</p>
              <dl className={styles.stock}>
                <div><dt>Beans on hand</dt><dd>{stockKg.toFixed(1)} kg</dd></div>
                <div><dt>Average use</dt><dd>{dailyUseKg.toFixed(2)} kg/day</dd></div>
              </dl>
              <p className={styles.source}>Based on the sample sales above and an 18 g dose per order.</p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
