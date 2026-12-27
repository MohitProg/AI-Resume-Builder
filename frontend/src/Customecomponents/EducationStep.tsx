import type { Education } from "@/types/interface";
import { AddBtn, G2, SectionCard } from "./components";
import { FloatField } from "./components";
import CustomErrorMessage from "./CustomErrorMessage";
const uid = () => Math.random().toString(36).slice(2, 8);

export {
  educationArraySchema,
  educationSchema,
} from "@/lib/resumeValidation";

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
    <div className="flex flex-col gap-3">
      {errors && errors.errormessage && (
        <CustomErrorMessage message={errors.errormessage} />
      )}
      {items.map((e, idx) => {
        const err = (field: keyof Education) => errors?.[`${idx}.${field}`];
        return (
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
                  error={Boolean(err("school"))}
                  maxLength={150}
                />

                {err("school") && (
                  <CustomErrorMessage message={err("school")!} />
                )}
              </div>

              <div className="space-y-1">
                <FloatField
                  id={`deg${e.id}`}
                  name="degree"
                  label="Degree"
                  value={e.degree}
                  onChange={s(e.id, "degree")}
                  error={Boolean(err("degree"))}
                  maxLength={150}
                />

                {err("degree") && (
                  <CustomErrorMessage message={err("degree")!} />
                )}
              </div>

              <div className="space-y-1">
                <FloatField
                  name="field"
                  id={`fld${e.id}`}
                  label="Field of Study (optional)"
                  value={e.field}
                  onChange={s(e.id, "field")}
                  error={Boolean(err("field"))}
                  maxLength={120}
                />

                {err("field") && <CustomErrorMessage message={err("field")!} />}
              </div>

              <div className="space-y-1">
                <FloatField
                  name="grade"
                  id={`grd${e.id}`}
                  label="Grade / CGPA (optional)"
                  value={e.grade}
                  onChange={s(e.id, "grade")}
                  error={Boolean(err("grade"))}
                  maxLength={50}
                />
                {err("grade") && <CustomErrorMessage message={err("grade")!} />}
              </div>

              <div className="space-y-1">
                <FloatField
                  name="startYear"
                  id={`sy${e.id}`}
                  label="Start Year (e.g. 2021)"
                  value={e.startYear}
                  onChange={s(e.id, "startYear")}
                  error={Boolean(err("startYear"))}
                  maxLength={4}
                />
                {err("startYear") && (
                  <CustomErrorMessage message={err("startYear")!} />
                )}
              </div>

              <div className="space-y-1">
                <FloatField
                  name="endYear"
                  id={`ey${e.id}`}
                  label="End Year (e.g. 2025)"
                  value={e.endYear}
                  onChange={s(e.id, "endYear")}
                  error={Boolean(err("endYear"))}
                  maxLength={4}
                />
                {err("endYear") && (
                  <CustomErrorMessage message={err("endYear")!} />
                )}
              </div>
            </G2>
          </SectionCard>
        );
      })}
      <AddBtn onClick={add} label="Add Education" />
    </div>
  );
}
