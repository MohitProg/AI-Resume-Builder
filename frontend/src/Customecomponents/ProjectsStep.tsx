import type { Project } from "@/types/interface";
import { AddBtn, G2, SectionCard, Span2 } from "./components";
import { FloatField, FloatTextarea } from "./components";
import { z } from "zod";
export const projectSchema = z.object({
  id: z.string(),

  name: z.string().trim().min(1, "Project name is required"),

  description: z.string(),

  link: z.string(),

  tech: z.string(),
});

const uid = () => Math.random().toString(36).slice(2, 8);

interface Props {
  items: Project[];
  onChange: (d: Project[]) => void;
  errors: Record<string, string> | undefined;
}
export function ProjectsStep({ items, onChange }: Props) {
  const add = () =>
    onChange([
      ...items,
      { id: uid(), name: "", description: "", link: "", tech: "" },
    ]);
  const rm = (id: string) => onChange(items.filter((i) => i.id !== id));
  const s = (id: string, k: keyof Project) => (v: string) =>
    onChange(items.map((i) => (i.id === id ? { ...i, [k]: v } : i)));

  return (
    <div className="flex flex-col gap-4">
      {items.map((p, idx) => (
        <SectionCard
          key={p.id}
          title={`Project ${idx + 1}`}
          onRemove={() => rm(p.id)}
        >
          <G2>
            <FloatField
              id={`pn${p.id}`}
              label="Project Name"
              value={p.name}
              onChange={s(p.id, "name")}
            />
            <FloatField
              id={`pt${p.id}`}
              label="Technologies Used"
              value={p.tech}
              onChange={s(p.id, "tech")}
            />
            <Span2>
              <FloatField
                id={`pl${p.id}`}
                label="Live Link / GitHub"
                value={p.link}
                onChange={s(p.id, "link")}
              />
            </Span2>
            <Span2>
              <FloatTextarea
                id={`pd${p.id}`}
                label="What does this project do?"
                value={p.description}
                onChange={s(p.id, "description")}
                rows={3}
              />
            </Span2>
          </G2>
        </SectionCard>
      ))}
      <AddBtn onClick={add} label="Add Project" />
    </div>
  );
}
