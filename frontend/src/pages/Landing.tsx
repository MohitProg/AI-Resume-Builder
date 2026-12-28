import { useState } from "react";
import { Link } from "react-router-dom";
import { ThemeToggle } from "@/Customecomponents/ThemeToggle";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Cpu,
  Download,
  FileText,
  History,
  LayoutTemplate,
  Menu,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Upload,
  Wand2,
  X,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "AI Resume Generation",
    desc: "Turn your raw details into polished, recruiter-ready copy with strong action verbs and measurable impact.",
  },
  {
    icon: ShieldCheck,
    title: "ATS-Optimized Templates",
    desc: "Six single-column, parser-friendly layouts built to pass applicant tracking systems with confidence.",
  },
  {
    icon: Wand2,
    title: "Smart Enhancement Tools",
    desc: "Apply STAR bullet rewrites, ATS keyword polish, or tailor the whole resume to a specific job title.",
  },
  {
    icon: Upload,
    title: "Import Existing Resume",
    desc: "Drop a PDF, DOCX, JSON or plain text resume and let AI extract your details into the builder automatically.",
  },
  {
    icon: Download,
    title: "Instant PDF Export",
    desc: "Generate a crisp, high-resolution PDF stored on the cloud and download it whenever you need it.",
  },
  {
    icon: History,
    title: "Version History",
    desc: "Every resume you generate is tracked in your dashboard, ready to revisit, update or regenerate.",
  },
];

const steps = [
  {
    n: "01",
    title: "Fill in your details",
    desc: "Personal info, education, experience, skills and projects — in a guided six-step flow.",
  },
  {
    n: "02",
    title: "Pick a template & AI model",
    desc: "Choose from ATS-tested layouts and select the Gemini model that fits your needs.",
  },
  {
    n: "03",
    title: "Enhance & generate",
    desc: "Apply AI presets, target a job role, and generate an optimized resume in seconds.",
  },
  {
    n: "04",
    title: "Download & iterate",
    desc: "Preview the PDF, download it, or regenerate and update whenever your profile changes.",
  },
];

const templatePreviews = [
  {
    name: "Modern Amber",
    tag: "Tech · 99% ATS",
    accent: "#b45309",
    serif: false,
  },
  {
    name: "Executive Espresso",
    tag: "Executive · 98% ATS",
    accent: "#334155",
    serif: true,
  },
  {
    name: "Technical ATS Pro",
    tag: "Engineering · 100% ATS",
    accent: "#1f4d3c",
    serif: false,
  },
];

