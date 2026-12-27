import React, { useState, useRef } from "react";
import {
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
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import CustomSpinner from "../CustomSpinner";
import {
  ExtractResumeTextFromFile,
  ParseResumeText,
} from "@/api/resume";
import toast from "react-hot-toast";
import axios from "axios";

interface ResumeImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (data: ExtractedResumeData) => void;
}

const MAX_IMPORT_FILE_BYTES = 5 * 1024 * 1024;
const MAX_PASTED_TEXT_LENGTH = 20000;
const SUPPORTED_EXTENSIONS = [".pdf", ".docx", ".json", ".txt"];
const MIN_PASTED_TEXT_LENGTH = 30;

const getFileExtension = (name: string) => {
  const dotIndex = name.lastIndexOf(".");
  return dotIndex >= 0 ? name.slice(dotIndex).toLowerCase() : "";
};

const getReadableImportError = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; fieldErrors?: Record<string, string> }
      | undefined;
    if (data?.message) return data.message;
    const firstFieldError = data?.fieldErrors && Object.values(data.fieldErrors)[0];
    if (firstFieldError) return firstFieldError;
    if (!error.response) {
      return "Unable to reach the server. Check your connection and try again.";
    }
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const validateSelectedFile = async (file: File): Promise<string | null> => {
  const extension = getFileExtension(file.name || "");
  if (!SUPPORTED_EXTENSIONS.includes(extension)) {
    return "Unsupported file type. Choose a PDF (.pdf), Word (.docx), JSON (.json), or text (.txt) resume.";
  }
  if (file.size === 0) {
    return "The selected file is empty. Please choose another file.";
  }
  if (file.size > MAX_IMPORT_FILE_BYTES) {
    return "File is too large. Maximum size is 5 MB.";
  }

  if (extension === ".pdf" || extension === ".docx") {
    try {
      const headerBytes = new Uint8Array(
        await file.slice(0, 5).arrayBuffer(),
      );
      const header = Array.from(headerBytes)
        .map((byte) => String.fromCharCode(byte))
        .join("");
      if (extension === ".pdf" && header !== "%PDF-") {
        return "This file does not look like a valid PDF. Please choose a genuine PDF or DOCX file.";
      }
      if (extension === ".docx" && !header.startsWith("PK")) {
        return "This file does not look like a valid DOCX. Please choose a genuine PDF or DOCX file.";
      }
    } catch {
      return "Unable to read the selected file. Please choose it again.";
    }
  }

  return null;
};

