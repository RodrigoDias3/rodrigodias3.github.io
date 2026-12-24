/** Everything about Rodrigo that is not a project, a date or a tool. */
export const site = {
  name: "Rodrigo Dias",
  title: "Rodrigo Dias, software engineer who leads delivery",
  description:
    "Software engineer in Lisbon who leads delivery. Backend and migrations at Vodafone, project manager at Junior Data Consulting, and an MSc in Data Science at NOVA IMS.",
  /** Public address, used for metadata and the sitemap. Change it with the domain. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://rodrigodias3.github.io",
  email: "rodrigo.dias.2004@gmail.com",
  linkedin: "https://www.linkedin.com/in/rodrigo-dias3/",
  github: "https://github.com/RodrigoDias3",
  location: "Lisbon, Portugal",
} as const;

export const hero = {
  role: "Software engineer who leads the delivery.",
  now: "Backend at Vodafone until September. Now managing projects at Junior Data Consulting while I study data science at NOVA IMS, in Lisbon.",
  cta: "See the work",
};

export const about = {
  heading: "I like finding out how a thing works, then being the one who gets it shipped.",
  chapters: [
    {
      title: "Build it",
      body: "Computer Engineering at Universidade Lusófona, finished in three years with 16 out of 20. My first program was a puzzle about tents. My last, a skills platform for the university’s HR department, was graded 18.",
      photo: "graduation",
    },
    {
      title: "Run it",
      body: "At Vodafone I went from summer intern to software engineer. I led migrations of core services, delivered a journey the EU required by law, and wrote the branching guideline the Digital department was missing.",
      photo: "event",
    },
    {
      title: "Question it",
      body: "Systems taught me what happens. I wanted to know why, so I started a master’s in Data Science and Advanced Analytics at NOVA IMS, with a specialisation in Business Analytics.",
    },
  ],
} as const;

/** The highlight after About. */
export const team = {
  heading: "Junior Data Consulting is my team now.",
  body: "It is the junior enterprise of NOVA IMS: students who turn a company’s data into decisions, from business intelligence to machine learning.",
  role: "I joined as a project manager in October 2026. I scope what the client needs, plan the work, and keep the client and the team agreed on what gets delivered.",
  link: { label: "Meet Junior Data Consulting", href: "https://www.juniordataconsulting.com/" },
};

export const beyond = {
  heading: "Seven seasons without touching the bottom.",
  polo: "I played water polo for seven years at Sporting Clube de Portugal, until my second year of university. I was the pivô, the centre forward: you play with your back to the goal, hold your place under pressure, and open the space the others score from.",
  /** The club’s own file, from sporting.pt. */
  crest: { src: "/img/sporting-crest.svg", alt: "Crest of Sporting Clube de Portugal" },
  /** Cut out of match photographs, so that they can stand in the drawn water. */
  players: [
    { src: "polo", widths: [640, 1053], width: 1053, height: 665, alt: "Rodrigo in a green cap with number 3, holding the ball high" },
    { src: "throw", widths: [640, 1383], width: 1383, height: 791, alt: "Rodrigo out of the water to the waist, arm back, about to throw" },
  ],
  music: "Out of the water, music is the other constant.",
};

export const contact = {
  heading: "The ball’s in your court.",
  body: "If you have a team that needs someone to own a delivery from the first question to production, or an idea worth arguing about, write to me.",
};

export const nav = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "journey", label: "Journey" },
  { id: "tools", label: "Tools" },
  { id: "beyond", label: "Beyond" },
  { id: "contact", label: "Contact" },
] as const;

/** Photographs. Widths match the files in public/img (name-width.webp). */
export const photos = {
  portrait: { src: "portrait", widths: [640, 1100], width: 1100, height: 1484, alt: "Rodrigo Dias in a navy suit and green tie, arms crossed" },
  graduation: { src: "graduation", widths: [640, 1200], width: 1200, height: 1498, alt: "Rodrigo smiling outdoors in a navy blazer on graduation day" },
  event: { src: "event", widths: [640, 1200], width: 1200, height: 1476, alt: "Rodrigo smiling at an event, wearing a suit and a lanyard" },
  shot: { src: "shot", widths: [900, 2048], width: 2048, height: 1090, alt: "Rodrigo, number 3 in a green Sporting cap, about to shoot with a defender behind him" },
  duel: { src: "duel", widths: [630], width: 630, height: 540, alt: "Rodrigo, number 3 in a black cap, holding off a defender with one arm in the air" },
  huddle: { src: "huddle", widths: [770], width: 770, height: 516, alt: "The Sporting team and coaches in a huddle beside the pool" },
  water: { src: "ball-water", widths: [786], width: 786, height: 580, alt: "A yellow water polo ball floating on still water" },
  swim: { src: "swim", widths: [698], width: 698, height: 410, alt: "Rodrigo swimming beside a lane rope in a white cap with number 3" },
  jdc: { src: "jdc", widths: [800, 1600], width: 1600, height: 899, alt: "The Junior Data Consulting team on the steps of a yellow building" },
} as const;
export type PhotoId = keyof typeof photos;
