import type {
  Education,
  Experience,
  PersonalInfo,
  Project,
} from "@/types/interface";
import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { GenerateResume } from "@/api/resume";
import { FloatField } from "./components";
export function GenerateStep({
  personal,
  education,
  experience,
  skills,
  projects,
}: {
  personal: PersonalInfo;
  education: Education[];
  experience: Experience[];
  skills: Record<string, string[]>;
  projects: Project[];
}) {
  const { mutate } = useMutation({
    mutationFn: GenerateResume,
  });
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [resume, setResume] = useState("");
  // state for custom prompt
  const [prompt, setPrompt] = useState("");

  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  console.log("Resume data check ", resume);

  const handleGenerateResume = () => {
    setStatus("loading");
    mutate(
      {
        personal,
        education,
        experience,
        skills,
        projects,
        customprompt: prompt,
      },
      {
        onSuccess: (data) => {
          setResume(data);
          const blob = new Blob([data], { type: "application/pdf" });
          const url = window.URL.createObjectURL(blob);
          setPdfUrl(url);
          setStatus("done");
        },

        onError: (error) => {
          console.error("Error generating resume:", error);
          setStatus("idle");
        },
      },
    );
  };

  const download = () => {
    const blob = new Blob([resume], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${personal.fullName || "resume"}_resume.pdf`; // ✅ .pdf extension
    a.click();

    // ✅ Clean up
    window.URL.revokeObjectURL(url);
  };

  const summaryStats = [
    { label: "Name", value: personal.fullName || "—" },
    { label: "Email", value: personal.email || "—" },
    { label: "Education", value: `${education.length} entries` },
    { label: "Experience", value: `${experience.length} roles` },
    { label: "Skills", value: `${Object.values(skills).flat().length} total` },
    { label: "Projects", value: `${projects.length} projects` },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Summary card */}
      <Card className="bg-amber-500/[0.06] border-amber-500/15 rounded-2xl">
        <CardHeader className="pb-3 pt-4 px-5">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-amber-400">
            Resume Summary
          </span>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {summaryStats.map((st) => (
              <div
                key={st.label}
                className="bg-white/[0.03] rounded-xl px-4 py-3"
              >
                <p className="text-[10px] text-white/30 uppercase tracking-wider mb-1">
                  {st.label}
                </p>
                <p className="text-sm font-medium text-slate-200 truncate">
                  {st.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <FloatField
              id="prompt"
              label="Enter Your Custom Prompt"
              value={prompt || ""}
              onChange={(v) => setPrompt(v)}
            />
          </div>
        </CardContent>
      </Card>

      {/* CTA */}
      {status === "idle" && (
        <Button
          onClick={handleGenerateResume}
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
            <span className="text-sm font-medium text-emerald-400">
              ✓ Resume generated successfully
            </span>
            <div className="flex gap-2">
              <Button
                onClick={handleGenerateResume}
                variant="outline"
                size="sm"
                className="border-white/10 bg-transparent text-white/45 hover:bg-white/5 hover:text-white/70 rounded-xl text-xs"
              >
                Regenerate
              </Button>
              <Button
                size="sm"
                onClick={download}
                className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-xl text-xs px-4"
              >
                ⬇ Download .txt
              </Button>
            </div>
          </div>
          <Card className="bg-white/[0.03] border-white/[0.07] rounded-2xl">
            <CardContent className="p-5">
              {pdfUrl && (
                <iframe
                  src={pdfUrl}
                  width="100%"
                  height="800px"
                  title="Resume Preview"
                  style={{ border: "none" }}
                />
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
