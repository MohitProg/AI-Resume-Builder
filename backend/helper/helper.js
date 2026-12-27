import puppeteer from "puppeteer";
import { GeminiClient } from "../utils/AI.Model/Gemini.js";

export function extractPublicId(url) {
  if (typeof url !== "string" || !url.trim()) return null;
  const match = url.trim().match(/\/upload\/(?:v\d+\/)?(.+?)\.[a-zA-Z0-9]+(?:\?.*)?$/);
  return match ? match[1] : null;
}

export const generateResumePDF = async (userDetails, selectedModel) => {
  const modelToUse = selectedModel || userDetails?.model || "gemini-2.5-flash";

  const resumeHTML = await GeminiClient(`
You are an expert resume writer and HTML resume designer.

Your task is to generate a complete, professional, ATS-friendly resume using ALL the information provided below.

=========================
USER DATA
=========================

Personal Information:
${JSON.stringify(userDetails?.personal || {})}

Skills:
${JSON.stringify(userDetails?.skills || {})}

Experience:
${JSON.stringify(userDetails?.experience || [])}

Education:
${JSON.stringify(userDetails?.education || [])}

Projects:
${JSON.stringify(userDetails?.projects || [])}

=========================
MANDATORY COMPLETENESS RULES (NEVER OMIT DATA)
=========================

1. CRITICAL: You MUST render and include EVERY section provided in the USER DATA above that contains data:
   - Header / Contact Information (Candidate Name, Email, Phone, Location, LinkedIn, Website/Portfolio)
   - Professional Summary / About Me (if provided)
   - Work Experience (Include ALL jobs, company names, titles, employment dates, and bullet points)
   - Education (Include ALL schools, degrees, majors, and graduation years — DO NOT OMIT EDUCATION)
   - Skills (Include ALL skill categories: Technical Skills, Tools & Technologies, Soft Skills, Languages, etc. — DO NOT OMIT SKILLS)
   - Projects (Include ALL projects with descriptions, tech stacks, and links — DO NOT OMIT PROJECTS)
   - Certifications (Include if present)

   DO NOT OMIT, DROP, OR SHORTEN ANY SECTION TO SAVE SPACE! Every piece of information the user entered MUST be clearly rendered in the resume HTML.

2. NEVER invent, assume, exaggerate, or hallucinate any information.
3. NEVER create fake companies, job titles, dates, certifications, achievements, percentages, or technologies.
4. If a section is completely empty (e.g. empty array []), omit only that specific empty section.
5. You may polish grammar and professionalism, but DO NOT remove entries or facts.

=========================
DESIGN & PAGE FLOW RULES
=========================

- Layout: Clean, high-readability ATS single-column or balanced layout.
- Spacing & Flow:
  - All sections must flow continuously and naturally.
  - NEVER insert hard manual page breaks (<div style="page-break-after: always;">) that leave half-empty pages or awkward white spaces!
  - Every job item, education item, and project item must have CSS: "break-inside: avoid; page-break-inside: avoid;" to ensure individual entries are never severed mid-sentence across page splits.
- Typography:
  - Candidate Name: 22px to 26px bold.
  - Section Headings: 12px to 14px bold uppercase, with a crisp 1px border-bottom rule to cleanly distinguish sections.
  - Job/Degree Titles: 11px to 12px bold.
  - Body & Bullets: 10px to 11px (line-height: 1.35 to 1.4).
  - Margin between major sections: 10px to 14px.
  - Margin between individual entries: 6px to 8px.
  - Bullet indentation: 16px left padding with 2px to 3px spacing between bullets.
- Page Fitting:
  - If the content is standard volume, the compact sizing will naturally fit onto ONE (1) clean page.
  - If the content is extensive, it will seamlessly and naturally flow onto page 2 with zero awkward gaps or orphan headers.

=========================
HTML REQUIREMENTS
=========================

- Return ONLY valid HTML.
- Start with: <!DOCTYPE html>
- Include: <meta charset="UTF-8">
- Include Google Fonts using <link> (Inter, Playfair Display).
- Put all CSS inside a <style> tag.
- Include in CSS:

@page {
  size: A4;
  margin: 0;
}

body {
  margin: 0;
  padding: 0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #1a1a1a;
  background-color: #ffffff;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.section-block {
  margin-bottom: 12px;
}

.item-block, .job-item, .edu-item, .project-item {
  break-inside: avoid;
  page-break-inside: avoid;
  margin-bottom: 6px;
}

- No markdown code fences (\`\`\`html).
- No explanations.
- No text before or after the HTML.

=========================
SECTION ORDER
=========================

1. Header
2. Professional Summary
3. Experience
4. Education
5. Skills
6. Projects
7. Certifications (if present)

=========================
CUSTOM INSTRUCTIONS (HIGHEST PRIORITY FOR STYLE/DESIGN/LAYOUT)
=========================

${userDetails?.customprompt
      ? `
The user has provided the following custom instructions. These OVERRIDE any conflicting design, font, color, theme, layout, or section-order rules above. Content completeness and accuracy rules (never omit user data, never hallucinate) still apply and are NEVER overridden.

User's custom instructions:
${userDetails.customprompt}
`
      : `
No custom instructions were provided. Use clean modern ATS styling.
`
    }

Return ONLY the clean HTML document.
`, modelToUse);

  // Clean any markdown wrapper if returned by AI
  const cleanHTML = resumeHTML
    .replace(/^```html\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  // const browser = await puppeteer.launch({
  //   args: ["--no-sandbox", "--disable-setuid-sandbox"],
  // });
  // const page = await browser.newPage();

  // await page.setContent(cleanHTML, { waitUntil: "networkidle0" });

  // const pdfBuffer = await page.pdf({
  //   format: "A4",
  //   printBackground: true,
  //   margin: { top: "14mm", bottom: "14mm", left: "14mm", right: "14mm" },
  // });

  // await browser.close();

  // const buffer = Buffer.from(pdfBuffer);

  // return buffer;

  const MM_TO_PX = 96 / 25.4;
  const MARGIN_MM = 14;
  const usableW = Math.floor((210 - MARGIN_MM * 2) * MM_TO_PX); // ~688px
  const usableH = Math.floor((297 - MARGIN_MM * 2) * MM_TO_PX); // ~1017px

  const browser = await puppeteer.launch({
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();

    // Match the width the PDF will actually lay out at
    await page.setViewport({ width: usableW, height: usableH });
    await page.setContent(cleanHTML, { waitUntil: "networkidle0" });
    await page.emulateMediaType("print");

    const contentHeight = await page.evaluate(
      () => document.documentElement.scrollHeight
    );

    // Shrink only if content is taller than one page (never enlarge)
    const scale = Math.min(1, usableH / contentHeight);

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: `${MARGIN_MM}mm`,
        bottom: `${MARGIN_MM}mm`,
        left: `${MARGIN_MM}mm`,
        right: `${MARGIN_MM}mm`,
      },
      scale: Math.max(scale * 0.98, 0.1), // 2% safety buffer; Puppeteer min scale is 0.1
      pageRanges: "1",                    // hard guarantee: only page 1
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close(); // always closes, even on error
  }
};
