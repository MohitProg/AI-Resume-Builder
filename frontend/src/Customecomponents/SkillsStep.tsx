import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SKILL_CATS } from "@/types/helper";
import { useState } from "react";
import { SectionCard } from "./components";
import { z } from "zod";
import CustomErrorMessage from "./CustomErrorMessage";

export const skillsSchema = z
  .record(
    z.string(),
    z.array(z.string().trim().min(1, "Skill cannot be empty")),
  )
  .refine(
    (obj) =>
      Object.keys(obj).length > 0 &&
      Object.values(obj).some((skills) => skills.length > 0),
    {
      message: "Add at least one skill",
    },
  );

interface Props {
  skills: Record<string, string[]>;
  onChange: (d: Record<string, string[]>) => void;
  errors: Record<string, string> | undefined;
}
export function SkillsStep({ skills, onChange, errors }: Props) {
  const [inputs, setInputs] = useState<Record<string, string>>({});

  console.log("Inputsdatacheck", inputs);

  const addSkill = (cat: string) => {
    const v = (inputs[cat] || "").trim();
    if (!v) return;
    onChange({ ...skills, [cat]: [...(skills[cat] || []), v] });
    setInputs({ ...inputs, [cat]: "" });
  };
  const rm = (cat: string, i: number) =>
    onChange({ ...skills, [cat]: skills[cat].filter((_, j) => j !== i) });

  return (
    <div className="flex flex-col gap-4">
      {errors && errors.errormessage && (
        <CustomErrorMessage message={errors.errormessage} />
      )}
      {SKILL_CATS.map((cat) => (
        <SectionCard key={cat} title={cat}>
          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-3 min-h-7">
            {(skills[cat] || []).length === 0 ? (
              <span className="text-xs text-stone-500">No skills added yet</span>
            ) : (
              (skills[cat] || []).map((sk, i) => (
                <Badge
                  key={i}
                  variant="outline"
                  className="bg-amber-500/10 border-amber-500/30 text-amber-300 rounded-lg px-2.5 py-1 text-xs font-medium gap-1.5"
                >
                  {sk}
                  <button
                    type="button"
                    onClick={() => rm(cat, i)}
                    className="text-amber-500/60 hover:text-red-400 transition-colors text-sm leading-none ml-1 cursor-pointer"
                  >
                    ×
                  </button>
                </Badge>
              ))
            )}
          </div>

          {/* Input row */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                value={inputs[cat] || ""}
                onChange={(e) =>
                  setInputs({ ...inputs, [cat]: e.target.value })
                }
                onKeyDown={(e) => e.key === "Enter" && addSkill(cat)}
                placeholder="Type a skill and press Enter…"
                name={cat}
                className="bg-[#17130f] border-[#332920] rounded-xl text-sm text-stone-100 placeholder-stone-500 focus:border-amber-500 focus-visible:ring-amber-500/20 lg:h-10"
              />
            </div>
            <Button
              type="button"
              onClick={() => addSkill(cat)}
              size="sm"
              className="bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold rounded-xl px-5 lg:h-10 shrink-0"
            >
              Add
            </Button>
          </div>
        </SectionCard>
      ))}
    </div>
  );
}
