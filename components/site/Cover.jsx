import Image from "next/image";
import { FiBookOpen, FiMapPin } from "react-icons/fi";
import { media } from "@/app/portfolio-media";

function Device({ src, alt, className }) {
  return <span className={`device ${className}`}><Image src={src} alt={alt} fill unoptimized /></span>;
}

export default function Cover({ project }) {
  const {id, name} = project;
  return (
    <span className={`cover cover-${id}`}>
      <span className="artwork">
        {id === "mizan" ? (
          <span className="phones">
            <Device src={media.mizan} alt="Mizan wallet prototype" className="phone" />
            <Device src={media.community} alt="Community directory prototype" className="phone" />
          </span>
        ) : id === "ptc" ? (
          <Device src={media.ptc} alt="PTC Engage event analytics dashboard with sample data" className="dashboard" />
        ) : (
          <>
            <Image src={media[id]} fill unoptimized alt="" />
            <span className="project-lockup">{id === "kajian" ? <FiBookOpen /> : <FiMapPin />}{name}</span>
          </>
        )}
      </span>
    </span>
  );
}
