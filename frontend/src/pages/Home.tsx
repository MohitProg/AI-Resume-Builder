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

export default function ResumeBuilder() {
  const { steps, moveforwad, movebackward } = useCompletionStepStore(
    (state) => state,
  );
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

  const finaldataPayload = useMemo(() => {
    return {
      personal,
      education,
      experience,
      skills,
      projects,
    };
  }, [personal, education, experience, skills, projects]);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [steps]);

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

  return (
    <main ref={mainRef} className="flex-1 overflow-y-auto ">
      <form className="max-w-[760px] mx-auto px-8 pt-10 pb-20">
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
            <SkillsStep errors={errors} skills={skills} onChange={setSkills} />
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
    </main>
  );
}
