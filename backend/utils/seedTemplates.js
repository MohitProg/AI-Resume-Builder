import cron from "node-cron";
import Template from "../models/template.model.js";

export const PREDEFINED_TEMPLATES = [
  {
    templateKey: "modern-amber",
    name: "Modern Amber Minimalist",
    category: "Tech",
    badge: "Popular · ATS Optimized",
    atsScore: 99,
    description: "Crisp single-column layout with warm golden amber accents and clean section dividing rules.",
    recommendedFor: "Software Engineers, Product Managers, Full-Stack Developers & Tech Professionals",
    accentColor: "#d97706",
    secondaryColor: "#78350f",
    fontHeading: "Inter, sans-serif",
    fontBody: "Inter, sans-serif",
    features: [
      "100% ATS-friendly single-column layout",
      "Warm amber section borders and contact badges",
      "Structured skill categorization tags",
      "Clean chronological experience formatting",
    ],
    aiPromptInstructions: `
Use the "Modern Amber Minimalist" template design:
- Layout: Clean, single-column modern resume layout.
- Colors: Main text #1a1a1a, Accent color warm amber (#d97706) for section headings and subtle border-bottom lines (1.5px solid #d97706). Muted secondary text #555555.
- Typography: Inter for both headings and body text. Headings in bold uppercase with letter-spacing 0.5px.
- Spacing: Professional 14px section margins, bullet indentation 16px.
- Skills: Neatly categorized inline with bold category labels and comma-separated items.
- Header: Centered or clean left-aligned header with name in 26px bold, contact links separated by stylish bullet dots.
`,
    userId: null,
    isCustom: false,
  },
  {
    templateKey: "executive-brown",
    name: "Executive Classic Espresso",
    category: "Executive",
    badge: "Leadership · Formal",
    atsScore: 98,
    description: "Distinguished layout with deep espresso brown headers, serif typography, and formal leadership structure.",
    recommendedFor: "Directors, Senior Managers, Consultants, Strategists & Business Leaders",
    accentColor: "#3e2723",
    secondaryColor: "#8d6e63",
    fontHeading: "Playfair Display, serif",
    fontBody: "Inter, sans-serif",
    features: [
      "Authoritative serif heading typography",
      "Deep espresso accents (#2e2017) with warm tan lines",
      "Executive summary emphasized with left highlight border",
      "High impact bullet point formatting",
    ],
    aiPromptInstructions: `
Use the "Executive Classic Espresso" template design:
- Layout: Elegant, formal executive resume layout with high visual balance.
- Colors: Primary headings deep espresso brown (#2c1d11), horizontal divider rules #a1887f (1px solid), body text #212121.
- Typography: Playfair Display serif for the candidate's name (28px) and section headings (15px bold). Clean Inter for all body text and dates.
- Summary block: Highlighted with a subtle 3px left border in warm amber/brown (#8d6e63) and light italic emphasis.
- Experience: Bold role titles with company name and dates aligned flush-right on the same line.
`,
    userId: null,
    isCustom: false,
  },
  {
    templateKey: "technical-ats",
    name: "Technical ATS Pro",
    category: "Tech",
    badge: "100% Machine Parsable",
    atsScore: 100,
    description: "High-density, strict ATS-compliant format built specifically to bypass applicant tracking screening bots.",
    recommendedFor: "Backend Engineers, DevOps, Data Scientists, Cloud Architects & System Admins",
    accentColor: "#1e1e1e",
    secondaryColor: "#b45309",
    fontHeading: "Arial, sans-serif",
    fontBody: "Arial, sans-serif",
    features: [
      "Strict standard single-column text flow",
      "No tables, graphics, or nested textboxes for 100% ATS pass",
      "Grouped technical skills matrix",
      "Compact line spacing for maximum content capacity",
    ],
    aiPromptInstructions: `
Use the "Technical ATS Pro" template design:
- Layout: Pure single-column strictly adhering to all ATS parsing standards.
- Colors: High-contrast black and charcoal (#111111), with very subtle warm amber underlines (#b45309, 1px) under major section headings.
- Typography: Standard high-readability sans-serif (Arial or Inter), 10.5pt body text, 13pt bold uppercase section headers.
- Structure: Clear standard section titles (EXPERIENCE, EDUCATION, TECHNICAL SKILLS, PROJECTS).
- Skills: Grouped strictly as: Programming Languages, Frameworks & Libraries, Tools & Platforms, Databases, Cloud & DevOps.
`,
    userId: null,
    isCustom: false,
  },
  {
    templateKey: "compact-minimal",
    name: "Compact Single-Column",
    category: "General",
    badge: "Space Saver · 1 Page",
    atsScore: 99,
    description: "Streamlined single-page resume with efficient horizontal spacing, perfect for entry-level and fresh graduates.",
    recommendedFor: "Fresh Graduates, Career Switchers, Interns & Junior Developers",
    accentColor: "#b45309",
    secondaryColor: "#57534e",
    fontHeading: "Inter, sans-serif",
    fontBody: "Inter, sans-serif",
    features: [
      "Guaranteed single-page fit with tight spacing",
      "Inline dates and company metadata",
      "Compact bullet points with high readability",
      "Balanced whitespace that never feels cluttered",
    ],
    aiPromptInstructions: `
Use the "Compact Single-Column" template design:
- Layout: Space-optimized 1-page layout with compact 10mm margins.
- Colors: Charcoal body (#262626), warm amber accents (#b45309) for category headers and link highlights.
- Typography: Inter with 10pt body text and 1.3 line height to comfortably fit all sections without overflow.
- Experience & Education: Company, degree, and date placed on single compact row with bold font weights.
- Zero unnecessary padding to ensure zero-risk of multi-page spillover.
`,
    userId: null,
    isCustom: false,
  },
  {
    templateKey: "creative-ochre",
    name: "Creative Ochre Modern",
    category: "Creative",
    badge: "Portfolio & Design",
    atsScore: 97,
    description: "Modern layout with warm ochre visual badges, elegant typography, and project link highlights.",
    recommendedFor: "UI/UX Designers, Frontend Developers, Design Technologists & Content Creators",
    accentColor: "#d97706",
    secondaryColor: "#78350f",
    fontHeading: "DM Serif Display, serif",
    fontBody: "Inter, sans-serif",
    features: [
      "Sophisticated serif title with modern body font",
      "Distinctive warm ochre pill badges for key technologies",
      "Highlighted project showcase cards",
      "Refined portfolio & social link formatting",
    ],
    aiPromptInstructions: `
Use the "Creative Ochre Modern" template design:
- Layout: Modern portfolio-friendly layout with warm ochre styling.
- Colors: Main text #1c1917, Warm ochre accent #d97706, secondary warm beige background accents.
- Typography: DM Serif Display or Playfair Display for Candidate Name (28px) and section headers (14px). Clean Inter (10.5px) for description.
- Projects Section: Highlight project titles with clickable links and technology pill tags with light warm background (#fef3c7).
- Header: Elegant centered name with subtitle/tagline and clean horizontal contact info strip.
`,
    userId: null,
    isCustom: false,
  },
  {
    templateKey: "academic-clean",
    name: "Academic & Research Ivory",
    category: "Academic",
    badge: "Scholarly · Research",
    atsScore: 98,
    description: "Comprehensive layout emphasizing Education, Research, Publications, Projects, and Certifications.",
    recommendedFor: "Researchers, Master/PhD Students, Data Scientists & Academics",
    accentColor: "#451a03",
    secondaryColor: "#92400e",
    fontHeading: "Times New Roman, serif",
    fontBody: "Inter, sans-serif",
    features: [
      "Prioritized Education and Academic Project sections",
      "Clean publication & research bullet structure",
      "Formal academic typography and traditional dividing lines",
      "Detailed certifications and coursework formatting",
    ],
    aiPromptInstructions: `
Use the "Academic & Research Ivory" template design:
- Layout: Formal academic curriculum-vitae inspired resume layout.
- Colors: Classic deep brown/charcoal (#1c1917), muted warm bronze lines (#92400e, 1px).
- Section Order: 1. Header, 2. Summary/Research Focus, 3. Education, 4. Research & Projects, 5. Experience, 6. Skills, 7. Certifications & Honors.
- Typography: Classic serif heading with clean modern body text. Detailed GPA, honors, thesis, and relevant coursework clearly listed under Education entries.
`,
    userId: null,
    isCustom: false,
  },
];

/**
 * Seeds all predefined templates into the database using upsert
 */
export async function seedPredefinedTemplates() {
  try {
    let seededCount = 0;
    for (const item of PREDEFINED_TEMPLATES) {
      await Template.findOneAndUpdate(
        { templateKey: item.templateKey },
        { ...item },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      seededCount++;
    }
    console.log(`[Template Seeder] Successfully synchronized ${seededCount} predefined templates in DB.`);
    return true;
  } catch (err) {
    console.error("[Template Seeder Error] Failed to seed predefined templates:", err.message);
    return false;
  }
}

/**
 * Initializes template seeding at server boot and registers a cron job
 * to keep templates synchronized periodically (every 12 hours)
 */
export function initTemplateSeederAndCron() {
  // 1. Run immediately on server boot
  seedPredefinedTemplates();

  // 2. Schedule cron job: runs at midnight & noon every day (0 */12 * * *)
  cron.schedule("0 */12 * * *", async () => {
    console.log("[Cron Job] Running scheduled template synchronization...");
    await seedPredefinedTemplates();
  });

  console.log("[Cron Job] Template auto-sync cron job registered (runs every 12 hours).");
}
