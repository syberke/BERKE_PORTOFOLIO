"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { FiPlus, FiMaximize2, FiZoomIn, FiZoomOut } from "react-icons/fi";
import { archive, featured } from "@/app/portfolio-data";
import { media } from "@/app/portfolio-media";
import Dialog from "./Dialog";
import Cover from "./Cover";

const screens = {
  mizan: [
    { title: "Wallet", src: media.mizan, width: 760, height: 1692 },
    { title: "Community", src: media.community, width: 760, height: 1692 },
  ],
  ptc: [{ title: "Event analytics", src: media.ptc, width: 1470, height: 970 }],
};

function ProjectArt({ project }) {
  const [screen, setScreen] = useState(null);
  const [zoom, setZoom] = useState(false);
  const views = screens[project.id];
  if (!views) return <Cover project={project} />;
  function show(view) {
    setZoom(false);
    setScreen(view);
  }
  return (
    <>
      <button className="expand-art" onClick={() => show(views[0])} aria-haspopup="dialog">
        <span aria-hidden="true"><Cover project={project} /></span>
        <span className="expand-label"><FiMaximize2 />{views.length > 1 ? "View screens" : "View dashboard"}</span>
      </button>
      {screen && (
        <Dialog variant="viewer" title={project.name + " preview"} onClose={() => show(null)}>
          <div className="viewer-tools">
            {views.length > 1 ? views.map(view =>
              <button key={view.title} aria-pressed={screen === view} onClick={() => show(view)}>
                {view.title}
              </button>
            ) : <strong>{screen.title}</strong>}
            <button aria-label={zoom ? "Zoom out" : "Zoom in"} onClick={() => setZoom(!zoom)}>
              {zoom ? <FiZoomOut /> : <FiZoomIn />}
            </button>
          </div>
          <div className="viewer-scroll" key={screen.src} data-zoom={zoom}>
            <Image src={screen.src} alt={project.name + " " + screen.title + " with demo data"}
              width={screen.width} height={screen.height} unoptimized />
          </div>
        </Dialog>
      )}
    </>
  );
}

function Brief({ project, close, next }) {
  const body = useRef(null);
  const reduce = useReducedMotion();
  return (
    <Dialog title={project.name} variant="brief" onClose={close}>
      <div className="brief-scroll" ref={body}>
        <motion.article key={project.id} initial={reduce ? false : {opacity: .3}} animate={{opacity: 1}}>
          {project.video ? (
            <video aria-label="Silent demonstration of recording and reviewing a recitation" src={project.video} muted playsInline controls autoPlay={!reduce} />
          ) : featured.includes(project) && <ProjectArt project={project} />}
          <div className="brief-content">
            <p className="meta"><span>{project.role}</span><span>{project.year}</span></p>
            <h2>{project.name}</h2>
            <p className="intro">{project.intro}</p>
            <p>{project.story}</p>
            {project.detail && <p>{project.detail}</p>}
            <ul className="stack">{project.tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
            <div className="brief-actions">
              {project.repo && <a href={project.repo} target="_blank" rel="noopener noreferrer">View on GitHub</a>}
              <button className="pill" onClick={() => { body.current.scrollTop = 0; next(); }}>Next project</button>
            </div>
          </div>
        </motion.article>
      </div>
    </Dialog>
  );
}

export default function ProjectExplorer() {
  const [selection, setSelection] = useState(null);
  const [filter, setFilter] = useState("All");
  const [view, setView] = useState("Highlights");
  const projects = view === "Highlights" ? featured : [...featured, ...archive].filter(item =>
    filter === "All" || item.type.toLowerCase().includes(filter.toLowerCase())
  );
  const reduce = useReducedMotion();

  return (
    <section className="wrap section" id="projects">
      <div className="work-heading">
        <h2 data-enter>Selected work</h2>
        <div className="switch" aria-label="Work view" role="group">
          {["Highlights", "Index"].map(item => (
            <button key={item} aria-pressed={view === item}
              onClick={() => { setFilter("All"); setView(item); }}>
              {view === item && <motion.span layoutId="selected-view" transition={{ duration: reduce ? 0 : .28 }} />}
              <span>{item}</span>
            </button>
          ))}
        </div>
      </div>
      {view === "Highlights" ? (
        <div className="gallery">
          {projects.map(project => (
            <button key={project.id} className="project" data-enter aria-haspopup="dialog" onClick={() => setSelection(project)}>
              <span aria-hidden="true"><Cover project={project} /></span>
              <span className="project-caption">
                <span><strong>{project.name}</strong><span className="muted">{project.field}</span></span>
                <span className="plus"><FiPlus /></span>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="index-list">
          <div className="filters" aria-label="Filter projects" role="group">
            {["All", "Web", "Mobile"].map(item => (
              <button key={item} onClick={() => setFilter(item)} aria-pressed={filter === item}>{item}</button>
            ))}
          </div>
          {projects.map((project, i) => (
            <motion.button className="index-row" key={project.id}
              initial={reduce ? false : {opacity: 0, y: 7}} animate={{opacity: 1, y: 0}}
              transition={{delay: i * .025}} onClick={() => setSelection(project)}>
              <strong>{project.name}</strong><span>{project.field}</span><span>{project.year}</span><FiPlus />
            </motion.button>
          ))}
        </div>
      )}
      <div className="center">
        <button className="pill" onClick={() => {
          setView(view === "Highlights" ? "Index" : "Highlights");
          setFilter("All");
          document.getElementById("projects").scrollIntoView();
        }}>
          {view === "Highlights" ? `View all ${featured.length + archive.length} projects` : "Back to highlights"}
        </button>
      </div>
      {selection && <Brief project={selection} close={() => setSelection(null)}
        next={() => setSelection(projects[(projects.indexOf(selection) + 1) % projects.length])} />}
    </section>
  );
}
