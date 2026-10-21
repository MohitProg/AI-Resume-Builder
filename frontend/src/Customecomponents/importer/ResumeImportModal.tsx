import React, { useState, useRef } from "react";
import {
  extractTextFromPdf,
  parseResumeText,
  normalizeExtractedResume,
  STARTER_RESUME_PROFILES,
  type ExtractedResumeData,
} from "./resumeParser";
import {
  Upload,
  FileText,
  ClipboardPaste,
  Sparkles,
  CheckCircle2,
  X,
  ArrowRight,
  Cpu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import CustomSpinner from "../CustomSpinner";
import { ParseResumeText } from "@/api/resume";
import toast from "react-hot-toast";

interface ResumeImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (data: ExtractedResumeData) => void;
}

export const ResumeImportModal: React.FC<ResumeImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
}) => {
  const [activeTab, setActiveTab] = useState<"upload" | "paste" | "samples">("upload");
  const [pastedText, setPastedText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [extractedData, setExtractedData] = useState<ExtractedResumeData | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const parseWithBackendOrFallback = async (rawText: string) => {
    try {
      // First try intelligent AI parser from backend
      const res = await ParseResumeText(rawText);
      if (res?.success && res?.data) {
        return normalizeExtractedResume(res.data);
      }
    } catch (apiError) {
      console.warn("Backend AI parse call failed, using client-side heuristic parser:", apiError);
    }
    // Fallback to client-side heuristic parser
    return parseResumeText(rawText);
  };

  const processSelectedFile = async (file: File) => {
    if (!file) return;

    // Validate supported file extensions
    const lowerName = file.name.toLowerCase();
    const isSupported =
      lowerName.endsWith(".pdf") ||
      lowerName.endsWith(".json") ||
      lowerName.endsWith(".txt") ||
      lowerName.endsWith(".docx");

    if (!isSupported && file.type !== "application/pdf") {
      toast.error("Please drop a supported resume file (.pdf, .json, or .txt)");
      return;
    }

    setFileName(file.name);
    setIsProcessing(true);

    try {
      let rawText = "";

      if (lowerName.endsWith(".json")) {
        const content = await file.text();
        const json = JSON.parse(content);
        if (json.personal) {
          const normalized = normalizeExtractedResume(json);
          setExtractedData(normalized);
          setIsProcessing(false);
          toast.success("JSON resume loaded successfully");
          return;
        }
        rawText = JSON.stringify(json, null, 2);
      } else if (file.type === "application/pdf" || lowerName.endsWith(".pdf")) {
        rawText = await extractTextFromPdf(file);
      } else {
        rawText = await file.text();
      }

      if (!rawText.trim()) {
        throw new Error("Could not extract readable text from this file.");
      }

      const parsed = await parseWithBackendOrFallback(rawText);
      setExtractedData(parsed);
      toast.success("Resume details extracted successfully!");
    } catch (err: any) {
      console.error("Resume parse error:", err);
      toast.error(err.message || "Failed to parse file. Try pasting the text instead.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processSelectedFile(file);
      e.target.value = ""; // reset input so same file can be re-selected if desired
    }
  };

  const handleParsePastedText = async () => {
    if (!pastedText.trim() || pastedText.length < 30) {
      toast.error("Please paste your resume text (at least 30 characters).");
      return;
    }

    setIsProcessing(true);
    try {
      const parsed = await parseWithBackendOrFallback(pastedText);
      setExtractedData(parsed);
      toast.success("Resume text parsed and extracted successfully!");
    } catch (err) {
      toast.error("Failed to extract details from pasted text.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSelectSample = (sample: (typeof STARTER_RESUME_PROFILES)[0]) => {
    setExtractedData(sample.data);
    toast.success(`Loaded sample: ${sample.label}`);
  };

  const handleConfirmImport = () => {
    if (extractedData) {
      onImport(extractedData);
      onClose();
    }
  };

  const handleReset = () => {
    setExtractedData(null);
    setFileName(null);
    setPastedText("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-[#1a1612] border border-[#3e3227] rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh] max-h-[94dvh] sm:max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-3.5 sm:px-5 py-3 sm:py-4 border-b border-[#2e261f] bg-[#14110e]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center flex-shrink-0">
              <Upload size={16} />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-semibold text-stone-100 truncate">
                Import Existing Resume
              </h2>
              <p className="text-[11px] sm:text-xs text-stone-400 line-clamp-2 sm:line-clamp-none">
                Extract details automatically and review before editing
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 sm:w-8 sm:h-8 flex-shrink-0 rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-100 hover:bg-[#28211a] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tab selection */}
        {!extractedData && (
          <div className="flex items-center gap-1 px-3.5 sm:px-5 pt-3 border-b border-[#2e261f] bg-[#17130f] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setActiveTab("upload")}
              className={`flex items-center gap-2 px-2.5 sm:px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap flex-shrink-0 ${activeTab === "upload"
                  ? "border-amber-500 text-amber-400 font-semibold"
                  : "border-transparent text-stone-400 hover:text-stone-200"
                }`}
            >
              <FileText size={13} /> Upload File
              <span className="hidden sm:inline">(.pdf, .json, .txt)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("paste")}
              className={`flex items-center gap-2 px-2.5 sm:px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap flex-shrink-0 ${activeTab === "paste"
                  ? "border-amber-500 text-amber-400 font-semibold"
                  : "border-transparent text-stone-400 hover:text-stone-200"
                }`}
            >
              <ClipboardPaste size={13} /> Paste Text
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("samples")}
              className={`flex items-center gap-2 px-2.5 sm:px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap flex-shrink-0 ${activeTab === "samples"
                  ? "border-amber-500 text-amber-400 font-semibold"
                  : "border-transparent text-stone-400 hover:text-stone-200"
                }`}
            >
              <Sparkles size={13} /> Starter Profiles
            </button>
          </div>
        )}

        {/* Body Area */}
        <div className="p-3.5 sm:p-5 overflow-y-auto flex-1 min-h-0 space-y-4">
          {isProcessing ? (
            <div className="py-10 sm:py-16 px-2 flex flex-col items-center justify-center gap-3 text-center">
              <CustomSpinner size="24" />
              <p className="text-sm font-medium text-amber-300">
                AI is analyzing and extracting your resume details…
              </p>
              <p className="text-xs text-stone-400 max-w-sm">
                Parsing candidate profile, work experience, education, and skill categories
              </p>
            </div>
          ) : extractedData ? (
            /* Review Extracted Data */
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-amber-500/10 border border-amber-500/25 rounded-xl p-3">
                <div className="flex items-start sm:items-center gap-2 min-w-0">
                  <CheckCircle2 size={16} className="text-emerald-400 flex-shrink-0 mt-0.5 sm:mt-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-stone-100">
                      Successfully Extracted All Resume Details
                    </p>
                    <p className="text-[11px] text-stone-400">
                      All fields are ready to populate your step-by-step form.
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  className="text-xs h-8 sm:h-7 px-2.5 w-full sm:w-auto flex-shrink-0 bg-transparent border-stone-700 text-stone-300 hover:bg-[#28211a]"
                >
                  Choose Different File
                </Button>
              </div>

              {/* Personal Info summary */}
              <div className="bg-[#120f0c] p-3 sm:p-3.5 rounded-xl border border-[#2e261f] space-y-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400">
                  Personal Details
                </span>
                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="text-stone-500 block text-[10px]">Full Name</span>
                    <span className="font-semibold text-stone-100 break-words">
                      {extractedData.personal.fullName || "—"}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-stone-500 block text-[10px]">Email</span>
                    <span className="font-semibold text-stone-100 break-all">
                      {extractedData.personal.email || "—"}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-stone-500 block text-[10px]">Phone</span>
                    <span className="font-medium text-stone-200 break-words">
                      {extractedData.personal.phone || "—"}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-stone-500 block text-[10px]">Location</span>
                    <span className="font-medium text-stone-200 break-words">
                      {extractedData.personal.address || "—"}
                    </span>
                  </div>
                </div>
                {extractedData.personal.summary && (
                  <div className="pt-2 border-t border-[#251e18]">
                    <span className="text-stone-500 block text-[10px] mb-0.5">
                      Professional Summary
                    </span>
                    <p className="text-xs text-stone-300 line-clamp-3 break-words">
                      {extractedData.personal.summary}
                    </p>
                  </div>
                )}
              </div>

              {/* Section count chips */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="bg-[#120f0c] p-2.5 rounded-xl border border-[#2e261f] text-center">
                  <span className="text-lg font-bold text-amber-400">
                    {extractedData.experience.length}
                  </span>
                  <p className="text-[10px] text-stone-400">Experience Roles</p>
                </div>
                <div className="bg-[#120f0c] p-2.5 rounded-xl border border-[#2e261f] text-center">
                  <span className="text-lg font-bold text-amber-400">
                    {extractedData.education.length}
                  </span>
                  <p className="text-[10px] text-stone-400">Education Entries</p>
                </div>
                <div className="bg-[#120f0c] p-2.5 rounded-xl border border-[#2e261f] text-center">
                  <span className="text-lg font-bold text-amber-400">
                    {Object.values(extractedData.skills).flat().length}
                  </span>
                  <p className="text-[10px] text-stone-400">Skills Grouped</p>
                </div>
                <div className="bg-[#120f0c] p-2.5 rounded-xl border border-[#2e261f] text-center">
                  <span className="text-lg font-bold text-amber-400">
                    {extractedData.projects.length}
                  </span>
                  <p className="text-[10px] text-stone-400">Projects Found</p>
                </div>
              </div>
            </div>
          ) : activeTab === "upload" ? (
            /* Upload Tab with Full Drag & Drop Support */
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!isDragging) setIsDragging(true);
              }}
              onDragEnter={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDragging(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) {
                  processSelectedFile(file);
                }
              }}
              className={`border-2 border-dashed rounded-xl sm:rounded-2xl p-5 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 select-none ${isDragging
                  ? "border-amber-400 bg-amber-500/15 scale-[1.01] shadow-xl shadow-amber-500/10 ring-2 ring-amber-500/30"
                  : "border-[#3e3227] hover:border-amber-500/50 bg-[#14110e]/60 hover:bg-[#1a1510]"
                }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.json,.txt,.docx"
                onChange={handleFileUpload}
                className="hidden"
              />
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center mb-3 transition-transform duration-200 ${isDragging
                    ? "bg-amber-500 text-[#14110e] scale-110 shadow-lg shadow-amber-500/30 animate-pulse"
                    : "bg-amber-500/10 text-amber-400"
                  }`}
              >
                <Upload size={24} />
              </div>
              <h3 className="font-semibold text-sm text-stone-100 mb-1 px-1">
                {isDragging
                  ? "Release to drop and extract resume details!"
                  : "Drop your resume file here or click to browse"}
              </h3>
              <p className="text-xs text-stone-400 mb-3 max-w-sm">
                Supports PDF documents (.pdf), JSON resume exports (.json), or text files (.txt)
              </p>
              <span className="text-[10px] sm:text-[11px] text-amber-400/90 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full flex items-center justify-center gap-1.5 max-w-full">
                <Cpu size={12} className="flex-shrink-0" /> Powered by Gemini AI structured extraction
              </span>
            </div>
          ) : activeTab === "paste" ? (
            /* Paste Tab */
            <div className="space-y-3">
              <label className="text-xs font-medium text-stone-300 block">
                Paste your resume text below:
              </label>
              <textarea
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Paste the full text of your resume here..."
                rows={10}
                className="w-full min-h-[180px] sm:min-h-0 bg-[#120f0c] border border-[#3e3227] rounded-xl p-3 text-xs text-stone-200 placeholder-stone-600 focus:outline-none focus:border-amber-500 resize-none font-mono"
              />
              <Button
                type="button"
                onClick={handleParsePastedText}
                className="common-btn w-full"
              >
                Extract Details with AI
              </Button>
            </div>
          ) : (
            /* Starter Profiles Tab */
            <div className="space-y-3">
              <p className="text-xs text-stone-400">
                Choose a pre-filled professional profile to inspect or use as a starting point:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STARTER_RESUME_PROFILES.map((sample) => (
                  <div
                    key={sample.label}
                    onClick={() => handleSelectSample(sample)}
                    className="p-3 sm:p-3.5 min-w-0 rounded-xl border border-[#3a2e24] bg-[#14110e] hover:border-amber-500/40 hover:bg-[#201a14] cursor-pointer transition-all"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-semibold text-stone-100 truncate min-w-0">
                        {sample.label}
                      </span>
                      <span className="text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded flex-shrink-0 max-w-[50%] truncate">
                        {sample.role}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-400 line-clamp-2">
                      {sample.data.personal.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 px-3.5 sm:px-5 py-3 sm:py-3.5 border-t border-[#2e261f] bg-[#14110e]">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="secondary-btn w-full sm:w-auto"
          >
            Cancel
          </Button>

          {extractedData && (
            <Button
              type="button"
              onClick={handleConfirmImport}
              className="common-btn w-full sm:w-auto h-auto min-h-9 whitespace-normal"
            >
              Fill Details in Resume Builder <ArrowRight size={14} />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};