import type {
  Education,
  Experience,
  PersonalInfo,
  Project,
} from "@/types/interface";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { GenerateResume, UpdateResume } from "@/api/resume";
import { FloatField } from "./components";

import CustomSpinner from "./CustomSpinner";

export function GenerateStep({
  personal,
  education,
  experience,
  skills,
  projects,
  actionSTate,
  resumeId,
  prompt,
  resumeJson,
  pdfUrl,
}: {
  personal: PersonalInfo;
  education: Education[];
  experience: Experience[];
  skills: Record<string, string[]>;
  projects: Project[];
  actionSTate: "new" | "edit";
  resumeId: string | undefined;
  prompt: string | undefined;
  resumeJson: string | undefined;
  pdfUrl: string | null;
}) {
  const { mutate, isPending, isError, isSuccess } = useMutation({
    mutationFn: GenerateResume,
  });

  const {
    mutate: updateResumeMutate,
    isPending: updatepending,
    isError: updateError,
    isSuccess: updateSuccess,
  } = useMutation({
    mutationFn: UpdateResume,
  });
  const [downloading, setDownloading] = useState(false);
  const [resume, setResume] = useState("");
  // state for custom prompt
  const [newprompt, setNewPrompt] = useState(prompt || "");

  const [newpdfUrl, setNewPdfUrl] = useState<string | null>(null);

  const handleGenerateResume = () => {
    mutate(
      {
        personal,
        education,
        experience,
        skills,
        projects,
        customprompt: newprompt,
      },
      {
        onSuccess: (data) => {
          setResume(data);

          if (data?.success) {
            setNewPdfUrl(data?.data?.resumePdfUrl);
          }
          {
          }
        },

        onError: (error) => {
          console.error("Error generating resume:", error);
        },
      },
    );
  };

  const handleUpdateResume = () => {
    updateResumeMutate(
      {
        id: resumeId, // Pass the resume ID here
        personal,
        education,
        experience,
        skills,
        projects,
        customprompt: newprompt,
      },
      {
        onSuccess: (data) => {
          setResume(data);

          if (data?.success) {
            setNewPdfUrl(data?.data?.resumePdfUrl);
          }
        },

        onError: (error) => {
          console.error("Error generating resume:", error);
        },
      },
    );
  };

  useEffect(() => {
    if (pdfUrl) {
      setNewPdfUrl(pdfUrl);
    }
  }, [pdfUrl]);

  console.log("Prompt in GenerateStep:", pdfUrl, newpdfUrl);

  const summaryStats = [
    { label: "Name", value: personal.fullName || "—" },
    { label: "Email", value: personal.email || "—" },
    { label: "Education", value: `${education.length} entries` },
    { label: "Experience", value: `${experience.length} roles` },
    { label: "Skills", value: `${Object.values(skills).flat().length} total` },
    { label: "Projects", value: `${projects.length} projects` },
  ];

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch PDF");

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `${filename}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Download failed:", error);
      alert("Failed to download PDF. Please try again.");
    }
  };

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
              value={newprompt || ""}
              onChange={(v) => setNewPrompt(v)}
            />
          </div>
        </CardContent>
      </Card>

      {/* CTA */}
      {!isPending && !updatepending && (
        <Button
          onClick={
            actionSTate === "new" ? handleGenerateResume : handleUpdateResume
          }
          size="lg"
          className="w-full bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-900 font-semibold rounded-2xl py-6 text-[15px] shadow-lg shadow-amber-500/20 transition-all duration-200 hover:shadow-amber-500/30 hover:-translate-y-0.5"
        >
          {actionSTate === "new"
            ? "Generate Resume With Ai"
            : "Update Resume With Ai"}
        </Button>
      )}

      {isPending || updatepending ? (
        <div className="flex flex-col items-center gap-4 py-10">
          <CustomSpinner size="9" />
          <p className="text-sm text-white/40">AI is crafting your resume…</p>
        </div>
      ) : null}

      {isSuccess || updateSuccess || !!pdfUrl ? (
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
              <button
                onClick={async () => {
                  if (!newpdfUrl) {
                    alert("No PDF available to download.");
                    return;
                  }
                  setDownloading(true);
                  await handleDownload(
                    newpdfUrl,
                    personal.fullName || "resume",
                  );
                  setDownloading(false);
                }}
                disabled={downloading}
                className="bg-amber-500 hover:bg-amber-400 text-slate-900 flex items-center font-semibold rounded-xl text-xs px-4 disabled:opacity-50"
              >
                {downloading ? "Downloading..." : "⬇ Download .pdf"}
              </button>
            </div>
          </div>
          <Card className="bg-white/[0.03] border-white/[0.07] rounded-2xl">
            <CardContent className="p-5">
              {newpdfUrl && (
                <iframe
                  src={newpdfUrl}
                  width="100%"
                  height="800px"
                  title="Resume Preview"
                  style={{ border: "none" }}
                />
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
