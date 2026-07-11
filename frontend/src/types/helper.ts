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
  const bytes = new Uint8Array(Object.values(buffer));
  const blob = new Blob([bytes], { type: "application/pdf" });
  return URL.createObjectURL(blob);
};

 export const handleDownloadpdf = async (url: string, filename: string) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch PDF");

    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = `${filename}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.URL.revokeObjectURL(blobUrl);
  } catch (error) {
    console.error("Download failed:", error);
    alert("Failed to download PDF. Please try again.");
  }
};
