import React, { useState } from "react";
import { Sparkles, Briefcase, Wand2, Target, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AiEnhanceToolsProps {
  onApplyPromptEnhancement: (instruction: string) => void;
  currentPrompt: string;
}

export const AiEnhanceTools: React.FC<AiEnhanceToolsProps> = ({
  onApplyPromptEnhancement,
  currentPrompt,
}) => {
  const [targetJob, setTargetJob] = useState("");
  const [showJobInput, setShowJobInput] = useState(false);
  const [appliedTool, setAppliedTool] = useState<string | null>(null);

  const applyEnhancement = (key: string, instructionText: string) => {
    let combined = currentPrompt.trim();
    if (combined && !combined.includes(instructionText.trim())) {
      combined = `${combined}\n\n${instructionText.trim()}`;
    } else if (!combined) {
      combined = instructionText.trim();
    }
    onApplyPromptEnhancement(combined);
    setAppliedTool(key);
    setTimeout(() => setAppliedTool(null), 2500);
  };

  const handleApplyJobTailoring = () => {
    if (!targetJob.trim()) return;
    const instruction = `[JOB TAILORING INSTRUCTION]: Tailor this resume specifically for the position of "${targetJob.trim()}". Prioritize matching keywords in the professional summary, highlight relevant technical competencies, and frame achievements using impact verbs relevant to this role.`;
    applyEnhancement("job-tailor", instruction);
    setShowJobInput(false);
    setTargetJob("");
  };

  const presets = [
    {
      key: "star-bullets",
      icon: Sparkles,
      title: "STAR Bullet Points",
      desc: "Action verbs & measurable impact",
      instruction: `[ACHIEVEMENT OPTIMIZATION]: Rewrite work experience bullets using the STAR method (Situation, Task, Action, Result). Start every bullet with strong active verbs (e.g., "Spearheaded", "Engineered", "Reduced", "Accelerated") and preserve all original facts accurately.`,
    },
    {
      key: "ats-keywords",
      icon: Target,
      title: "ATS Keywords & Tags",
      desc: "Standard headers & parser-friendly structure",
      instruction: `[ATS STRICT COMPLIANCE]: Maximize ATS parsing readability. Ensure section titles use standard capitalization (EXPERIENCE, EDUCATION, SKILLS). Group skills cleanly by technical taxonomy with zero formatting ambiguity.`,
    },
  ];

  return (
    <div className="space-y-3 rounded-xl border border-line bg-field p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wand2 size={14} className="text-accent-text" />
          <span className="text-[12px] font-semibold text-ink-2">
            AI Enhancement Presets
          </span>
        </div>
        <span className="text-[10px] text-faint">
          Click to append to instructions
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {presets.map((preset) => {
          const Icon = preset.icon;
          const applied = appliedTool === preset.key;
          return (
            <button
              key={preset.key}
              type="button"
              onClick={() => applyEnhancement(preset.key, preset.instruction)}
              className="group flex items-center gap-2.5 rounded-xl border border-line bg-tint/[0.03] p-2.5 text-left transition-all hover:border-primary/40 hover:bg-primary/[0.08]"
            >
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  applied
                    ? "bg-success/10 text-success-text"
                    : "bg-primary/10 text-accent-text"
                }`}
              >
                {applied ? <Check size={13} /> : <Icon size={13} />}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[11.5px] font-medium text-ink-2 group-hover:text-accent-text-soft">
                  {preset.title}
                </p>
                <p className="truncate text-[10px] text-faint">
                  {preset.desc}
                </p>
              </div>
            </button>
          );
        })}

        {/* Preset 3: Job Tailoring */}
        <button
          type="button"
          onClick={() => setShowJobInput(!showJobInput)}
          className={`group flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
            showJobInput
              ? "border-primary/45 bg-primary/10"
              : "border-line bg-tint/[0.03] hover:border-primary/40 hover:bg-primary/[0.08]"
          }`}
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-accent-text">
            <Briefcase size={13} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[11.5px] font-medium text-ink-2 group-hover:text-accent-text-soft">
              Tailor to Job Role
            </p>
            <p className="truncate text-[10px] text-faint">
              Target a specific job title
            </p>
          </div>
        </button>
      </div>

      {/* Target Job Input Box */}
      {showJobInput && (
        <div className="animate-fade space-y-2 rounded-xl border border-primary/30 bg-surface p-3">
          <label className="block text-[11.5px] font-medium text-ink-3">
            Target Job Title or Requirements:
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={targetJob}
              onChange={(e) => setTargetJob(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleApplyJobTailoring();
                }
              }}
              placeholder="e.g. Senior Full Stack Engineer, Cloud Architect…"
              className="field-base h-9 flex-1 px-3 text-[12px]"
            />
            <Button
              type="button"
              onClick={handleApplyJobTailoring}
              disabled={!targetJob.trim()}
              className="h-9 shrink-0 rounded-lg bg-primary px-3.5 text-[12px] font-semibold text-on-accent hover:bg-primary-hover active:bg-primary-active"
            >
              Apply Tailoring
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
