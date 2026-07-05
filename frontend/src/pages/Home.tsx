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
  validatonState,
} from "@/types/interface";
import { NAV_ITEMS } from "@/types/helper";

import { EducationStep } from "../Customecomponents/EducationStep";
import { ExperienceStep } from "../Customecomponents/ExperienceStep";
import { SkillsStep } from "@/Customecomponents/SkillsStep";
import { ProjectsStep } from "@/Customecomponents/ProjectsStep";
import { GenerateStep } from "@/Customecomponents/GenerateStep";
import { PersonalStep } from "@/Customecomponents/PersonalSteps";
import SideMenu from "@/Customecomponents/SideMenu";
import { useCompletionStepStore } from "@/store/auth.store";
import { useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { GetResumeById } from "@/api/resume";
import CustomSpinner from "@/Customecomponents/CustomSpinner";

export default function ResumeBuilder() {
  const resumeId = useLocation().pathname.split("/")[2];
  console.log("resumeId", resumeId);

  const { data, isLoading, isError, isSuccess } = useQuery({
    queryKey: ["resumes", resumeId],
    queryFn: ({ queryKey }) => GetResumeById(queryKey[1]),
    enabled: !!resumeId,
  });

  console.log("data", data);

  const [actionSTate, setActionState] = useState<"new" | "edit">("new");
  useEffect(() => {
    if (resumeId) {
      setActionState("edit");
    }
  }, [resumeId]);

  const { steps, moveforwad, movebackward, onMoveJump } =
    useCompletionStepStore((state) => state);
  // state for manageing important field error
  const [errors, setErrors] = useState<validatonState>();
  const [personal, setPersonal] = useState<PersonalInfo>({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    linkedin: "",
    website: "",
    summary: "",
  });
  const [education, setEducation] = useState<Education[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [skills, setSkills] = useState<Skills>({});
  const [projects, setProjects] = useState<Project[]>([]);
  const mainRef = useRef<HTMLDivElement>(null);

  const validate = () => {
    const newErrors: validatonState = {
      fullName: "",
      email: "",
      phone: "",
      address: "",
      linkedin: "",
      website: "",
      summary: "",
      skills: "",
      project: "",
      education: "",
      experience: "",
    };

    if (!personal?.fullName?.trim()) {
      newErrors.fullName = "Full Name is Required";
    }

    if (!personal?.email?.trim()) {
      newErrors.email = "Email is Required";
    }

    if (!personal?.phone?.trim()) {
      newErrors.phone = "Phone Number is Required";
    }

    if (!personal?.address?.trim()) {
      newErrors.address = "Address is Required";
    }

    if (!personal?.linkedin?.trim()) {
      newErrors.linkedin = "LinkedIn is Required";
    }

    if (!personal?.website?.trim()) {
      newErrors.website = "Website is Required";
    }

    if (!personal?.summary?.trim()) {
      newErrors.summary = "Professional Summary is Required";
    }

    // if(education.length===0){
    //   newErrors.education="Please add at least one  education"
    // }

    // if(projects.length===0){
    //   newErrors.project="Please add at least one project"
    // }

    // if(experience.length===0){
    //   newErrors.experience="Please add at least nne experience"
    // };

    // if(Object.values(skills).length===0){
    //   newErrors.skills="Please Add Atleast one skills"
    // }

    setErrors(newErrors);
    console.log(Object.values(newErrors).every((error) => error === ""));

    return Object.values(newErrors).every((error) => error === "");
  };

  const HandleMoveForward = () => {
    console.log("validate()", validate());
    if (!validate()) return;
    moveforwad();
  };
  const progress = ((steps + 1) / NAV_ITEMS.length) * 100;

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [steps]);

  useEffect(() => {
    if (data && isSuccess) {
      const parsedData = JSON.parse(data.data?.content || "{}");
      setPersonal(parsedData.personal);
      setEducation(parsedData.education);
      setExperience(parsedData.experience);
      setSkills(parsedData.skills);
      setProjects(parsedData.projects);
    }
  }, [data]);

  return (
    <main
      ref={mainRef}
      className="flex-1  grid grid-cols-3  gap-10 p-4 overflow-y-auto "
    >
      {isLoading && resumeId ? (
        <div className="flex flex-col items-center gap-4 py-10 col-span-3 h-screen flex items-center justify-center">
          <CustomSpinner size="9" />
          <p className="text-sm text-white/40">Loading resume data…</p>
        </div>
      ) : (
        <>
          <form className="col-span-2 px-8 pt-10 pb-20">
            {/* Page header */}
            <div className="mb-9">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{NAV_ITEMS[steps].icon}</span>
                <h1
                  className="text-[28px] font-normal text-slate-200 leading-tight"
                  style={{ fontFamily: "'DM Serif Display', serif" }}
                >
                  {NAV_ITEMS[steps].label}
                </h1>
              </div>
              <p className="text-sm text-white/35 pl-10">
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
          </form>

          <div className="col-span-1 py-10">
            <div className="px-7 mb-6">
              <div className="flex justify-between mb-2">
                <span className="text-[10px] uppercase tracking-widest text-white/30">
                  Progress
                </span>
                <span className="text-[10px] font-medium text-amber-400">
                  {Math.round(progress)}%
                </span>
              </div>
              <Progress
                value={progress}
                className="h-[3px] bg-white/[0.07] [&>div]:bg-gradient-to-r [&>div]:from-amber-500 [&>div]:to-amber-300"
              />
            </div>

            <Separator className="bg-white/[0.06] mb-3 mx-0" />

            <nav className="flex-1 px-3.5 flex flex-col gap-0.5 overflow-y-auto">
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
        <div className="flex flex-col items-center gap-4 py-10 col-span-3 h-screen flex items-center justify-center">
          <p className="text-sm text-red-400/80">Failed to load resume data.</p>
        </div>
      )}
    </main>
  );
}
