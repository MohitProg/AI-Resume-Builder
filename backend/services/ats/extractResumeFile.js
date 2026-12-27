import path from "node:path";
import mammoth from "mammoth";
import JSZip from "jszip";
import { PDFParse } from "pdf-parse";

export class AtsExtractionError extends Error {
  constructor(message, { statusCode = 422, code = "EXTRACTION_FAILED" } = {}) {
    super(message);
    this.name = "AtsExtractionError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export const MAX_RESUME_FILE_BYTES = 5 * 1024 * 1024;

export const sanitizeFileName = (value) => {
  const base = path.basename(String(value || "resume"));
  const cleaned = base
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, " ")
    .trim();

  const limited = cleaned.slice(0, 150);
  return limited || "resume";
};

const normalizeText = (value) =>
  String(value || "")
    .replace(/\r\n?/g, "\n")
    .replace(/\u0000/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const countWords = (text) => (text.match(/[A-Za-z0-9][A-Za-z0-9+#.'-]*/g) || []).length;

const stripSubsetPrefix = (fontName) =>
  String(fontName || "")
    .replace(/^[A-Z]{6}\+/, "")
    .replace(/^["']|["']$/g, "")
    .trim();

const extractPdfFonts = (buffer) => {
  const binary = buffer.toString("latin1");
  const fonts = new Set();
  const fontRegex = /\/BaseFont\s*\/([A-Za-z0-9+_.-]+)/g;
  let match;
  while ((match = fontRegex.exec(binary)) !== null) {
    const font = stripSubsetPrefix(match[1]);
    if (font) fonts.add(font);
  }

  const fallbackRegex = /\/FontName\s*\/([A-Za-z0-9+_.-]+)/g;
  while ((match = fallbackRegex.exec(binary)) !== null) {
    const font = stripSubsetPrefix(match[1]);
    if (font) fonts.add(font);
  }

  return Array.from(fonts).slice(0, 20);
};

const detectRepeatedHeaderFooter = (pages) => {
  if (!Array.isArray(pages) || pages.length < 2) return false;

  const candidateCounts = new Map();
  const pageNumberLine = /^(?:page\s*)?\d+(?:\s*(?:of|\/)\s*\d+)?$/i;

  for (const page of pages) {
    const lines = String(page.text || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length === 0) continue;

    if (pageNumberLine.test(lines[lines.length - 1])) {
      return true;
    }

    const candidates = new Set(
      [...lines.slice(0, 2), ...lines.slice(-2)]
        .map((line) => line.replace(/\s+/g, " ").toLowerCase())
        .filter((line) => line.length >= 3 && line.length <= 120),
    );

    for (const candidate of candidates) {
      candidateCounts.set(candidate, (candidateCounts.get(candidate) || 0) + 1);
    }
  }

  const threshold = Math.max(2, pages.length);
  for (const count of candidateCounts.values()) {
    if (count >= threshold) return true;
  }

  return false;
};

const extractFromPdf = async (buffer) => {
  let parser;

  try {
    parser = new PDFParse({ data: new Uint8Array(buffer) });
    const textResult = await parser.getText({ lineEnforce: true });
    const pages = Array.isArray(textResult.pages) ? textResult.pages : [];
    const rawText = textResult.text || pages.map((page) => page.text || "").join("\n");
    const text = normalizeText(rawText);

    if (!text || text.replace(/[^A-Za-z0-9]/g, "").length < 20) {
      throw new AtsExtractionError(
        "No readable text could be extracted from this PDF. It may be image-based, scanned, or empty. Please upload a text-based PDF or DOCX.",
        { statusCode: 422, code: "UNREADABLE_RESUME" },
      );
    }

    let infoResult = null;
    let tableResult = null;

    try {
      infoResult = await parser.getInfo();
    } catch {
      infoResult = null;
    }

    try {
      tableResult = await parser.getTable();
    } catch {
      tableResult = null;
    }

    const pagesWithTables = Array.isArray(tableResult?.pages)
      ? tableResult.pages
      : [];
    const tableCount = pagesWithTables.reduce(
      (total, page) => total + (Array.isArray(page.tables) ? page.tables.length : 0),
      0,
    );

    const binary = buffer.toString("latin1");
    const imageCount = (binary.match(/\/Subtype\s*\/Image\b/g) || []).length;
    const fonts = extractPdfFonts(buffer);
    const pageCount = Number(textResult.total || infoResult?.total || pages.length || 1);

    return {
      text,
      fileType: "pdf",
      pageCount,
      pageCountEstimated: false,
      formattingHints: {
        source: "pdf",
        pageCount,
        pageCountEstimated: false,
        wordCount: countWords(text),
        fonts,
        tableCount,
        imageCount,
        hasColumns: false,
        hasHeaderFooter: detectRepeatedHeaderFooter(pages),
        hasTextBoxes: false,
      },
    };
  } catch (error) {
    if (error instanceof AtsExtractionError) throw error;

    const message = String(error?.message || "");
    if (/password/i.test(message)) {
      throw new AtsExtractionError(
        "This PDF is password protected. Please upload an unlocked PDF or DOCX file.",
        { statusCode: 422, code: "PASSWORD_PROTECTED" },
      );
    }

    throw new AtsExtractionError(
      "Unable to read this PDF. The file may be corrupted or not a valid PDF. Please upload a different PDF or DOCX.",
      { statusCode: 422, code: "INVALID_PDF" },
    );
  } finally {
    if (parser) {
      await parser.destroy().catch(() => {});
    }
  }
};

const extractFontsFromDocxXml = (xml) => {
  const fonts = new Set();
  const regex = /\bw:(?:ascii|hAnsi|cs|eastAsia)="([^"]+)"/g;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    const font = stripSubsetPrefix(match[1]);
    if (font) fonts.add(font);
  }
  return fonts;
};

const extractPageCountFromDocx = async (zip, text) => {
  const appFile = zip.file("docProps/app.xml");
  if (appFile) {
    try {
      const appXml = await appFile.async("string");
      const match = appXml.match(/<Pages>(\d+)<\/Pages>/i);
      if (match && Number(match[1]) > 0) {
        return { pageCount: Number(match[1]), estimated: false };
      }
    } catch {
      // Fall through to estimated page count.
    }
  }

  const words = countWords(text);
  return { pageCount: Math.max(1, Math.ceil(words / 500)), estimated: true };
};

const extractFromDocx = async (buffer) => {
  try {
    const zip = await JSZip.loadAsync(buffer);
    const documentFile = zip.file("word/document.xml");

    if (!documentFile) {
      throw new AtsExtractionError(
        "This file is not a valid DOCX document. Please upload a valid PDF or DOCX file.",
        { statusCode: 422, code: "INVALID_DOCX" },
      );
    }

    const documentXml = await documentFile.async("string");
    const mammothResult = await mammoth.extractRawText({ buffer });
    const text = normalizeText(mammothResult.value || "");

    if (!text || text.replace(/[^A-Za-z0-9]/g, "").length < 20) {
      throw new AtsExtractionError(
        "No readable text could be extracted from this DOCX. It may be empty or contain only images. Please upload a text-based PDF or DOCX.",
        { statusCode: 422, code: "UNREADABLE_RESUME" },
      );
    }

    const fonts = extractFontsFromDocxXml(documentXml);
    const stylesFile = zip.file("word/styles.xml");
    if (stylesFile) {
      try {
        const stylesXml = await stylesFile.async("string");
        for (const font of extractFontsFromDocxXml(stylesXml)) {
          fonts.add(font);
        }
      } catch {
        // Style font extraction is best-effort.
      }
    }

    const tableCount = (documentXml.match(/<w:tbl(?:\s|>)/g) || []).length;
    const imageCount =
      (documentXml.match(/<w:drawing(?:\s|>)/g) || []).length +
      (documentXml.match(/<w:pict(?:\s|>)/g) || []).length;
    const textBoxCount = (documentXml.match(/<w:txbxContent(?:\s|>)/g) || []).length;

    const columnRegex = /<w:cols\b[^>]*\bw:num="(\d+)"/g;
    let hasColumns = false;
    let columnMatch;
    while ((columnMatch = columnRegex.exec(documentXml)) !== null) {
      if (Number(columnMatch[1]) > 1) {
        hasColumns = true;
        break;
      }
    }

    const headerFooterParts = Object.keys(zip.files).filter((name) =>
      /^word\/(?:header|footer)\d*\.xml$/i.test(name),
    );
    const hasHeaderFooter =
      headerFooterParts.length > 0 ||
      /<w:(?:header|footer)Reference\b/i.test(documentXml);

    const { pageCount, estimated } = await extractPageCountFromDocx(zip, text);

    return {
      text,
      fileType: "docx",
      pageCount,
      pageCountEstimated: estimated,
      formattingHints: {
        source: "docx",
        pageCount,
        pageCountEstimated: estimated,
        wordCount: countWords(text),
        fonts: Array.from(fonts).slice(0, 20),
        tableCount,
        imageCount,
        hasColumns,
        hasHeaderFooter,
        hasTextBoxes: textBoxCount > 0,
      },
    };
  } catch (error) {
    if (error instanceof AtsExtractionError) throw error;
    throw new AtsExtractionError(
      "Unable to read this DOCX file. It may be corrupted or password protected. Please upload a valid PDF or DOCX.",
      { statusCode: 422, code: "INVALID_DOCX" },
    );
  }
};

export const validateAndExtractResumeFile = async (file) => {
  if (!file || !file.buffer) {
    throw new AtsExtractionError(
      "Please choose a resume file to analyze (PDF or DOCX).",
      { statusCode: 400, code: "FILE_REQUIRED" },
    );
  }

  if (file.size === 0) {
    throw new AtsExtractionError("The uploaded file is empty.", {
      statusCode: 400,
      code: "EMPTY_FILE",
    });
  }

  if (file.size > MAX_RESUME_FILE_BYTES) {
    throw new AtsExtractionError("File is too large. Maximum size is 5 MB.", {
      statusCode: 413,
      code: "FILE_TOO_LARGE",
    });
  }

  const fileName = sanitizeFileName(file.originalname);
  const extension = path.extname(fileName).toLowerCase();
  const buffer = file.buffer;

  if (extension !== ".pdf" && extension !== ".docx") {
    throw new AtsExtractionError(
      "Unsupported file type. Please upload a PDF (.pdf) or DOCX (.docx) resume.",
      { statusCode: 415, code: "UNSUPPORTED_TYPE" },
    );
  }

  if (extension === ".pdf") {
    if (buffer.subarray(0, 5).toString("latin1") !== "%PDF-") {
      throw new AtsExtractionError(
        "This file does not look like a valid PDF. Please upload a genuine PDF or DOCX file.",
        { statusCode: 415, code: "INVALID_PDF_SIGNATURE" },
      );
    }

    const result = await extractFromPdf(buffer);
    return { ...result, fileName, fileSize: file.size };
  }

  // DOCX files are ZIP containers.
  const zipSignature = buffer.subarray(0, 2).toString("latin1");
  if (zipSignature !== "PK") {
    throw new AtsExtractionError(
      "This file does not look like a valid DOCX. Please upload a genuine PDF or DOCX file.",
      { statusCode: 415, code: "INVALID_DOCX_SIGNATURE" },
    );
  }

  const result = await extractFromDocx(buffer);
  return { ...result, fileName, fileSize: file.size };
};
