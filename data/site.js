import { profile } from "./portfolio.js";

export const origin = "https://jaisyporto.vercel.app";

export const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  alternateName: "Berke Jaisyurrohman",
  url: origin + "/",
  jobTitle: "Full-stack Developer",
  homeLocation: { "@type": "Place", name: profile.location },
  sameAs: profile.socials.map(([, url]) => url),
  knowsAbout: ["Laravel", "Next.js", "React", "REST APIs", "MySQL"],
};

export function pageMeta(path, title, description) {
  const image = {
    url: origin + "/share.jpg",
    width: 1200,
    height: 630,
    alt: "Berke Jaisyurrohman, full-stack developer, and his illustrated studio in Bekasi",
  };
  return {
    title,
    description,
    alternates: { canonical: origin + path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "Berke Jaisyurrohman",
      url: origin + path,
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
