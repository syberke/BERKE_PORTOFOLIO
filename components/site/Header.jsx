"use client";

import { useState, useEffect, useRef } from "react";
import { FiMail, FiMenu, FiSun, FiMoon } from "react-icons/fi";
import { Brand } from "./Identity";
import Dialog from "./Dialog";

const links = [["hero", "Home"], ["projects", "Work"], ["about", "About"], ["journey", "Journey"]];

function ThemeControl() {
  function toggle() {
    const el = document.documentElement;
    const theme = el.dataset.theme === "light" ? "dark" : "light";
    el.dataset.theme = theme;
    try { localStorage.setItem("berke-theme", theme); } catch {}
  }
  return <button onClick={toggle} className="theme" aria-label="Toggle light and dark theme" title="Toggle light and dark theme"><FiSun /><FiMoon /></button>;
}

export default function Header() {
  const [menu, setMenu] = useState(false);
  const [section, setSection] = useState("hero");
  const header = useRef(null);

  useEffect(() => {
    const sections = [...links, ["contact"]].map(([id]) => document.getElementById(id));
    const track = () => {
      const at = sections.findLast(el => el.getBoundingClientRect().top <= window.innerHeight * .36);
      setSection(at?.id || "hero");
      header.current.classList.toggle("solid", window.scrollY > 45);
    };
    track();
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("resize", track);
    return () => {
      window.removeEventListener("scroll", track);
      window.removeEventListener("resize", track);
    };
  }, []);

  const items = links.map(([id, name]) =>
    <a key={id} href={`#${id}`} aria-current={section === id ? "location" : undefined}
       onClick={() => setMenu(false)}>{name}</a>
  );
  return (
    <header ref={header}>
      <a href="#hero" className="logo" aria-label="Berke home"><Brand /></a>
      <nav aria-label="Primary" className="desktop-nav">{items}</nav>
      <div className="tools">
        <ThemeControl />
        <a href="#contact" className="talk">Let’s talk <FiMail /></a>
        <button className="menu-trigger" onClick={() => setMenu(true)} aria-expanded={menu} aria-label="Open menu"><FiMenu /></button>
      </div>
      {menu && <Dialog variant="menu" title="Navigation" onClose={() => setMenu(false)}>
        <nav aria-label="Mobile">{items}<a href="#contact" onClick={() => setMenu(false)}>Contact</a></nav>
        <ThemeControl />
      </Dialog>}
    </header>
  );
}
