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
import { PdfPreview } from "./PdfViewer";
import {
  RESUME_TEMPLATES,
  DEFAULT_TEMPLATE_ID,
  getTemplateById,
  type ResumeTemplate,
} from "./templates/templateData";
import { AiModelSelector } from "./ai/AiModelSelector";
import {
  DEFAULT_AI_MODEL_ID,
  getSelectedAiModel,
  type AiModelOption,
} from "./ai/modelConfig";
import {
  GetUserAiModelPreferenceApi,
  SaveUserAiModelPreferenceApi,
} from "@/api/aiModel";
import { AiEnhanceTools } from "./ai/AiEnhanceTools";
import {
  LayoutTemplate,
  Sparkles,
  Download,
  RotateCcw,
  CheckCircle2,
  Cpu,
  Layers,
} from "lucide-react";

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
  // Template state
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(() => {
    return localStorage.getItem("resume_selected_template") || DEFAULT_TEMPLATE_ID;
  });
  const currentTemplate = getTemplateById(selectedTemplateId);

  // AI Model state
  const [selectedModelId, setSelectedModelId] = useState<string>(() => {
    return localStorage.getItem("resume_selected_ai_model") || DEFAULT_AI_MODEL_ID;
  });
  const currentModel = getSelectedAiModel(selectedModelId);

  // Template selector drawer / modal
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);

  // Custom prompt state
  const [newprompt, setNewPrompt] = useState<string>(() => {
    if (prompt && prompt.trim()) return prompt;
    return currentTemplate.aiPromptInstructions.trim();
  });

  const [downloading, setDownloading] = useState(false);
  const [newpdfUrl, setNewPdfUrl] = useState<string | null>(pdfUrl || null);

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: GenerateResume,
    onSuccess: (data) => {
      if (data?.success) {
        setNewPdfUrl(data?.data?.resumePdfUrl);
        toast.success("Resume generated successfully!");
      }
    },
    onError: (error) => {
      console.error("Generate error:", error);
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || "Generation error. Please check your details and try again."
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
      if (data?.success) {
        setNewPdfUrl(data?.data?.resumePdfUrl);
        toast.success("Resume updated successfully!");
      }
    },
    onError: (error) => {
      console.error("Update error:", error);
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || "Failed to update resume. Try again later."
        );
      }
    },
  });

  const handleSelectTemplate = (tmpl: ResumeTemplate) => {
    setSelectedTemplateId(tmpl.id);
    localStorage.setItem("resume_selected_template", tmpl.id);

    // Merge or update template styling instructions in prompt
    let promptBase = newprompt.trim();
    // remove previous template instructions if present
    const cleanPrompt = promptBase.replace(/Use the "[^"]+" template design:[\s\S]*?(?=(\n\n|\n\[|$))/g, "").trim();

    const merged = `${tmpl.aiPromptInstructions.trim()}${cleanPrompt ? `\n\n${cleanPrompt}` : ""}`;
    setNewPrompt(merged);
    setShowTemplatePicker(false);
    toast.success(`Template updated to "${tmpl.name}"`);
  };

  // Load user's saved model preference from database on mount
  useEffect(() => {
    GetUserAiModelPreferenceApi()
      .then((res) => {
        if (res?.data?.modelId) {
          setSelectedModelId(res.data.modelId);
          localStorage.setItem("resume_selected_ai_model", res.data.modelId);
        }
      })
      .catch(() => { });
  }, []);

  const handleSelectModel = async (model: AiModelOption) => {
    setSelectedModelId(model.id);
    localStorage.setItem("resume_selected_ai_model", model.id);
    toast.success(`Active AI Model: ${model.name}`);
    try {
      await SaveUserAiModelPreferenceApi({
        modelId: model.id,
        modelName: model.name,
        provider: model.provider,
        speed: model.speed,
        isFree: model.isFree,
        description: model.description,
        intendedUse: model.intendedUse,
      });
    } catch (e) {
      console.warn("Failed to persist model to DB:", e);
    }
  };

  const handleGenerateResume = () => {
    let finalPrompt = newprompt.trim();
    if (!finalPrompt.includes("[AI Engine:")) {
      finalPrompt = `[AI Engine: ${currentModel.name} (${currentModel.provider})]\n${finalPrompt}`;
    }

    mutate({
      personal,
      education,
      experience,
      skills,
      projects,
      customprompt: finalPrompt,
      template: selectedTemplateId,
      model: selectedModelId,
    });
  };

  const handleUpdateResume = () => {
    let finalPrompt = newprompt.trim();
    if (!finalPrompt.includes("[AI Engine:")) {
      finalPrompt = `[AI Engine: ${currentModel.name} (${currentModel.provider})]\n${finalPrompt}`;
    }

    updateResumeMutate({
      id: resumeId,
      personal,
      education,
      experience,
      skills,
      projects,
      customprompt: finalPrompt,
      template: selectedTemplateId,
      model: selectedModelId,
    });
  };

  useEffect(() => {
    if (pdfUrl) {
      setNewPdfUrl(pdfUrl);
    }
  }, [pdfUrl]);

  const summaryStats = [
    { label: "Candidate Name", value: personal.fullName || "—" },
    { label: "Email Address", value: personal.email || "—" },
    { label: "Education", value: `${education.length} entries` },
    { label: "Experience", value: `${experience.length} roles` },
    { label: "Skills", value: `${Object.values(skills).flat().length} items` },
    { label: "Projects", value: `${projects.length} projects` },
  ];

  return (
    <div className="flex flex-col gap-4 sm:gap-5 w-full min-w-0 max-w-full">
      {/* Active Template & AI Model Configuration Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Selected Template Badge Card */}
        <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-[#1c1813] border border-[#2e261f] flex flex-col min-[420px]:flex-row min-[420px]:items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
              <LayoutTemplate size={16} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-x-1.5 gap-y-0.5 flex-wrap">
                <span className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider">
                  Resume Template
                </span>
                <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded font-medium whitespace-nowrap">
                  {currentTemplate.atsScore}% ATS
                </span>
              </div>
              <p className="text-xs font-semibold text-stone-100 truncate">
                {currentTemplate.name}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowTemplatePicker(!showTemplatePicker)}
            className="text-xs h-9 sm:h-8 w-full min-[420px]:w-auto flex-shrink-0 bg-[#251e18] border-[#3a2e24] text-amber-300 hover:text-stone-100 hover:bg-[#2c221a]"
          >
            Switch Template
          </Button>
        </div>

        {/* Selected AI Model Badge Card */}
        <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-[#1c1813] border border-[#2e261f] flex flex-col min-[420px]:flex-row min-[420px]:items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
              <Cpu size={16} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-x-1.5 gap-y-0.5 flex-wrap">
                <span className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider">
                  AI Generation Model
                </span>
                <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded font-medium whitespace-nowrap">
                  Verified Free
                </span>
              </div>
              <p className="text-xs font-semibold text-stone-100 truncate">
                {currentModel.name}
              </p>
            </div>
          </div>

          <div className="w-full min-[420px]:w-auto flex-shrink-0 [&>*]:w-full min-[420px]:[&>*]:w-auto">
            <AiModelSelector
              selectedModelId={selectedModelId}
              onSelectModel={handleSelectModel}
              variant="dropdown"
            />
          </div>
        </div>
      </div>

      {/* Template Picker Inline Panel (if user clicks Switch Template) */}
      {showTemplatePicker && (
        <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-[#181410] border border-amber-500/40 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Layers size={14} className="text-amber-400 flex-shrink-0" />
              <span className="text-xs font-semibold text-stone-100">
                Select from 6 ATS-Friendly Resume Templates
              </span>
            </div>
            <button
              onClick={() => setShowTemplatePicker(false)}
              className="text-xs text-stone-400 hover:text-stone-100 flex-shrink-0 whitespace-nowrap py-1"
            >
              ✕ Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {RESUME_TEMPLATES.map((tmpl) => {
              const isSelected = tmpl.id === selectedTemplateId;
              return (
                <div
                  key={tmpl.id}
                  onClick={() => handleSelectTemplate(tmpl)}
                  className={`p-3 min-w-0 rounded-xl border text-left cursor-pointer transition-all ${isSelected
                    ? "bg-[#28211a] border-amber-500 ring-1 ring-amber-500/50"
                    : "bg-[#1c1813] border-[#2e261f] hover:border-amber-500/40 hover:bg-[#201a14]"
                    }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-stone-100 truncate min-w-0">
                      {tmpl.name}
                    </span>
                    <span className="text-[9px] text-emerald-400 font-medium whitespace-nowrap flex-shrink-0">
                      {tmpl.atsScore}% ATS
                    </span>
                  </div>
                  <p className="text-[10px] text-stone-400 line-clamp-2 mb-1.5">
                    {tmpl.description}
                  </p>
                  <span className="text-[9px] text-amber-400/80 bg-amber-500/10 px-2 py-0.5 rounded font-mono">
                    {tmpl.badge}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Summary card */}
      <Card className="bg-[#1c1813] border-[#2e261f] rounded-xl sm:rounded-2xl min-w-0">
        <CardHeader className="pb-3 pt-3.5 sm:pt-4 px-3.5 sm:px-5 border-b border-[#261f18]">
          <div className="flex items-center justify-between flex-wrap gap-x-3 gap-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400">
              Information Overview
            </span>
            <span className="text-xs text-stone-400">
              Review before generating
            </span>
          </div>
        </CardHeader>
        <CardContent className="px-3.5 sm:px-5 pt-4 pb-4 sm:pb-5 space-y-4">
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 gap-2.5">
            {summaryStats.map((st) => (
              <div
                key={st.label}
                className="bg-[#15120e] border border-[#2a221a] rounded-xl px-3 sm:px-3.5 py-2.5 min-w-0"
              >
                <p className="text-[10px] text-stone-500 uppercase tracking-wider mb-0.5">
                  {st.label}
                </p>
                <p className="text-xs font-semibold text-stone-200 truncate">
                  {st.value}
                </p>
              </div>
            ))}
          </div>

          {/* AI Enhancement Controls */}
          <AiEnhanceTools
            onApplyPromptEnhancement={(enhanced) => setNewPrompt(enhanced)}
            currentPrompt={newprompt}
          />

          {/* Custom Prompt Box */}
          <div className="space-y-1.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-3">
              <label className="text-xs font-semibold text-stone-300 break-words min-w-0">
                Custom Styling & Content Instructions (Passed to {currentModel.name}):
              </label>
              <button
                type="button"
                onClick={() => setNewPrompt(currentTemplate.aiPromptInstructions.trim())}
                className="text-[11px] text-amber-400/80 hover:text-amber-300 transition-colors inline-flex items-center gap-1 self-start sm:self-auto flex-shrink-0 whitespace-nowrap"
              >
                <RotateCcw size={10} /> Reset to template default
              </button>
            </div>
            <FloatTextarea
              name="prompt"
              rows={4}
              id="prompt"
              label="Custom Instructions (Styles, Colors, Target Roles)"
              value={newprompt || ""}
              onChange={(v) => setNewPrompt(v)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Main Generation CTA */}
      {!isPending && !updatepending && (
        <Button
          onClick={
            actionSTate === "new" ? handleGenerateResume : handleUpdateResume
          }
          className="common-btn py-3.5 text-sm font-semibold w-full h-auto min-h-11 whitespace-normal text-center"
        >
          <Sparkles size={16} className="flex-shrink-0" />
          {actionSTate === "new"
            ? `Generate Resume with ${currentModel.name}`
            : `Update Resume with ${currentModel.name}`}
        </Button>
      )}

      {/* Loading state */}
      {(isPending || updatepending) && (
        <div className="flex flex-col items-center gap-3 py-8 sm:py-10 px-4 text-center bg-[#1c1813] border border-[#2e261f] rounded-xl sm:rounded-2xl">
          <CustomSpinner size="24" />
          <p className="text-sm font-medium text-amber-300">
            {currentModel.name} is formatting your ATS-friendly resume…
          </p>
          <p className="text-xs text-stone-500">
            Compiling HTML structure and generating high-resolution PDF
          </p>
        </div>
      )}

      {/* Success & PDF Viewer Section */}
      {(isSuccess || updateSuccess || !!pdfUrl || !!newpdfUrl) && (
        <div className="flex flex-col gap-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#1c1813] p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border border-[#2e261f]">
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 size={16} className="text-emerald-400 flex-shrink-0" />
              <span className="text-xs sm:text-sm font-semibold text-stone-200">
                Resume Generated & Hosted on Cloud
              </span>
            </div>

            <div className="flex gap-2 items-center w-full sm:w-auto">
              <Button
                onClick={actionSTate === "new" ? handleGenerateResume : handleUpdateResume}
                variant="outline"
                size="sm"
                className="secondary-btn text-xs py-2 h-9 flex-1 sm:flex-none"
              >
                <RotateCcw size={13} /> Regenerate
              </Button>

              <Button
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
                className="common-btn text-xs py-2 h-9 flex-1 sm:flex-none"
              >
                <Download size={13} />
                {downloading ? "Downloading..." : "Download PDF"}
              </Button>
            </div>
          </div>

          {/* PDF Viewer Container */}
          <div className="bg-[#1c1813] border border-[#2e261f] rounded-xl sm:rounded-2xl overflow-hidden shadow-xl min-w-0">
            <CardContent className="p-2 sm:p-5">
              {(updatepending || isPending) && (
                <div className="py-14 sm:py-20 flex justify-center">
                  <CustomSpinner size="24" />
                </div>
              )}

              {newpdfUrl && !isPending && !updatepending && (
                <PdfPreview url={newpdfUrl} />
              )}
            </CardContent>
          </div>
        </div>
      )}
    </div>
  );
}