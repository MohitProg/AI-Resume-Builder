import { useState, useRef, useEffect, useMemo } from "react";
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
  educationSchema,
  EducationStep,
} from "../Customecomponents/EducationStep";
import {
  experienceSchema,
  ExperienceStep,
} from "../Customecomponents/ExperienceStep";
import { skillsSchema, SkillsStep } from "@/Customecomponents/SkillsStep";
import { projectSchema, ProjectsStep } from "@/Customecomponents/ProjectsStep";
import { GenerateStep } from "@/Customecomponents/GenerateStep";
import {
  personalInfoSchema,
  PersonalStep,
} from "@/Customecomponents/PersonalSteps";
import { useCompletionStepStore } from "@/store/auth.store";
import { useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { GetResumeById } from "@/api/resume";
import CustomSpinner from "@/Customecomponents/CustomSpinner";

export default function ResumeBuilder() {
  const resumeId = useLocation().pathname.split("/")[2];
  const pathname = useLocation().pathname;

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

  const HandleMoveForward = () => {
    console.log("stepsdatcheck", steps);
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

      console.log("skillsdatacheck", formData);

      if (validationSchema && formData) {
        const result = validationSchema.safeParse(formData);

        console.log("resultdatacheck", result, validationSchema);

        if (!result.success) {
          const fieldErrors: Record<string, string> = {};

          console.log("fielderrosdatacheck", fieldErrors);

          result.error.issues.forEach((issue) => {
            console.log("issuedatachecks", issue);
            if (issue.path.length === 0) {
              fieldErrors.errormessage = issue.message;
            } else {
              fieldErrors[issue.path.join(".")] = issue.message;
            }
          });

          setErrors(fieldErrors);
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

  useEffect(() => {
    if (data && isSuccess && pathname !== "/new-resume") {
      const parsedData = JSON.parse(data.data?.content || "{}");
      setPersonal(parsedData.personal);
      setEducation(parsedData.education);
      setExperience(parsedData.experience);
      setSkills(parsedData.skills);
      setProjects(parsedData.projects);
    }
  }, [data, isSuccess]);

  useEffect(() => {
    if (pathname === "/new-resume") {
      setPersonal({
        fullName: "",
        email: "",
        phone: "",
        address: "",
        linkedin: "",
        website: "",
        summary: "",
      });
      setEducation([]);
      setExperience([]);
      setSkills({});
      setProjects([]);
    }

    if (pathname === "/new-resume" || resumeId) {
      clearSteps();
    }
  }, [pathname, resumeId]);

  return (
    <main
      ref={mainRef}
      className="flex-1  grid grid-cols-1  lg:grid-cols-3   gap-2 lg:gap-5 p-2 lg:p-5 overflow-y-auto "
    >
      {isLoading && resumeId ? (
        <div className="flex flex-col items-center gap-4 py-10 col-span-3 h-screen justify-center">
          <CustomSpinner size="20" />
          <p className="text-sm text-white/40">Loading resume data…</p>
        </div>
      ) : (
        <>
          <div className="col-span-1 lg:col-span-2  order-2 lg:order-1 px-2 pt-3 pb-5">
            {/* Page header */}
            <div className="mb-9">
              <div className="flex items-center gap-3 mb-1">
                <span className="text-2xl">{NAV_ITEMS[steps].icon}</span>
                <h1
                  className="text-lg font-normal text-slate-200 leading-tight"
                  style={{ fontFamily: "'DM Serif Display', serif" }}
                >
                  {NAV_ITEMS[steps].label}
                </h1>
              </div>
              <p className="text-xs text-white/35 pl-10">
                {
                  [
                    "Tell us about yourself — this goes at the top of your resume.",
                    "Add your academic background. Multiple entries welcome.",
                    "List your work history, internships, or freelance work.",
                    "Add skills grouped by category for a clean, ATS-friendly layout.",
                    "Showcase personal or academic projects you're proud of.",
                    "Review your details and generate a polished resume with AI.",
                  ][steps]
                }
              </p>
            </div>

            <div
              key={steps}
              className="animate-in fade-in slide-in-from-bottom-2 duration-300"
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

            {/* Navigation */}
            <Separator className="bg-white/[0.06] mt-10 mb-6" />
            <div
              className={cn(
                "flex items-center",
                steps === 0 ? "justify-end" : "justify-between",
              )}
            >
              {steps > 0 && (
                <Button
                  variant="outline"
                  onClick={() => movebackward()}
                  className="secondary-btn"
                >
                  ← Back
                </Button>
              )}
              {steps < 5 && (
                <Button onClick={HandleMoveForward} className="common-btn">
                  {steps === 4 ? "Review & Generate" : "Continue"} →
                </Button>
              )}
            </div>
          </div>

          <div className="col-span-1 order-1 lg:order-2 ">
            <div className="px-7 mb-3 lg:mt-5">
              <div className="flex justify-between mb-2">
                <span className="text-[8px] uppercase tracking-widest text-white/30">
                  Progress
                </span>
                <span className="text-[10px] font-medium text-amber-400">
                  {Math.round(progress)}%
                </span>
              </div>
              <Progress
                value={progress}
                className="h-[2px] bg-white/[0.07] [&>div]:bg-linear-to-r [&>div]:from-amber-500 [&>div]:to-amber-300"
              />
            </div>

            <Separator className="bg-white/[0.06] mt-6  mx-0" />

            <nav className="flex-1 px-2 hidden sm:flex  flex-col gap-0.5 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const active = steps === item.id;
                const done = steps > item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onMoveJump(item.id)}
                    className={cn(
                      "flex items-center gap-3 px-3.5 py-2.5 rounded-xl w-full text-left transition-all duration-150",
                      active
                        ? "bg-amber-500/10 border border-amber-500/20"
                        : "border border-transparent hover:bg-white/[0.03]",
                    )}
                  >
                    <span
                      className={cn(
                        "w-[30px] h-[30px] rounded-[9px] flex items-center justify-center text-sm shrink-0 transition-all",
                        active
                          ? "bg-amber-500/15 border border-amber-500/30"
                          : done
                            ? "bg-emerald-500/10 border border-emerald-500/20"
                            : "bg-white/[0.04] border border-white/[0.07]",
                      )}
                    >
                      {done ? "✓" : item.icon}
                    </span>
                    <div>
                      <p
                        className={cn(
                          "text-[13px] font-medium leading-tight",
                          active
                            ? "text-amber-400"
                            : done
                              ? "text-white/60"
                              : "text-white/45",
                        )}
                      >
                        {item.label}
                      </p>
                      <p className="text-[10px] text-white/20 mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>
        </>
      )}

      {isError && (
        <div className="flex flex-col items-center gap-4 py-10 col-span-3 h-screen  justify-center">
          <p className="text-sm text-red-400/80">Failed to load resume data.</p>
        </div>
      )}
    </main>
  );
}
