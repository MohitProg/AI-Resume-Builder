const BASE = "http://localhost:8111";
const FIX = "C:/Users/mohit/AppData/Local/Temp/opencode/ats-fixtures";
import fs from "node:fs";
const email = `dbg.${Date.now()}@example.com`;
let r = await fetch(`${BASE}/api/auth/signup`, {method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({name:"Debug User", email, password:"TestPass123!"})});
const token = (await r.json()).token;
async function upload(file) {
  const form = new FormData();
  form.append("resume", new Blob([fs.readFileSync(`${FIX}/${file}`)]), file);
  const res = await fetch(`${BASE}/api/ats/analyze`, {method:"POST", headers:{Authorization:`Bearer ${token}`}, body: form});
  return res.json();
}
for (const f of ["jane-resume.pdf", "jane-resume.docx"]) {
  const j = await upload(f);
  const a = j.data.analysis;
  console.log("\n=====", f, "score", j.data.overallScore);
  console.log("contact:", JSON.stringify(a.contact));
  console.log("skills keys:", Object.keys(a.skills));
  console.log("skills:", JSON.stringify(a.skills).slice(0, 1200));
  console.log("sections:", JSON.stringify(a.sections.items.map(i => [i.key, i.present, i.headingDetected, i.wordCount])));
  const form = new FormData(); form.append("resume", new Blob([fs.readFileSync(`${FIX}/${f}`)]), f);
  const er = await fetch(`${BASE}/api/resume/extract-file`, {method:"POST", headers:{Authorization:`Bearer ${token}`}, body: form});
  const ej = await er.json();
  console.log("extracted text first 700:", JSON.stringify((ej.data?.text||ej.message||"").slice(0,700)));
}
