import type { Education, Experience, PersonalInfo ,Project} from "@/types/interface";
import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button }   from "@/components/ui/button";
 export function GenerateStep({ personal, education, experience, skills, projects }: {
  personal: PersonalInfo; education: Education[];
  experience: Experience[]; skills: Record<string, string[]>; projects: Project[];
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [resume, setResume] = useState("");

  const allSkills = Object.entries(skills)
    .map(([cat, arr]) => arr.length ? `${cat}: ${arr.join(", ")}` : "")
    .filter(Boolean).join("\n");

  const prompt = `You are a professional resume writer. Create a polished, ATS-optimized resume in plain text.

PERSONAL:
Name: ${personal.fullName}
Email: ${personal.email} | Phone: ${personal.phone} | Location: ${personal.address}
LinkedIn: ${personal.linkedin} | Website: ${personal.website}
Summary: ${personal.summary}

EDUCATION:
${education.map(e => `• ${e.degree} in ${e.field} — ${e.school} (${e.startYear}–${e.endYear})${e.grade ? ` | ${e.grade}` : ""}`).join("\n") || "Not provided"}

EXPERIENCE:
${experience.map(e => `• ${e.role} at ${e.company} (${e.startDate} – ${e.current ? "Present" : e.endDate})\n  ${e.description}`).join("\n\n") || "Fresher"}

SKILLS:
${allSkills || "Not provided"}

PROJECTS:
${projects.map(p => `• ${p.name} | ${p.tech}${p.link ? " | " + p.link : ""}\n  ${p.description}`).join("\n\n") || "Not provided"}

Write a complete professional resume. Use clean section headers. Use bullet points. Be concise and impactful.`;

  const generate = async () => {
    setStatus("loading"); setResume("");
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const text = data.content?.map((b: { type: string; text?: string }) => b.text || "").join("") || "Error generating.";
      setResume(text);
      setStatus("done");
    } catch {
      setResume("Something went wrong. Please try again.");
      setStatus("done");
    }
  };

  const download = () => {
    const blob = new Blob([resume], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${personal.fullName || "resume"}_resume.txt`;
    a.click();
  };

  const summaryStats = [
    { label: "Name",       value: personal.fullName || "—" },
    { label: "Email",      value: personal.email    || "—" },
    { label: "Education",  value: `${education.length} entries` },
    { label: "Experience", value: `${experience.length} roles` },
    { label: "Skills",     value: `${Object.values(skills).flat().length} total` },
    { label: "Projects",   value: `${projects.length} projects` },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Summary card */}
      <Card className="bg-amber-500/[0.06] border-amber-500/15 rounded-2xl">
        <CardHeader className="pb-3 pt-4 px-5">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-amber-400">Resume Summary</span>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {summaryStats.map(st => (
              <div key={st.label} className="bg-white/[0.03] rounded-xl px-4 py-3">
                <p className="text-[10px] text-white/30 uppercase tracking-wider mb-1">{st.label}</p>
                <p className="text-sm font-medium text-slate-200 truncate">{st.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* CTA */}
      {status === "idle" && (
        <Button
          onClick={generate}
          size="lg"
          className="w-full bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-900 font-semibold rounded-2xl py-6 text-[15px] shadow-lg shadow-amber-500/20 transition-all duration-200 hover:shadow-amber-500/30 hover:-translate-y-0.5"
        >
          ✦ Generate My Resume with AI
        </Button>
      )}

      {status === "loading" && (
        <div className="flex flex-col items-center gap-4 py-10">
          <div className="w-9 h-9 rounded-full border-[3px] border-amber-500/20 border-t-amber-500 animate-spin" />
          <p className="text-sm text-white/40">AI is crafting your resume…</p>
        </div>
      )}

      {status === "done" && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <span className="text-sm font-medium text-emerald-400">✓ Resume generated successfully</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={generate}
                className="border-white/10 bg-transparent text-white/45 hover:bg-white/5 hover:text-white/70 rounded-xl text-xs">
                Regenerate
              </Button>
              <Button size="sm" onClick={download}
                className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-xl text-xs px-4">
                ⬇ Download .txt
              </Button>
            </div>
          </div>
          <Card className="bg-white/[0.03] border-white/[0.07] rounded-2xl">
            <CardContent className="p-5">
              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-white/70 max-h-96 overflow-y-auto">
                {resume}
              </pre>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}