import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import {
  profile,
  skills,
  current,
  archive,
  experience,
  certificates,
  awards,
} from "../../data/portfolio";

function Out({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={17} />
    </a>
  );
}
export function About() {
  return (
    <>
      <h3>{profile.name}</h3>
      <p>
        I’m a full-stack developer based in {profile.location}. I study
        Information Systems, Networks and Applications at SMK TI Bazma in Bogor.
        I’m a BNSP-certified Junior Web Developer.
      </p>
      <Out href={profile.cv}>View CV</Out>
    </>
  );
}
export function Skills() {
  return (
    <>
      <h3>Skills & languages</h3>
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
export function Projects() {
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
export function Journey() {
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
    </>
  );
}
export function Awards() {
  return (
    <>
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
              View certificate
              {links.length > 1 && <span className="sr"> {n + 1}</span>}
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
export function Contact() {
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
