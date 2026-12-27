import toast from "react-hot-toast";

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

const sanitizeDownloadName = (filename: string) => {
  const cleaned = String(filename || "resume")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\.+$/, "")
    .slice(0, 80);
  return cleaned || "resume";
};

/**
 * Downloads a PDF from an http(s) or blob URL. Returns false (and shows a
 * toast) instead of throwing or using a blocking alert.
 */
export const handleDownloadpdf = async (
  url: string,
  filename: string,
): Promise<boolean> => {
  if (!url || typeof url !== "string" || !url.trim()) {
    toast.error("No PDF is available to download.");
    return false;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url.trim(), window.location.origin);
  } catch {
    toast.error("The PDF link is invalid and cannot be downloaded.");
    return false;
  }

  if (!["http:", "https:", "blob:"].includes(parsedUrl.protocol)) {
    toast.error("The PDF link uses an unsupported address.");
    return false;
  }

  try {
    const response = await fetch(parsedUrl.toString());
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const blob = await response.blob();
    if (!blob.size) {
      throw new Error("The downloaded PDF is empty");
    }

    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = `${sanitizeDownloadName(filename)}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
    return true;
  } catch (error) {
    console.error("Download failed:", error);
    toast.error("Failed to download the PDF. Please try again.");
    return false;
  }
};
