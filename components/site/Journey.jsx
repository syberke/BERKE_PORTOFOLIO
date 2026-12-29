"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FiPlus } from "react-icons/fi";
import { journey } from "@/app/portfolio-data";

export default function Journey() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  return (
    <section className="wrap section journey" id="journey">
      <h2 data-enter>Journey</h2>
      <div className="steps" data-enter>
        {journey.map(([year, title, info], i) => (
          <div className="step" key={title}>
            <button aria-expanded={i === active} aria-controls={`entry-${i}`}
              onClick={() => setActive(i === active ? null : i)}>
              <span className="mono">{year}</span><strong>{title}</strong><FiPlus />
            </button>
            <div id={`entry-${i}`}>
              <AnimatePresence initial={false}>
                {i === active && (
                  <motion.div initial={{height: 0, opacity: 0}} animate={{height: "auto", opacity: 1}}
                    exit={{height: 0, opacity: 0}} transition={{duration: reduce ? 0 : .32}}>
                    <p>{info}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
