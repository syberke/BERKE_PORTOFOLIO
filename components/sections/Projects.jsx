"use client";
import { useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, MoveRight } from "lucide-react";
import { flushSync } from "react-dom";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { archive, current, profile } from "../../data/portfolio";
import Dialog from "../motion/Dialog";
import useRail from "../motion/useRail";
import Cover from "./Media";

const all = [...current, ...archive];
const pad = (i) => String(i + 1).padStart(2, "0");

function CaseStudy({ project, items, close, open }) {
  const reduce = useReducedMotion();
  const next = items[(items.indexOf(project) + 1) % items.length];
  const [playing, setPlaying] = useState(true);
  return (
    <Dialog title={project.name} onClose={close} variant="case">
      <AnimatePresence mode="wait" initial={false}>
        <motion.article
          key={project.id}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
        >
          <Cover project={project} detail still={!playing} />
          <div className="case-copy">
            <p className="mono overline">
              {project.field || "Current project"}{" "}
              {project.year && " / " + project.year}
            </p>
            <h2>{project.name}</h2>
            {project.role && <p className="role">{project.role}</p>}
            {project.intro && <p className="lead">{project.intro}</p>}
            {project.story && <p>{project.story}</p>}
            {project.tools.length > 0 && (
              <ul className="tags" aria-label="Technology">
                {project.tools.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            )}
            {project.id === "kajian" && (
              <button
                className="text-link"
                onClick={() => setPlaying((v) => !v)}
              >
                {playing ? "View cover" : "Watch preview"}
              </button>
            )}
            <div className="case-next">
              <a
                className="text-link"
                href={
                  project.link ||
                  "mailto:" +
                    profile.email +
                    "?subject=" +
                    encodeURIComponent(project.name)
                }
              >
                {project.link ? "Visit project" : "Ask about this project"}{" "}
                <ArrowUpRight size={17} />
              </a>
              {items.length > 1 && (
                <button
                  className="pill"
                  onClick={(e) => {
                    e.currentTarget.closest("dialog").scrollTop = 0;
                    open(next);
                    setPlaying(true);
                  }}
                >
                  Next project <ArrowRight />
                </button>
              )}
            </div>
          </div>
        </motion.article>
      </AnimatePresence>
    </Dialog>
  );
}

function Showcase({ open }) {
  const { root, navigate } = useRail();
  return (
    <section id="work" ref={root} aria-label="Selected work">
      <div className="stage">
        <div className="section-head inset">
          <div>
            <span className="mono overline">
              <i />
              01 / Current projects
            </span>
            <h2>
              Selected work<em>.</em>
            </h2>
          </div>
          <div className="arrows">
            <button
              className="circle"
              onClick={() => navigate(-1)}
              aria-label="Previous project"
            >
              <ArrowLeft />
            </button>
            <button
              className="circle"
              onClick={() => navigate(1)}
              aria-label="Next project"
            >
              <ArrowRight />
            </button>
          </div>
        </div>
        <div className="rail" role="group" aria-label="Current projects">
          {current.map((p, i) => (
            <article key={p.id} className="card">
              <Cover project={p} />
              <button
                aria-label={"View " + p.name}
                onFocus={(e) => {
                  if (e.target.matches(":focus-visible")) navigate(0, i);
                }}
                onClick={() => open(p, current)}
              >
                <span className="view">
                  View <ArrowUpRight size={19} />
                </span>
              </button>
              <div className="card-name">
                <span className="mono">{pad(i)} /</span>
                <h3>{p.name}</h3>
                <ArrowUpRight />
              </div>
            </article>
          ))}
        </div>
        <div className="line inset">
          <i />
        </div>
      </div>
    </section>
  );
}

const filters = ["All", "Current", "Full-stack", "Backend", "Frontend"];
export default function Projects() {
  const [filter, setFilter] = useState("All");
  const [highlight, setHighlight] = useState(all[0]);
  const [selected, setSelected] = useState(null);
  const list = useRef(null);
  const reduce = useReducedMotion();
  const filtered =
    filter === "All"
      ? all
      : filter === "Current"
        ? current
        : all.filter((p) => p.role.startsWith(filter));
  const preview = filtered.includes(highlight) ? highlight : filtered[0];
  function open(project, items) {
    setSelected({ project, items });
  }
  function choose(category) {
    if (category === filter) return;
    const state = reduce ? null : Flip.getState(list.current.children);
    flushSync(() => {
      setFilter(category);
      setHighlight(null);
    });
    if (state)
      Flip.from(state, {
        duration: 0.48,
        ease: "power3.out",
        onEnter: (els) =>
          els.forEach((el) =>
            el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 }),
          ),
      });
    ScrollTrigger.refresh();
  }
  return (
    <>
      <Showcase open={open} />
      <section
        id="index"
        className="index inset section"
        aria-label="Project index"
      >
        <div className="index-head">
          <h3>
            <span>Project index</span>{" "}
            <sup aria-live="polite">
              {String(filtered.length).padStart(2, "0")}
            </sup>
          </h3>
          <div className="filters" role="group" aria-label="Filter projects">
            {filters.map((f) => (
              <button
                key={f}
                aria-pressed={filter === f}
                onClick={() => choose(f)}
              >
                {filter === f && (
                  <motion.span
                    layoutId="filter-pill"
                    transition={{ duration: reduce ? 0 : 0.28 }}
                  />
                )}
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="catalog">
          <div className="list" ref={list}>
            {filtered.map((p) => (
              <button
                key={p.id}
                className="row"
                data-selected={preview === p}
                onPointerEnter={() => setHighlight(p)}
                onFocus={() => setHighlight(p)}
                onClick={() => open(p, filtered)}
              >
                <span className="mono">{pad(all.indexOf(p))}</span>
                <strong>{p.name}</strong>
                <span className="row-meta">
                  {p.role.replace(" developer", "") || "Current"}
                </span>
                <time>{p.year || "—"}</time>
                <MoveRight />
                <span className="row-thumb" aria-hidden="true">
                  <Cover project={p} still />
                </span>
              </button>
            ))}
          </div>
          {preview && (
            <button
              className="sleeve"
              tabIndex={-1}
              aria-label={"View " + preview.name + " details"}
              onClick={() => open(preview, filtered)}
            >
              <div className="sleeve-top mono">
                <span>
                  File {pad(all.indexOf(preview))} / {all.length}
                </span>
                <ArrowUpRight size={20} />
              </div>
              <motion.div
                key={preview.id}
                className="sleeve-frame"
                initial={
                  reduce
                    ? false
                    : { clipPath: "inset(0 0 16% 0)", opacity: 0.45, y: 8 }
                }
                animate={{ clipPath: "inset(0 0 0% 0)", opacity: 1, y: 0 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              >
                <Cover project={preview} still />
              </motion.div>
              <div className="sleeve-bottom">
                <strong>{preview.name}</strong>
                <span>
                  {preview.tools.join(" · ") ||
                    preview.field ||
                    "Current project"}
                </span>
              </div>
            </button>
          )}
        </div>
      </section>
      {selected && (
        <CaseStudy
          {...selected}
          close={() => setSelected(null)}
          open={(p) => open(p, selected.items)}
        />
      )}
    </>
  );
}
