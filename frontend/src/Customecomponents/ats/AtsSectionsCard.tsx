import {
  BadgeCheck,
  CircleAlert,
  CircleCheck,
  CircleDashed,
  Contact,
  FileStack,
  FolderKanban,
  GraduationCap,
  Link2,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";
import type { AtsReport } from "@/types/ats";

const CONTACT_FIELDS = [
  { key: "name", label: "Full name", icon: User },
  { key: "email", label: "Email", icon: Mail },
  { key: "phone", label: "Phone", icon: Phone },
  { key: "location", label: "Location", icon: MapPin },
  { key: "linkedin", label: "LinkedIn", icon: Link2 },
  { key: "website", label: "Website / Portfolio", icon: Link2 },
] as const;

export default function AtsSectionsCard({ report }: { report: AtsReport }) {
  const { sections, personalInfo, experience } = report.analysis;

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {/* Sections */}
      <section className="surface-card overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
          <div>
            <span className="eyebrow text-faint">Structure</span>
            <h2 className="mt-0.5 flex items-center gap-2 text-[15px] font-bold tracking-tight text-ink">
              <FileStack size={16} className="text-accent-text" />
              Section completeness
            </h2>
          </div>
          <span className="rounded-full border border-line bg-field px-2.5 py-1 text-[11px] font-semibold text-ink-2">
            {sections.detectedCount}/{sections.totalCount} detected
          </span>
        </div>

        <div className="divide-y divide-line px-4 sm:px-5">
          {sections.items.map((section) => (
            <div key={section.key} className="flex items-start gap-3 py-3">
              <div
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                  section.present
                    ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "border-line-2 bg-field text-faint"
                }`}
              >
                {section.present ? (
                  <CircleCheck size={15} />
                ) : (
                  <CircleDashed size={15} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <p className="text-[12.5px] font-semibold text-ink-2">
                    {section.label}
                  </p>
                  <span
                    className={`text-[10.5px] font-semibold ${
                      section.present
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-faint"
                    }`}
                  >
                    {section.present
                      ? `${section.wordCount} words`
                      : section.headingDetected
                        ? "Heading only"
                        : "Not detected"}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-muted-text">
                  {section.summary}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-line bg-field/50 px-4 py-3 sm:px-5">
          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-text">
            <GraduationCap size={13} className="mt-0.5 shrink-0 text-accent-text" />
            <span>
              Experience relevance score:{" "}
              <strong className="font-semibold text-ink-2">
                {experience.score}/100
              </strong>
              {experience.experiencePresent
                ? ` · ${experience.bulletCount} bullet${experience.bulletCount === 1 ? "" : "s"} · ${experience.actionVerbRatio}% start with an action verb · ${experience.quantifiedRatio}% include measurable results.`
                : ""}
            </span>
          </p>
          {experience.notes.length > 0 && (
            <ul className="mt-2 space-y-1 pl-[21px] text-[11px] leading-relaxed text-muted-text">
              {experience.notes.slice(0, 4).map((note) => (
                <li key={note} className="list-disc">
                  {note}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Personal & contact info */}
      <section className="surface-card overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
          <div>
            <span className="eyebrow text-faint">Personal information</span>
            <h2 className="mt-0.5 flex items-center gap-2 text-[15px] font-bold tracking-tight text-ink">
              <Contact size={16} className="text-accent-text" />
              Contact details
            </h2>
          </div>
          <span className="rounded-full border border-line bg-field px-2.5 py-1 text-[11px] font-semibold text-ink-2">
            {personalInfo.presentFields.length}/6 found
          </span>
        </div>

        <div className="divide-y divide-line px-4 sm:px-5">
          {CONTACT_FIELDS.map((field) => {
            const value = personalInfo[field.key];
            const Icon = field.icon;
            return (
              <div key={field.key} className="flex items-start gap-3 py-2.5">
                <div
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                    value
                      ? "border-blue-400/30 bg-blue-500/12 text-accent-text"
                      : "border-line-2 bg-field text-faint"
                  }`}
                >
                  <Icon size={13} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-faint">
                    {field.label}
                  </p>
                  <p
                    className={`mt-0.5 break-words text-[12px] ${
                      value ? "font-medium text-ink-2" : "text-faint"
                    }`}
                  >
                    {value || "Not detected"}
                  </p>
                </div>
                {value ? (
                  <BadgeCheck
                    size={15}
                    className="mt-1 shrink-0 text-emerald-600 dark:text-emerald-400"
                  />
                ) : (
                  <CircleAlert
                    size={14}
                    className="mt-1 shrink-0 text-faint"
                  />
                )}
              </div>
            );
          })}
        </div>

        <div className="border-t border-line bg-field/50 px-4 py-3 sm:px-5">
          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-text">
            <FolderKanban size={13} className="mt-0.5 shrink-0 text-accent-text" />
            <span>
              Contact details are read from the top of your resume. Keep your
              name, email, phone, location, and links as plain selectable text —
              never inside an image or header.
            </span>
          </p>
        </div>
      </section>
    </div>
  );
}
