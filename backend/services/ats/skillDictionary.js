const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Curated skills with aliases. Matching is case-insensitive and uses word-like
 * boundaries so "React" does not match "reactive" and "C++" still matches.
 */
export const SKILL_DICTIONARY = [
  // Languages
  { name: "JavaScript", category: "language", aliases: ["javascript", "ecmascript"] },
  { name: "TypeScript", category: "language", aliases: ["typescript"] },
  { name: "Python", category: "language", aliases: ["python"] },
  { name: "Java", category: "language", aliases: ["java"] },
  { name: "C++", category: "language", aliases: ["c++"] },
  { name: "C#", category: "language", aliases: ["c#"] },
  { name: "Go", category: "language", aliases: ["golang", "go programming"] },
  { name: "Ruby", category: "language", aliases: ["ruby"] },
  { name: "PHP", category: "language", aliases: ["php"] },
  { name: "Swift", category: "language", aliases: ["swift"] },
  { name: "Kotlin", category: "language", aliases: ["kotlin"] },
  { name: "Rust", category: "language", aliases: ["rust"] },
  { name: "Scala", category: "language", aliases: ["scala"] },
  { name: "SQL", category: "language", aliases: ["sql"] },
  { name: "HTML", category: "language", aliases: ["html", "html5"] },
  { name: "CSS", category: "language", aliases: ["css", "css3"] },
  { name: "Sass", category: "language", aliases: ["sass", "scss"] },
  { name: "Bash", category: "language", aliases: ["bash", "shell scripting"] },
  { name: "PowerShell", category: "language", aliases: ["powershell"] },

  // Frontend
  { name: "React", category: "technical", aliases: ["react", "react.js", "reactjs"] },
  { name: "React Native", category: "technical", aliases: ["react native"] },
  { name: "Next.js", category: "technical", aliases: ["next.js", "nextjs", "next js"] },
  { name: "Vue.js", category: "technical", aliases: ["vue", "vue.js", "vuejs"] },
  { name: "Angular", category: "technical", aliases: ["angular", "angularjs"] },
  { name: "Svelte", category: "technical", aliases: ["svelte", "sveltekit"] },
  { name: "Tailwind CSS", category: "technical", aliases: ["tailwind", "tailwindcss", "tailwind css"] },
  { name: "Redux", category: "technical", aliases: ["redux", "redux toolkit"] },
  { name: "Webpack", category: "technical", aliases: ["webpack"] },
  { name: "Vite", category: "technical", aliases: ["vite", "vitejs"] },
  { name: "jQuery", category: "technical", aliases: ["jquery"] },
  { name: "Accessibility (WCAG)", category: "technical", aliases: ["wcag", "accessibility", "a11y"] },

  // Backend / APIs
  { name: "Node.js", category: "technical", aliases: ["node.js", "nodejs", "node js"] },
  { name: "Express.js", category: "technical", aliases: ["express.js", "expressjs", "express js"] },
  { name: "NestJS", category: "technical", aliases: ["nestjs", "nest.js"] },
  { name: "Django", category: "technical", aliases: ["django"] },
  { name: "Flask", category: "technical", aliases: ["flask"] },
  { name: "FastAPI", category: "technical", aliases: ["fastapi"] },
  { name: "Spring Boot", category: "technical", aliases: ["spring boot", "springboot"] },
  { name: ".NET", category: "technical", aliases: [".net", "asp.net", "dotnet"] },
  { name: "REST APIs", category: "technical", aliases: ["rest api", "rest apis", "restful api", "restful apis", "restful"] },
  { name: "GraphQL", category: "technical", aliases: ["graphql"] },
  { name: "gRPC", category: "technical", aliases: ["grpc"] },
  { name: "WebSockets", category: "technical", aliases: ["websocket", "websockets"] },
  { name: "Microservices", category: "technical", aliases: ["microservices", "microservice"] },
  { name: "Authentication", category: "technical", aliases: ["oauth", "jwt", "authentication", "single sign-on", "sso"] },

  // Data / AI
  { name: "Machine Learning", category: "technical", aliases: ["machine learning", "ml models"] },
  { name: "Deep Learning", category: "technical", aliases: ["deep learning", "neural networks"] },
  { name: "Artificial Intelligence", category: "technical", aliases: ["artificial intelligence", "ai"] },
  { name: "Generative AI", category: "technical", aliases: ["generative ai", "genai", "llm", "llms", "large language models"] },
  { name: "NLP", category: "technical", aliases: ["nlp", "natural language processing"] },
  { name: "Computer Vision", category: "technical", aliases: ["computer vision"] },
  { name: "PyTorch", category: "technical", aliases: ["pytorch"] },
  { name: "TensorFlow", category: "technical", aliases: ["tensorflow"] },
  { name: "Scikit-learn", category: "technical", aliases: ["scikit-learn", "sklearn", "scikit learn"] },
  { name: "Pandas", category: "technical", aliases: ["pandas"] },
  { name: "NumPy", category: "technical", aliases: ["numpy"] },
  { name: "Data Analysis", category: "technical", aliases: ["data analysis", "data analytics"] },
  { name: "Data Visualization", category: "technical", aliases: ["data visualization", "data visualisation"] },
  { name: "Statistics", category: "technical", aliases: ["statistics", "statistical analysis"] },
  { name: "ETL", category: "technical", aliases: ["etl", "data pipelines"] },
  { name: "Big Data", category: "technical", aliases: ["big data", "spark", "apache spark", "hadoop"] },
  { name: "Power BI", category: "technical", aliases: ["power bi", "powerbi"] },
  { name: "Tableau", category: "technical", aliases: ["tableau"] },
  { name: "Excel", category: "technical", aliases: ["excel", "microsoft excel", "spreadsheets"] },

  // Databases / Cloud / DevOps
  { name: "PostgreSQL", category: "technical", aliases: ["postgresql", "postgres"] },
  { name: "MySQL", category: "technical", aliases: ["mysql"] },
  { name: "MongoDB", category: "technical", aliases: ["mongodb", "mongo"] },
  { name: "Redis", category: "technical", aliases: ["redis"] },
  { name: "SQL Server", category: "technical", aliases: ["sql server", "mssql"] },
  { name: "Oracle", category: "technical", aliases: ["oracle database", "oracle db"] },
  { name: "AWS", category: "technical", aliases: ["aws", "amazon web services"] },
  { name: "Azure", category: "technical", aliases: ["azure", "microsoft azure"] },
  { name: "Google Cloud", category: "technical", aliases: ["google cloud", "gcp", "google cloud platform"] },
  { name: "Docker", category: "technical", aliases: ["docker", "containerization"] },
  { name: "Kubernetes", category: "technical", aliases: ["kubernetes", "k8s"] },
  { name: "Terraform", category: "technical", aliases: ["terraform"] },
  { name: "CI/CD", category: "technical", aliases: ["ci/cd", "continuous integration", "continuous delivery", "continuous deployment"] },
  { name: "Git", category: "technical", aliases: ["git"] },
  { name: "GitHub", category: "technical", aliases: ["github"] },
  { name: "GitLab", category: "technical", aliases: ["gitlab"] },
  { name: "Linux", category: "technical", aliases: ["linux", "unix"] },
  { name: "Serverless", category: "technical", aliases: ["serverless", "lambda"] },
  { name: "Kafka", category: "technical", aliases: ["kafka", "apache kafka"] },
  { name: "RabbitMQ", category: "technical", aliases: ["rabbitmq"] },
  { name: "Elasticsearch", category: "technical", aliases: ["elasticsearch"] },
  { name: "Nginx", category: "technical", aliases: ["nginx"] },

  // Testing / QA
  { name: "Jest", category: "technical", aliases: ["jest"] },
  { name: "Cypress", category: "technical", aliases: ["cypress"] },
  { name: "Playwright", category: "technical", aliases: ["playwright"] },
  { name: "Selenium", category: "technical", aliases: ["selenium"] },
  { name: "Unit Testing", category: "technical", aliases: ["unit testing", "unit tests"] },
  { name: "Test Automation", category: "technical", aliases: ["test automation", "automated testing"] },

  // Design / Product / Business
  { name: "Figma", category: "tools", aliases: ["figma"] },
  { name: "Adobe Photoshop", category: "tools", aliases: ["photoshop", "adobe photoshop"] },
  { name: "Adobe Illustrator", category: "tools", aliases: ["illustrator", "adobe illustrator"] },
  { name: "UI Design", category: "technical", aliases: ["ui design", "user interface design"] },
  { name: "UX Design", category: "technical", aliases: ["ux design", "user experience design", "ux research"] },
  { name: "Product Management", category: "business", aliases: ["product management", "product manager"] },
  { name: "Agile", category: "business", aliases: ["agile", "scrum", "kanban"] },
  { name: "Project Management", category: "business", aliases: ["project management", "program management"] },
  { name: "Stakeholder Management", category: "business", aliases: ["stakeholder management", "stakeholder communication"] },
  { name: "Leadership", category: "business", aliases: ["leadership", "people management", "team leadership"] },
  { name: "Marketing", category: "business", aliases: ["marketing", "digital marketing"] },
  { name: "SEO", category: "business", aliases: ["seo", "search engine optimization"] },
  { name: "Sales", category: "business", aliases: ["sales", "business development"] },
  { name: "Customer Service", category: "business", aliases: ["customer service", "customer support", "client support"] },
  { name: "Financial Analysis", category: "business", aliases: ["financial analysis", "financial modeling", "finance"] },
  { name: "Accounting", category: "business", aliases: ["accounting", "bookkeeping"] },
  { name: "Human Resources", category: "business", aliases: ["human resources", "hr", "recruiting", "talent acquisition"] },
  { name: "Operations", category: "business", aliases: ["operations", "operations management"] },
  { name: "Supply Chain", category: "business", aliases: ["supply chain", "logistics"] },
  { name: "Communication", category: "soft", aliases: ["communication", "written communication", "verbal communication"] },
  { name: "Problem Solving", category: "soft", aliases: ["problem solving", "problem-solving", "analytical thinking"] },
  { name: "Collaboration", category: "soft", aliases: ["collaboration", "cross-functional collaboration", "teamwork"] },
  { name: "Time Management", category: "soft", aliases: ["time management", "prioritization"] },
  { name: "Adaptability", category: "soft", aliases: ["adaptability", "flexibility"] },
  { name: "Mentoring", category: "soft", aliases: ["mentoring", "mentorship", "coaching"] },
];

