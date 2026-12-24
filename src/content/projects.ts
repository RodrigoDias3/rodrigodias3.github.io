/** Projects with a case study. The first six are the big ones on the home page, in this order. */
export type DemoId = "matching" | "sync" | "validator" | "deciles" | "slash" | "home";
export type Shot = { src: string; width: number; height: number; alt: string; caption?: string };

export type Project = {
  slug: string;
  name: string;
  /** One line under the name. */
  line: string;
  summary: string;
  year: string;
  status: string;
  team: string;
  stack: string[];
  problem: string;
  role: string;
  decisions: { title: string; body: string }[];
  outcome: string;
  demo?: { id: DemoId; title: string; body: string };
  shots: Shot[];
  phones?: boolean;
  links: { label: string; href: string }[];
};

const phone = { width: 603, height: 1311 };

export const projects: Project[] = [
  {
    slug: "hovo",
    name: "HOVO",
    line: "Share the drive into Lisbon with people already going your way.",
    summary: "A mobile app that matches people with the same daily commute, without ever learning where they live.",
    year: "2026",
    status: "MVP, in beta preparation",
    team: "Solo",
    stack: ["React Native", "Expo", "TypeScript", "Supabase", "PostgreSQL", "PostGIS", "Swift", "Next.js"],
    problem: "Every morning a lot of cars drive into Lisbon with one person inside. The people in them could share the ride, but to match two commutes you need to know where both start, and nobody should have to hand a stranger, or a server, their home address.",
    role: "Everything: the research, the product, the app, the database, the moderation rules and the public website.",
    decisions: [
      { title: "Your home never leaves your phone", body: "You pick a public meeting point near home and one near work. Only those reach the server, where they snap to a grid of roughly 550 metre cells before anything is compared. The addresses stay on the device." },
      { title: "The database does the matching", body: "Matching is one PostgreSQL function over PostGIS. It compares days, times and how far a driver would have to bend their route, and applies blocks and past feedback before anyone appears in a list." },
      { title: "Attack it before anyone uses it", body: "I reviewed my own first version as an attacker would. It showed that repeated queries could narrow down a location, so I rebuilt matching around the grid, limited route changes and wrote tests that replay the attack." },
      { title: "No stars", body: "In a small community, ratings invite payback and end up all fives. HOVO shows completed rides, and recommendations only once at least three people have given one." },
      { title: "Read the plate on the phone", body: "A small Swift module uses Apple’s Vision framework to check that the plate a driver typed is the one in the photo of the car, without sending the picture anywhere to be read." },
    ],
    outcome: "A working iOS app from first commit to a tested MVP, with a public website. The App Store launch is waiting for legal confirmation on how Portugal’s 2026 transport law treats free carpooling.",
    demo: { id: "matching", title: "Move your meeting point", body: "This runs the same estimate as the app: the extra distance for the driver at 2.3 minutes per kilometre, plus two minutes to stop. The highlighted square is all the server would know about you." },
    shots: [
      { src: "hovo-inicio", ...phone, alt: "HOVO home screen with a commute from Oeiras to Saldanha", caption: "Home" },
      { src: "hovo-pessoas", ...phone, alt: "HOVO list of compatible people, with pickup time and detour", caption: "People on the way" },
      { src: "hovo-boleia", ...phone, alt: "HOVO ride screen with a shared four-digit code", caption: "Ride day" },
      { src: "hovo-carro", ...phone, alt: "HOVO car screen with make, colour and plate", caption: "The car" },
    ],
    phones: true,
    links: [],
  },
  {
    slug: "kalki",
    name: "Kalki",
    line: "A money app that works before it asks who you are.",
    summary: "Personal finance for iPhone: accounts, budgets and insights, offline first, with optional sync between devices.",
    year: "2026",
    status: "Version 1.5, before release",
    team: "Solo",
    stack: ["Flutter", "Dart", "SQLite", "Supabase", "PostgreSQL", "PostHog", "Next.js"],
    problem: "It started with my own problem: keeping track of what I spend. The first version was a Spring Boot web app that even worked out salaries from the Portuguese tax tables. But you spend money away from your desk, so the second one is a phone app that keeps your data on the phone.",
    role: "Product, design direction, app, sync engine, cloud database and landing page.",
    decisions: [
      { title: "The phone is the source of truth", body: "Everything lives in SQLite on the device. An account is optional and only adds backup and sync, so the app is fully usable on a plane, or for ever, without one." },
      { title: "Decide first, write later", body: "The rule that picks which copy of a record wins is a pure function: no network, no database, only timestamps in and a plan out. It was tested on its own before any syncing was built on top, because money must never silently drift apart." },
      { title: "Deletes are records too", body: "A deleted transaction becomes a marker with its own timestamp. The same last-write-wins rule covers it, with no special case for a deletion made offline." },
      { title: "Fail somewhere useful", body: "If the database cannot open, the app offers to try again or reset instead of crashing in a loop." },
    ],
    outcome: "Accounts, credit cards, budgets, net worth, scheduled transactions, insights and PDF export, with sync verified on real devices. More than 300 automated tests cover it. Subscriptions are the last piece before release.",
    demo: { id: "sync", title: "Two phones, one budget", body: "Take a phone offline, edit both, then reconnect. For each record the latest change wins, which is the rule Kalki uses." },
    shots: [
      { src: "kalki-dashboard", ...phone, alt: "Kalki dashboard with expenses, income, savings rate and monthly budget", caption: "Dashboard" },
      { src: "kalki-budgets", ...phone, alt: "Kalki budgets with one category over its limit", caption: "Budgets" },
      { src: "kalki-transactions", ...phone, alt: "Kalki transaction list with search and filters", caption: "Transactions" },
      { src: "kalki-accounts", ...phone, alt: "Kalki accounts with main, savings and investment balances", caption: "Accounts" },
    ],
    phones: true,
    links: [{ label: "kalki.pt", href: "https://www.kalki.pt/" }],
  },
  {
    slug: "ai-lab",
    name: "AI Lab",
    line: "Eight language models at home, and one place that knows which to ask.",
    summary: "My personal AI workspace: a desktop chat over models that run on my own computer, with a router, slash commands and full monitoring.",
    year: "2026",
    status: "Personal project, still growing",
    team: "Solo",
    stack: ["Python", "FastAPI", "Ollama", "Next.js", "TypeScript", "Tauri", "SQLite", "MongoDB", "Prometheus", "Grafana", "Docker"],
    problem: "A model that runs on your own computer keeps your words there, but each one is good at something different, and a heavy one is wasted on a simple hello. AI Lab puts eight of them behind one conversation and works out who should answer.",
    role: "All of it: the backend, the router, the command language, the interface, the desktop app and the monitoring.",
    decisions: [
      { title: "A small model picks the big one", body: "The lightest model reads each message and names who should answer: itself, the general model or the coding one. If that choice fails, the message goes to the general model instead of getting lost." },
      { title: "Commands that work in one sentence", body: "Commands such as /code, /short or /summarize can sit anywhere in a message and combine. Contradictions are caught before any model runs, so a mistake costs nothing." },
      { title: "Describe the picture, then route it", body: "Most of the models can’t see. A vision model writes down what is in the image, and the usual router then picks the best model to answer the question." },
      { title: "Measure everything", body: "Every model call and command reports to Prometheus: time, tokens, failures. Grafana shows it, and a control panel starts and stops each service from the app." },
      { title: "Take out what isn’t good enough", body: "I built coding agents into the lab. They weren’t good enough to be useful, so I removed them until I can make them better." },
    ],
    outcome: "A desktop app with streaming answers, voice input, images and saved conversations. It has grown beyond chat, with workspaces for my master’s courses and for the projects I manage.",
    demo: { id: "slash", title: "Write it a message", body: "This follows the lab’s own command rules. The models themselves stay on my computer, so you see who would answer, not the answer." },
    shots: [],
    links: [],
  },
  {
    slug: "smart-home",
    name: "Smart home",
    line: "A house on a table, two Arduinos, and one keypad that runs it all.",
    summary: "A working model of a smart home: coded door lock, motion alarm, lights, blind and cooling.",
    year: "2024",
    status: "University project, Lusófona",
    team: "Group of three",
    stack: ["Arduino", "C++", "Electronics"],
    problem: "For Advanced Computer Architecture we had to make hardware and code meet. A home needs a bit of everything: sensors to read, motors to move, and a door that must stay shut for the wrong person.",
    role: "Built in a group of three, from the circuit to the code and the model itself.",
    decisions: [
      { title: "Two boards, one letter", body: "One Arduino runs the keypad, door, alarm, lights and motor. The other watches temperature and daylight and writes on the display. When the cooling changes, the first sends the second a single letter." },
      { title: "One keypad for everything", body: "Sixteen keys cover the lock, the bell, the lights, the blind, the cooling and the alarm. The same digits mean something else while you type a code." },
      { title: "The old code opens the new one", body: "Changing the door code asks for the current one first, so being near the keypad is not enough." },
      { title: "Light when it is dark", body: "A light sensor turns the outside lamp on and off by itself. Nobody has to remember it." },
    ],
    outcome: "A model that works. You can watch it on video and read all the code.",
    demo: { id: "home", title: "Break into the house", body: "The keypad follows the same rules as the Arduino code. Open the door, change the code, or arm the alarm and walk past." },
    shots: [{ src: "smart-home", width: 1600, height: 1200, alt: "The model house in white board, wired to two Arduinos, with a keypad in front and a lit lamp outside", caption: "The model" }],
    links: [{ label: "Watch it work", href: "https://youtu.be/BLi2EhJKlts" }, { label: "Code on GitHub", href: "https://github.com/RodrigoDias3/Casa_Inteligente" }],
  },
  {
    slug: "payment-close",
    name: "Payment close",
    line: "Can Finance sign off the day? Five million events say: only one bank.",
    summary: "A daily reconciliation of card payments: what should have settled, what did, and what blocks the sign-off.",
    year: "2026",
    status: "Delivered, NOVA IMS",
    team: "Group of five",
    stack: ["Python", "Docker", "Spark", "Databricks", "Delta Lake"],
    problem: "Nine sources describe the same card payments and disagree. Some rows arrive twice, some arrive broken, and the same reference number is reused by five different systems. Finance needs one answer per bank and currency: sign off, or hold.",
    role: "I owned the first question, which sources and keys Finance can trust, and the Docker validator that checks every file before it enters the pipeline. My teammates led the reconciliation, the exceptions, the benchmarks and the recovery.",
    decisions: [
      { title: "Every row is accounted for", body: "Each delivered row ends up accepted, rejected with one reason, or marked as a repeat. The three always add up to what arrived, and each run records checksums of its inputs and outputs." },
      { title: "A number means nothing without its system", body: "Joining on the bare reference turned 5.2 million events into 52 million rows, counting every amount ten times. Adding the system that issued it brought back exactly one payment per event." },
      { title: "Check it twice, in two engines", body: "The container and the Spark ingestion apply the same rules separately, and must agree on every count, every reason and every checksum." },
      { title: "Leave sources out on purpose", body: "Service tickets and campaigns have no payment key. Joining them would have multiplied the payments and changed no real figure, so we documented why they stay out." },
    ],
    outcome: "One close of nine could be signed off. The other eight were held, each with a list of the cases that block it. The team also broke the pipeline on purpose, repaired only the failed part in 31 seconds, and matched a clean run on all 48 checks.",
    demo: { id: "validator", title: "Run the validator", body: "The real result for the processor events. Each dot is a thousand rows." },
    shots: [],
    links: [],
  },
  {
    slug: "skills-profile",
    name: "Skills Profile",
    line: "What can our people do? The HR department needed more than a form.",
    summary: "My final degree project: a platform that collects the skills of students and staff, and reads the open answers with a language model.",
    year: "2025",
    status: "Final degree project, 18 out of 20",
    team: "Two people",
    stack: ["Kotlin", "Spring Boot", "MySQL", "Thymeleaf", "Bootstrap", "Chart.js", "Ollama"],
    problem: "The university’s Human Resources department collected skills by hand and interpreted them by hand. It was slow, and it was hard to see how students or staff were progressing.",
    role: "Built in a pair with Miguel Melo. We did all of it together, so there is no part that is only mine.",
    decisions: [
      { title: "Three people, three products", body: "Students answer multiple choice questions and follow their progress. Middle managers write open answers. HR sees averages and exports the data." },
      { title: "A language model for the open answers", body: "Written answers go through a model running on Ollama, which turns free text into skills that can be compared." },
      { title: "Pages from the server", body: "Kotlin and Spring Boot render the pages with Thymeleaf. There is no separate frontend to maintain, which suits a system the university may have to look after." },
    ],
    outcome: "Graded 18 out of 20. The code is private because of the data it handles, so what you see here is what I can share.",
    shots: [{ src: "tfc", width: 1600, height: 746, alt: "Skills Profile results page, listing skills such as problem solving and communication with a score for each", caption: "A student’s results" }],
    links: [{ label: "Project page on GitHub", href: "https://github.com/RodrigoDias3/PerfilCompetencias" }],
  },
  {
    slug: "repeat-purchase",
    name: "Repeat purchase",
    line: "Who buys again within 90 days, and how sure are we?",
    summary: "A model that ranks a wholesaler’s customers by how likely they are to come back.",
    year: "2026",
    status: "Delivered, NOVA IMS",
    team: "Group of four",
    stack: ["Python", "scikit-learn", "pandas", "Jupyter"],
    problem: "A wholesaler wants to know, at the moment of a sale, whether that customer will buy again within 90 days. Most of them do, so a model that always says yes already looks good. Ours had to prove it was better than that.",
    role: "I coordinated the project and structured the notebook, explored the transaction data, built the first models and submissions, and put the final version together.",
    decisions: [
      { title: "Test on the future, never on the past", body: "Every score comes from folds in time order with a 90-day gap, plus a final period nobody touched. It is the only way the number means anything on new customers." },
      { title: "Compare with doing nothing", body: "Always answering yes scores 0.753 on the held-out period. That line is in every chart. Our final model reached 0.782." },
      { title: "Simple won", body: "Six tuned models tied in cross-validation. The most recent data broke the tie in favour of a random forest, and no ensemble beat it." },
    ],
    outcome: "The gain in F1 is small, and we said so. The ranking is where the value is: among the top tenth of scores, 96.5% of customers came back.",
    demo: { id: "deciles", title: "Who would you call first?", body: "Out-of-fold results on 4,016 purchases, sorted by the model’s score. Choose how far down the list you go." },
    shots: [],
    links: [{ label: "Code on GitHub", href: "https://github.com/RodrigoDias3/ml-project" }],
  },
];

