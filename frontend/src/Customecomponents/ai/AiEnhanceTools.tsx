import React, { useState } from "react";
import { Sparkles, Briefcase, Wand2, Target, Check, RefreshCw } from "lucide-react";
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

  return (
    <div className="space-y-3 p-4 rounded-2xl bg-[#1a1612] border border-[#2e261f]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wand2 size={14} className="text-amber-400" />
          <span className="text-xs font-semibold text-stone-200">
            AI Resume Enhancement Presets
          </span>
        </div>
        <span className="text-[10px] text-stone-400">Click to append to AI instructions</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {/* Preset 1: Action Verbs & STAR */}
        <button
          type="button"
          onClick={() =>
            applyEnhancement(
              "star-bullets",
              `[ACHIEVEMENT OPTIMIZATION]: Rewrite work experience bullets using the STAR method (Situation, Task, Action, Result). Start every bullet with strong active verbs (e.g., "Spearheaded", "Engineered", "Reduced", "Accelerated") and preserve all original facts accurately.`
            )
          }
          className="flex items-center gap-2 p-2.5 rounded-xl bg-[#221c16] hover:bg-[#28211a] border border-[#3a2e24] text-left transition-colors group"
        >
          <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
            {appliedTool === "star-bullets" ? <Check size={12} /> : <Sparkles size={12} />}
          </div>
          <div>
            <p className="text-xs font-medium text-stone-200 group-hover:text-amber-300">
              STAR Bullet Points
            </p>
            <p className="text-[10px] text-stone-500">Action verbs & quantifiable impact</p>
          </div>
        </button>

        {/* Preset 2: ATS Keyword Polish */}
        <button
          type="button"
          onClick={() =>
            applyEnhancement(
              "ats-keywords",
              `[ATS STRICT COMPLIANCE]: Maximize ATS parsing readability. Ensure section titles use standard capitalization (EXPERIENCE, EDUCATION, SKILLS). Group skills cleanly by technical taxonomy with zero formatting ambiguity.`
            )
          }
          className="flex items-center gap-2 p-2.5 rounded-xl bg-[#221c16] hover:bg-[#28211a] border border-[#3a2e24] text-left transition-colors group"
        >
          <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
            {appliedTool === "ats-keywords" ? <Check size={12} /> : <Target size={12} />}
          </div>
          <div>
            <p className="text-xs font-medium text-stone-200 group-hover:text-amber-300">
              ATS Keywords & Tags
            </p>
            <p className="text-[10px] text-stone-500">Standard headers & high parser score</p>
          </div>
        </button>

        {/* Preset 3: Job Tailoring */}
        <button
          type="button"
          onClick={() => setShowJobInput(!showJobInput)}
          className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-colors group ${
            showJobInput
              ? "bg-[#28211a] border-amber-500/50"
              : "bg-[#221c16] hover:bg-[#28211a] border-[#3a2e24]"
          }`}
        >
          <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
            <Briefcase size={12} />
          </div>
          <div>
            <p className="text-xs font-medium text-stone-200 group-hover:text-amber-300">
              Tailor to Job Role
            </p>
            <p className="text-[10px] text-stone-500">Target a specific job title</p>
          </div>
        </button>
      </div>

      {/* Target Job Input Box */}
      {showJobInput && (
        <div className="p-3 bg-[#120f0c] rounded-xl border border-amber-500/30 space-y-2 mt-2">
          <label className="text-xs font-medium text-stone-300 block">
            Target Job Title or Requirements:
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={targetJob}
              onChange={(e) => setTargetJob(e.target.value)}
              placeholder="e.g. Senior Full Stack Engineer, Cloud Architect, Product Designer..."
              className="flex-1 bg-[#1a1612] border border-[#3e3227] rounded-lg px-3 py-1.5 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500"
            />
            <Button
              type="button"
              onClick={handleApplyJobTailoring}
              disabled={!targetJob.trim()}
              className="bg-amber-500 text-stone-950 font-semibold text-xs px-3 py-1.5 h-auto rounded-lg hover:bg-amber-400"
            >
              Apply Tailoring
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
