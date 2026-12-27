import type {
  Education,
  Experience,
  PersonalInfo,
  Project,
} from "@/types/interface";
import { useEffect, useState } from "react";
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
  isValidAiModelId,
  type AiModelOption,
} from "./ai/modelConfig";
import {
  GetUserAiModelPreferenceApi,
  SaveUserAiModelPreferenceApi,
} from "@/api/aiModel";
import { validateBuilderSections } from "@/lib/resumeValidation";
import { AiEnhanceTools } from "./ai/AiEnhanceTools";
import {
  LayoutTemplate,
  Sparkles,
  Download,
  RotateCcw,
  CheckCircle2,
  Cpu,
  Layers,
  X,
  ArrowRight,
  FileText,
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
  resumeJson,
  pdfUrl,
  onValidationError,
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
  onValidationError?: (
    step: number,
    errors: Record<string, string>,
    message: string,
  ) => void;
}) {
  void resumeJson;
  // Template state
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(() => {
    return localStorage.getItem("resume_selected_template") || DEFAULT_TEMPLATE_ID;
  });
  const currentTemplate = getTemplateById(selectedTemplateId);

  // AI Model state
  const [selectedModelId, setSelectedModelId] = useState<string>(() => {
    const stored = localStorage.getItem("resume_selected_ai_model");
    return isValidAiModelId(stored) ? stored : DEFAULT_AI_MODEL_ID;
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
          error.response?.data?.message ||
            "Generation error. Please check your details and try again.",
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
          error.response?.data?.message ||
            "Failed to update resume. Try again later.",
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
    const cleanPrompt = promptBase.replace(
      /Use the "[^"]+" template design:[\s\S]*?(?=(\n\n|\n\[|$))/g,
      "",
    ).trim();

    const merged = `${tmpl.aiPromptInstructions.trim()}${cleanPrompt ? `\n\n${cleanPrompt}` : ""}`;
    setNewPrompt(merged);
    setShowTemplatePicker(false);
    toast.success(`Template updated to "${tmpl.name}"`);
  };

  // Load user's saved model preference from database on mount
  useEffect(() => {
    GetUserAiModelPreferenceApi()
      .then((res) => {
        if (isValidAiModelId(res?.data?.modelId)) {
          setSelectedModelId(res.data.modelId);
          localStorage.setItem("resume_selected_ai_model", res.data.modelId);
        }
      })
      .catch(() => {});
  }, []);

  const handleSelectModel = async (model: AiModelOption) => {
    setSelectedModelId(model.id);
    localStorage.setItem("resume_selected_ai_model", model.id);
    toast.success(`Active AI Model: ${model.name}`);
    try {
      // Only the catalog id is sent; the server resolves trusted metadata.
      await SaveUserAiModelPreferenceApi({ modelId: model.id });
    } catch {
      toast.error("Model selected for this session, but the preference could not be saved.");
    }
  };

  const validateBeforeGeneration = () => {
    const failure = validateBuilderSections({
      personal,
      education,
      experience,
      skills,
      projects,
    });
    if (!failure) return true;

    if (onValidationError) {
      onValidationError(failure.step, failure.errors, failure.message);
    } else {
      toast.error(failure.message);
    }
    return false;
  };

  const handleGenerateResume = () => {
    if (isPending || updatepending) return;
    if (!validateBeforeGeneration()) return;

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
    if (isPending || updatepending) return;
    if (!resumeId) {
      toast.error("Resume id is missing. Reload the page and try again.");
      return;
    }
    if (!validateBeforeGeneration()) return;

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

  const handleDownloadClick = async () => {
    if (!newpdfUrl) {
      toast.error("No PDF is available to download yet. Generate your resume first.");
      return;
    }
    if (downloading) return;
    setDownloading(true);
    try {
      await handleDownloadpdf(newpdfUrl, personal.fullName || "resume");
    } finally {
      setDownloading(false);
    }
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
    <div className="flex w-full min-w-0 max-w-full flex-col gap-4">
      {/* Active Template & AI Model Configuration Bar */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* Selected Template Badge Card */}
        <div className="flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-3.5 min-[440px]:flex-row min-[440px]:items-center">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-400/25 bg-blue-500/12 text-accent-text">
              <LayoutTemplate size={16} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">
                  Resume Template
                </span>
                <span className="whitespace-nowrap rounded bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-medium text-success">
                  {currentTemplate.atsScore}% ATS
                </span>
              </div>
              <p className="truncate text-[13px] font-semibold text-ink">
                {currentTemplate.name}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowTemplatePicker(!showTemplatePicker)}
            className="h-9 w-full shrink-0 border-line-2 bg-tint/[0.04] text-[12px] text-accent-text hover:border-blue-400/45 hover:bg-tint/[0.08] hover:text-accent-text-soft min-[440px]:w-auto"
          >
            Switch Template
          </Button>
        </div>

        {/* Selected AI Model Badge Card */}
        <div className="flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-3.5 min-[440px]:flex-row min-[440px]:items-center">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-400/25 bg-blue-500/12 text-accent-text">
              <Cpu size={16} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">
                  AI Model
                </span>
                <span className="whitespace-nowrap rounded bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-medium text-success">
                  Verified Free
                </span>
              </div>
              <p className="truncate text-[13px] font-semibold text-ink">
                {currentModel.name}
              </p>
            </div>
          </div>

          <div className="w-full shrink-0 min-[440px]:w-auto [&>*]:w-full min-[440px]:[&>*]:w-auto">
            <AiModelSelector
              selectedModelId={selectedModelId}
              onSelectModel={handleSelectModel}
              variant="dropdown"
            />
          </div>
        </div>
      </div>

      {/* Template Picker Inline Panel */}
      {showTemplatePicker && (
        <div className="space-y-3 rounded-2xl border border-blue-400/30 bg-surface p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <Layers size={14} className="shrink-0 text-accent-text" />
              <span className="truncate text-[12.5px] font-semibold text-ink">
                Select from 6 ATS-friendly templates
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowTemplatePicker(false)}
              className="flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-muted-text transition-colors hover:bg-tint/[0.055] hover:text-ink"
            >
              <X size={12} /> Close
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {RESUME_TEMPLATES.map((tmpl) => {
              const isSelected = tmpl.id === selectedTemplateId;
              return (
                <button
                  type="button"
                  key={tmpl.id}
                  onClick={() => handleSelectTemplate(tmpl)}
                  className={`min-w-0 rounded-xl border p-3 text-left transition-all ${
                    isSelected
                      ? "border-blue-400/55 bg-blue-500/[0.12] ring-1 ring-blue-400/35"
                      : "border-line bg-tint/[0.03] hover:border-blue-400/40 hover:bg-tint/[0.06]"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-[12px] font-semibold text-ink">
                      {tmpl.name}
                    </span>
                    <span className="shrink-0 whitespace-nowrap text-[9.5px] font-medium text-success">
                      {tmpl.atsScore}% ATS
                    </span>
                  </div>
                  <p className="mb-1.5 line-clamp-2 text-[10.5px] leading-relaxed text-muted-text">
                    {tmpl.description}
                  </p>
                  <span className="rounded bg-blue-500/12 px-1.5 py-0.5 font-mono text-[9px] text-accent-text/90">
                    {tmpl.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Summary card */}
      <div className="min-w-0 rounded-2xl border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line px-4 py-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-text">
            Information Overview
          </span>
          <span className="text-[11px] text-faint">
            Review before generating
          </span>
        </div>
        <div className="space-y-4 p-3.5 sm:p-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {summaryStats.map((st) => (
              <div
                key={st.label}
                className="min-w-0 rounded-xl border border-line bg-canvas px-3 py-2.5"
              >
                <p className="mb-0.5 text-[9.5px] uppercase tracking-[0.1em] text-faint">
                  {st.label}
                </p>
                <p className="truncate text-[12px] font-semibold text-ink-2">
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
          <div className="space-y-2">
            <div className="flex flex-col justify-between gap-1.5 sm:flex-row sm:items-center sm:gap-3">
              <label className="min-w-0 break-words text-[12px] font-semibold text-ink-3">
                Custom Styling & Content Instructions (passed to{" "}
                {currentModel.name}):
              </label>
              <button
                type="button"
                onClick={() =>
                  setNewPrompt(currentTemplate.aiPromptInstructions.trim())
                }
                className="inline-flex shrink-0 items-center gap-1 self-start whitespace-nowrap text-[11px] text-accent-text/80 transition-colors hover:text-accent-text sm:self-auto"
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
        </div>
      </div>

      {/* Main Generation CTA */}
      {!isPending && !updatepending && (
        <Button
          type="button"
          onClick={
            actionSTate === "new" ? handleGenerateResume : handleUpdateResume
          }
          disabled={isPending || updatepending}
          className="common-btn h-12 w-full whitespace-normal text-[13.5px] font-semibold"
        >
          <Sparkles size={16} className="shrink-0" />
          {actionSTate === "new"
            ? `Generate Resume with ${currentModel.name}`
            : `Update Resume with ${currentModel.name}`}
        </Button>
      )}

      {/* Loading state */}
      {(isPending || updatepending) && (
        <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-blue-400/25 bg-gradient-to-b from-blue-500/[0.09] to-transparent px-4 py-9 text-center">
          <CustomSpinner size="24" />
          <p className="text-[13px] font-medium text-accent-text-soft">
            {currentModel.name} is formatting your ATS-friendly resume…
          </p>
          <p className="text-[11.5px] text-faint">
            Compiling HTML structure and generating high-resolution PDF
          </p>
        </div>
      )}

      {/* Success & PDF Viewer Section */}
      {(isSuccess || updateSuccess || !!pdfUrl || !!newpdfUrl) && (
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-3.5 min-[480px]:flex-row min-[480px]:items-center">
            <div className="flex min-w-0 items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0 text-success" />
              <span className="text-[12.5px] font-semibold text-ink">
                Resume generated & hosted on cloud
              </span>
            </div>

            <div className="flex w-full items-center gap-2 min-[480px]:w-auto">
              <Button
                type="button"
                disabled={isPending || updatepending || downloading}
                onClick={
                  actionSTate === "new"
                    ? handleGenerateResume
                    : handleUpdateResume
                }
                variant="outline"
                size="sm"
                className="secondary-btn h-9 flex-1 px-3 py-0 text-[12px] min-[480px]:flex-none"
              >
                <RotateCcw size={13} /> Regenerate
              </Button>

              <Button
                type="button"
                onClick={handleDownloadClick}
                disabled={downloading || !newpdfUrl}
                className="common-btn h-9 flex-1 px-3 py-0 text-[12px] min-[480px]:flex-none"
              >
                <Download size={13} />
                {downloading ? "Downloading..." : "Download PDF"}
              </Button>
            </div>
          </div>

          {/* PDF Viewer Container */}
          <div className="min-w-0 overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
            <div className="p-2 sm:p-3">
              {(updatepending || isPending) && (
                <div className="flex justify-center py-14 sm:py-20">
                  <CustomSpinner size="24" />
                </div>
              )}

              {newpdfUrl && !isPending && !updatepending && (
                <PdfPreview url={newpdfUrl} />
              )}
            </div>
          </div>
        </div>
      )}

      {actionSTate === "edit" && !newpdfUrl && !isPending && !updatepending && (
        <div className="flex items-center gap-2 rounded-xl border border-line bg-tint/[0.025] px-3.5 py-3 text-[11.5px] text-muted-text">
          <FileText size={13} className="shrink-0 text-accent-text" />
          Update any section, then regenerate to refresh the PDF.
          <ArrowRight size={12} className="ml-auto shrink-0 text-fainter" />
        </div>
      )}
    </div>
  );
}