/** The big ones on the home page. The rest are listed under them, with their own page. */
export const featured = projects.slice(0, 6);

export const bySlug = (slug: string) => projects.find((p) => p.slug === slug);

/** Smaller things, listed on the home page. */
export type Small = { name: string; what: string; with: string; href?: string; /** Slug, if it has a case study. */ page?: string; image?: { src: string; width: number; height: number } };

export const small: Small[] = [
  { name: "Repeat purchase", what: "Which customers of a wholesaler will buy again within 90 days", with: "Python, scikit-learn", page: "repeat-purchase" },
  { name: "TecWeb", what: "Sign-up and sessions for Lusófona’s yearly tech week", with: "Django", href: "https://tecweb.ulusofona.pt/", image: { src: "tecweb", width: 1000, height: 442 } },
  { name: "Postcard", what: "A travel journal for iPhone that turns trips into postcards", with: "Swift, SwiftUI" },
  { name: "Star Wars chess", what: "Chess with nine odd pieces and move suggestions, graded 19.9 out of 20", with: "Java, Kotlin", href: "https://github.com/RodrigoDias3/StarWarsChess", image: { src: "chess", width: 1000, height: 885 } },
  { name: "Chess vision", what: "Reads a chessboard from a photo, pixel by pixel", with: "C#", href: "https://github.com/RodrigoDias3/ChessIdentifier", image: { src: "chess-vision", width: 1000, height: 521 } },
  { name: "Claude panel", what: "A local control room for coding agents, where each session is a robot in a workshop", with: "Python, no dependencies" },
  { name: "Jobshop", what: "The site for the first job fair I helped organise", with: "Django", image: { src: "jobshop", width: 1000, height: 794 } },
  { name: "Blackjack", what: "The card game, playable in the browser", with: "JavaScript", href: "https://rodrigodias3.github.io/BlackJack/", image: { src: "blackjack", width: 1000, height: 472 } },
  { name: "Tent game", what: "My first program, a logic puzzle in the terminal", with: "Kotlin", href: "https://github.com/RodrigoDias3/Jogo_Das_Tendas" },
];
