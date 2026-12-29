"use client";

import { useState } from "react";
import { FiCopy, FiCheck } from "react-icons/fi";
import { profile } from "@/app/portfolio-data";
import { Brand, Star } from "./Identity";
import ContactForm from "./ContactForm";
import Dialog from "./Dialog";

export default function Contact() {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setFeedback("Copied");
    } catch { setFeedback("Select the address to copy it."); }
    setTimeout(() => setFeedback(""), 2600);
  }

  return (
    <footer id="contact">
      <div className="wrap">
        <div className="contact-title" data-enter><h2>Let’s talk</h2><Star /></div>
        <div className="contact-row">
          <div className="address">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <button type="button" aria-label="Copy email" onClick={copy}>{feedback === "Copied" ? <FiCheck/> : <FiCopy/>}</button>
            <span role="status">{feedback}</span>
          </div>
          <button className="pill" onClick={() => setOpen(true)}>Start a conversation</button>
        </div>
        <div className="bottom">
          <a href="#hero" aria-label="Home"><Brand /></a>
          <span>© {new Date().getFullYear()} Berke Jaisyurrohman</span>
          <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={`tel:${profile.phone}`}>Phone</a>
          <a href="#hero">Back to top</a>
        </div>
      </div>
      {open && <Dialog title="Start a conversation" onClose={() => setOpen(false)}><ContactForm /></Dialog>}
    </footer>
  );
}
