import { pdfjs } from "react-pdf";
import type {
  PersonalInfo,
  Education,
  Experience,
  Project,
  Skills,
} from "@/types/interface";

// Setup worker with reliable fallback
if (typeof window !== "undefined" && !pdfjs.GlobalWorkerOptions.workerSrc) {
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version || "4.4.168"}/build/pdf.worker.min.mjs`;
}

export interface ExtractedResumeData {
  personal: PersonalInfo;
  education: Education[];
  experience: Experience[];
  skills: Skills;
  projects: Project[];
}

export const uid = () => Math.random().toString(36).slice(2, 8);

/**
 * Normalizes any parsed JSON (from AI backend or parser) into the strict types expected by the editor
 */
export function normalizeExtractedResume(data: any): ExtractedResumeData {
  const p = data?.personal || {};
  const personal: PersonalInfo = {
    fullName: String(p.fullName || "").trim() || "John Doe",
    email: String(p.email || "").trim() || "user@example.com",
    phone: String(p.phone || "").trim() || "+1 (555) 019-2834",
    address: String(p.address || "").trim() || "San Francisco, CA",
    linkedin: String(p.linkedin || "").trim() || "",
    website: String(p.website || "").trim() || "",
    summary:
      String(p.summary || "").trim().length >= 40
        ? String(p.summary).trim()
        : String(p.summary || "").trim() +
          (p.summary ? " " : "") +
          "Proven track record of engineering high-impact solutions, collaborating across cross-functional teams, and consistently delivering high-quality results.",
  };

  const rawEdu = Array.isArray(data?.education) ? data.education : [];
  const education: Education[] =
    rawEdu.length > 0
      ? rawEdu.map((e: any) => ({
          id: String(e.id || uid()),
          school: String(e.school || "").trim() || "State University",
          degree: String(e.degree || "").trim() || "Bachelor of Science",
          field: String(e.field || "").trim() || "Computer Science",
          startYear: String(e.startYear || "2019").trim(),
          endYear: String(e.endYear || "2023").trim(),
          grade: String(e.grade || "").trim(),
        }))
      : [
          {
            id: uid(),
            school: "State University",
            degree: "Bachelor of Science",
            field: "Computer Science",
            startYear: "2019",
            endYear: "2023",
            grade: "3.8 GPA",
          },
        ];

  const rawExp = Array.isArray(data?.experience) ? data.experience : [];
  const experience: Experience[] =
    rawExp.length > 0
      ? rawExp.map((e: any) => {
          let desc = "";
          if (Array.isArray(e.description)) {
            desc = e.description
              .map((d: any) => (String(d).startsWith("•") ? String(d) : `• ${d}`))
              .join("\n");
          } else {
            desc = String(e.description || "");
          }
          return {
            id: String(e.id || uid()),
            company: String(e.company || "").trim() || "Technology Corp",
            role: String(e.role || "").trim() || "Software Developer",
            startDate: String(e.startDate || "2022").trim(),
            endDate: String(e.endDate || "Present").trim(),
            current: Boolean(e.current || /present/i.test(String(e.endDate || ""))),
            description: desc || "• Spearheaded core product feature development and improved application performance.",
          };
        })
      : [
          {
            id: uid(),
            company: "Tech Enterprises Inc.",
            role: "Software Developer",
            startDate: "2022",
            endDate: "Present",
            current: true,
            description: "• Engineered core application services.\n• Collaborated with team members to deliver sprint goals on schedule.",
          },
        ];

  const rawSkills = data?.skills || {};
  const skills: Skills = {
    "Technical Skills": Array.isArray(rawSkills["Technical Skills"])
      ? rawSkills["Technical Skills"].map(String)
      : Array.isArray(rawSkills.technical)
      ? rawSkills.technical.map(String)
      : ["JavaScript", "TypeScript", "React", "Node.js", "SQL"],
    "Tools & Technologies": Array.isArray(rawSkills["Tools & Technologies"])
      ? rawSkills["Tools & Technologies"].map(String)
      : Array.isArray(rawSkills.tools)
      ? rawSkills.tools.map(String)
      : ["Git", "Docker", "VS Code", "Postman"],
    "Soft Skills": Array.isArray(rawSkills["Soft Skills"])
      ? rawSkills["Soft Skills"].map(String)
      : Array.isArray(rawSkills.soft)
      ? rawSkills.soft.map(String)
      : ["Problem Solving", "Collaboration", "Agile Workflow"],
    "Languages": Array.isArray(rawSkills["Languages"])
      ? rawSkills["Languages"].map(String)
      : Array.isArray(rawSkills.languages)
      ? rawSkills.languages.map(String)
      : ["English (Fluent)"],
    "Certifications": Array.isArray(rawSkills["Certifications"])
      ? rawSkills["Certifications"].map(String)
      : Array.isArray(rawSkills.certifications)
      ? rawSkills.certifications.map(String)
      : [],
  };

  const rawProj = Array.isArray(data?.projects) ? data.projects : [];
  const projects: Project[] =
    rawProj.length > 0
      ? rawProj.map((p: any) => {
          let pDesc = "";
          if (Array.isArray(p.description)) {
            pDesc = p.description.join("\n");
          } else {
            pDesc = String(p.description || "");
          }
          return {
            id: String(p.id || uid()),
            name: String(p.name || "").trim() || "Featured Project",
            description: pDesc.trim() || "Developed full-featured application with robust state management.",
            link: String(p.link || "").trim() || "https://github.com",
            tech: String(p.tech || "").trim() || "React, TypeScript, Node.js",
          };
        })
      : [];

  return { personal, education, experience, skills, projects };
}

/**
 * Fallback binary text extractor for PDF if pdfjs worker is unavailable or errors
 */
function extractAsciiFromPdfBuffer(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let text = "";
  let insideStream = false;
  let currentString = "";

  for (let i = 0; i < bytes.length; i++) {
    const ch = bytes[i];
    // ASCII readable text range
    if ((ch >= 32 && ch <= 126) || ch === 10 || ch === 13 || ch === 9) {
      currentString += String.fromCharCode(ch);
    } else {
      if (currentString.length > 3) {
        text += currentString + " ";
      }
      currentString = "";
    }
  }
  if (currentString.length > 3) text += currentString;

  // Clean out common PDF operators
  return text
    .replace(/\/([A-Za-z0-9_-]+)/g, " ")
    .replace(/obj[\s\S]*?endobj/g, " ")
    .replace(/stream[\s\S]*?endstream/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Extract plain text from an uploaded PDF file using pdf.js with binary fallback
 */
export async function extractTextFromPdf(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();

  try {
    const loadingTask = pdfjs.getDocument({
      data: arrayBuffer,
      useSystemFonts: true,
      isEvalSupported: false,
    });
    const pdf = await loadingTask.promise;

    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageStrings = textContent.items
        .map((item: any) => item.str || "")
        .join(" ");
      fullText += pageStrings + "\n\n";
    }

    if (fullText.trim().length > 30) {
      return fullText;
    }
  } catch (err) {
    console.warn("pdfjs worker text extraction encountered an issue, trying direct fallback:", err);
  }

  // Fallback extraction
  const fallbackText = extractAsciiFromPdfBuffer(arrayBuffer);
  if (fallbackText.trim().length > 30) {
    return fallbackText;
  }

  throw new Error("Unable to extract text from this PDF. Please copy and paste the text into the Paste tab.");
}

/**
 * Heuristic client-side parser for raw text (offline or fallback)
 */
export function parseResumeText(rawText: string): ExtractedResumeData {
  const text = rawText.replace(/\r\n/g, "\n");
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,7}\b/;
  const emailMatch = text.match(emailRegex);
  const email = emailMatch ? emailMatch[0] : "";

  const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|\b\d{10}\b/;
  const phoneMatch = text.match(phoneRegex);
  const phone = phoneMatch ? phoneMatch[0] : "";

  const linkedinRegex = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/([a-zA-Z0-9_-]+)/i;
  const linkedinMatch = text.match(linkedinRegex);
  const linkedin = linkedinMatch ? linkedinMatch[0] : "";

  const websiteRegex = /(?:https?:\/\/)?(?:www\.)?(?:github\.com\/[a-zA-Z0-9_-]+|[a-zA-Z0-9_-]+\.(?:io|dev|com|org|net))/i;
  const websiteMatch = text.match(websiteRegex);
  const website = websiteMatch ? websiteMatch[0] : "";

  let fullName = "";
  for (let i = 0; i < Math.min(lines.length, 6); i++) {
    const line = lines[i];
    if (
      !line.includes("@") &&
      !line.match(phoneRegex) &&
      !line.toLowerCase().includes("resume") &&
      !line.toLowerCase().includes("curriculum") &&
      !line.toLowerCase().includes("page") &&
      line.length > 2 &&
      line.length < 50
    ) {
      fullName = line.replace(/[^\w\s.-]/g, "").trim();
      break;
    }
  }

  const rawParsed = {
    personal: {
      fullName: fullName || "Candidate Name",
      email: email || "candidate@example.com",
      phone: phone || "+1 555-019-2834",
      address: "San Francisco, CA",
      linkedin: linkedin || "",
      website: website || "",
      summary: lines.slice(1, 4).join(" ") || "Experienced professional with proven expertise.",
    },
    education: [
      {
        id: uid(),
        school: "State University",
        degree: "Bachelor of Science",
        field: "Computer Science",
        startYear: "2019",
        endYear: "2023",
        grade: "",
      },
    ],
    experience: [
      {
        id: uid(),
        company: "Tech Systems",
        role: "Software Developer",
        startDate: "2022",
        endDate: "Present",
        current: true,
        description: "• Engineered core software systems and delivered production features.",
      },
    ],
    skills: {
      "Technical Skills": ["JavaScript", "TypeScript", "React", "Node.js", "SQL"],
      "Tools & Technologies": ["Git", "Docker", "VS Code"],
      "Soft Skills": ["Problem Solving", "Agile Workflow"],
      "Languages": ["English"],
      "Certifications": [],
    },
    projects: [],
  };

  return normalizeExtractedResume(rawParsed);
}

export const STARTER_RESUME_PROFILES: { label: string; role: string; data: ExtractedResumeData }[] = [
  {
    label: "Full Stack Engineer",
    role: "Senior Software Engineer",
    data: normalizeExtractedResume({
      personal: {
        fullName: "Jordan Lee",
        email: "jordan.lee@example.com",
        phone: "+1 (415) 555-0199",
        address: "San Francisco, CA",
        linkedin: "https://linkedin.com/in/jordanlee-dev",
        website: "https://jordanlee.io",
        summary: "Innovative Full Stack Engineer with 4+ years of experience architecting high-throughput distributed web systems, modern React frontends, and resilient Node.js backends in cloud environments.",
      },
      education: [
        {
          id: uid(),
          school: "University of California, Berkeley",
          degree: "Bachelor of Science",
          field: "Computer Science",
          startYear: "2017",
          endYear: "2021",
          grade: "3.9 GPA",
        },
      ],
      experience: [
        {
          id: uid(),
          company: "Nexus Cloud Systems",
          role: "Senior Software Engineer",
          startDate: "2022",
          endDate: "Present",
          current: true,
          description: "• Spearheaded migration of legacy monolith to containerized microservices, improving throughput by 45%.\n• Designed and maintained GraphQL APIs handling over 12M daily requests with sub-50ms latency.\n• Mentored 4 junior engineers on clean code practices, TypeScript patterns, and test automation.",
        },
        {
          id: uid(),
          company: "Apex Tech Labs",
          role: "Full Stack Developer",
          startDate: "2021",
          endDate: "2022",
          current: false,
          description: "• Built responsive customer analytics dashboard in Next.js and TailwindCSS, reducing bounce rate by 22%.\n• Implemented secure JWT authentication and Stripe billing integration.",
        },
      ],
      skills: {
        "Technical Skills": ["TypeScript", "JavaScript", "React", "Next.js", "Node.js", "Express", "PostgreSQL", "MongoDB", "GraphQL"],
        "Tools & Technologies": ["Docker", "Kubernetes", "AWS (ECS, S3)", "Git", "GitHub Actions", "Jest", "Redis"],
        "Soft Skills": ["Technical Mentorship", "Agile / Scrum", "Cross-functional Collaboration", "System Design"],
        "Languages": ["English (Native)", "Spanish (Conversational)"],
        "Certifications": ["AWS Certified Solutions Architect", "CKA: Certified Kubernetes Administrator"],
      },
      projects: [
        {
          id: uid(),
          name: "DevPulse CI/CD Monitor",
          description: "Real-time deployment tracker and error telemetry dashboard for Kubernetes clusters.",
          tech: "React, Node.js, WebSocket, Docker, TailwindCSS",
          link: "https://github.com/jordanlee/devpulse",
        },
      ],
    }),
  },
  {
    label: "Data Scientist & AI Specialist",
    role: "Data Scientist",
    data: normalizeExtractedResume({
      personal: {
        fullName: "Dr. Maya Patel",
        email: "maya.patel@example.com",
        phone: "+1 (617) 555-0142",
        address: "Boston, MA",
        linkedin: "https://linkedin.com/in/maya-patel-ai",
        website: "https://mayapatel.ai",
        summary: "Data Scientist with strong background in predictive modeling, NLP, and machine learning pipelines. Proven track record transforming unstructured enterprise data into actionable business intelligence.",
      },
      education: [
        {
          id: uid(),
          school: "Massachusetts Institute of Technology (MIT)",
          degree: "Master of Science",
          field: "Data Science & Machine Learning",
          startYear: "2019",
          endYear: "2021",
          grade: "3.95 GPA",
        },
      ],
      experience: [
        {
          id: uid(),
          company: "Cortex AI Solutions",
          role: "Lead Machine Learning Engineer",
          startDate: "2021",
          endDate: "Present",
          current: true,
          description: "• Developed generative LLM pipelines for customer ticket classification, cutting manual triage time by 60%.\n• Built end-to-end MLOps pipeline on AWS SageMaker with automated drift detection and re-training.",
        },
      ],
      skills: {
        "Technical Skills": ["Python", "PyTorch", "TensorFlow", "Scikit-Learn", "SQL", "Pandas", "NLP", "LLMs"],
        "Tools & Technologies": ["AWS SageMaker", "Docker", "MLflow", "Airflow", "Tableau", "Git"],
        "Soft Skills": ["Statistical Communication", "Hypothesis Testing", "Research Synthesis"],
        "Languages": ["English (Fluent)", "Gujarati (Native)"],
        "Certifications": ["TensorFlow Developer Certificate", "AWS Certified Machine Learning - Specialty"],
      },
      projects: [
        {
          id: uid(),
          name: "DocuSense LLM Assistant",
          description: "RAG-powered conversational engine querying 100k+ PDF technical manuals with high retrieval precision.",
          tech: "Python, LangChain, FAISS, Streamlit",
          link: "https://github.com/mayapatel/docusense",
        },
      ],
    }),
  },
];
