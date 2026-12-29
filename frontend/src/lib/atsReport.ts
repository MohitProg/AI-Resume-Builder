import type { AtsReport } from "@/types/ats";

const escapeHtml = (value: unknown) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const findingsBlock = (
  title: string,
  items: AtsReport["analysis"]["issues"]["critical"],
  tone: string,
) => {
  if (items.length === 0) {
    return `<section class="finding-group"><h3>${escapeHtml(title)}</h3><p class="muted">None</p></section>`;
  }
  return `<section class="finding-group">
    <h3 class="${tone}">${escapeHtml(title)}</h3>
    ${items
      .map(
        (item) => `<article class="finding">
          <div class="finding-head"><strong>${escapeHtml(item.title)}</strong><span class="pill">${escapeHtml(item.category)}</span></div>
          <p>${escapeHtml(item.detail)}</p>
          ${
            item.recommendation
              ? `<p class="recommendation"><strong>What to do:</strong> ${escapeHtml(item.recommendation)}</p>`
              : ""
          }
        </article>`,
      )
      .join("")}
  </section>`;
};

export const buildAtsReportHtml = (report: AtsReport) => {
  const { analysis } = report;
  const generatedAt = new Date().toLocaleString();

  const categories = analysis.categories
    .map(
      (category) => `<tr>
        <td>${escapeHtml(category.label)}</td>
        <td class="score-cell">${category.score}/100</td>
        <td>${escapeHtml(category.summary)}</td>
      </tr>`,
    )
    .join("");

  const sectionRows = analysis.sections.items
    .map(
      (section) => `<tr>
        <td>${escapeHtml(section.label)}</td>
        <td>${section.present ? "Found" : "Missing"}</td>
        <td>${section.wordCount} words</td>
        <td>${escapeHtml(section.summary)}</td>
      </tr>`,
    )
    .join("");

  const formattingRows = analysis.formatting.checks
    .map(
      (check) => `<tr>
        <td>${escapeHtml(check.label)}</td>
        <td class="status-${escapeHtml(check.status)}">${escapeHtml(check.status)}</td>
        <td>${escapeHtml(check.detail)}${check.recommendation ? `<div class="recommendation"><strong>What to do:</strong> ${escapeHtml(check.recommendation)}</div>` : ""}</td>
      </tr>`,
    )
    .join("");

  const contactRows = [
    ["Name", analysis.personalInfo.name],
    ["Email", analysis.personalInfo.email],
    ["Phone", analysis.personalInfo.phone],
    ["Location", analysis.personalInfo.location],
    ["LinkedIn", analysis.personalInfo.linkedin],
    ["Website / Portfolio", analysis.personalInfo.website],
  ]
    .map(
      ([label, value]) => `<tr>
        <td>${escapeHtml(label)}</td>
        <td>${value ? escapeHtml(value) : `<span class="muted">Not detected</span>`}</td>
      </tr>`,
    )
    .join("");

  const skillChips = (items: string[], variant = "") =>
    items.length > 0
      ? `<div class="chips">${items
          .map((item) => `<span class="chip ${variant}">${escapeHtml(item)}</span>`)
          .join("")}</div>`
      : `<p class="muted">None</p>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>ATS Report — ${escapeHtml(report.fileName)}</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 32px; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; background: #f5f7fa; line-height: 1.5; }
  main { max-width: 900px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 32px; }
  h1 { font-size: 24px; margin: 0 0 4px; }
  h2 { font-size: 17px; margin: 28px 0 10px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0; }
  h3 { font-size: 14px; margin: 16px 0 8px; }
  p { margin: 6px 0; font-size: 13px; }
  .muted { color: #64748b; }
  .meta { color: #475569; font-size: 12.5px; }
  .hero { display: flex; flex-wrap: wrap; gap: 20px; justify-content: space-between; align-items: center; padding: 20px; border-radius: 14px; background: #eff6ff; border: 1px solid #bfdbfe; }
  .score { font-size: 42px; font-weight: 700; color: #1d4ed8; line-height: 1; }
  .score small { display: block; font-size: 12px; font-weight: 500; color: #64748b; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; margin: 8px 0; font-size: 12.5px; }
  th, td { text-align: left; vertical-align: top; padding: 8px 10px; border-bottom: 1px solid #e2e8f0; }
  th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; }
  .score-cell { font-weight: 700; white-space: nowrap; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 11.5px; border: 1px solid #cbd5e1; background: #f1f5f9; }
  .chip.matched { background: #f0fdf4; border-color: #bbf7d0; color: #15803d; }
  .chip.missing { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
  .status-pass { color: #15803d; font-weight: 600; }
  .status-warning { color: #b45309; font-weight: 600; }
  .status-info { color: #1d4ed8; font-weight: 600; }
  .status-fail { color: #b91c1c; font-weight: 600; }
  .finding { border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 12px; margin-bottom: 8px; }
  .finding-head { display: flex; justify-content: space-between; gap: 8px; align-items: baseline; }
  .pill { font-size: 10.5px; color: #64748b; background: #f1f5f9; border-radius: 999px; padding: 2px 8px; white-space: nowrap; }
  .recommendation { color: #475569; font-size: 12.5px; }
  .disclaimer { margin-top: 28px; padding: 12px 14px; border-radius: 10px; background: #eff6ff; border: 1px solid #bfdbfe; font-size: 12px; color: #1e40af; }
  @media print { body { background: #ffffff; padding: 0; } main { border: 0; padding: 16px; max-width: none; } }
</style>
</head>
<body>
<main>
  <header>
    <h1>ATS Resume Analysis Report</h1>
    <p class="meta">${escapeHtml(report.fileName)} · ${escapeHtml(report.fileType.toUpperCase())} · Generated ${escapeHtml(generatedAt)}${analysis.meta.jobTitle ? ` · Target role: ${escapeHtml(analysis.meta.jobTitle)}` : ""}</p>
  </header>

  <section class="hero">
    <div>
      <div class="muted" style="font-size:11px;text-transform:uppercase;letter-spacing:.08em;font-weight:600;">Overall ATS score</div>
      <div class="score">${analysis.overallScore}<small>/ 100</small></div>
    </div>
    <div>
      <strong style="font-size:15px;">${escapeHtml(analysis.verdict)}</strong>
      <p class="meta">${analysis.stats.wordCount} words · ${analysis.stats.pageCount} page${analysis.stats.pageCount === 1 ? "" : "s"}${analysis.stats.pageCountEstimated ? " (estimated)" : ""} · ${analysis.stats.detectedSkillsCount} recognized skills</p>
      <p class="meta">${analysis.meta.hasJobDescription ? "Compared against the provided job description." : "No job description provided — skill and keyword strength was evaluated without a target role."}</p>
    </div>
  </section>

  <h2>Category scores</h2>
  <table>
    <thead><tr><th>Category</th><th>Score</th><th>Summary</th></tr></thead>
    <tbody>${categories}</tbody>
  </table>

  <h2>Personal &amp; contact information</h2>
  <table><tbody>${contactRows}</tbody></table>

  <h2>Section completeness (${analysis.sections.detectedCount}/${analysis.sections.totalCount})</h2>
  <table>
    <thead><tr><th>Section</th><th>Status</th><th>Content</th><th>Notes</th></tr></thead>
    <tbody>${sectionRows}</tbody>
  </table>

  <h2>Keywords</h2>
  <p>${escapeHtml(analysis.keywords.summary)}</p>
  ${analysis.keywords.hasJobDescription ? `<h3>Matched job-description keywords</h3>${skillChips(analysis.keywords.matched, "matched")}
  <h3>Missing job-description keywords</h3>${skillChips(analysis.keywords.missing, "missing")}
  <p class="muted">Missing keywords are factual gaps only. Only add skills or experience you genuinely possess.</p>` : `<p class="muted">Upload a job description to compare keywords against a specific role.</p>`}

  <h2>Skills</h2>
  <p>${escapeHtml(analysis.skills.summary)}</p>
  <h3>Skills detected in resume</h3>${skillChips(analysis.skills.resumeSkills.map((skill) => skill.name))}
  ${
    analysis.keywords.hasJobDescription
      ? `<h3>Job-description skills matched</h3>${skillChips(analysis.skills.matchedSkills, "matched")}
         <h3>Job-description skills not found</h3>${skillChips(analysis.skills.missingSkills, "missing")}
         <p class="muted">Do not claim skills you do not have. If any of these are genuine strengths, show them through real experience or projects.</p>`
      : ""
  }

  <h2>Experience relevance</h2>
  <p><strong>Score:</strong> ${analysis.experience.score}/100</p>
  <ul>${analysis.experience.notes.map((note) => `<li>${escapeHtml(note)}</li>`).join("")}</ul>

  <h2>Formatting &amp; parsing checks</h2>
  <table>
    <thead><tr><th>Check</th><th>Status</th><th>Details</th></tr></thead>
    <tbody>${formattingRows}</tbody>
  </table>

  <h2>Issues &amp; recommendations</h2>
  ${findingsBlock("Critical issues", analysis.issues.critical, "critical")}
  ${findingsBlock("Recommended improvements", analysis.issues.improvements, "warning")}
  ${findingsBlock("Good practices", analysis.issues.goodPractices, "good")}

  <div class="disclaimer"><strong>Estimate disclaimer:</strong> ${escapeHtml(analysis.disclaimer)}</div>
</main>
</body>
</html>`;
};

export const downloadAtsReport = (report: AtsReport) => {
  const html = buildAtsReportHtml(report);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const baseName = report.fileName.replace(/\.[^.]+$/, "").replace(/[^\w-]+/g, "-") || "resume";
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `ats-report-${baseName}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
