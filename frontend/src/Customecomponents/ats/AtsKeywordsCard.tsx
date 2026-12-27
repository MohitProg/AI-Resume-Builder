import { Check, Search, Tag, X } from "lucide-react";
import type { AtsReport } from "@/types/ats";

const Chip = ({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "matched" | "missing";
}) => {
  const classes =
    tone === "matched"
      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
      : tone === "missing"
        ? "border-red-500/25 bg-red-500/[0.07] text-red-700 dark:text-red-400"
        : "border-line bg-field text-ink-2";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium ${classes}`}
    >
      {tone === "matched" && <Check size={11} className="shrink-0" />}
      {tone === "missing" && <X size={11} className="shrink-0" />}
      {children}
    </span>
  );
};

export default function AtsKeywordsCard({ report }: { report: AtsReport }) {
  const { keywords, skills } = report.analysis;
  const hasJd = keywords.hasJobDescription;

  return (
    <section className="surface-card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <span className="eyebrow text-faint">Role alignment</span>
          <h2 className="mt-0.5 flex items-center gap-2 text-[15px] font-bold tracking-tight text-ink">
            <Search size={16} className="text-accent-text" />
            Keywords &amp; Skills
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {keywords.coverage !== null && (
            <span className="rounded-full border border-blue-400/30 bg-blue-500/12 px-2.5 py-1 text-[11px] font-semibold text-accent-text-soft">
              Keyword match: {keywords.coverage}%
            </span>
          )}
          {skills.coverage !== null && (
            <span className="rounded-full border border-line bg-field px-2.5 py-1 text-[11px] font-semibold text-ink-2">
              Skills match: {skills.coverage}%
            </span>
          )}
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-5">
        <p className="text-[12px] leading-relaxed text-ink-3">
          {keywords.summary}
        </p>

        {hasJd ? (
          <>
            <div>
              <div className="mb-2 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-faint">
                  Matched keywords ({keywords.matched.length})
                </h3>
              </div>
              {keywords.matched.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {keywords.matched.map((term) => (
                    <Chip key={term} tone="matched">
                      {term}
                    </Chip>
                  ))}
                </div>
              ) : (
                <p className="text-[12px] text-muted-text">
                  No job-description keywords were found in your resume yet.
                </p>
              )}
            </div>

            <div>
              <div className="mb-2 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-faint">
                  Missing keywords ({keywords.missing.length})
                </h3>
              </div>
              {keywords.missing.length > 0 ? (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {keywords.missing.map((term) => (
                      <Chip key={term} tone="missing">
                        {term}
                      </Chip>
                    ))}
                  </div>
                  <p className="mt-2 rounded-lg border border-blue-400/25 bg-blue-500/[0.08] px-2.5 py-2 text-[11px] leading-relaxed text-ink-3">
                    These are factual gaps, not a to-do list. Only add a skill or
                    experience here if you genuinely have it, and describe it
                    truthfully in your resume.
                  </p>
                </>
              ) : (
                <p className="text-[12px] text-emerald-700 dark:text-emerald-400">
                  All extracted job-description keywords were found in your
                  resume.
                </p>
              )}
            </div>

            {skills.jdSkills.length > 0 && (
              <div className="rounded-xl border border-line bg-field/60 p-3">
                <h3 className="mb-2 flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-faint">
                  <Tag size={12} /> Job-description skills ({skills.jdSkills.length})
                </h3>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {skills.jdSkills.map((skill) => (
                    <div
                      key={skill.name}
                      className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface px-2.5 py-1.5"
                    >
                      <span className="truncate text-[12px] font-medium text-ink-2">
                        {skill.name}
                      </span>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          skill.matched
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                            : "bg-red-500/10 text-red-700 dark:text-red-400"
                        }`}
                      >
                        {skill.matched ? <Check size={10} /> : <X size={10} />}
                        {skill.matched ? "Found" : "Not found"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-line-2 bg-field/60 px-3 py-3 text-[12px] leading-relaxed text-muted-text">
            No job description was provided. Keyword strength was measured from
            recognized skills, action verbs, and measurable results in your
            resume. Add a job description above and re-analyze to compare
            against a specific role.
          </div>
        )}

        {/* Resume skills */}
        <div>
          <h3 className="mb-2 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-faint">
            Skills detected in your resume ({skills.resumeSkills.length})
          </h3>
          {skills.resumeSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {skills.resumeSkills.map((skill) => (
                <Chip key={skill.name}>{skill.name}</Chip>
              ))}
            </div>
          ) : (
            <p className="text-[12px] text-muted-text">
              No recognized skills were detected. List your genuine skills using
              standard names under a Skills section.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
