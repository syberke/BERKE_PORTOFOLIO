"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, MoveRight } from "lucide-react";
import { current, featured, profile, projectIndex } from "../../data/portfolio";
import { getMedia } from "../../data/media";
import Dialog from "../motion/Dialog";
import useRail from "../motion/useRail";
import Cover, { Frame } from "./Media";

function CasePreview({ project }) {
  const [view, inspect] = useState(0);
  const media = getMedia(project.id, true);
  if (!media.screen || media.video || media.model) {
    return <Cover project={project} detail />;
  }

  const { width, frameHeight, views } = media.screen;
  const [label, x, y, span] = views[view];
  // Keep one decoded image. Each crop uses a uniform scale from the top left.
  const frame = {
    aspectRatio: width + " / " + frameHeight,
    "--crop": `scale(${width / span}) translate(${(-100 * x) / width}%, ${(-100 * y) / media.screen.height}%)`,
  };
  return (
    <>
      <div className="case-screen" style={frame}>
        <Frame media={{ ...media, alt: media.alt + " — " + label }}>
          <span>{project.name}</span>
        </Frame>
      </div>
      <div
        className="case-views"
        role="group"
        aria-label={"Inspect " + project.name}
      >
        {views.map(([name], index) => (
          <button
            key={name}
            aria-pressed={view === index}
            onClick={() => inspect(index)}
          >
            {name}
          </button>
        ))}
      </div>
    </>
  );
}

export function CaseStudy({ project, items, close, open }) {
  const article = useRef(null);
  const next = items[(items.indexOf(project) + 1) % items.length];
  useLayoutEffect(() => {
    const panel = article.current.closest("dialog");
    if (panel.open) {
      panel.scrollTop = 0;
      article.current.focus({ preventScroll: true });
    }
  }, [project.id]);

  return (
    <Dialog title={project.name} onClose={close} variant="case">
      <article
        key={project.id}
        ref={article}
        tabIndex={-1}
        aria-label={project.name}
      >
        <CasePreview project={project} />
        <div className="case-copy">
          <p className="mono overline">
            {[project.field || "Current project", project.year]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <h2>{project.name}</h2>
          {project.intro && <p className="lead">{project.intro}</p>}
          {project.story && (
            <dl className="case-notes">
              <div>
                <dt>{project.role ? "My role" : "Interface"}</dt>
                <dd>
                  {project.role && <strong>{project.role}</strong>}
                  {project.story}
                </dd>
              </div>
              {project.tools.length > 0 && (
                <div>
                  <dt>Stack</dt>
                  <dd>{project.tools.join(" · ")}</dd>
                </div>
              )}
            </dl>
          )}
          <div className="case-next">
            {project.link && (
              <a className="text-link" href={project.link}>
                Visit project <ArrowUpRight size={17} />
              </a>
            )}
            {project.source && (
              <a className="text-link" href={project.source}>
                {project.id === "portfolio"
                  ? "Current site on GitHub"
                  : "Source on GitHub"}
                <ArrowUpRight size={17} />
              </a>
            )}
            {!project.source && !project.link && (
              <a
                className="text-link"
                href={
                  "mailto:" +
                  profile.email +
                  "?subject=" +
                  encodeURIComponent(project.name)
                }
              >
                Ask about this project <ArrowUpRight size={17} />
              </a>
            )}
            {items.length > 1 && (
              <button
                className="pill"
                onClick={() => open(next)}
                aria-label={"Next project, " + next.name}
              >
                Next project <ArrowRight />
              </button>
            )}
          </div>
        </div>
      </article>
    </Dialog>
  );
}

function Showcase({ open }) {
  const { root, navigate } = useRail();
  function moveFocus(event, index) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const buttons = root.current.querySelectorAll(".card > button");
    buttons[(index + step + buttons.length) % buttons.length].focus({
      preventScroll: true,
    });
  }
  return (
    <section
      tabIndex={-1}
      id="work"
      style={
        /** @type {import("react").CSSProperties} */ ({
          "--cards": featured.length,
        })
      }
      ref={root}
      aria-label="Selected work"
    >
      <div className="stage">
        <div className="section-head inset">
          <h2>
            Selected work<em>.</em>
          </h2>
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
        <div className="rail" role="group" aria-label="Featured projects">
          {featured.map((p, i) => {
            const action = getMedia(p.id, true).video ? "View demo" : "View";
            return (
              <article key={p.id} className="card">
                <Cover project={p} />
                <button
                  aria-label={action + " " + p.name}
                  aria-haspopup="dialog"
                  onFocus={(e) => {
                    if (!e.target.matches(":focus-visible")) return;
                    const rect = e.target.getBoundingClientRect();
                    if (rect.left < 0 || rect.right > root.current.clientWidth)
                      navigate(0, i);
                  }}
                  onKeyDown={(e) => moveFocus(e, i)}
                  onClick={() => open(p, featured)}
                >
                  <span className="view">
                    {action} <ArrowUpRight size={19} />
                  </span>
                </button>
                <div className="card-name">
                  <div>
                    <h3>{p.name}</h3>
                    <p>{[p.role, p.field].filter(Boolean).join(" · ")}</p>
                  </div>
                  <ArrowUpRight />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const filters = ["All", "Current", "Full-stack", "Backend", "Frontend"];
export default function Projects() {
  const [filter, setFilter] = useState("All");
  const [highlight, setHighlight] = useState(null);
  const [selected, setSelected] = useState(null);
  const filtered =
    filter === "All"
      ? projectIndex
      : filter === "Current"
        ? current
        : projectIndex.filter((p) => p.role.startsWith(filter));
  const preview = highlight ?? filtered[0];
  function open(project, items) {
    setSelected({ project, items });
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
            <span>Project index</span>
          </h3>
          <div className="filters" role="group" aria-label="Filter projects">
            {filters.map((f) => (
              <button
                key={f}
                aria-pressed={filter === f}
                aria-controls="project-list"
                onClick={() => {
                  setFilter(f);
                  setHighlight(null);
                }}
              >
                {f}
              </button>
            ))}
          </div>
          <span className="sr" role="status">
            {filtered.length} projects
          </span>
        </div>
        <div className="catalog">
          <div id="project-list" className="list">
            {filtered.map((p) => {
              const category = p.role.replace(" developer", "") || p.field;
              return (
                <button
                  key={p.id}
                  className="row"
                  data-selected={preview === p}
                  aria-haspopup="dialog"
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "touch") setHighlight(p);
                  }}
                  onFocus={() => setHighlight(p)}
                  onClick={() => open(p, filtered)}
                >
                  <strong>{p.name}</strong>
                  <span className="row-meta">{category}</span>
                  <span className="row-year">{p.year}</span>
                  <MoveRight />
                  <span className="row-thumb" aria-hidden="true">
                    <Cover project={p} still thumb />
                  </span>
                </button>
              );
            })}
          </div>
          {preview && (
            <button
              className="sleeve"
              tabIndex={-1}
              aria-label={"View " + preview.name + " details"}
              aria-haspopup="dialog"
              onClick={() => open(preview, filtered)}
            >
              <span className="tab-cut mono">
                Preview <ArrowUpRight size={16} />
              </span>
              <div key={preview.id} className="sleeve-frame">
                <Cover project={preview} still />
              </div>
              <div className="sleeve-bottom">
                <strong>{preview.name}</strong>
                {preview.intro && <span>{preview.intro}</span>}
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
