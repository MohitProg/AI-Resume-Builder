import type { Experience } from "@/types/interface";
import { SectionCard } from "./components";
import { FloatField, FloatTextarea } from "./components";
import { AddBtn, G2, Span2 } from "./components";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import CustomErrorMessage from "./CustomErrorMessage";

export {
  experienceArraySchema,
  experienceSchema,
} from "@/lib/resumeValidation";

const uid = () => Math.random().toString(36).slice(2, 8);

interface Props {
  items: Experience[];
  onChange: (d: Experience[]) => void;
  errors: Record<string, string> | undefined;
}
export function ExperienceStep({ items, onChange, errors }: Props) {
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
    <div className="flex flex-col gap-3">
      {errors && errors.errormessage && (
        <CustomErrorMessage message={errors.errormessage} />
      )}
      {items.map((e, idx) => {
        const err = (field: keyof Experience) => errors?.[`${idx}.${field}`];
        return (
          <SectionCard
            key={e.id}
            title={`Experience ${idx + 1}`}
            onRemove={() => rm(e.id)}
          >
            <G2>
              <div className="space-y-1">
                <FloatField
                  name="company"
                  id={`cmp${e.id}`}
                  label="Company"
                  value={e.company}
                  onChange={s(e.id, "company") as (v: string) => void}
                  error={Boolean(err("company"))}
                  maxLength={150}
                />
                {err("company") && (
                  <CustomErrorMessage message={err("company")!} />
                )}
              </div>
              <div className="space-y-1">
                <FloatField
                  name="role"
                  id={`rol${e.id}`}
                  label="Job Title"
                  value={e.role}
                  onChange={s(e.id, "role") as (v: string) => void}
                  error={Boolean(err("role"))}
                  maxLength={150}
                />
                {err("role") && <CustomErrorMessage message={err("role")!} />}
              </div>
              <div className="space-y-1">
                <FloatField
                  name="startDate"
                  id={`sd${e.id}`}
                  label="Start Date (e.g. 2022 or Jan 2022)"
                  value={e.startDate}
                  onChange={s(e.id, "startDate") as (v: string) => void}
                  error={Boolean(err("startDate"))}
                  maxLength={40}
                />
                {err("startDate") && (
                  <CustomErrorMessage message={err("startDate")!} />
                )}
              </div>
              <div className="flex flex-col gap-2">
                <div className="space-y-1">
                  <FloatField
                    name="endDate"
                    id={`ed${e.id}`}
                    label="End Date (e.g. 2025 or Present)"
                    value={e.current ? "Present" : e.endDate}
                    onChange={s(e.id, "endDate") as (v: string) => void}
                    error={Boolean(err("endDate"))}
                    disabled={e.current}
                    maxLength={40}
                  />
                  {err("endDate") && (
                    <CustomErrorMessage message={err("endDate")!} />
                  )}
                </div>
                <label className="flex cursor-pointer items-center gap-2.5 pl-1">
                  <Checkbox
                    id={`cur${e.id}`}
                    checked={e.current}
                    onCheckedChange={(v) =>
                      onChange(
                        items.map((i) =>
                          i.id === e.id
                            ? {
                                ...i,
                                current: !!v,
                                endDate: v ? "" : i.endDate,
                              }
                            : i,
                        ),
                      )
                    }
                    className="border-line-2 data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-on-accent"
                  />
                  <Label
                    htmlFor={`cur${e.id}`}
                    className="cursor-pointer select-none text-[12px] text-muted-text"
                  >
                    Currently working here
                  </Label>
                </label>
              </div>
              <Span2>
                <div className="space-y-1">
                  <FloatTextarea
                    name="description"
                    id={`desc${e.id}`}
                    label="Responsibilities & Achievements (optional)"
                    value={e.description}
                    onChange={s(e.id, "description") as (v: string) => void}
                    rows={3}
                    error={Boolean(err("description"))}
                    maxLength={5000}
                  />
                  {err("description") && (
                    <CustomErrorMessage message={err("description")!} />
                  )}
                </div>
              </Span2>
            </G2>
          </SectionCard>
        );
      })}
      {items.length === 0 && (
        <div className="rounded-xl border border-dashed border-line-2 bg-tint/[0.02] px-4 py-6 text-center">
          <p className="text-[12.5px] text-muted-text">
            Fresher? That's totally fine — skip this or add internships.
          </p>
        </div>
      )}
      <AddBtn onClick={add} label="Add Experience" />
    </div>
  );
}
