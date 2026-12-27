import fs from "node:fs";
import path from "node:path";
import JSZip from "jszip";
import puppeteer from "puppeteer";

const outDir = "C:/Users/mohit/AppData/Local/Temp/opencode/ats-fixtures";

const resumeHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
body { font-family: Arial, Helvetica, sans-serif; font-size: 11pt; color: #111; margin: 40px; }
h1 { font-size: 20pt; margin: 0 0 4px; }
h2 { font-size: 13pt; border-bottom: 1px solid #333; margin: 16px 0 6px; }
p, li { line-height: 1.35; }
</style></head><body>
<h1>Jane Doe</h1>
<p>San Francisco, CA | jane.doe@example.com | +1 (415) 555-0134 | linkedin.com/in/janedoe | janedoe.dev</p>
<h2>Professional Summary</h2>
<p>Software engineer with 6 years of experience building scalable web applications and backend services using TypeScript, React, Node.js, and AWS. Proven track record delivering reliable products and improving performance.</p>
<h2>Skills</h2>
<p>JavaScript, TypeScript, React, Node.js, Express, MongoDB, PostgreSQL, AWS, Docker, Kubernetes, Git, REST APIs, GraphQL, CI/CD, Testing</p>
<h2>Experience</h2>
<p><strong>Senior Software Engineer</strong> â€” Acme Corp, San Francisco, CA (Jan 2021 - Present)</p>
<ul>
<li>Built and maintained React and Node.js microservices serving 2 million monthly users.</li>
<li>Led migration to AWS ECS and Docker containers, reducing deployment time by 40%.</li>
<li>Implemented automated testing and CI/CD pipelines improving release quality.</li>
</ul>
<p><strong>Software Engineer</strong> â€” Beta Systems, San Jose, CA (Jun 2018 - Dec 2020)</p>
<ul>
<li>Developed REST APIs with Express and PostgreSQL for financial analytics platform.</li>
<li>Collaborated with product and design teams to deliver features on schedule.</li>
</ul>
<h2>Education</h2>
<p>Bachelor of Science in Computer Science â€” University of California, Berkeley (2014 - 2018)</p>
<h2>Projects</h2>
<p><strong>OpenSource Dashboard</strong> â€” Built a real-time analytics dashboard with React, TypeScript, and Node.js. https://github.com/janedoe/dashboard</p>
</body></html>`;

const thinHtml = `<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:Arial;font-size:11pt}</style></head><body>
<h1>Bob</h1><p>bob@example.com</p><h2>Experience</h2><p>Worked at a company.</p></body></html>`;

const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox"] });
try {
  const page = await browser.newPage();
  await page.setContent(resumeHtml, { waitUntil: "load" });
  await page.pdf({ path: path.join(outDir, "jane-resume.pdf"), format: "A4", margin: { top: "20px", bottom: "20px", left: "20px", right: "20px" } });

  await page.setContent(thinHtml, { waitUntil: "load" });
  await page.pdf({ path: path.join(outDir, "thin-resume.pdf"), format: "A4" });
} finally {
  await browser.close();
}

// Build a minimal DOCX
const zip = new JSZip();
zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`);
zip.folder("_rels").file(".rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`);
const para = (text, bold = false) =>
  `<w:p><w:r>${bold ? "<w:rPr><w:b/></w:rPr>" : ""}<w:t xml:space="preserve">${text}</w:t></w:r></w:p>`;
const body = [
  para("Jane Doe", true),
  para("San Francisco, CA | jane.doe@example.com | +1 (415) 555-0134 | linkedin.com/in/janedoe"),
  para("Professional Summary", true),
  para("Software engineer with 6 years of experience building scalable web applications and backend services using TypeScript, React, Node.js, and AWS."),
  para("Skills", true),
  para("JavaScript, TypeScript, React, Node.js, Express, MongoDB, PostgreSQL, AWS, Docker, Git, REST APIs, Testing"),
  para("Experience", true),
  para("Senior Software Engineer â€” Acme Corp, San Francisco, CA (Jan 2021 - Present)", true),
  para("Built and maintained React and Node.js microservices serving 2 million monthly users."),
  para("Software Engineer â€” Beta Systems, San Jose, CA (Jun 2018 - Dec 2020)", true),
  para("Developed REST APIs with Express and PostgreSQL for financial analytics platform."),
  para("Education", true),
  para("Bachelor of Science in Computer Science â€” University of California, Berkeley (2014 - 2018)"),
  para("Projects", true),
  para("OpenSource Dashboard â€” Built a real-time analytics dashboard with React, TypeScript, and Node.js. https://github.com/janedoe/dashboard"),
].join("");
zip.folder("word").file("document.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:body>${body}<w:sectPr/></w:body></w:document>`);
const docxBuffer = await zip.generateAsync({ type: "nodebuffer" });
fs.writeFileSync(path.join(outDir, "jane-resume.docx"), docxBuffer);

// Fake files
fs.writeFileSync(path.join(outDir, "fake.pdf"), "this is not a pdf");
fs.writeFileSync(path.join(outDir, "fake.docx"), "this is not a docx");
fs.writeFileSync(path.join(outDir, "notes.txt"), "hello");

console.log("fixtures created in", outDir);
console.log(fs.readdirSync(outDir));

