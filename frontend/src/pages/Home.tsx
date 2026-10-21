import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type {
  PersonalInfo,
  Education,
  Experience,
  Project,
  Skills,
} from "@/types/interface";
import { NAV_ITEMS } from "@/types/helper";

import {
  educationArraySchema,
  EducationStep,
} from "../Customecomponents/EducationStep";
import {
  ExperienceStep,
} from "../Customecomponents/ExperienceStep";
import { skillsSchema, SkillsStep } from "@/Customecomponents/SkillsStep";
import { ProjectsStep } from "@/Customecomponents/ProjectsStep";
import { GenerateStep } from "@/Customecomponents/GenerateStep";
import {
  personalInfoSchema,
  PersonalStep,
} from "@/Customecomponents/PersonalSteps";
import { useCompletionStepStore } from "@/store/auth.store";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { GetResumeById } from "@/api/resume";
import CustomSpinner from "@/Customecomponents/CustomSpinner.tsx";
import {
  getTemplateById,
  DEFAULT_TEMPLATE_ID,
  type ResumeTemplate,
} from "@/Customecomponents/templates/templateData";
import {
  getSelectedAiModel,
  DEFAULT_AI_MODEL_ID,
  type AiModelOption,
} from "@/Customecomponents/ai/modelConfig";
import {
  GetUserAiModelPreferenceApi,
  SaveUserAiModelPreferenceApi,
} from "@/api/aiModel";
import { ResumeImportModal } from "@/Customecomponents/importer/ResumeImportModal";
import type { ExtractedResumeData } from "@/Customecomponents/importer/resumeParser";
import {
  LayoutTemplate,
  Upload,
  Cpu,
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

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

  const [selectedModelId, setSelectedModelId] = useState<string>(() => {
    return localStorage.getItem("resume_selected_ai_model") || DEFAULT_AI_MODEL_ID;
  });
  const currentModel = getSelectedAiModel(selectedModelId);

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
    if (steps === 0 || steps === 1 || steps === 3 || steps === 4) {
      const validationSchema =
        steps === 0
          ? personalInfoSchema
          : steps === 1
            ? educationArraySchema
            : steps === 3
              ? skillsSchema
              : null;
      const formData =
        steps === 0
          ? personal
          : steps === 1
            ? education
            : steps === 3
              ? skills
              : null;

      if (validationSchema && formData) {
        const result = validationSchema.safeParse(formData);

        if (!result.success) {
          const fieldErrors: Record<string, string> = {};

          result.error.issues.forEach((issue) => {
            if (issue.path.length === 0) {
              fieldErrors.errormessage = issue.message;
            } else {
              fieldErrors[issue.path.join(".")] = issue.message;
            }
          });

          setErrors(fieldErrors);
          toast.error("Please fill in required fields before continuing.");
          return;
        }
      }
    }

    setErrors({});
    moveforwad();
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
        if (parsedData.model) {
          setSelectedModelId(parsedData.model);
          localStorage.setItem("resume_selected_ai_model", parsedData.model);
        }
      } catch (e) {
        console.error("Error parsing resume JSON:", e);
      }
    }
  }, [data, isSuccess, pathname]);

  useEffect(() => {
    if (pathname === "/new-resume" && !sessionStorage.getItem("imported_resume_data") && !personal.fullName) {
      clearSteps();
    }
  }, [pathname]);

  // Load user's saved default AI model preference from DB for new resumes
  useEffect(() => {
    if (!resumeId) {
      GetUserAiModelPreferenceApi()
        .then((res) => {
          if (res?.data?.modelId) {
            setSelectedModelId(res.data.modelId);
            localStorage.setItem("resume_selected_ai_model", res.data.modelId);
          }
        })
        .catch(() => { });
    }
  }, [resumeId]);

  return (
    <div className="flex-1 flex flex-col min-h-screen min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-[#14110e] text-[#f9f6f0]">
      {/* Top Builder Control Header */}
      <div className="px-3 sm:px-6 py-2.5 sm:py-3 border-b border-[#261f18] bg-[#1a1612] flex flex-col min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="text-stone-400 hover:text-stone-100 flex items-center gap-1 text-xs flex-shrink-0 py-1"
          >
            <ArrowLeft size={13} /> Resumes
          </button>
          <span className="text-stone-600">|</span>
          <span className="text-xs font-semibold text-stone-200 truncate">
            {actionSTate === "edit" ? "Edit Resume" : "Create New Resume"}
          </span>
        </div>

        {/* Quick Toolbar */}
        <div className="flex items-center gap-2 min-w-0 min-[480px]:flex-wrap">
          {/* Active Template Chip */}
          <button
            type="button"
            onClick={() => onMoveJump(5)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-1 rounded-lg bg-[#241e17] border border-[#382b20] hover:border-amber-500/40 text-xs text-stone-300 transition-colors min-w-0 max-w-[65%] min-[480px]:max-w-none"
          >
            <LayoutTemplate size={12} className="text-amber-400 flex-shrink-0" />
            <span className="text-[11px] font-medium text-stone-200 truncate">
              {currentTemplate.name}
            </span>
            <span className="text-[9px] text-emerald-400 font-mono whitespace-nowrap flex-shrink-0">
              {currentTemplate.atsScore}% ATS
            </span>
          </button>

          {/* Import Button */}
          <button
            type="button"
            onClick={() => setIsImportModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-1 rounded-lg bg-[#241e17] border border-[#382b20] hover:border-amber-500/40 text-xs text-stone-300 hover:text-amber-300 transition-colors flex-shrink-0 whitespace-nowrap"
          >
            <Upload size={12} className="text-amber-400" />
            <span className="text-[11px]">Import Details</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main
        ref={mainRef}
        className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-3 lg:gap-6 p-3 sm:p-5 lg:p-6 overflow-y-auto min-w-0"
      >
        {isLoading && resumeId ? (
          <div className="flex flex-col items-center gap-3 py-16 col-span-1 lg:col-span-3 min-h-[60vh] lg:h-screen justify-center">
            <CustomSpinner size="24" />
            <p className="text-xs text-stone-400">Loading resume data…</p>
          </div>
        ) : (
          <>
            {/* Step Form Column */}
            <div className="col-span-1 lg:col-span-2 order-2 lg:order-1 pt-1 pb-6 sm:pb-8 min-w-0">
              {/* Step Header */}
              <div className="mb-4 sm:mb-6 bg-[#1a1612] border border-[#2e261f] rounded-xl sm:rounded-2xl p-3.5 sm:p-5">
                <div className="flex items-start sm:items-center gap-3 mb-1.5">
                  <span className="text-xl sm:text-2xl flex-shrink-0">{NAV_ITEMS[steps].icon}</span>
                  <div className="min-w-0">
                    <h1 className="text-base sm:text-lg font-bold text-stone-100 leading-tight">
                      {NAV_ITEMS[steps].label}
                    </h1>
                    <p className="text-xs text-stone-400 mt-0.5">
                      {
                        [
                          "Tell us about yourself — contact information placed prominently at the top.",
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
                className="animate-in fade-in slide-in-from-bottom-2 duration-200 min-w-0"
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
                  />
                )}
              </div>

              {/* Navigation Bar */}
              <Separator className="bg-[#261f18] mt-6 sm:mt-8 mb-4 sm:mb-6" />
              <div
                className={cn(
                  "flex items-center gap-3",
                  steps === 0 ? "justify-end" : "justify-between",
                )}
              >
                {steps > 0 && (
                  <Button
                    variant="outline"
                    onClick={() => movebackward()}
                    className="secondary-btn flex-1 sm:flex-none"
                  >
                    <ArrowLeft size={13} /> Back
                  </Button>
                )}
                {steps < 5 && (
                  <Button
                    onClick={HandleMoveForward}
                    className="common-btn flex-1 sm:flex-none"
                  >
                    {steps === 4 ? "Review & Generate" : "Continue"} <ArrowRight size={13} />
                  </Button>
                )}
              </div>
            </div>

            {/* Sidebar Steps Column */}
            <div className="col-span-1 order-1 lg:order-2 space-y-3 lg:space-y-4 min-w-0">
              {/* Progress Bar Card */}
              <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-[#1c1813] border border-[#2e261f]">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                    Completion Progress
                  </span>
                  <span className="text-xs font-bold text-amber-400">
                    {Math.round(progress)}%
                  </span>
                </div>
                <Progress
                  value={progress}
                  className="h-1.5 bg-[#261f18] [&>div]:bg-amber-500 rounded-full"
                />
              </div>

              {/* Step List Card */}
              <div className="p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-[#1c1813] border border-[#2e261f] space-y-1 min-w-0">
                <span className="hidden lg:block text-[10px] font-semibold uppercase tracking-wider text-stone-500 px-3 py-1">
                  Resume Sections
                </span>
                <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {NAV_ITEMS.map((item) => {
                    const active = steps === item.id;
                    const done = steps > item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onMoveJump(item.id)}
                        className={cn(
                          "flex items-center gap-2 lg:gap-3 px-2.5 lg:px-3.5 py-2 lg:py-2.5 rounded-xl text-left transition-all flex-shrink-0 lg:flex-shrink lg:w-full",
                          active
                            ? "bg-[#28211a] border border-amber-500/40 text-stone-100"
                            : "border border-transparent hover:bg-[#201a14] text-stone-400 hover:text-stone-200",
                        )}
                      >
                        <span
                          className={cn(
                            "w-7 h-7 rounded-lg flex items-center justify-center text-xs shrink-0 transition-colors",
                            active
                              ? "bg-amber-500 text-stone-950 font-bold"
                              : done
                                ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-400"
                                : "bg-[#251e18] text-stone-500",
                          )}
                        >
                          {done ? <Check size={12} /> : item.icon}
                        </span>
                        <div className="min-w-0 lg:flex-1">
                          <p
                            className={cn(
                              "text-xs font-semibold leading-tight whitespace-nowrap lg:whitespace-normal lg:truncate",
                              active
                                ? "text-amber-300"
                                : done
                                  ? "text-stone-200"
                                  : "text-stone-400",
                            )}
                          >
                            {item.label}
                          </p>
                          <p className="hidden lg:block text-[10px] text-stone-500 truncate mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Helper Card */}
              <div className="hidden lg:block p-4 rounded-2xl bg-[#17130f] border border-[#261f18] text-xs text-stone-400 space-y-2">
                <div className="flex items-center gap-1.5 font-semibold text-amber-400">
                  <Sparkles size={13} />
                  <span>ATS Tip</span>
                </div>
                <p className="text-[11px] leading-relaxed text-stone-400">
                  Keep work history concise and quantify results whenever possible. Section order and keywords will be optimized automatically in the final step.
                </p>
              </div>
            </div>
          </>
        )}

        {isError && (
          <div className="flex flex-col items-center gap-3 py-16 col-span-1 lg:col-span-3 min-h-[60vh] lg:h-screen justify-center text-center">
            <p className="text-sm text-red-400">Failed to load resume data.</p>
            <Button
              variant="outline"
              onClick={() => navigate("/")}
              className="secondary-btn text-xs"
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