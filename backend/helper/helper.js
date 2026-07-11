import puppeteer from "puppeteer";
import { GeminiClient } from "../utils/AI.Model/Gemini.js";

export function extractPublicId(url) {
  const match = url.match(/\/upload\/v\d+\/(.+)\.[a-zA-Z0-9]+$/);
  return match ? match[1] : null;
}

export const generateResumePDF = async (userDetails) => {
  const resumeHTML = await GeminiClient(`
You are an expert resume writer and HTML resume designer.

Your task is to generate a professional, ATS-friendly, one-page resume using ONLY the information provided below.

=========================
USER DATA
=========================

Personal Information:
${JSON.stringify(userDetails.personal)}

Skills:
${JSON.stringify(userDetails.skills)}

Experience:
${JSON.stringify(userDetails.experience)}

Education:
${JSON.stringify(userDetails.education)}

Projects:
${JSON.stringify(userDetails.projects)}

=========================
IMPORTANT CONTENT RULES
=========================

1. Use ONLY the information provided above.
2. NEVER invent, assume, exaggerate, or hallucinate any information.
3. NEVER create fake companies, job titles, dates, certifications, achievements, percentages, or technologies.
4. NEVER write metrics like "Improved performance by 40%" unless that exact information exists in the input.
5. If a section is empty, omit that section completely.
6. You may rewrite the user's content to improve grammar and professionalism, but DO NOT change its meaning.
7. Do not add experience, projects, education, certifications, or skills that are not present in the provided data.
8. The resume must accurately represent the user's actual information.

These content rules are NEVER overridden by custom instructions. Custom instructions may change design, layout, style, or theme — never fabricated content.

=========================
DEFAULT DESIGN REQUIREMENTS (use ONLY if not overridden below)
=========================

- Modern and ATS-friendly.
- Google Fonts: Playfair Display for the name, Inter for all other text.
- Clean spacing and typography, professional appearance.
- Font sizes: Name 28px, Section headings 14px, Body 11px.
- Line height: 1.4 for body text, 1.2 for headings.
- Section spacing: 16px margin-bottom between major sections.
- Item spacing: 8px margin-bottom between individual entries (e.g. each job, each education entry).
- Section heading padding: 4px bottom padding with a 1px border-bottom to separate from content.
- Paragraph/bullet spacing: 4px margin-bottom between bullet points.
- Header section: 20px margin-bottom after name/contact block before Summary starts.
- Consistent horizontal padding: 0 (content should span the full margin-adjusted width, no extra indentation unless it's a bullet list).
- Bullet list indentation: 18px left padding.

These are DEFAULTS. If the user's custom instructions below specify a different font, color, theme, layout, tone, style, spacing, or sizing, you MUST follow the user's instructions instead of these defaults. Only use the defaults for anything the user did NOT specify.

=========================
PAGE REQUIREMENTS (always fixed, not overridable)
=========================

- Exactly one A4 page.
- Size: 210mm x 297mm.
- No overflow.
- Margin: 15mm (unless the user explicitly requests a different margin).

=========================
HTML REQUIREMENTS
=========================

- Return ONLY valid HTML.
- Start with:
<!DOCTYPE html>

- Include:
<meta charset="UTF-8">

- Include Google Fonts using <link>.
- Put all CSS inside a <style> tag.
- Include:

@page {
  size: A4;
  margin: 0;
}

@media print {
  body {
    margin: 0;
  }
}

- No markdown.
- No explanations.
- No backticks.
- No text before or after the HTML.

=========================
SECTION ORDER (default, unless custom instructions specify a different order)
=========================

1. Header
2. Professional Summary (only summarize from the provided information)
3. Experience (omit if empty)
4. Education (omit if empty)
5. Skills (group by the provided categories)
6. Projects (omit if empty)
7. Certifications (only if explicitly provided)

=========================
SUMMARY RULES
=========================

The Professional Summary must be based ONLY on the user's actual data.

- Mention years of experience only if provided.
- Mention technologies only if provided.
- Mention domains only if provided.
- Never claim leadership, achievements, or expertise unless supported by the input.

=========================
CUSTOM INSTRUCTIONS (HIGHEST PRIORITY FOR STYLE/DESIGN/LAYOUT)
=========================

${
  userDetails?.customprompt
    ? `
The user has provided the following custom instructions. These OVERRIDE any conflicting design, font, color, theme, layout, or section-order rules above. Content rules (accuracy, no hallucination) still apply and are NEVER overridden.

User's custom instructions:
${userDetails.customprompt}
`
    : `
No custom instructions were provided. Use the default design requirements above exactly as specified.
`
}

Return ONLY the HTML.
`);

  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  await page.setContent(resumeHTML);

  const pdfBuffer = await page.pdf({
    format: "A4",
    printBackground: true,
    margin: { top: "20px", bottom: "20px", left: "20px", right: "20px" },
  });

  await browser.close();

  const buffer = Buffer.from(pdfBuffer);

  return buffer;
};
