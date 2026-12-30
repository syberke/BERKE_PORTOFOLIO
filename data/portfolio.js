// Source: the linked CV and the project names supplied in this conversation.
export const profile = {
  name: "Qiageng Berke Jaisyurrohman",
  location: "Bekasi, Indonesia",
  email: "berkejaisyurrohman95@gmail.com",
  cv: "https://docs.google.com/document/d/1r1OZf0jvE2mOmRUlQdSFpP7q1uJLvODphvzuntLqtnw/edit?usp=sharing",
  socials: [["GitHub", "https://github.com/syberke"]], // Owner of the repository supplied in chat.
};

// ADD_MY_PROJECT_DATA — insert only verified contributions, dates, links and results.
// The public page uses a title study and contact link when these fields are empty.
export const current = [
  {
    id: "kajian",
    name: "KajianQu",
    field: "Web & mobile app",
    role: "Backend developer",
    year: "2025",
    intro:
      "Students need to practice new Qur’an passages without losing track of earlier ones.",
    story:
      "On our team, I built the backend for recitation submissions and revision tracking (murojaah). I also handled updates to the learning material.",
    tools: [],
    link: "",
  },
  {
    id: "mizan",
    name: "Mizan",
    field: "Mobile wallet interface",
    role: "",
    year: "",
    // Only the screen is documented. No role or implementation is implied.
    intro:
      "A wallet home screen for sending money and reviewing monthly spending.",
    story:
      "Frequent recipients sit directly below the transfer button. Further down, the monthly summary pairs money in with money out.",
    tools: [],
    link: "",
  },
  {
    id: "ptc",
    name: "PTC Engage",
    field: "Event dashboard",
    role: "",
    year: "",
    // The public README describes the demo and stack, not individual credits.
    intro: "How many people registered, and how many checked in?",
    story:
      "The dashboard puts registration trends, attendance and seat use side by side. It uses demo data stored in the browser with IndexedDB.",
    tools: ["React", "JavaScript", "IndexedDB"],
    source: "https://github.com/syberke/html-engage",
    link: "",
  },
  {
    id: "umkm",
    name: "UMKM",
    field: "Project artwork",
    role: "",
    year: "",
    intro: "",
    story: "",
    tools: [],
    link: "",
  },
];
export const archive = [
  {
    id: "store",
    name: "E-commerce Platform",
    field: "Sanbercode × Paradaya",
    year: "2025",
    role: "Full-stack developer",
    intro: "My bootcamp capstone takes a shopper from sign-in to payment.",
    story:
      "I connected a Vue.js storefront to Laravel, built authentication and product management, and integrated Midtrans at checkout.",
    tools: ["Laravel", "Vue.js", "Midtrans"],
  },
  {
    id: "portfolio",
    name: "Portfolio Website",
    field: "Personal project",
    year: "2025",
    role: "Full-stack developer",
    intro: "A responsive site for my project work and technical skills.",
    story:
      "I organized the project showcase, built the pages with Next.js and Tailwind CSS, and deployed the site on Vercel.",
    tools: ["Next.js", "Tailwind CSS", "Vercel"],
    source: "https://github.com/syberke/BERKE_PORTOFOLIO",
  },
  {
    id: "sesama",
    name: "Bazma × Pertamina Sesama",
    field: "School uniforms",
    year: "2024–25",
    role: "Backend developer",
    intro:
      "A school uniform distribution program serving more than 200 students needed a way to manage participant records.",
    story:
      "I built Laravel backend features to manage the records and worked on the API integrations for the distribution platform.",
    tools: ["Laravel", "APIs"],
  },
  {
    id: "khitan",
    name: "Bazma × Pertamina Khitan",
    field: "Social assistance",
    year: "2024–25",
    role: "Backend developer",
    intro:
      "The team moved participant registration for a social assistance program from manual lists to a digital workflow.",
    story:
      "I developed Laravel APIs and MySQL features for recording and managing participant information.",
    tools: ["Laravel", "MySQL"],
  },
  {
    id: "iqra",
    name: "IQRA App",
    field: "Qur’an education",
    year: "2024–25",
    role: "Full-stack developer",
    intro:
      "Students and teachers use IQRA to follow memorization and revision.",
    story:
      "I built the submission and revision tracking features with Laravel and MySQL.",
    tools: ["Laravel", "MySQL"],
  },
  {
    id: "attendance",
    name: "Dormitory Attendance App",
    field: "Student attendance",
    year: "2024–25",
    role: "Backend developer",
    intro: "A daily prayer attendance log for students in the dormitory.",
    story:
      "I built REST endpoints for tracking attendance, added authentication and implemented daily prayer logs.",
    tools: ["Laravel", "REST APIs"],
  },
  {
    id: "exion",
    name: "Exion",
    field: "News publishing",
    year: "2024–25",
    role: "Frontend developer",
    intro: "A web platform for Indonesian and international news.",
    story:
      "I built responsive article layouts and display components that adapt to different screen sizes.",
    tools: [],
  },
  {
    id: "cipher",
    name: "Bazma Cipher",
    field: "Web interface",
    year: "2024",
    role: "Frontend developer",
    intro:
      "A group project for entering text, numbers and other characters for encryption.",
    story:
      "I built the responsive frontend and laid out the input and output views.",
    tools: [],
  },
];

