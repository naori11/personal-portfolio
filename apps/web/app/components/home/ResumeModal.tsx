"use client";

import dynamic from "next/dynamic";
import { type RefObject, useSyncExternalStore } from "react";
import {
  ArrowSquareOutIcon,
  DownloadSimpleIcon,
  FilePdfIcon,
  XIcon,
} from "@phosphor-icons/react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

const PDFViewer = dynamic(() => import("../PDFViewer"), { ssr: false });

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLElement | null>;
}

const desktopPreviewQuery = "(min-width: 768px)";

function subscribeToDesktopPreview(callback: () => void) {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return () => {};
  }
  const mediaQuery = window.matchMedia(desktopPreviewQuery);
  mediaQuery.addEventListener("change", callback);

  return () => mediaQuery.removeEventListener("change", callback);
}

function getDesktopPreviewSnapshot() {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  return window.matchMedia(desktopPreviewQuery).matches;
}

function getServerDesktopPreviewSnapshot() {
  return false;
}

export function ResumeModal({
  open,
  onClose,
  returnFocusRef,
}: ResumeModalProps) {
  const isDesktopPreview = useSyncExternalStore(
    subscribeToDesktopPreview,
    getDesktopPreviewSnapshot,
    getServerDesktopPreviewSnapshot,
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        finalFocus={returnFocusRef}
        className="flex max-h-[calc(100dvh-2rem)] w-full flex-col rounded-none border border-border bg-popover p-4 ring-0 sm:max-w-5xl sm:p-6 md:h-[90vh]"
      >
        <DialogHeader className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-x-2">
          <div className="min-w-0 space-y-1 sm:mr-4">
            <DialogDescription className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              Resume / PDF
            </DialogDescription>
            <DialogTitle className="font-heading text-xl font-bold text-foreground sm:text-2xl">
              View resume
            </DialogTitle>
          </div>

          <div className="col-span-2 row-start-2 grid grid-cols-2 gap-2 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:flex">
            <a
              href="/assets/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "min-h-11 px-3 font-mono text-xs font-bold uppercase tracking-wider",
              )}
            >
              <ArrowSquareOutIcon aria-hidden="true" />
              Open PDF
            </a>
            <a
              href="/assets/resume.pdf"
              download="Juvan_Paulo_Resume.pdf"
              className={cn(
                buttonVariants({ variant: "default" }),
                "min-h-11 bg-primary px-3 font-mono text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary-hover",
              )}
            >
              <DownloadSimpleIcon aria-hidden="true" />
              Download PDF
            </a>
          </div>

          <DialogClose
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="col-start-2 row-start-1 min-h-11 min-w-11 shrink-0 sm:col-start-3"
                aria-label="Close resume"
              />
            }
          >
            <XIcon aria-hidden="true" />
          </DialogClose>
        </DialogHeader>

        {isDesktopPreview ? (
          <ScrollArea
            role="region"
            aria-label="Resume preview"
            tabIndex={0}
            className="min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]]:overscroll-contain rounded-none border border-border bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <PDFViewer fileUrl="/assets/resume.pdf" />
          </ScrollArea>
        ) : (
          <Card className="rounded-none border border-border bg-card py-5 ring-0 sm:py-6">
            <CardContent className="flex items-start gap-4 px-5 sm:px-6">
              <FilePdfIcon
                aria-hidden="true"
                className="mt-0.5 size-6 shrink-0 text-primary"
              />
              <div>
                <h3 className="font-heading text-lg font-bold text-foreground">
                  Read the full-size resume
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Open the PDF for readable text, zoom, search, and working
                  links.
                </p>
                <p className="mt-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  Use Open PDF above to view it in your browser.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </DialogContent>
    </Dialog>
  );
}
