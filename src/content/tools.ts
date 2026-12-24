/** Where each tool was actually used. Pick a place, see its tools. */
export const places = [
  { id: "vodafone", label: "Vodafone", tools: ["Java", "Spring Boot", "MongoDB", "Datadog", "AWS", "Azure", "Jira", "Git"] },
  { id: "hovo", label: "HOVO", tools: ["TypeScript", "React Native", "Next.js", "Supabase", "PostgreSQL", "Swift", "Git"] },
  { id: "kalki", label: "Kalki", tools: ["Flutter", "Dart", "SQLite", "Supabase", "PostgreSQL", "Next.js", "Git"] },
  { id: "ai-lab", label: "AI Lab", tools: ["Python", "FastAPI", "TypeScript", "Next.js", "Ollama", "MongoDB", "SQLite", "Docker", "Prometheus", "Grafana", "Git"] },
  { id: "nova", label: "NOVA IMS", tools: ["Python", "scikit-learn", "pandas", "Spark", "Databricks", "Docker", "Git"] },
  { id: "lusofona", label: "Lusófona", tools: ["Java", "Kotlin", "Spring Boot", "Python", "Django", "C", "C#", "MySQL", "Thymeleaf", "Bootstrap", "Ollama", "HTML and CSS", "Git", "AWS", "C++", "Arduino"] },
  { id: "workshops", label: "Workshops", tools: ["Google Cloud", "Terraform", "Jenkins", "OutSystems", "Katalon"] },
] as const;

/** Display order for the full list. Every tool must belong to at least one place. */
export const tools = [
  "Java", "Spring Boot", "Kotlin", "Python", "FastAPI", "TypeScript", "Dart", "Flutter", "Django", "MongoDB", "PostgreSQL", "MySQL", "Supabase",
  "Spark", "Databricks", "scikit-learn", "pandas", "React Native", "Next.js", "Swift", "SQLite", "Docker", "AWS", "Azure", "Google Cloud",
  "Terraform", "Datadog", "Prometheus", "Grafana", "Jenkins", "C", "C++", "C#", "Arduino", "Thymeleaf", "Bootstrap", "HTML and CSS", "Ollama", "OutSystems", "Katalon", "Jira", "Git",
] as const;

export const interests = ["Backend engineering", "Software architecture", "Data science", "Business analytics", "Cybersecurity", "Artificial intelligence"];
