import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Download,
} from "lucide-react";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// pdf.js needs a worker — point it at a CDN or bundle it locally
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export function PdfPreview({ url }: { url: string }) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1);

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-inset shadow-inner">
      {/* Custom toolbar */}
      <div className="flex items-center justify-between border-b border-line bg-tint/[0.025] px-3 py-2">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            disabled={pageNumber <= 1}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-text transition-all hover:bg-tint/[0.065] hover:text-ink disabled:opacity-30"
          >
            <ChevronLeft size={14} />
          </button>
          <span className="px-1 text-[11px] tabular-nums text-muted-text">
            {pageNumber} / {numPages || "-"}
          </span>
          <button
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            disabled={pageNumber >= numPages}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-text transition-all hover:bg-tint/[0.065] hover:text-ink disabled:opacity-30"
          >
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setScale((s) => Math.max(0.5, s - 0.1))}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-text transition-all hover:bg-tint/[0.065] hover:text-ink"
          >
            <ZoomOut size={14} />
          </button>
          <span className="w-10 text-center text-[11px] tabular-nums text-muted-text">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={() => setScale((s) => Math.min(2, s + 0.1))}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-text transition-all hover:bg-tint/[0.065] hover:text-ink"
          >
            <ZoomIn size={14} />
          </button>
          <span className="mx-1 h-4 w-px bg-tint/10" />
          <a
            href={url}
            download
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-text transition-all hover:bg-tint/[0.065] hover:text-accent-text"
          >
            <Download size={14} />
          </a>
        </div>
      </div>

      {/* PDF render area */}
      <div className="flex h-[420px] justify-center overflow-auto bg-inset p-3 sm:h-[540px] sm:p-4 lg:h-[640px]">
        <Document
          file={url}
          onLoadSuccess={({ numPages }) => setNumPages(numPages)}
          loading={
            <div className="py-20 text-[12px] text-faint">
              Loading PDF...
            </div>
          }
          error={
            <div className="py-20 text-[12px] text-danger-text">
              Failed to load PDF
            </div>
          }
        >
          <Page
            pageNumber={pageNumber}
            scale={scale}
            renderTextLayer={false}
            renderAnnotationLayer={false}
          />
        </Document>
      </div>
    </div>
  );
}
