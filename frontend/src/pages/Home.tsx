import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type {
  PersonalInfo,
  Education,
  Experience,
  Project,
  Skills,
} from "@/types/interface";
import { NAV_ITEMS } from "@/types/helper";

import { EducationStep } from "../Customecomponents/EducationStep";
import { ExperienceStep } from "@/Customecomponents/ExperienceStep";
import { SkillsStep } from "@/Customecomponents/SkillsStep";
import { ProjectsStep } from "@/Customecomponents/ProjectsStep";
import { GenerateStep } from "@/Customecomponents/GenerateStep";
import { PersonalStep } from "@/Customecomponents/PersonalSteps";
import { validateBuilderStep } from "@/lib/resumeValidation";
import { useCompletionStepStore } from "@/store/auth.store";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { GetResumeById } from "@/api/resume";
import CustomSpinner from "@/Customecomponents/CustomSpinner.tsx";
import {
  getTemplateById,
  DEFAULT_TEMPLATE_ID,
} from "@/Customecomponents/templates/templateData";
import { isValidAiModelId } from "@/Customecomponents/ai/modelConfig";
import { GetUserAiModelPreferenceApi } from "@/api/aiModel";
import { ResumeImportModal } from "@/Customecomponents/importer/ResumeImportModal";
import type { ExtractedResumeData } from "@/Customecomponents/importer/resumeParser";
import {
  LayoutTemplate,
  Upload,
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  User,
  GraduationCap,
  Briefcase,
  Zap,
  FolderGit2,
  FileCheck2,
} from "lucide-react";
import toast from "react-hot-toast";

const STEP_ICONS = [User, GraduationCap, Briefcase, Zap, FolderGit2, Sparkles];