const buildAliasPattern = (alias) => {
  const normalizedAlias = String(alias).trim().toLowerCase();
  const pieces = normalizedAlias.split(/\s+/).map(escapeRegex);
  const startsWithWord = /^[a-z0-9]/i.test(normalizedAlias);
  const endsWithWord = /[a-z0-9]$/i.test(normalizedAlias);
  const prefix = startsWithWord ? "(?<![a-z0-9])" : "";
  const suffix = endsWithWord ? "(?![a-z0-9])" : "";
  return new RegExp(`${prefix}${pieces.join("\\s+")}${suffix}`, "gi");
};

const COMPILED_SKILLS = SKILL_DICTIONARY.map((skill) => ({
  ...skill,
  aliases: skill.aliases.map((alias) => String(alias).toLowerCase()),
  patterns: skill.aliases.map((alias) => buildAliasPattern(alias)),
}));

export const SKILLS_BY_NAME = new Map(
  COMPILED_SKILLS.map((skill) => [skill.name.toLowerCase(), skill]),
);

export const countRegexMatches = (text, regex) => {
  if (!text) return 0;
  regex.lastIndex = 0;
  let count = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    count += 1;
    if (match.index === regex.lastIndex) regex.lastIndex += 1;
  }
  return count;
};

export const countSkillMatches = (text, skill) => {
  if (!text) return 0;
  let total = 0;
  for (const pattern of skill.patterns) {
    total += countRegexMatches(text, pattern);
  }
  return total;
};

export const extractSkillsFromText = (text) => {
  if (!text) return [];
  const results = [];
  for (const skill of COMPILED_SKILLS) {
    const count = countSkillMatches(text, skill);
    if (count > 0) {
      results.push({
        name: skill.name,
        category: skill.category,
        count,
      });
    }
  }
  return results.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
};

export const findSkillByName = (name) => {
  if (!name) return null;
  return SKILLS_BY_NAME.get(String(name).trim().toLowerCase()) || null;
};

export const getCompiledSkills = () => COMPILED_SKILLS;
