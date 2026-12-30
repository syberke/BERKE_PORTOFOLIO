"use client";
import useReducedMotion from "../motion/useReducedMotion";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ArrowUp, Check, Copy, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  profile,
  featured,
  certificates,
  experience,
  awards,
  skills,
} from "../../data/portfolio";
import { profilePhoto } from "../../data/media";
import { CaseStudy } from "./Projects";
import { Folder } from "lucide-react";
import Link from "next/link";
import Marquee from "../motion/Marquee";
import { Star, Brand } from "./Identity";
import Magnet from "../motion/Magnet";

function ResumeLink() {
  return (
    <a className="text-link" target="_blank" rel="noreferrer" href={profile.cv}>
      View CV <ArrowUpRight size={18} />
    </a>
  );
}
export function About() {
  const highlight = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    let mark,
      canceled = false;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      import("rough-notation").then(({ annotate }) => {
        if (canceled) return;
        mark = annotate(highlight.current, {
          type: "underline",
          color: "#ff5126",
          padding: 2,
          strokeWidth: 2,
          iterations: 1,
          animationDuration: 740,
        });
        mark.show();
      });
    });
    io.observe(highlight.current);
    return () => {
      canceled = true;
      io.disconnect();
      mark?.remove();
    };
  }, [reduce]);
  return (
    <section id="about" className="paper section">
      <div className="inset">
        <p className="manifesto">
          I build tools for students, from the screens they use to the{" "}
          <span ref={highlight}>APIs</span> behind them.
        </p>
        <div className="portrait-grid">
          <figure className="portrait">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={profilePhoto}
              alt="Stylized portrait of Berke"
              loading="lazy"
            />
          </figure>
          <div data-reveal>
            <h2>{profile.name}</h2>
            <p>
              I’m a BNSP-certified Junior Web Developer based in Bekasi,
              Indonesia. I study Information Systems, Networks and Applications
              at SMK TI Bazma in Bogor.
            </p>
            <p>
              For a school uniform program serving over 200 students, I built
              Laravel features to manage participant records. On KajianQu, I
              worked on how students submit and review what they’ve memorized.
            </p>
            <div className="profile-links">
              <ResumeLink />
              <a
                className="text-link"
                href={profile.socials[0][1]}
                target="_blank"
                rel="noreferrer"
              >
                GitHub <ArrowUpRight size={18} />
              </a>
              <a className="text-link" href={"mailto:" + profile.email}>
                Email <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
        </div>
        <div id="skills" className="skills">
          <h3>Skills & languages</h3>
          <dl>
            {skills.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <Marquee />
    </section>
  );
}
const groups = ["Experience & education", "Certifications", "Awards"];
export function Journey() {
  const [active, setActive] = useState([0]);
  const reduce = useReducedMotion();
  return (
    <section className="journey section inset" id="journey">
      <h2>
        Background<em>.</em>
      </h2>
      {groups.map((title, i) => (
        <div className="group" key={title}>
          <button
            aria-expanded={active.includes(i)}
            aria-controls={"panel" + i}
            onClick={() =>
              setActive((v) =>
                v.includes(i) ? v.filter((k) => k !== i) : [...v, i],
              )
            }
          >
            <span>{title}</span>
            <Plus />
          </button>
          <div id={"panel" + i}>
            <AnimatePresence initial={false}>
              {active.includes(i) && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  transition={{ duration: reduce ? 0 : 0.4 }}
                  style={{ overflow: "hidden" }}
                >
                  {[experience, certificates, awards][i].map(
                    ([date, name, desc, urls]) => (
                      <div className="entry" key={name + desc}>
                        <time className="mono">{date}</time>
                        <strong>{name}</strong>
                        <p>{desc}</p>
                        <div>
                          {urls?.map((file, k) => (
                            <a
                              key={file}
                              href={
                                "https://drive.google.com/file/d/" +
                                file +
                                "/view?usp=sharing"
                              }
                              className="circle"
                              target="_blank"
                              rel="noreferrer"
                              aria-label={name + " certificate " + (k + 1)}
                            >
                              <ArrowUpRight />
                            </a>
                          ))}
                        </div>
                      </div>
                    ),
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      ))}
    </section>
  );
}
export function Contact() {
  const [file, setFile] = useState(null);
  const [copied, setCopied] = useState("");
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied("Copied");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector(".email"));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setCopied("Email selected");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(""), 2300);
  }
  return (
    <footer id="contact" className="section">
      <div className="inset">
        <div className="type-room">
          <a className="type-wall left" href="#index">
            Projects
          </a>
          <Link prefetch={false} className="type-wall right" href="/world">
            Studio
          </Link>
          <h2>
            <a href={"mailto:" + profile.email}>
              <span>Let’s talk</span> <ArrowUpRight />
            </a>
          </h2>
          <div className="desk-files">
            {featured.map((p) => (
              <button
                key={p.id}
                onClick={() => setFile(p)}
                aria-label={"Open " + p.name}
              >
                <Folder strokeWidth={1.25} />
                <span>{p.shortName || p.name}</span>
              </button>
            ))}
          </div>
          <div aria-hidden="true" className="type-floor">
            BERKE
          </div>
        </div>
        {file && (
          <CaseStudy
            project={file}
            items={featured}
            open={setFile}
            close={() => setFile(null)}
          />
        )}
        <div className="details">
          <div>
            <a className="email" href={"mailto:" + profile.email}>
              {profile.email}
            </a>
            <button className="circle" aria-label="Copy email" onClick={copy}>
              {copied ? <Check /> : <Copy />}
            </button>
            <span className="copy-feedback" role="status">
              {copied}
            </span>
          </div>
          <div>
            {profile.socials.map(([site, href]) => (
              <a
                key={site}
                href={href}
                className="text-link"
                target="_blank"
                rel="noreferrer"
              >
                {site}
                <ArrowUpRight size={18} />
              </a>
            ))}
            <ResumeLink />
          </div>
        </div>
        <div className="bottom">
          <Brand />
          <span>{profile.name}</span>
          <Magnet href="#home" className="circle" aria-label="Back to top">
            <ArrowUp />
          </Magnet>
        </div>
      </div>
    </footer>
  );
}
