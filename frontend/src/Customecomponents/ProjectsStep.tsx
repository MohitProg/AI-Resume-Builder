import type { Project } from "@/types/interface";
import { AddBtn, G2, SectionCard, Span2 } from "./components";
import { FloatField, FloatTextarea } from "./components";
import CustomErrorMessage from "./CustomErrorMessage";

export { projectsArraySchema, projectSchema } from "@/lib/resumeValidation";

const uid = () => Math.random().toString(36).slice(2, 8);

interface Props {
  items: Project[];
  onChange: (d: Project[]) => void;
  errors: Record<string, string> | undefined;
}
export function ProjectsStep({ items, onChange, errors }: Props) {
  const add = () =>
    onChange([
      ...items,
      { id: uid(), name: "", description: "", link: "", tech: "" },
    ]);
  const rm = (id: string) => onChange(items.filter((i) => i.id !== id));
  const s = (id: string, k: keyof Project) => (v: string) =>
    onChange(items.map((i) => (i.id === id ? { ...i, [k]: v } : i)));

  return (
    <div className="flex flex-col gap-3">
      {errors && errors.errormessage && (
        <CustomErrorMessage message={errors.errormessage} />
      )}
      {items.map((p, idx) => {
        const err = (field: keyof Project) => errors?.[`${idx}.${field}`];
        return (
          <SectionCard
            key={p.id}
            title={`Project ${idx + 1}`}
            onRemove={() => rm(p.id)}
          >
            <G2>
              <div className="space-y-1">
                <FloatField
                  id={`pn${p.id}`}
                  name="projectName"
                  label="Project Name"
                  value={p.name}
                  onChange={s(p.id, "name")}
                  error={Boolean(err("name"))}
                  maxLength={150}
                />
                {err("name") && <CustomErrorMessage message={err("name")!} />}
              </div>
              <div className="space-y-1">
                <FloatField
                  id={`pt${p.id}`}
                  name="tech"
                  label="Technologies Used (optional)"
                  value={p.tech}
                  onChange={s(p.id, "tech")}
                  error={Boolean(err("tech"))}
                  maxLength={300}
                />
                {err("tech") && <CustomErrorMessage message={err("tech")!} />}
              </div>
              <Span2>
                <div className="space-y-1">
                  <FloatField
                    id={`pl${p.id}`}
                    name="link"
                    label="Live Link / GitHub (optional)"
                    value={p.link}
                    onChange={s(p.id, "link")}
                    error={Boolean(err("link"))}
                    maxLength={300}
                  />
                  {err("link") && (
                    <CustomErrorMessage message={err("link")!} />
                  )}
                </div>
              </Span2>
              <Span2>
                <div className="space-y-1">
                  <FloatTextarea
                    id={`pd${p.id}`}
                    name="description"
                    label="What does this project do? (optional)"
                    value={p.description}
                    onChange={s(p.id, "description")}
                    rows={3}
                    error={Boolean(err("description"))}
                    maxLength={3000}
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
            Add side projects, open-source work or standout academic builds.
          </p>
        </div>
      )}
      <AddBtn onClick={add} label="Add Project" />
    </div>
  );
}
