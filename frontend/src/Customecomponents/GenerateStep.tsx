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
import { FloatTextarea } from "./components";

import CustomSpinner from "./CustomSpinner";
import toast from "react-hot-toast";
import axios from "axios";
import { handleDownloadpdf } from "@/types/helper";

export function GenerateStep({
  personal,
  education,
  experience,
  skills,
  projects,
  actionSTate,
  resumeId,
  prompt,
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
  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: GenerateResume,

    onSuccess: (data) => {
      setResume(data);

      if (data?.success) {
        setNewPdfUrl(data?.data?.resumePdfUrl);
      }

      console.log("errordatacheck", data);
    },

    onError: (error) => {
      if (axios.isAxiosError(error)) {
        console.log("errordatacheck", error.response?.data?.message);
        toast.error(
          error.response?.data?.message ||
            "Some error occurred Try again later",
        );
      }
    },
  });

  const {
    mutate: updateResumeMutate,
    isPending: updatepending,

    isSuccess: updateSuccess,
  } = useMutation({
    mutationKey: ["resumes", resumeId],
    mutationFn: UpdateResume,

    onSuccess: (data) => {
      setResume(data);

      if (data?.success) {
        setNewPdfUrl(data?.data?.resumePdfUrl);
      }
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        console.log("errordatacheck", error.response?.data?.message);
        toast.error(
          error.response?.data?.message ||
            "Some error occurred Try again later",
        );
      }
    },
  });
  const [downloading, setDownloading] = useState(false);
  const [resume, setResume] = useState("");
  // state for custom prompt
  const [newprompt, setNewPrompt] = useState(prompt || "");

  const [newpdfUrl, setNewPdfUrl] = useState<string | null>(null);

  const handleGenerateResume = () => {
    mutate({
      personal,
      education,
      experience,
      skills,
      projects,
      customprompt: newprompt,
    });
  };

  const handleUpdateResume = () => {
    updateResumeMutate({
      id: resumeId, // Pass the resume ID here
      personal,
      education,
      experience,
      skills,
      projects,
      customprompt: newprompt,
    });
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
            <FloatTextarea
              name="prompt"
              rows={5}
              id="prompt"
              label="Enter Your Custom Prompt For Design ,style or Custome Changes"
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
          <CustomSpinner size="20" />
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
                  await handleDownloadpdf(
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
          <Card className="bg-white/[0.03] border-white/[0.07] rounded-2xl overflow-hidden shadow-xl shadow-black/20">
            <CardContent className="p-5">
              {newpdfUrl && (
                <div className="rounded-xl overflow-hidden border border-white/[0.08] bg-black/20 shadow-inner">
                  <iframe
                    src={newpdfUrl}
                    width="100%"
                    height="800px"
                    title="Resume Preview"
                    style={{ border: "none", display: "block" }}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
