import type { Education, validatonState } from "@/types/interface";
import { AddBtn, G2, SectionCard } from "./components";
import { FloatField } from "./components";
const uid = () => Math.random().toString(36).slice(2, 8);

interface Props {
  items: Education[];
  onChange: (d: Education[]) => void;
  errors: validatonState | undefined;
}
export function EducationStep({ items, onChange }: Props) {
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
      {items.map((e, idx) => (
        <SectionCard
          key={e.id}
          title={`Education ${idx + 1}`}
          onRemove={() => rm(e.id)}
        >
          <G2>
            <FloatField
              id={`sch${e.id}`}
              label="School / University"
              value={e.school}
              onChange={s(e.id, "school")}
            />
            <FloatField
              id={`deg${e.id}`}
              label="Degree"
              value={e.degree}
              onChange={s(e.id, "degree")}
            />
            <FloatField
              id={`fld${e.id}`}
              label="Field of Study"
              value={e.field}
              onChange={s(e.id, "field")}
            />
            <FloatField
              id={`grd${e.id}`}
              label="Grade / CGPA"
              value={e.grade}
              onChange={s(e.id, "grade")}
            />
            <FloatField
              id={`sy${e.id}`}
              label="Start Year"
              value={e.startYear}
              onChange={s(e.id, "startYear")}
            />
            <FloatField
              id={`ey${e.id}`}
              label="End Year"
              value={e.endYear}
              onChange={s(e.id, "endYear")}
            />
          </G2>
        </SectionCard>
      ))}
      <AddBtn onClick={add} label="Add Education" />
    </div>
  );
}
