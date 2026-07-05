export const NAV_ITEMS = [
  { id: 0, label: "Personal Info", icon: "👤", desc: "Basic contact details" },
  { id: 1, label: "Education", icon: "🎓", desc: "Schools & degrees" },
  { id: 2, label: "Experience", icon: "💼", desc: "Work history" },
  { id: 3, label: "Skills", icon: "⚡", desc: "Your abilities" },
  { id: 4, label: "Projects", icon: "🚀", desc: "Things you've built" },
  { id: 5, label: "Generate", icon: "✨", desc: "Create with AI" },
];

export const SKILL_CATS = [
  "Technical Skills",
  "Tools & Technologies",
  "Soft Skills",
  "Languages",
  "Certifications",
];

export const PdfBufferToUrl = (buffer: ArrayBuffer): string => {
    const bytes = new Uint8Array(Object.values(buffer))
  const blob = new Blob([bytes], { type: "application/pdf" });
  return URL.createObjectURL(blob);
};

export const downloadPDF = ({
  resume,
  fullName,
}: {
  resume: ArrayBuffer;
  fullName?: string;
}) => {
  const bytes = new Uint8Array(Object.values(resume));
  const blob = new Blob([bytes], { type: "application/pdf" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${fullName || "resume"}_resume.pdf`; // ✅ .pdf extension
  a.click();

  window.URL.revokeObjectURL(url);
};