export default function ResumeBuilder() {
  const navigate = useNavigate();
  const location = useLocation();
  const resumeId = location.pathname.split("/")[2];
  const pathname = location.pathname;

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Template & AI Model tracking
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(() => {
    return localStorage.getItem("resume_selected_template") || DEFAULT_TEMPLATE_ID;
  });
  const currentTemplate = getTemplateById(selectedTemplateId);

  const { data, isLoading, isError, isSuccess } = useQuery({
    queryKey: ["resumes", resumeId],
    queryFn: ({ queryKey }) => GetResumeById(queryKey[1]),
    enabled: !!resumeId,
  });

  const [actionSTate, setActionState] = useState<"new" | "edit">("new");
  useEffect(() => {
    if (resumeId) {
      setActionState("edit");
    }
  }, [resumeId]);

  const { steps, moveforwad, movebackward, onMoveJump, clearSteps } =
    useCompletionStepStore((state) => state);

  const [personal, setPersonal] = useState<PersonalInfo>({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    linkedin: "",
    website: "",
    summary: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>();
  const [education, setEducation] = useState<Education[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [skills, setSkills] = useState<Skills>({});
  const [projects, setProjects] = useState<Project[]>([]);
  const mainRef = useRef<HTMLDivElement>(null);

  // Check for imported resume data in sessionStorage on mount or navigation
  useEffect(() => {
    const rawImported = sessionStorage.getItem("imported_resume_data");
    if (rawImported) {
      try {
        const imported: ExtractedResumeData = JSON.parse(rawImported);
        if (imported.personal) setPersonal(imported.personal);
        if (imported.education) setEducation(imported.education);
        if (imported.experience) setExperience(imported.experience);
        if (imported.skills) setSkills(imported.skills);
        if (imported.projects) setProjects(imported.projects);
        sessionStorage.removeItem("imported_resume_data");
        clearSteps();
        toast.success("Resume details populated! You can now review and edit each section.");
      } catch (err) {
        console.error("Failed to restore imported resume data:", err);
      }
    }
  }, [pathname]);

  // Also listen for runtime import events (e.g., from sidebar while already on /new-resume)
  useEffect(() => {
    const handleCustomImport = (e: Event) => {
      const customEvent = e as CustomEvent<ExtractedResumeData>;
      const imported = customEvent.detail;
      if (imported) {
        if (imported.personal) setPersonal(imported.personal);
        if (imported.education) setEducation(imported.education);
        if (imported.experience) setExperience(imported.experience);
        if (imported.skills) setSkills(imported.skills);
        if (imported.projects) setProjects(imported.projects);
        sessionStorage.removeItem("imported_resume_data");
        clearSteps();
        toast.success("Resume details populated! You can now review and edit each section.");
      }
    };

    window.addEventListener("resume-imported", handleCustomImport);
    return () => window.removeEventListener("resume-imported", handleCustomImport);
  }, [clearSteps]);

  const handleImportSuccess = (extracted: ExtractedResumeData) => {
    setPersonal(extracted.personal);
    setEducation(extracted.education);
    setExperience(extracted.experience);
    setSkills(extracted.skills);
    setProjects(extracted.projects);
    onMoveJump(0);
    toast.success("Resume details filled in! Start reviewing from Personal Info.");
  };

  const HandleMoveForward = () => {
    const validation = validateBuilderStep(steps, {
      personal,
      education,
      experience,
      skills,
      projects,
    });

    if (validation) {
      setErrors(validation.errors);
      toast.error(validation.message);
      return;
    }

    setErrors({});
    moveforwad();
  };

  const handleStepJump = (step: number) => {
    setErrors({});
    onMoveJump(step);
  };

  const handleStepBack = () => {
    setErrors({});
    movebackward();
  };

  const progress = ((steps + 1) / NAV_ITEMS.length) * 100;

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [steps]);

  // Load existing resume from backend if editing
  useEffect(() => {
    if (data && isSuccess && pathname !== "/new-resume") {
      try {
        const parsedData = JSON.parse(data.data?.content || "{}");
        if (parsedData.personal) setPersonal(parsedData.personal);
        if (parsedData.education) setEducation(parsedData.education);
        if (parsedData.experience) setExperience(parsedData.experience);
        if (parsedData.skills) setSkills(parsedData.skills);
        if (parsedData.projects) setProjects(parsedData.projects);
        if (parsedData.template) {
          setSelectedTemplateId(parsedData.template);
          localStorage.setItem("resume_selected_template", parsedData.template);
        }
        if (isValidAiModelId(parsedData.model)) {
          localStorage.setItem("resume_selected_ai_model", parsedData.model);
        }
      } catch (e) {
        console.error("Error parsing resume JSON:", e);
      }
    }
  }, [data, isSuccess, pathname]);

  useEffect(() => {
    if (
      pathname === "/new-resume" &&
      !sessionStorage.getItem("imported_resume_data") &&
      !personal.fullName
    ) {
      clearSteps();
    }
  }, [pathname]);

  // Load user's saved default AI model preference from DB for new resumes
  useEffect(() => {
    if (!resumeId) {
      GetUserAiModelPreferenceApi()
        .then((res) => {
          if (isValidAiModelId(res?.data?.modelId)) {
            localStorage.setItem("resume_selected_ai_model", res.data.modelId);
          }
        })
        .catch(() => {});
    }
  }, [resumeId]);

  const ActiveStepIcon = STEP_ICONS[steps] || Sparkles;

  return (
    <div className="flex-1 flex flex-col min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-canvas text-ink">
      {/* Top Builder Control Header */}
      <div className="relative z-20 border-b border-line bg-canvas/90 px-3 py-2.5 backdrop-blur-md sm:px-5 lg:sticky lg:top-0 lg:px-6">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-[12px] text-muted-text transition-colors hover:bg-tint/[0.055] hover:text-ink"
            >
              <ArrowLeft size={13} /> Dashboard
            </button>
            <span className="h-4 w-px bg-tint/10" />
            <span className="truncate text-[13px] font-semibold text-ink">
              {actionSTate === "edit" ? "Edit Resume" : "New Resume"}
            </span>
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => handleStepJump(5)}
              className="inline-flex min-w-0 items-center gap-1.5 rounded-lg border border-line-2 bg-tint/[0.04] px-2.5 py-1.5 text-[11px] transition-colors hover:border-primary/45 hover:bg-tint/[0.07]"
            >
              <LayoutTemplate size={12} className="shrink-0 text-accent-text" />
              <span className="max-w-[120px] truncate font-medium text-ink-2 sm:max-w-none">
                {currentTemplate.name}
              </span>
              <span className="shrink-0 font-mono text-[10px] text-success">
                {currentTemplate.atsScore}%
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line-2 bg-tint/[0.04] px-2.5 py-1.5 text-[11px] font-medium text-ink-3 transition-colors hover:border-primary/45 hover:text-accent-text"
            >
              <Upload size={12} className="text-accent-text" />
              <span className="hidden min-[420px]:inline">Import</span>
              <span className="hidden sm:inline">Resume</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main
        ref={mainRef}
        className="flex-1 mx-auto w-full max-w-[1400px] grid grid-cols-1 gap-4 p-3 sm:p-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6 lg:p-6"
      >
        {isLoading && resumeId ? (
          <div className="col-span-1 flex min-h-[60vh] flex-col items-center justify-center gap-3 py-16 lg:col-span-2">
            <CustomSpinner size="24" />
            <p className="text-xs text-muted-text">Loading resume data…</p>
          </div>
        ) : (
          <>
            {/* Step Form Column */}
            <div className="order-2 min-w-0 lg:order-1">
              {/* Step Header */}
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/12 text-accent-text">
                    <ActiveStepIcon size={18} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <h1 className="text-lg font-bold tracking-tight text-ink sm:text-xl">
                        {NAV_ITEMS[steps].label}
                      </h1>
                      <span className="rounded-md border border-line-2 bg-tint/[0.035] px-1.5 py-0.5 text-[10px] font-medium text-faint">
                        Step {steps + 1} of {NAV_ITEMS.length}
                      </span>
                    </div>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-muted-text">
                      {
                        [
                          "Tell us about yourself — contact details are placed prominently at the top.",
                          "Add your academic credentials, university, degree, and graduation year.",
                          "List your work history, internships, key achievements, and responsibilities.",
                          "Group your technical competencies into clean, ATS-scannable categories.",
                          "Highlight standout personal, academic, or open-source projects.",
                          "Select your template, choose your AI model, and generate your ATS resume PDF.",
                        ][steps]
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Step Components */}
              <div
                key={steps}
                className="min-w-0 animate-in fade-in slide-in-from-bottom-1 duration-200"
              >
                {steps === 0 && (
                  <PersonalStep
                    errors={errors}
                    data={personal}
                    onChange={setPersonal}
                  />
                )}
                {steps === 1 && (
                  <EducationStep
                    errors={errors}
                    items={education}
                    onChange={setEducation}
                  />
                )}
                {steps === 2 && (
                  <ExperienceStep
                    errors={errors}
                    items={experience}
                    onChange={setExperience}
                  />
                )}
                {steps === 3 && (
                  <SkillsStep
                    errors={errors}
                    skills={skills}
                    onChange={setSkills}
                  />
                )}
                {steps === 4 && (
                  <ProjectsStep
                    errors={errors}
                    items={projects}
                    onChange={setProjects}
                  />
                )}
                {steps === 5 && (
                  <GenerateStep
                    personal={personal}
                    education={education}
                    experience={experience}
                    skills={skills}
                    projects={projects}
                    actionSTate={actionSTate}
                    resumeId={resumeId}
                    resumeJson={data?.data?.content || ""}
                    prompt={data?.data?.prompt || ""}
                    pdfUrl={data?.data?.resumePdf || ""}
                    onValidationError={(step, fieldErrors, message) => {
                      setErrors(fieldErrors);
                      onMoveJump(step);
                      toast.error(message);
                    }}
                  />
                )}
              </div>

              {/* Navigation Bar */}
              {steps < 5 && (
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
                  {steps > 0 ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleStepBack}
                      className="secondary-btn h-10 flex-1 px-4 py-0 text-[13px] sm:flex-none"
                    >
                      <ArrowLeft size={14} /> Back
                    </Button>
                  ) : (
                    <span className="text-[11px] text-fainter">
                      Your progress is saved as you go.
                    </span>
                  )}
                  <Button
                    onClick={HandleMoveForward}
                    className="common-btn h-10 flex-1 px-5 py-0 text-[13px] sm:flex-none"
                  >
                    {steps === 4 ? "Review & Generate" : "Continue"}
                    <ArrowRight size={14} />
                  </Button>
                </div>
              )}
            </div>

            {/* Sidebar Steps Column */}
            <aside className="order-1 min-w-0 space-y-3 lg:order-2">
              {/* Progress Bar Card */}
              <div className="rounded-2xl border border-line bg-surface p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="eyebrow">Completion progress</span>
                  <span className="text-xs font-bold text-accent-text">
                    {Math.round(progress)}%
                  </span>
                </div>
                <Progress
                  value={progress}
                  className="h-1.5 rounded-full bg-tint/[0.08] [&>div]:rounded-full [&>div]:bg-primary"
                />
              </div>

              {/* Step List Card */}
              <div className="rounded-2xl border border-line bg-surface p-2">
                <span className="hidden px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-faint lg:block">
                  Resume sections
                </span>
                <nav className="grid grid-cols-2 gap-1 min-[460px]:grid-cols-3 lg:grid-cols-1">
                  {NAV_ITEMS.map((item) => {
                    const active = steps === item.id;
                    const done = steps > item.id;
                    const StepIcon = STEP_ICONS[item.id];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleStepJump(item.id)}
                        className={cn(
                          "flex w-full min-w-0 items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all lg:px-3 lg:py-2.5",
                          active
                            ? "bg-primary/[0.12] text-ink ring-1 ring-inset ring-primary/30"
                            : "text-muted-text hover:bg-tint/[0.045] hover:text-ink-2",
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs transition-colors",
                            active
                              ? "bg-primary text-on-accent"
                              : done
                                ? "bg-emerald-500/10 text-success ring-1 ring-inset ring-emerald-500/25"
                                : "bg-tint/[0.045] text-faint",
                          )}
                        >
                          {done ? (
                            <Check size={13} />
                          ) : (
                            <StepIcon size={13} />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span
                            className={cn(
                              "block truncate text-[12px] font-semibold leading-tight",
                              active ? "text-accent-text-soft" : "text-inherit",
                            )}
                          >
                            {item.label}
                          </span>
                          <span className="mt-0.5 hidden text-[10px] text-faint lg:block lg:truncate">
                            {item.desc}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Helper Card */}
              <div className="hidden space-y-2 rounded-2xl border border-primary/20 bg-gradient-to-b from-primary/[0.08] to-transparent p-4 lg:block">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-accent-text">
                  <Sparkles size={13} />
                  <span>ATS Tip</span>
                </div>
                <p className="text-[11.5px] leading-relaxed text-muted-text">
                  Keep work history concise and quantify results whenever
                  possible. Section order and keywords are optimized
                  automatically in the final step.
                </p>
                <div className="flex items-center gap-1.5 border-t border-line pt-2.5 text-[10.5px] text-faint">
                  <FileCheck2 size={12} className="text-success" />
                  Template:{" "}
                  <span className="font-medium text-ink-3">
                    {currentTemplate.name}
                  </span>
                </div>
              </div>
            </aside>
          </>
        )}

        {isError && (
          <div className="col-span-1 flex min-h-[60vh] flex-col items-center justify-center gap-3 py-16 text-center lg:col-span-2">
            <p className="text-sm text-danger">
              Failed to load resume data.
            </p>
            <Button
              variant="outline"
              onClick={() => navigate("/dashboard")}
              className="secondary-btn h-9 px-4 py-0 text-xs"
            >
              Back to Resumes
            </Button>
          </div>
        )}
      </main>

      {/* Global Import Modal */}
      <ResumeImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportSuccess}
      />
    </div>
  );
}
