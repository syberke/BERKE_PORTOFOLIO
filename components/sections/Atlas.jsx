"use client";
import { useRouter } from "next/navigation";
import { moveTo } from "../motion/Director";
import Image from "next/image";
import { ArrowUpRight, Gamepad2 } from "lucide-react";
import Link from "next/link";
import { profilePhoto, getMedia } from "../../data/media";

export default function Atlas() {
  const router = useRouter();
  function unfold(e) {
    const anchor = e.target.closest(".fragment");
    if (
      !anchor ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      matchMedia("(prefers-reduced-motion:reduce)").matches
    )
      return;
    e.preventDefault();
    e.stopPropagation();
    if (document.querySelector(".file-wipe")) return;
    const b = anchor.getBoundingClientRect();
    const cover = anchor.querySelector(".print").cloneNode(true);
    cover.classList.add("file-wipe");
    cover.setAttribute("aria-hidden", "true");
    cover.style.backgroundColor = getComputedStyle(
      anchor.querySelector(".print"),
    ).backgroundColor;
    document.body.append(cover);
    const path = anchor.getAttribute("href");
    const x = b.x + b.width / 2 - innerWidth / 2,
      y = b.y + b.height / 2 - innerHeight / 2;
    const small = `translate(${x}px,${y}px) scale(${b.width / innerWidth},${b.height / innerHeight})`;
    const anim = cover.animate(
      [{ transform: small }, { transform: "translate(0,0) scale(1.04)" }],
      { duration: 490, easing: "cubic-bezier(.65,0,.19,1)", fill: "both" },
    );
    anim.onfinish = () => {
      if (!anchor.isConnected) {
        cover.remove();
        return;
      }
      const target = path.startsWith("#") ? document.querySelector(path) : null;
      if (target) {
        history.pushState(null, "", path);
        moveTo(target.getBoundingClientRect().top + scrollY, true);
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      } else router.push(path);
      const reveal = cover.animate(
        [{ clipPath: "inset(0)" }, { clipPath: "inset(0 0 100% 0)" }],
        { duration: 520, easing: "cubic-bezier(.63,0,.19,1)", fill: "both" },
      );
      reveal.onfinish = () => cover.remove();
    };
  }
  return (
    <section id="atlas" aria-label="Choose a chapter">
      <div className="atlas-screen">
        <div className="atlas-rings" aria-hidden="true">
          <div />
          <div />
          <div />
        </div>
        <div className="atlas-title">
          <p className="mono">
            <span /> Choose a chapter
          </p>
          <h2>
            Studio files<em>.</em>
          </h2>
        </div>
        <div className="atlas-cards" onClickCapture={unfold}>
          <a className="fragment" href="#about">
            <div className="print">
              <div className="tile">
                <Image
                  fill
                  sizes="(max-width: 760px) 40vw, 22vw"
                  fetchPriority="low"
                  src={profilePhoto}
                  alt=""
                />
              </div>
              <strong>
                About me <ArrowUpRight />
              </strong>
            </div>
          </a>
          <a className="fragment" href="#work">
            <div className="print">
              <div className="tile">
                <Image
                  fill
                  sizes="(max-width: 760px) 40vw, 22vw"
                  fetchPriority="low"
                  src={getMedia("kajian").image}
                  alt=""
                />
                <b>KajianQu</b>
              </div>
              <strong>
                Selected work <ArrowUpRight />
              </strong>
            </div>
          </a>
          <a className="fragment" href="#lab">
            <div className="print">
              <div className="tile">
                <svg viewBox="0 0 280 170" aria-hidden="true">
                  {Array.from({ length: 24 }, (_, i) => (
                    <ellipse
                      key={i}
                      cx="140"
                      cy="85"
                      rx="115"
                      ry="41"
                      fill="none"
                      stroke="currentColor"
                      transform={"rotate(" + i * 7.5 + " 140 85)"}
                    />
                  ))}
                </svg>
              </div>
              <strong>
                Playground <ArrowUpRight />
              </strong>
            </div>
          </a>
          <Link className="fragment" href="/world" prefetch={false}>
            <div className="print">
              <div className="tile">
                <Image fill unoptimized src="/studio/interior.webp" alt="" />
                <Gamepad2 />
              </div>
              <strong>
                3D Room <ArrowUpRight />
              </strong>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