export const ResumeImportModal: React.FC<ResumeImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
}) => {
  const [activeTab, setActiveTab] = useState<"upload" | "paste" | "samples">(
    "upload",
  );
  const [pastedText, setPastedText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [extractedData, setExtractedData] =
    useState<ExtractedResumeData | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pasteError, setPasteError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const resetState = () => {
    setExtractedData(null);
    setFileName(null);
    setPastedText("");
    setUploadError(null);
    setPasteError(null);
    setIsDragging(false);
  };

  const handleClose = () => {
    if (isProcessing) return;
    resetState();
    onClose();
  };

  const parseWithBackendOrFallback = async (rawText: string) => {
    try {
      const res = await ParseResumeText(rawText);
      if (res?.success && res?.data) {
        return normalizeExtractedResume(res.data);
      }
    } catch {
      // AI parsing is optional; fall back to the deterministic local parser.
    }
    return parseResumeText(rawText);
  };

  const processSelectedFile = async (file: File) => {
    if (!file) return;

    setUploadError(null);
    const validationError = await validateSelectedFile(file);
    if (validationError) {
      setUploadError(validationError);
      setFileName(null);
      toast.error(validationError);
      return;
    }

    const extension = getFileExtension(file.name);
    setFileName(file.name);
    setIsProcessing(true);

    try {
      let rawText = "";

      if (extension === ".json") {
        const content = await file.text();
        let json: unknown;
        try {
          json = JSON.parse(content);
        } catch {
          throw new Error(
            "This JSON file could not be parsed. Please choose a valid JSON resume export or use the Paste Text tab.",
          );
        }

        if (
          json &&
          typeof json === "object" &&
          !Array.isArray(json) &&
          "personal" in json
        ) {
          const normalized = normalizeExtractedResume(json);
          setExtractedData(normalized);
          toast.success("JSON resume loaded successfully");
          return;
        }
        rawText = JSON.stringify(json, null, 2);
      } else if (extension === ".pdf" || extension === ".docx") {
        const response = await ExtractResumeTextFromFile(file);
        rawText = response?.data?.text || "";
      } else {
        rawText = await file.text();
      }

      if (!rawText.trim()) {
        throw new Error(
          "Could not extract readable text from this file. Try pasting the text instead.",
        );
      }

      const parsed = await parseWithBackendOrFallback(rawText);
      setExtractedData(parsed);
      setUploadError(null);
      toast.success("Resume details extracted successfully!");
    } catch (err: unknown) {
      const message = getReadableImportError(
        err,
        "Failed to read this file. Please try another file or paste the text instead.",
      );
      setUploadError(message);
      toast.error(message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processSelectedFile(file);
      e.target.value = "";
    }
  };

  const handleParsePastedText = async () => {
    const trimmed = pastedText.trim();
    setPasteError(null);

    if (trimmed.length < MIN_PASTED_TEXT_LENGTH) {
      const message = `Please paste your resume text (at least ${MIN_PASTED_TEXT_LENGTH} characters).`;
      setPasteError(message);
      toast.error(message);
      return;
    }
    if (trimmed.length > MAX_PASTED_TEXT_LENGTH) {
      const message = `Resume text must be ${MAX_PASTED_TEXT_LENGTH.toLocaleString()} characters or fewer.`;
      setPasteError(message);
      toast.error(message);
      return;
    }

    setIsProcessing(true);
    try {
      const parsed = await parseWithBackendOrFallback(trimmed);
      setExtractedData(parsed);
      toast.success("Resume text parsed and extracted successfully!");
    } catch (err: unknown) {
      const message = getReadableImportError(
        err,
        "Failed to extract details from pasted text.",
      );
      setPasteError(message);
      toast.error(message);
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
      resetState();
      onClose();
    }
  };

  const tabs = [
    { id: "upload" as const, label: "Upload File", icon: FileText },
    { id: "paste" as const, label: "Paste Text", icon: ClipboardPaste },
    { id: "samples" as const, label: "Starter Profiles", icon: Sparkles },
  ];

  const extractedPersonalFields = extractedData
    ? [
        extractedData.personal.fullName,
        extractedData.personal.email,
        extractedData.personal.phone,
        extractedData.personal.address,
      ].filter(Boolean).length
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-2 backdrop-blur-sm dark:bg-slate-950/70 sm:p-4">
      <div className="relative flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line-2 bg-surface shadow-2xl sm:max-h-[90dvh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-line bg-field px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/12 text-accent-text">
              <Upload size={15} />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-[14px] font-semibold text-ink">
                Import Existing Resume
              </h2>
              <p className="text-[11px] text-faint">
                Extract details automatically and review before editing
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isProcessing}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-text transition-colors hover:bg-tint/[0.065] hover:text-ink disabled:opacity-50"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tab selection */}
        {!extractedData && (
          <div className="flex items-center gap-1 overflow-x-auto border-b border-line bg-field px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-2.5 py-2.5 text-[12px] font-medium transition-colors disabled:opacity-60 ${
                    active
                      ? "border-blue-500 font-semibold text-accent-text"
                      : "border-transparent text-muted-text hover:text-ink-2"
                  }`}
                >
                  <Icon size={13} /> {tab.label}
                  {tab.id === "upload" && (
                    <span className="hidden text-[10px] text-fainter sm:inline">
                      (.pdf, .docx, .json, .txt)
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Body Area */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {isProcessing ? (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-12 text-center sm:py-16">
              <CustomSpinner size="24" />
              <p className="text-[13px] font-medium text-accent-text-soft">
                Analyzing and extracting your resume details…
              </p>
              <p className="max-w-sm text-[11.5px] text-muted-text">
                Extracting readable text, then parsing your profile, work
                experience, education, and skills.
              </p>
            </div>
          ) : extractedData ? (
            /* Review Extracted Data */
            <div className="space-y-3.5">
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-blue-400/25 bg-blue-500/[0.08] p-3 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-start gap-2 sm:items-center">
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0 text-success sm:mt-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold text-ink">
                      Resume details extracted for review
                    </p>
                    <p className="text-[11px] text-muted-text">
                      {extractedPersonalFields < 4
                        ? "Some fields could not be found in your file — they stay empty so you can fill them in yourself."
                        : "All fields are ready to populate your step-by-step form."}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={resetState}
                  className="h-8 w-full shrink-0 border-line-2 bg-tint/[0.035] px-3 text-[11.5px] text-ink-3 hover:bg-tint/[0.065] sm:w-auto"
                >
                  Choose Different File
                </Button>
              </div>

              {/* Personal Info summary */}
              <div className="space-y-2.5 rounded-xl border border-line bg-field p-3.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-accent-text">
                  Personal Details
                </span>
                <div className="grid grid-cols-1 gap-2.5 text-xs min-[420px]:grid-cols-2">
                  <div className="min-w-0">
                    <span className="block text-[10px] text-faint">
                      Full Name
                    </span>
                    <span className="break-words font-semibold text-ink">
                      {extractedData.personal.fullName || "—"}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] text-faint">Email</span>
                    <span className="break-all font-semibold text-ink">
                      {extractedData.personal.email || "—"}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] text-faint">Phone</span>
                    <span className="break-words font-medium text-ink-2">
                      {extractedData.personal.phone || "—"}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] text-faint">
                      Location
                    </span>
                    <span className="break-words font-medium text-ink-2">
                      {extractedData.personal.address || "—"}
                    </span>
                  </div>
                </div>
                {extractedData.personal.summary && (
                  <div className="border-t border-line pt-2">
                    <span className="mb-0.5 block text-[10px] text-faint">
                      Professional Summary
                    </span>
                    <p className="line-clamp-3 break-words text-[11.5px] text-ink-3">
                      {extractedData.personal.summary}
                    </p>
                  </div>
                )}
              </div>

              {/* Section count chips */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  {
                    value: extractedData.experience.length,
                    label: "Experience Roles",
                  },
                  {
                    value: extractedData.education.length,
                    label: "Education Entries",
                  },
                  {
                    value: Object.values(extractedData.skills).flat().length,
                    label: "Skills Grouped",
                  },
                  {
                    value: extractedData.projects.length,
                    label: "Projects Found",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-line bg-field p-2.5 text-center"
                  >
                    <span className="text-lg font-bold text-accent-text">
                      {item.value}
                    </span>
                    <p className="text-[10px] text-faint">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === "upload" ? (
            /* Upload Tab with Full Drag & Drop Support */
            <div className="space-y-3">
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (!isProcessing) fileInputRef.current?.click();
                }}
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " ") && !isProcessing) {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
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
                    void processSelectedFile(file);
                  }
                }}
                className={`flex cursor-pointer select-none flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 sm:p-9 ${
                  isDragging
                    ? "scale-[1.01] border-blue-400 bg-blue-500/12 shadow-xl shadow-blue-500/10 ring-2 ring-blue-400/30"
                    : uploadError
                      ? "border-red-500/50 bg-red-500/[0.04] hover:border-red-500/70"
                      : "border-line-2 bg-field hover:border-blue-400/50 hover:bg-tint/[0.05]"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.json,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div
                  className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-200 ${
                    isDragging
                      ? "scale-110 animate-pulse bg-blue-600 text-on-accent shadow-lg shadow-blue-600/25"
                      : "border border-blue-400/25 bg-blue-500/12 text-accent-text"
                  }`}
                >
                  <Upload size={22} />
                </div>
                <h3 className="mb-1 px-1 text-[13.5px] font-semibold text-ink">
                  {isDragging
                    ? "Release to drop and extract resume details!"
                    : "Drop your resume file here or click to browse"}
                </h3>
                <p className="mb-3.5 max-w-sm text-[11.5px] leading-relaxed text-muted-text">
                  Supports PDF (.pdf), Word (.docx), JSON resume exports
                  (.json), or plain text (.txt) up to 5 MB
                </p>
                <span className="inline-flex max-w-full items-center justify-center gap-1.5 rounded-full border border-blue-400/25 bg-blue-500/12 px-3 py-1 text-[10.5px] text-accent-text/90">
                  <Cpu size={12} className="shrink-0" /> Extracted with AI when
                  available, with local parsing fallback
                </span>
              </div>

              {uploadError && (
                <p
                  role="alert"
                  className="flex items-start gap-1.5 rounded-lg border border-red-500/25 bg-red-500/[0.06] px-2.5 py-2 text-[11.5px] font-medium text-danger-soft"
                >
                  <AlertCircle size={13} className="mt-0.5 shrink-0" />
                  {uploadError}
                </p>
              )}

              {fileName && !uploadError && (
                <p className="truncate text-[11px] text-faint">
                  Last selected: {fileName}
                </p>
              )}
            </div>
          ) : activeTab === "paste" ? (
            /* Paste Tab */
            <div className="space-y-3">
              <label
                htmlFor="resume-import-paste"
                className="block text-[12px] font-medium text-ink-3"
              >
                Paste your resume text below:
              </label>
              <textarea
                id="resume-import-paste"
                value={pastedText}
                onChange={(e) => {
                  setPastedText(e.target.value);
                  if (pasteError) setPasteError(null);
                }}
                placeholder="Paste the full text of your resume here..."
                rows={10}
                maxLength={MAX_PASTED_TEXT_LENGTH + 1000}
                className={`min-h-[180px] w-full resize-none rounded-xl border bg-field p-3 font-mono text-[12px] text-ink-2 outline-none transition-colors placeholder:text-fainter focus:ring-2 sm:min-h-0 ${
                  pasteError
                    ? "border-red-500/60 focus:border-red-500 focus:ring-red-500/15"
                    : "border-line-2 focus:border-blue-400/70 focus:ring-blue-500/20"
                }`}
              />
              <div className="flex items-center justify-between gap-2 text-[10.5px]">
                <span className={pasteError ? "text-danger-soft" : "text-faint"}>
                  {pasteError ||
                    `At least ${MIN_PASTED_TEXT_LENGTH} characters. ${
                      pastedText.trim().length
                    }/${MAX_PASTED_TEXT_LENGTH.toLocaleString()} characters.`}
                </span>
              </div>
              <Button
                type="button"
                disabled={isProcessing}
                onClick={handleParsePastedText}
                className="common-btn h-10 w-full px-4 py-0 text-[12.5px]"
              >
                <Sparkles size={14} /> Extract Details
              </Button>
            </div>
          ) : (
            /* Starter Profiles Tab */
            <div className="space-y-3">
              <p className="text-[11.5px] text-muted-text">
                Choose a pre-filled professional profile to inspect or use as a
                starting point:
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {STARTER_RESUME_PROFILES.map((sample) => (
                  <div
                    key={sample.label}
                    onClick={() => handleSelectSample(sample)}
                    className="min-w-0 cursor-pointer rounded-xl border border-line bg-field p-3.5 transition-all hover:border-blue-400/45 hover:bg-tint/[0.05]"
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="min-w-0 truncate text-[12px] font-semibold text-ink">
                        {sample.label}
                      </span>
                      <span className="max-w-[50%] shrink-0 truncate rounded bg-blue-500/12 px-2 py-0.5 text-[10px] text-accent-text">
                        {sample.role}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-[11px] leading-relaxed text-muted-text">
                      {sample.data.personal.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex flex-col-reverse justify-between gap-2 border-t border-line bg-field px-4 py-3 sm:flex-row sm:items-center sm:gap-3 sm:px-5">
          <Button
            type="button"
            variant="outline"
            disabled={isProcessing}
            onClick={handleClose}
            className="secondary-btn h-10 w-full px-4 py-0 text-[12.5px] sm:w-auto"
          >
            Cancel
          </Button>

          {extractedData && (
            <Button
              type="button"
              onClick={handleConfirmImport}
              className="common-btn h-10 w-full whitespace-normal px-4 py-0 text-[12.5px] sm:w-auto"
            >
              Fill Details in Resume Builder <ArrowRight size={14} />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
