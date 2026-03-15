"use client";

import { useRef, useState } from "react";
import { FileText, ImageIcon, Sparkles, Trash2, UploadCloud } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { RunInputFile } from "@/types/phase2";

type FileDropzoneProps = {
  uploadedFile: RunInputFile | null;
  supportedTypesLabel: string;
  title: string;
  description: string;
  onFileSelected: (file: File) => void;
  onRemoveFile: () => void;
};

export function FileDropzone({
  uploadedFile,
  supportedTypesLabel,
  title,
  description,
  onFileSelected,
  onRemoveFile,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const supportedTypes = supportedTypesLabel.split(",").map((item) => item.trim());

  const pickFile = () => inputRef.current?.click();

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        onClick={pickFile}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            pickFile();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          const file = event.dataTransfer.files?.[0];
          if (file) {
            onFileSelected(file);
          }
        }}
        className={`rounded-[28px] border border-dashed p-6 transition ${
          isDragging
            ? "border-sky-400/50 bg-[linear-gradient(145deg,rgba(14,116,144,0.22),rgba(12,20,38,0.86),rgba(56,189,248,0.16))] shadow-[0_28px_80px_-42px_rgba(79,209,255,0.75)]"
            : "border-sky-400/14 bg-[linear-gradient(145deg,rgba(10,20,38,0.92),rgba(8,13,25,0.88),rgba(6,78,110,0.12))] hover:border-sky-300/24 hover:bg-[linear-gradient(145deg,rgba(10,20,38,0.96),rgba(9,16,29,0.92),rgba(14,116,144,0.16))]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.txt,.png,.jpg,.jpeg"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              onFileSelected(file);
            }
          }}
        />
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-[22px] border border-sky-300/18 bg-sky-400/10 text-sky-100 shadow-[0_18px_36px_-28px_rgba(56,189,248,0.9)]">
              <UploadCloud className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-base font-semibold text-white">{title}</p>
                <Badge variant="outline" className="border-sky-400/20 bg-sky-400/10 text-sky-100">
                  Single-file run
                </Badge>
              </div>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">{description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {supportedTypes.map((type) => (
                  <Badge key={type} variant="outline" className="border-white/10 bg-white/[0.04] text-slate-300">
                    {type}
                  </Badge>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                <Sparkles className="h-3.5 w-3.5 text-sky-200" />
                Drop a file here or browse. Uploaded metadata is passed into the run package below.
              </div>
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-2">
            <Button variant="outline" size="sm" className="min-w-[148px] justify-center">
              <UploadCloud className="h-4 w-4" />
              {uploadedFile ? "Replace file" : "Choose file"}
            </Button>
            <p className="text-center text-[11px] uppercase tracking-[0.18em] text-slate-500">Click or drag to attach</p>
          </div>
        </div>
      </div>

      {uploadedFile ? (
        <div className="rounded-[24px] border border-sky-400/16 bg-[linear-gradient(145deg,rgba(10,20,38,0.88),rgba(8,12,24,0.86),rgba(56,189,248,0.08))] p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-slate-950/70 text-sky-200">
                {uploadedFile.kind === "image" ? <ImageIcon className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-white">{uploadedFile.name}</p>
                  <Badge variant="success">Attached</Badge>
                </div>
                <div className="mt-1 flex flex-wrap gap-2">
                  <Badge variant="outline">{uploadedFile.kind}</Badge>
                  <Badge variant="outline">{uploadedFile.sizeLabel}</Badge>
                  <Badge variant="outline">Uploaded {uploadedFile.uploadedAt}</Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={pickFile}>
                <UploadCloud className="h-4 w-4" />
                Replace
              </Button>
              <Button variant="ghost" size="icon" onClick={onRemoveFile} className="rounded-2xl border border-white/10">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