const faqs = [
  {
    q: "Is ResumeAI free to use?",
    a: "Yes. Create an account, build your resume and export a PDF at no cost. The AI models offered in the builder are verified free-tier models.",
  },
  {
    q: "Will my resume pass ATS screening?",
    a: "All templates use clean single-column structures, standard section headings and no tables or graphics that confuse parsers. Each template shows its ATS readiness score.",
  },
  {
    q: "Can I edit or regenerate a resume later?",
    a: "Absolutely. Every generated resume is saved in your dashboard. Open it anytime to edit details, switch templates, change AI models or regenerate a fresh PDF.",
  },
  {
    q: "Can I import my existing resume?",
    a: "Yes. Upload a PDF, DOCX, JSON or TXT file, or paste your resume text, and the importer extracts your personal info, experience, education, skills and projects into the builder.",
  },
];

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-canvas text-ink font-sans">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-primary/[0.1] blur-[120px]" />
        <div className="absolute top-[38%] -left-40 h-[360px] w-[360px] rounded-full bg-slate-500/[0.08] blur-[100px]" />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-sm font-bold text-on-accent shadow-lg shadow-black/10">
              ✦
            </span>
            <span className="text-[15px] font-bold tracking-tight text-ink">
              ResumeAI
            </span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            {[
              ["Features", "#features"],
              ["How it works", "#how-it-works"],
              ["Templates", "#templates"],
              ["FAQ", "#faq"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="text-[13px] font-medium text-muted-text transition-colors hover:text-accent-text"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle className="h-9 w-9 px-0" />
            <Link
              to="/login"
              className="rounded-xl px-3.5 py-2 text-[13px] font-medium text-ink-3 transition-colors hover:bg-tint/[0.055] hover:text-ink"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              className="common-btn h-9 px-4 py-0 text-[13px]"
            >
              Get Started <ArrowRight size={14} />
            </Link>
          </div>

          <div className="flex items-center gap-1.5 md:hidden">
            <ThemeToggle className="h-9 w-9 px-0" />
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-line-2 text-ink-3"
            >
              {menuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-line bg-canvas px-4 pb-4 pt-3 md:hidden">
            <div className="flex flex-col gap-1">
              {[
                ["Features", "#features"],
                ["How it works", "#how-it-works"],
                ["Templates", "#templates"],
                ["FAQ", "#faq"],
              ].map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-ink-3 hover:bg-tint/[0.055]"
                >
                  {label}
                </a>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link
                to="/login"
                className="secondary-btn w-full py-2.5 text-xs"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="common-btn w-full py-2.5 text-xs"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10">
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-grid mask-fade-b opacity-60" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
            <div className="animate-rise">
              <div className="subtle-badge mb-5">
                <Sparkles size={12} />
                AI-powered ATS resume builder
              </div>
              <h1 className="text-balance text-4xl font-bold leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-[56px]">
                Land your next role with a{" "}
                <span className="bg-gradient-to-r from-primary via-primary to-warning bg-clip-text text-transparent dark:from-warning dark:via-primary dark:to-warning">
                  resume that beats the bots.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted-text sm:text-base">
                Fill in your experience once. ResumeAI turns it into a polished,
                ATS-friendly resume with recruiter-ready wording, smart
                enhancement tools and instant PDF export.
              </p>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <Link
                  to="/signup"
                  className="common-btn h-11 px-5 text-sm"
                >
                  Build my resume — it's free <ArrowRight size={15} />
                </Link>
                <a href="#how-it-works" className="secondary-btn h-11 px-5 text-sm">
                  See how it works
                </a>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-muted-text">
                {[
                  "No credit card required",
                  "6 ATS-tested templates",
                  "Instant PDF download",
                ].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-success" />
                    {item}
                  </span>
                ))}
              </div>

              <div className="mt-8 flex items-center gap-3">
                <div className="flex -space-x-2">
                  {["A", "M", "S", "R"].map((ch, i) => (
                    <span
                      key={ch}
                      className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-canvas text-[11px] font-bold text-on-accent"
                      style={{
                        background: ["#1f4d3c", "#3f7b64", "#a8742f", "#5b3a24"][i],
                      }}
                    >
                      {ch}
                    </span>
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-0.5 text-accent-text">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star key={i} size={11} fill="currentColor" />
                    ))}
                  </div>
                  <p className="text-[11px] text-faint">
                    Trusted by job seekers across tech, design & business
                  </p>
                </div>
              </div>
            </div>

            {/* Resume mockup */}
            <div className="relative mx-auto w-full max-w-[430px] animate-rise [animation-delay:120ms]">
              <div className="absolute -inset-6 rounded-[36px] bg-gradient-to-tr from-primary/15 via-transparent to-warning/10 blur-2xl" />

              {/* Floating ATS score badge */}
              <div className="animate-float absolute -right-2 top-6 z-20 flex items-center gap-2.5 rounded-2xl border border-emerald-500/25 bg-elevated/95 px-3 py-2.5 shadow-2xl backdrop-blur sm:-right-6">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-success">
                  <ShieldCheck size={16} />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-faint">
                    ATS Score
                  </p>
                  <p className="text-sm font-bold text-success">99 / 100</p>
                </div>
              </div>

              {/* Floating AI badge */}
              <div className="animate-float absolute -left-2 bottom-20 z-20 flex items-center gap-2 rounded-2xl border border-primary/30 bg-elevated/95 px-3 py-2 shadow-2xl backdrop-blur [animation-delay:1.4s] sm:-left-8">
                <Cpu size={14} className="text-accent-text" />
                <span className="text-[11px] font-medium text-ink-2">
                  Generated with Gemini
                </span>
              </div>

              {/* Resume paper */}
              <div className="relative z-10 rounded-[22px] border border-line-2 bg-elevated p-3 shadow-[0_30px_60px_-28px_rgba(15,23,42,0.28)] dark:shadow-[0_40px_80px_-30px_rgba(2,6,23,0.7)] sm:p-4">
                <div className="rounded-xl bg-white p-5 text-slate-900 shadow-inner sm:p-6">
                  {/* Header */}
                  <div className="border-b-2 border-primary pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-[19px] font-extrabold leading-tight tracking-tight text-slate-900">
                          ALEX MORGAN
                        </h3>
                        <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-accent-text">
                          Senior Software Engineer
                        </p>
                      </div>
                      <div className="text-right text-[8px] leading-relaxed text-slate-500">
                        <p>alex.morgan@email.com</p>
                        <p>+1 (555) 019-2834</p>
                        <p>San Francisco, CA</p>
                      </div>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="mt-3.5">
                    <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-accent-text">
                      Professional Summary
                    </p>
                    <p className="mt-1 text-[9px] leading-relaxed text-slate-600">
                      Software engineer with 6+ years building scalable web
                      platforms. Reduced API latency by 42% and led migration
                      to cloud-native infrastructure serving 2M+ users.
                    </p>
                  </div>

                  {/* Experience */}
                  <div className="mt-3.5">
                    <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-accent-text">
                      Experience
                    </p>
                    <div className="mt-1.5 space-y-2">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-[9.5px] font-bold text-slate-800">
                            Senior Software Engineer · Acme Corp
                          </p>
                          <span className="shrink-0 text-[8px] text-slate-500">
                            2022 — Present
                          </span>
                        </div>
                        <ul className="mt-1 space-y-0.5 text-[8.5px] leading-relaxed text-slate-600">
                          <li>• Engineered microservices architecture, cutting response times by 42%</li>
                          <li>• Mentored 5 engineers and introduced CI/CD pipelines with 99.9% uptime</li>
                        </ul>
                      </div>
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-[9.5px] font-bold text-slate-800">
                            Full Stack Developer · BrightLabs
                          </p>
                          <span className="shrink-0 text-[8px] text-slate-500">
                            2020 — 2022
                          </span>
                        </div>
                        <ul className="mt-1 space-y-0.5 text-[8.5px] leading-relaxed text-slate-600">
                          <li>• Shipped customer dashboard used by 40k+ monthly active users</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="mt-3.5 border-t border-slate-200 pt-3">
                    <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-accent-text">
                      Technical Skills
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {["TypeScript", "React", "Node.js", "PostgreSQL", "AWS", "Docker", "Kubernetes"].map(
                        (s) => (
                          <span
                            key={s}
                            className="rounded border border-primary/20 bg-primary/10 px-1.5 py-0.5 text-[7.5px] font-medium text-accent-text"
                          >
                            {s}
                          </span>
                        ),
                      )}
                    </div>
                  </div>

                  {/* Education */}
                  <div className="mt-3.5">
                    <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-accent-text">
                      Education
                    </p>
                    <div className="mt-1 flex items-baseline justify-between gap-2">
                      <p className="text-[9px] font-semibold text-slate-800">
                        B.Tech, Computer Science · State University
                      </p>
                      <span className="shrink-0 text-[8px] text-slate-500">2016 — 2020</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STATS STRIP */}
        <section className="border-y border-line bg-tint/[0.02]">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-4 sm:px-6 md:grid-cols-4">
            {[
              { value: "6", label: "ATS-tested templates", icon: LayoutTemplate },
              { value: "100%", label: "Parser-friendly structure", icon: ShieldCheck },
              { value: "~2 min", label: "Average build time", icon: Clock },
              { value: "Free", label: "Verified AI models", icon: Zap },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex items-center gap-3 px-2 py-6 sm:px-5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-accent-text">
                  <stat.icon size={16} />
                </div>
                <div>
                  <p className="text-xl font-bold tracking-tight text-ink">
                    {stat.value}
                  </p>
                  <p className="text-[11px] text-faint">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 sm:py-24">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="eyebrow text-accent-text">Everything you need</span>
            <h2 className="section-title mt-2.5 text-2xl sm:text-3xl">
              A complete resume workflow, without the busywork
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-text">
              From importing an old resume to tailoring it for a specific role,
              every tool is built to get you interview-ready faster.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-line bg-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:bg-elevated"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-primary/25 bg-primary/12 text-accent-text transition-colors group-hover:bg-primary/90 group-hover:text-on-accent">
                  <feature.icon size={18} />
                </div>
                <h3 className="text-[15px] font-semibold text-ink">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted-text">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-y border-line bg-band"
        >
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
            <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
              <div>
                <span className="eyebrow text-accent-text">How it works</span>
                <h2 className="section-title mt-2.5 text-2xl sm:text-3xl">
                  From blank page to interview-ready in four steps
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-text">
                  The guided builder keeps you focused. You bring the
                  experience — AI handles structure, wording and formatting.
                </p>
                <Link
                  to="/signup"
                  className="common-btn mt-6 h-10 px-4 text-[13px]"
                >
                  Start building <ArrowRight size={14} />
                </Link>
              </div>

              <div className="space-y-3">
                {steps.map((step) => (
                  <div
                    key={step.n}
                    className="flex gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-5"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/12 font-mono text-xs font-bold text-accent-text">
                      {step.n}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-ink">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-muted-text">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* TEMPLATES */}
        <section id="templates" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 sm:py-24">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <span className="eyebrow text-accent-text">Templates</span>
              <h2 className="section-title mt-2.5 text-2xl sm:text-3xl">
                ATS-tested layouts for every career path
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-text">
                Clean, single-column designs tuned for human readers and
                applicant tracking systems alike — plus you can create your own.
              </p>
            </div>
            <Link
              to="/signup"
              className="secondary-btn h-10 shrink-0 px-4 text-[13px]"
            >
              Explore all templates <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {templatePreviews.map((t) => (
              <div
                key={t.name}
                className="group overflow-hidden rounded-2xl border border-line bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35"
              >
                <div className="bg-band p-4">
                  <div className="rounded-lg bg-white p-3.5 text-slate-900 shadow-lg">
                    <div
                      className="border-b pb-1.5"
                      style={{ borderColor: t.accent }}
                    >
                      <p
                        className={`text-[12px] font-bold ${
                          t.serif ? "font-serif" : ""
                        }`}
                        style={{ color: t.accent }}
                      >
                        ALEX MORGAN
                      </p>
                      <p className="text-[7px] text-slate-500">
                        Senior Software Engineer · alex.morgan@example.com
                      </p>
                    </div>
                    <div className="mt-2">
                      <p
                        className="text-[7px] font-bold uppercase tracking-widest"
                        style={{ color: t.accent }}
                      >
                        Experience
                      </p>
                      <div className="mt-1 space-y-0.5">
                        <div className="h-1.5 w-[85%] rounded bg-slate-300" />
                        <div className="h-1.5 w-[70%] rounded bg-slate-200" />
                        <div className="h-1.5 w-[78%] rounded bg-slate-200" />
                      </div>
                    </div>
                    <div className="mt-2.5">
                      <p
                        className="text-[7px] font-bold uppercase tracking-widest"
                        style={{ color: t.accent }}
                      >
                        Skills
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {["React", "Node.js", "AWS", "SQL", "Docker"].map((s) => (
                          <span
                            key={s}
                            className="rounded px-1.5 py-0.5 text-[6.5px] font-medium"
                            style={{
                              backgroundColor: `${t.accent}18`,
                              color: t.accent,
                            }}
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-2.5">
                      <p
                        className="text-[7px] font-bold uppercase tracking-widest"
                        style={{ color: t.accent }}
                      >
                        Education
                      </p>
                      <div className="mt-1 h-1.5 w-[65%] rounded bg-slate-300" />
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-3">
                  <span className="text-[13px] font-semibold text-ink">
                    {t.name}
                  </span>
                  <span className="text-[10px] font-medium text-success">
                    {t.tag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* AI CALLOUT */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 sm:pb-24">
          <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/[0.11] via-surface to-field p-6 sm:p-10">
            <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
            <div className="relative grid gap-8 lg:grid-cols-2 lg:items-center">
              <div>
                <span className="subtle-badge mb-4">
                  <Target size={12} /> Built for real job applications
                </span>
                <h2 className="section-title text-2xl sm:text-3xl">
                  Tailor your resume to any role with one click
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-text">
                  Paste a target job title and ResumeAI reframes your summary,
                  prioritizes relevant skills and rewrites achievements using
                  recruiter-friendly STAR bullets — while keeping your facts
                  accurate.
                </p>
                <ul className="mt-5 space-y-2.5">
                  {[
                    "STAR bullet point rewrites with active verbs",
                    "ATS keyword polish and clean section taxonomy",
                    "Role-specific tailoring without inventing experience",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-[13px] text-ink-3"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-success">
                        <Check size={11} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-line bg-inset/80 p-4 font-mono text-[11px] shadow-2xl backdrop-blur">
                <div className="mb-3 flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                  <span className="ml-2 text-[10px] text-faint">
                    enhancement.log
                  </span>
                </div>
                <div className="space-y-2 leading-relaxed">
                  <p className="text-faint">
                    <span className="text-accent-text">$</span> target role:
                    <span className="text-ink-2"> Senior Frontend Engineer</span>
                  </p>
                  <p className="text-success">
                    ✓ Rewrote 6 experience bullets with STAR format
                  </p>
                  <p className="text-success">
                    ✓ Prioritized React, TypeScript & testing keywords
                  </p>
                  <p className="text-success">
                    ✓ Restructured skills into ATS-friendly categories
                  </p>
                  <p className="text-faint">
                    <span className="text-accent-text">→</span> PDF generated &
                    hosted · ATS score
                    <span className="text-success"> 99%</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 pb-20 sm:px-6 sm:pb-24">
          <div className="mb-8 text-center">
            <span className="eyebrow text-accent-text">FAQ</span>
            <h2 className="section-title mt-2.5 text-2xl sm:text-3xl">
              Frequently asked questions
            </h2>
          </div>

          <div className="space-y-2.5">
            {faqs.map((faq, i) => {
              const open = openFaq === i;
              return (
                <div
                  key={faq.q}
                  className="overflow-hidden rounded-2xl border border-line bg-surface"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : i)}
                    className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left sm:px-5"
                  >
                    <span className="text-[13.5px] font-semibold text-ink">
                      {faq.q}
                    </span>
                    <ChevronDown
                      size={15}
                      className={`shrink-0 text-faint transition-transform duration-200 ${
                        open ? "rotate-180 text-accent-text" : ""
                      }`}
                    />
                  </button>
                  {open && (
                    <p className="animate-fade px-4 pb-4 text-[13px] leading-relaxed text-muted-text sm:px-5">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 sm:pb-24">
          <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/[0.12] via-surface to-field px-6 py-12 text-center sm:px-10 sm:py-16">
            <div className="pointer-events-none absolute inset-0 bg-noise opacity-40" />
            <div className="relative">
              <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-on-accent shadow-lg shadow-black/10">
                <FileText size={20} />
              </div>
              <h2 className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Your next resume takes about two minutes.
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-text">
                Join job seekers building sharper, ATS-ready resumes with
                ResumeAI. Start free — no credit card needed.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
                <Link to="/signup" className="common-btn h-11 px-6 text-sm">
                  Get started for free <ArrowRight size={15} />
                </Link>
                <Link
                  to="/login"
                  className="secondary-btn h-11 px-6 text-sm"
                >
                  I already have an account
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-line bg-band">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-on-accent">
              ✦
            </span>
            <div>
              <p className="text-[13px] font-bold text-ink">ResumeAI</p>
              <p className="text-[10px] text-faint">
                AI-powered ATS resume builder
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 text-[12px] text-faint">
            <a href="#features" className="hover:text-accent-text transition-colors">
              Features
            </a>
            <a href="#templates" className="hover:text-accent-text transition-colors">
              Templates
            </a>
            <a href="#faq" className="hover:text-accent-text transition-colors">
              FAQ
            </a>
            <Link to="/login" className="hover:text-accent-text transition-colors">
              Log in
            </Link>
          </div>
        </div>
        <div className="border-t border-line py-4 text-center text-[11px] text-fainter">
          © {new Date().getFullYear()} ResumeAI. Crafted for job seekers who
          want an edge.
        </div>
      </footer>
    </div>
  );
}