// Curate independently of the Current filter. Keep title-only work in the index.
const projects = [...current, ...archive];
const selection = ["kajian", "ptc", "store", "mizan"];
export const featured = selection.map((id) => {
  const project = projects.find((p) => p.id === id);
  return {
    ...project,
    shortName: id === "store" ? "E-commerce" : project.name,
  };
});
export const projectIndex = [
  ...featured,
  ...projects.filter((p) => !selection.includes(p.id)),
];

export const skills = [
  ["Languages", "JavaScript, TypeScript, PHP, Python, C"],
  [
    "Frameworks & UI",
    "React, React Native, Next.js, Laravel, Flutter, Tailwind CSS, Vue.js",
  ],
  ["Databases", "MySQL, PostgreSQL, MongoDB"],
  ["Integrations", "REST APIs, Midtrans payment gateway"],
  ["Tools", "Docker (basic), Git, GitHub, Vercel"],
  [
    "Spoken languages",
    "Indonesian (native), English (intermediate), German and Japanese (basic)",
  ],
];

export const experience = [
  [
    "2024–25",
    "Sanbercode × Paradaya",
    "During 13 weeks of full-stack training, I built REST APIs, connected a Vue.js frontend to Laravel and completed an e-commerce project.",
  ],
  [
    "2024–25",
    "Samsung Innovation Campus",
    "I mapped user journeys and worked with a team to prototype AI and IoT solutions for smart environments.",
  ],
  [
    "2024",
    "ASEAN Data Science Explorers",
    "I practiced data analysis and visualization in SAP Analytics Cloud.",
  ],
  [
    "2024",
    "CTF competitions",
    "I competed in Bee CTF at BINUS University and Intech Fest at Politeknik Negeri Bali. I also participated in the WorldSkills ASEAN regional selection for cybersecurity.",
  ],
  [
    "2023–present",
    "SMK TI Bazma · Bogor",
    "I study Information Systems, Networks and Applications. During 2024–25, I joined the programming club, student council and robotics club, where I programmed line-following robots and built RFID attendance systems.",
  ],
];

export const awards = [
  ["2024", "Silver", "Indonesian Language Olympiad · POHKN"],
  ["2024", "Silver", "English Competition · POSI"],
  ["2024", "Bronze", "Mathematics Olympiad · POHKN"],
  ["2024", "Bronze", "English Olympiad · POHKN"],
];
// BNSP and Sanbercode reference the same file in the supplied CV. Bee CTF has no link.
/** @type {Array<[string,string,string,string[]]>} */
export const certificates = [
  [
    "2025",
    "Junior Web Developer",
    "BNSP",
    ["1YAF9dh0JogvJ2NaeeP0aU4OPt-zHAhqt"],
  ],
  [
    "2025",
    "ASEAN Data Science Explorers",
    "ASEAN Foundation & SAP",
    ["1ep6I-wGcb5w6KGGqZ9W4bBiEo_1WmtzN"],
  ],
  [
    "2025",
    "AI & IoT for Smart Environment Solutions",
    "Samsung Innovation Campus",
    ["1dYuI7lGa7DbtwrA97A2HVK0H9fiAHtbD", "1UZZjhQILnS-AXtKL0ucErggQ404MY-md"],
  ],
  [
    "2025",
    "Full-Stack Developer Bootcamp",
    "Sanbercode × Paradaya",
    ["1YAF9dh0JogvJ2NaeeP0aU4OPt-zHAhqt"],
  ],
  [
    "2024",
    "WorldSkills ASEAN Cyber Security · Regional Selection",
    "Ministry of Manpower",
    ["17GJPZsLnPPAhsb76_XAvvO8sly2wcDfx"],
  ],
  [
    "2024",
    "Intech Fest Cybersecurity CTF",
    "Politeknik Negeri Bali",
    ["1xTKSXLJOVZsPOR7LujFYiBRw3_r6qgbV"],
  ],
  ["2024", "Bee CTF", "BINUS University", []],
];
