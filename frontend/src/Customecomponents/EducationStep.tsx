import type { Education } from "@/types/interface";
import { AddBtn, G2, SectionCard } from "./components";
import { FloatField } from "./components";
import { z } from "zod";
import CustomErrorMessage from "./CustomErrorMessage";
const uid = () => Math.random().toString(36).slice(2, 8);
export const educationSchema = z.object({
  id: z.string(),

  school: z.string().trim().min(1, "School name is required"),

  degree: z.string().trim().min(1, "Degree is required"),

  field: z.string(),

  startYear: z.string(),

  endYear: z.string(),

  grade: z.string(),
});

export const educationArraySchema = z
  .array(educationSchema)
  .min(1, "At least one education record is required");

interface Props {
  items: Education[];
  onChange: (d: Education[]) => void;
  errors: Record<string, string> | undefined;
}
export function EducationStep({ items, onChange, errors }: Props) {
  const add = () =>
    onChange([
      ...items,
      {
        id: uid(),
        school: "",
        degree: "",
        field: "",
        startYear: "",
        endYear: "",
        grade: "",
      },
    ]);

  const rm = (id: string) => onChange(items.filter((i) => i.id !== id));
  const s = (id: string, k: keyof Education) => (v: string) =>
    onChange(items.map((i) => (i.id === id ? { ...i, [k]: v } : i)));

  return (
    <div className="flex flex-col gap-4">
      {errors && errors.errormessage && (
        <CustomErrorMessage message={errors.errormessage} />
      )}
      {items.map((e, idx) => (
        <SectionCard
          key={e.id}
          title={`Education ${idx + 1}`}
          onRemove={() => rm(e.id)}
        >
          <G2>
            <div className="space-y-1">
              <FloatField
                name="school"
                id={`sch${e.id}`}
                label="School / University"
                value={e.school}
                onChange={s(e.id, "school")}
              />

              {errors && errors[`${idx}.school`] && (
                <CustomErrorMessage message={errors[`${idx}.school`]} />
              )}
            </div>

            <div className="space-y-1">
              <FloatField
                id={`deg${e.id}`}
                name="degree"
                label="Degree"
                value={e.degree}
                onChange={s(e.id, "degree")}
              />

              {errors && errors[`${idx}.degree`] && (
                <CustomErrorMessage message={errors[`${idx}.degree`]} />
              )}
            </div>

            <div className="space-y-1">
              <FloatField
                name="field"
                id={`fld${e.id}`}
                label="Field of Study"
                value={e.field}
                onChange={s(e.id, "field")}
              />

              {errors && errors[`${idx}.field`] && (
                <CustomErrorMessage message={errors[`${idx}.field`]} />
              )}
            </div>

            <div className="space-y-1">
              <FloatField
                name="grade"
                id={`grd${e.id}`}
                label="Grade / CGPA"
                value={e.grade}
                onChange={s(e.id, "grade")}
              />
            </div>

            <div className="space-y-1">
              <FloatField
                name="startYear"
                id={`sy${e.id}`}
                label="Start Year"
                value={e.startYear}
                onChange={s(e.id, "startYear")}
              />
            </div>

            <div className="space-y-1">
              <FloatField
                name="endYear"
                id={`ey${e.id}`}
                label="End Year"
                value={e.endYear}
                onChange={s(e.id, "endYear")}
              />
            </div>
          </G2>
        </SectionCard>
      ))}
      <AddBtn onClick={add} label="Add Education" />
    </div>
  );
}
