import type { Experience } from "@/types/interface";
import { SectionCard } from "./components";
import { FloatField, FloatTextarea } from "./components";
import { AddBtn, G2, Span2 } from "./components";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

import { z } from "zod";
export const experienceSchema = z.object({
  id: z.string(),

  company: z.string().trim().min(1, "Company name is required"),

  role: z.string(),

  startDate: z.string(),

  endDate: z.string(),

  current: z.boolean(),

  description: z.string(),
});
const uid = () => Math.random().toString(36).slice(2, 8);

interface Props {
  items: Experience[];
  onChange: (d: Experience[]) => void;
  errors: Record<string, string> | undefined;
}
export function ExperienceStep({ items, onChange }: Props) {
  const add = () =>
    onChange([
      ...items,
      {
        id: uid(),
        company: "",
        role: "",
        startDate: "",
        endDate: "",
        current: false,
        description: "",
      },
    ]);
  const rm = (id: string) => onChange(items.filter((i) => i.id !== id));
  const s = (id: string, k: keyof Experience) => (v: string | boolean) =>
    onChange(items.map((i) => (i.id === id ? { ...i, [k]: v } : i)));

  return (
    <div className="flex flex-col gap-4">
      {items.map((e, idx) => (
        <SectionCard
          key={e.id}
          title={`Experience ${idx + 1}`}
          onRemove={() => rm(e.id)}
        >
          <G2>
            <FloatField
              name="company"
              id={`cmp${e.id}`}
              label="Company"
              value={e.company}
              onChange={s(e.id, "company") as (v: string) => void}
            />
            <FloatField
              name="job Title"
              id={`rol${e.id}`}
              label="Job Title"
              value={e.role}
              onChange={s(e.id, "role") as (v: string) => void}
            />
            <FloatField
              name="Start Date"
              id={`sd${e.id}`}
              label="Start Date"
              value={e.startDate}
              onChange={s(e.id, "startDate") as (v: string) => void}
            />
            <div className="flex flex-col gap-2">
              <FloatField
                name="End Date"
                id={`ed${e.id}`}
                label="End Date"
                value={e.current ? "Present" : e.endDate}
                onChange={s(e.id, "endDate") as (v: string) => void}
              />
              <label className="flex items-center gap-2.5 cursor-pointer pl-1 mt-1">
                <Checkbox
                  id={`cur${e.id}`}
                  checked={e.current}
                  onCheckedChange={(v) => s(e.id, "current")(!!v)}
                  className="border-[#44362a] data-[state=checked]:bg-amber-500 data-[state=checked]:border-amber-500 text-stone-950"
                />
                <Label
                  htmlFor={`cur${e.id}`}
                  className="text-xs text-stone-400 cursor-pointer select-none"
                >
                  Currently working here
                </Label>
              </label>
            </div>
            <Span2>
              <FloatTextarea
                name="description"
                id={`desc${e.id}`}
                label="Responsibilities & Achievements"
                value={e.description}
                onChange={s(e.id, "description") as (v: string) => void}
                rows={3}
              />
            </Span2>
          </G2>
        </SectionCard>
      ))}
      {items.length === 0 && (
        <p className="text-center text-xs text-stone-500 py-2">
          Fresher? That's totally fine — skip this or add academic internships.
        </p>
      )}
      <AddBtn onClick={add} label="Add Experience" />
    </div>
  );
}
