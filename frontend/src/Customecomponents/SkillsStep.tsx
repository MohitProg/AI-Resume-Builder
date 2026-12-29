import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SKILL_CATS } from "@/types/helper";
import { useState } from "react";
import { SectionCard } from "./components";
import CustomErrorMessage from "./CustomErrorMessage";
import { Plus, X } from "lucide-react";
import toast from "react-hot-toast";

export { skillsSchema } from "@/lib/resumeValidation";

interface Props {
  skills: Record<string, string[]>;
  onChange: (d: Record<string, string[]>) => void;
  errors: Record<string, string> | undefined;
}
export function SkillsStep({ skills, onChange, errors }: Props) {
  const [inputs, setInputs] = useState<Record<string, string>>({});

  const addSkill = (cat: string) => {
    const v = (inputs[cat] || "").trim();
    if (!v) return;
    if (v.length > 80) {
      toast.error("Skill must be 80 characters or fewer");
      return;
    }
    if ((skills[cat] || []).length >= 50) {
      toast.error("You can add up to 50 skills per category");
      return;
    }
    if ((skills[cat] || []).some((item) => item.toLowerCase() === v.toLowerCase())) {
      toast.error("That skill is already added in this category");
      setInputs({ ...inputs, [cat]: "" });
      return;
    }
    onChange({ ...skills, [cat]: [...(skills[cat] || []), v] });
    setInputs({ ...inputs, [cat]: "" });
  };
  const rm = (cat: string, i: number) =>
    onChange({ ...skills, [cat]: skills[cat].filter((_, j) => j !== i) });

  return (
    <div className="flex flex-col gap-3">
      {errors && errors.errormessage && (
        <CustomErrorMessage message={errors.errormessage} />
      )}
      {SKILL_CATS.map((cat) => (
        <SectionCard
          key={cat}
          title={cat}
          badge={`${(skills[cat] || []).length} added`}
        >
          {/* Tags */}
          <div className="mb-3 flex min-h-7 flex-wrap gap-1.5">
            {(skills[cat] || []).length === 0 ? (
              <span className="text-[12px] text-faint">
                No skills added yet
              </span>
            ) : (
              (skills[cat] || []).map((sk, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-[12px] font-medium text-accent-text-soft"
                >
                  {sk}
                  <button
                    type="button"
                    onClick={() => rm(cat, i)}
                    className="ml-0.5 cursor-pointer text-accent-text transition-colors hover:text-danger-text"
                    aria-label={`Remove ${sk}`}
                  >
                    <X size={11} />
                  </button>
                </span>
              ))
            )}
          </div>

          {/* Input row */}
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Input
                value={inputs[cat] || ""}
                onChange={(e) =>
                  setInputs({ ...inputs, [cat]: e.target.value })
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill(cat);
                  }
                }}
                placeholder="Type a skill and press Enter…"
                name={cat}
                maxLength={80}
                className="field-base h-10 px-3 text-[13px]"
              />
            </div>
            <Button
              type="button"
              onClick={() => addSkill(cat)}
              size="sm"
              className="h-10 shrink-0 gap-1 rounded-xl bg-primary px-4 text-[12px] font-semibold text-on-accent hover:bg-primary-hover active:bg-primary-active"
            >
              <Plus size={13} /> Add
            </Button>
          </div>
        </SectionCard>
      ))}
    </div>
  );
}
