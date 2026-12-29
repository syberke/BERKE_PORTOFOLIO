import Image from "next/image";
import { ArrowUpRight, Gamepad2 } from "lucide-react";
import Link from "next/link";
import { profilePhoto, getMedia } from "../../data/media";

export default function Atlas() {
  return (
    <section id="atlas" aria-label="Explore the portfolio">
      <div className="atlas-screen">
        <div className="atlas-rings" aria-hidden="true">
          <div />
          <div />
          <div />
        </div>
        <div className="atlas-title">
          <p className="mono">
            <span /> Explore the portfolio
          </p>
          <h2>
            In motion<em>.</em>
          </h2>
        </div>
        <div className="atlas-cards">
          <a className="fragment" href="#about">
            <div className="print">
              <div className="tile">
                <Image fill unoptimized src={profilePhoto} alt="" />
              </div>
              <strong>
                About me <ArrowUpRight />
              </strong>
            </div>
          </a>
          <a className="fragment" href="#work">
            <div className="print">
              <div className="tile">
                <Image fill unoptimized src={getMedia("kajian").image} alt="" />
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
                Motion lab <ArrowUpRight />
              </strong>
            </div>
          </a>
          <Link className="fragment" href="/world" prefetch={false}>
            <div className="print">
              <div className="tile">
                <Image fill unoptimized src="/studio/studio.webp" alt="" />
                <Gamepad2 />
              </div>
              <strong>
                3D Room <ArrowUpRight />
              </strong>
            </div>
          </Link>
        </div>
        <div className="atlas-meter mono" aria-hidden="true">
          <span>01</span>
          <i />
          <span>04</span>
        </div>
      </div>
    </section>
  );
}
