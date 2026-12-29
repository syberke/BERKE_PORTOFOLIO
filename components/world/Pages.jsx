import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  Mail,
  MapPinned,
  TrainFront,
  X,
} from "lucide-react";
import {
  profile,
  skills,
  current,
  archive,
  experience,
  certificates,
  awards,
} from "../../data/portfolio";
import { stops } from "./walk.mjs";

function Out({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={17} />
    </a>
  );
}
function About() {
  return (
    <>
      <h3>{profile.name}</h3>
      <p>
        I’m a full-stack developer based in {profile.location}. I study
        Information Systems, Networks and Applications at SMK TI Bazma in Bogor.
        I’m a BNSP-certified Junior Web Developer.
      </p>
      <Out href={profile.cv}>View CV</Out>
      <dl>
        {skills.map(([label, data]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{data}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
function Projects() {
  return (
    <>
      <h3>Selected work</h3>
      {[...current, ...archive].map((item, i) => (
        <div key={item.id}>
          {i === current.length && <h3>Project archive</h3>}
          {item.story ? (
            <details open={i === 0}>
              <summary>{item.name}</summary>
              <small>
                {[item.role, item.year].filter(Boolean).join(" · ")}
              </small>
              <p>
                {item.intro} {item.story}
              </p>
              {item.tools.length > 0 && (
                <strong>{item.tools.join(" / ")}</strong>
              )}
            </details>
          ) : (
            <div className="world-title-only">{item.name}</div>
          )}
        </div>
      ))}
      <Link href="/#work" prefetch={false}>
        Open Story gallery <ArrowUpRight size={17} />
      </Link>
    </>
  );
}
function Journey() {
  return (
    <>
      <h3>Experience & education</h3>
      {experience.map(([date, title, copy], i) => (
        <details key={title} open={i === 0}>
          <summary>{title}</summary>
          <small>{date}</small>
          <p>{copy}</p>
        </details>
      ))}
      <h3>Certifications</h3>
      {certificates.map(([date, title, from, links]) => (
        <details key={title}>
          <summary>{title}</summary>
          <small>
            {date} · {from}
          </small>
          {links.map((link, n) => (
            <Out
              key={link}
              href={
                "https://drive.google.com/file/d/" + link + "/view?usp=sharing"
              }
            >
              Certificate {n + 1}
            </Out>
          ))}
        </details>
      ))}
      <h3>Awards</h3>
      <dl>
        {awards.map(([date, medal, item]) => (
          <div key={item}>
            <dt>
              {medal} · {date}
            </dt>
            <dd>{item}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
function Contact() {
  return (
    <>
      <h3>Let’s talk.</h3>
      <p>
        {profile.name}
        <br />
        {profile.location}
      </p>
      <a href={"mailto:" + profile.email}>
        <Mail size={17} />
        <span>{profile.email}</span>
      </a>
      {profile.socials.map(([name, link]) => (
        <Out key={link} href={link}>
          {name}
        </Out>
      ))}
      <Out href={profile.cv}>View CV</Out>
    </>
  );
}
const contents = [About, Projects, Journey, Contact];
export function RouteMap({ stamps, visit }) {
  return (
    <div className="route-list">
      <p>Pick a stop to walk there. Visit all four to fill your ticket.</p>
      {stops.map(({ name, station }, n) => (
        <button key={name} onClick={() => visit(n)}>
          <b>{stamps.includes(n) ? <Check size={19} /> : n + 1}</b>
          <span>
            {name}
            <small>{station}</small>
          </span>
          <ArrowRight size={20} />
        </button>
      ))}
      <p className="world-help">
        Move with the joystick, arrow keys or WASD. Drag to turn the camera.
        Press E to read, 1–4 to visit a stop, or R to return to the platform.
      </p>
    </div>
  );
}

export default function Guide({ page, stamps, close, visit, onMap }) {
  const ref = useRef(null);
  const map = page === 4;
  const Content = contents[page];
  const title = map ? "Station map" : stops[page].name;
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="world-guide"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="guide-inside">
        <div className="guide-header">
          <span className="mono">
            {map ? <Compass size={19} /> : <TrainFront size={19} />}
            {map
              ? "Seaside Line"
              : "0" + (page + 1) + " / " + stops[page].station}
          </span>
          <button onClick={close} aria-label="Close">
            <X size={22} />
          </button>
        </div>
        <div className="guide-copy">
          <h2>{title}</h2>
          {map ? <RouteMap stamps={stamps} visit={visit} /> : <Content />}
        </div>
        <div className="guide-foot">
          <span>
            <Check size={18} />
            {stamps.length === 4
              ? "Ticket complete"
              : stamps.length + " / 4 visited"}
          </span>
          {map ? (
            <button onClick={close}>
              Resume <ArrowRight size={18} />
            </button>
          ) : (
            <button aria-label="Station map" onClick={onMap}>
              Map <MapPinned size={18} />
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
