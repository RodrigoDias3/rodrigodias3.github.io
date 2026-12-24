/** Work, study and leadership on one time axis. Dates are "YYYY-MM"; `to: null` means now. */
export type Entry = {
  id: string;
  lane: "Study" | "Vodafone" | "Leading" | "Pool";
  title: string;
  place: string;
  /** What the visitor reads. */
  when: string;
  from: string;
  to: string | null;
  /** The bar runs in from before the axis starts. */
  openStart?: boolean;
  short: string;
  points: string[];
  tools?: string[];
};

export const lanes = ["Study", "Vodafone", "Leading", "Pool"] as const;
export const axis = { from: "2022-01", to: "2027-01" };

export const entries: Entry[] = [
  {
    id: "polo", lane: "Pool", title: "Water polo", place: "Sporting Clube de Portugal", when: "Seven years, until second year of university",
    from: "2022-01", to: "2024-06", openStart: true, short: "Water polo",
    points: ["Centre forward for seven years.", "Trained through the first two years of my degree."],
  },
  {
    id: "bsc", lane: "Study", title: "BSc Computer Engineering", place: "Universidade Lusófona", when: "2022 to 2025",
    from: "2022-09", to: "2025-07", short: "BSc Computer Engineering",
    points: ["Finished in three years with a final average of 16 out of 20.", "Final degree project, a skills platform for the university’s HR department, graded 18 out of 20."],
    tools: ["Java", "Kotlin", "C", "Python", "Django", "Spring Boot", "MySQL"],
  },
  {
    id: "summer", lane: "Vodafone", title: "Summer intern", place: "Vodafone, Digital department", when: "July to August 2024",
    from: "2024-07", to: "2024-08", short: "Summer",
    points: ["Joined a team of six in the back-end chapter.", "Contributed to a microservices migration, and saw for the first time how a large company ships."],
    tools: ["Java", "Spring Boot", "MongoDB", "Datadog"],
  },
  {
    id: "nedi", lane: "Leading", title: "Communication team manager", place: "NEDI and DEISI, Universidade Lusófona", when: "2024 to 2025",
    from: "2024-09", to: "2025-07", short: "NEDI and DEISI",
    points: ["Led the team that promoted and organised student events and public relations.", "Built the student group’s website and the one for its first Jobshop, a job fair for computer science students."],
    tools: ["Django", "Bootstrap"],
  },
  {
    id: "intern", lane: "Vodafone", title: "Software engineer intern", place: "Vodafone, DxL team", when: "August 2025 to January 2026",
    from: "2025-08", to: "2026-01", short: "Intern",
    points: ["Promoted mid-internship to lead Estrela, a migration of core company services.", "Built and maintained microservices, and improved their logging, observability and error handling.", "Ran production support and releases for the team, across other teams’ projects."],
    tools: ["Java", "Spring Boot", "MongoDB", "Datadog"],
  },
  {
    id: "engineer", lane: "Vodafone", title: "Software engineer", place: "Vodafone, DxL team", when: "February to September 2026",
    from: "2026-02", to: "2026-09", short: "Engineer",
    points: [
      "Led Identification of End Users, a customer journey required by EU law for prepaid customers, and delivered it two weeks ahead of the internal deadline.",
      "Led Estrela 2.0, a migration of core enterprise systems at the microservices layer, coordinating scope and dependencies across teams.",
      "Wrote and presented the Git branching guideline for the whole Digital department, so teams could test in parallel instead of queuing for one environment.",
      "Mentored a more experienced full-stack developer who was new to Vodafone’s backend.",
    ],
    tools: ["Java", "Spring Boot", "Microservices", "Datadog"],
  },
  {
    id: "msc", lane: "Study", title: "MSc Data Science and Advanced Analytics", place: "NOVA IMS, specialising in Business Analytics", when: "2026 to now",
    from: "2026-09", to: null, short: "MSc",
    points: ["First year. So far: machine learning, data mining, and big data and cloud computing.", "Left Vodafone to give this my full attention."],
    tools: ["Python", "scikit-learn", "Spark", "Databricks", "Docker"],
  },
  {
    id: "jdc", lane: "Leading", title: "Project manager", place: "Junior Data Consulting", when: "October 2026 to now",
    from: "2026-10", to: null, short: "JDC",
    points: ["Run projects end to end: scoping what the client needs, planning, and coordinating delivery.", "Main point of contact between the client and the team, keeping scope and expectations aligned."],
  },
];
