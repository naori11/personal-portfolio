"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { WarningCircleIcon } from "@phosphor-icons/react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFViewerProps {
  fileUrl: string;
}

export default function PDFViewer({ fileUrl }: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateWidth = (width: number) => {
      setContainerWidth(width);
    };

    updateWidth(container.getBoundingClientRect().width);

    const observer = new ResizeObserver(([entry]) => {
      if (entry) updateWidth(entry.contentRect.width);
    });

    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  return (
    <div
      className="flex w-full flex-col items-center gap-4 py-4"
      ref={containerRef}
    >
      <Document
        file={fileUrl}
        onLoadSuccess={onDocumentLoadSuccess}
        loading={
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-4">
              <Spinner className="size-8 text-primary" />
              <p className="font-mono text-xs text-muted-foreground">
                Loading resume…
              </p>
            </div>
          </div>
        }
        error={
          <div className="flex items-center justify-center px-4 py-12">
            <Alert variant="destructive" className="max-w-md rounded-none">
              <WarningCircleIcon aria-hidden="true" />
              <AlertTitle>Unable to preview PDF</AlertTitle>
              <AlertDescription>
                Failed to load PDF. Please use the download button above.
              </AlertDescription>
            </Alert>
          </div>
        }
      >
        {numPages &&
          Array.from(new Array(numPages), (_, index) => (
            <motion.div
              key={`page_${index + 1}`}
              className="w-full max-w-full rounded-none border border-border"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Page
                pageNumber={index + 1}
                renderTextLayer={true}
                renderAnnotationLayer={true}
                className="max-w-full"
                width={
                  containerWidth > 0
                    ? Math.min(containerWidth - 32, 800)
                    : undefined
                }
              />
            </motion.div>
          ))}
      </Document>
    </div>
  );
}
