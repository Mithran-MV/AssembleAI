"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Command, FilePenLine, FileText, ShieldCheck, Sparkles, Wand2 } from "lucide-react";

import { FileDropzone } from "@/components/shared/file-dropzone";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { RunInputFile, WorkflowRunInput } from "@/types/phase2";
import type { WorkflowInputProfile } from "@/lib/workflow/input-profile";

type InputComposerProps = {
  title?: string;
  description?: string;
  draft: WorkflowRunInput;
  profile: WorkflowInputProfile;
  isRunning?: boolean;
  validationMessage?: string | null;
  runLabel?: string;
  clearLabel?: string;
  saveTestCaseLabel?: string;
  onFileSelected: (file: File) => void;
  onRemoveFile: () => void;
  onChange: (patch: Partial<WorkflowRunInput>) => void;
  onRun: () => void;
  onClear: () => void;
  onSaveTestCase?: () => void;
};

export function InputComposer({
  title,
  description,
  draft,
  profile,
  isRunning = false,
  validationMessage,
  runLabel = "Run workflow",
  clearLabel = "Clear",
  saveTestCaseLabel = "Save as test case",
  onFileSelected,
  onRemoveFile,
  onChange,
  onRun,
  onClear,
  onSaveTestCase,
}: InputComposerProps) {
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const helperPills = useMemo(
    () =>
      [
        profile.prefersFile ? "File-first workflow" : null,
        profile.prefersText ? "Text substitute supported" : null,
        profile.showReferenceAnswer ? "Reference-aware" : null,
        profile.showConstraints ? "Rule-aware" : null,
      ].filter(Boolean) as string[],
    [profile.prefersFile, profile.prefersText, profile.showConstraints, profile.showReferenceAnswer],
  );

  const instructionExamples = useMemo(
    () =>
      profile.showReferenceAnswer
        ? [
            "Evaluate this answer sheet using the rubric. Be strict on concept accuracy but allow minor grammar mistakes.",
            "Extract the student response, compare it with the answer key, and explain where marks were lost.",
          ]
        : profile.prefersText
          ? [
              "Process this text input and return a structured result with the most relevant findings.",
              "Analyze the supplied text, apply the workflow rules, and return a concise grounded summary.",
            ]
          : [
              "Run this workflow on the attached file and produce a grounded final output with stage-by-stage reasoning.",
              "Extract the source content, apply the configured rules, and summarize the output package clearly.",
            ],
    [profile.prefersText, profile.showReferenceAnswer],
  );

  const advancedCount = [
    draft.evaluatorNotes,
    draft.additionalContext,
    draft.referenceAnswer,
    draft.constraints,
    draft.expectedOutputFormat,
  ].filter((value) => value.trim().length > 0).length;

  const runReadiness = draft.uploadedFile
    ? `File attached: ${draft.uploadedFile.name}`
    : draft.sourceText.trim().length > 0
      ? "Using pasted source text"
      : "No source attached yet";

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(145deg,rgba(10,20,38,0.82),rgba(8,12,24,0.82),rgba(56,189,248,0.06))] p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold text-white">{title ?? profile.title}</h3>
              <Badge variant="outline" className="border-sky-400/20 bg-sky-400/10 text-sky-100">
                Run input package
              </Badge>
            </div>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-400">{description ?? profile.description}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {helperPills.map((pill) => (
              <Badge key={pill} variant="outline">
                {pill}
              </Badge>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-3 lg:grid-cols-3">
          {[
            {
              icon: FileText,
              title: "1. Add source",
              text: profile.prefersFile
                ? "Upload the paper, document, or image that should drive the run."
                : "Paste the text or attach a source file if the workflow supports it.",
            },
            {
              icon: Wand2,
              title: "2. Describe the task",
              text: "Tell the workflow what to extract, compare, score, or summarize.",
            },
            {
              icon: ShieldCheck,
              title: "3. Add context",
              text: "Optionally include answer keys, evaluator notes, or constraints before execution.",
            },
          ].map((item) => (
            <div key={item.title} className="rounded-[22px] border border-white/10 bg-white/[0.03] px-4 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-slate-950/70 text-sky-200">
                  <item.icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{item.title}</p>
                  <p className="mt-1 text-xs leading-6 text-slate-400">{item.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.08fr]">
        <div>
          <div className="space-y-4 rounded-[28px] border border-white/10 bg-[linear-gradient(145deg,rgba(10,16,30,0.84),rgba(8,12,24,0.82))] p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">Upload source</p>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Attach the primary file the workflow should evaluate. You can paste source text below if needed.
                </p>
              </div>
              {draft.uploadedFile ? <Badge variant="success">Source attached</Badge> : <Badge variant="outline">Awaiting source</Badge>}
            </div>
            <div>
              <FileDropzone
                uploadedFile={draft.uploadedFile as RunInputFile | null}
                supportedTypesLabel="PDF, DOCX, TXT, PNG, JPG"
                title={profile.sourceLabel}
                description="Drop the answer sheet, document, or image here. The attached source becomes the primary runtime artifact for this workflow."
                onFileSelected={onFileSelected}
                onRemoveFile={onRemoveFile}
              />
            </div>

            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
              <Label className="text-xs uppercase tracking-[0.16em] text-slate-500">Inline source text</Label>
              <Textarea
                rows={6}
                value={draft.sourceText}
                onChange={(event) => onChange({ sourceText: event.target.value })}
                className="mt-3 border-white/10 bg-slate-950/50 text-slate-100 placeholder:text-slate-500"
                placeholder={
                  profile.prefersFile
                    ? "Paste extracted text here if you want to test the workflow without uploading a file. Example: the recovered answer text from page 1."
                    : "Paste the source text, prompt content, or content block the workflow should process."
                }
              />
              <p className="mt-2 text-xs leading-6 text-slate-500">
                Use this as a text substitute when a file is unavailable or when the workflow begins with a text input node.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[28px] border border-sky-400/12 bg-[linear-gradient(145deg,rgba(9,16,30,0.86),rgba(7,12,24,0.84),rgba(56,189,248,0.05))] p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <Label className="text-xs uppercase tracking-[0.16em] text-slate-500">Task instructions</Label>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Describe what the workflow should do with this input and how strict the evaluation should be.
                </p>
              </div>
              <Badge variant={draft.instructionText.trim().length > 0 ? "success" : "outline"}>
                {draft.instructionText.trim().length > 0 ? "Instruction ready" : "Instruction needed"}
              </Badge>
            </div>
            <Textarea
              rows={8}
              value={draft.instructionText}
              onChange={(event) => onChange({ instructionText: event.target.value })}
              className="mt-4 border-sky-400/12 bg-slate-950/55 text-slate-100 placeholder:text-slate-500"
              placeholder="Evaluate this student answer sheet against the provided rubric. Explain where marks were awarded, where marks were lost, and whether the result should be routed for human review."
            />
            <div className="mt-4 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Suggested prompts</p>
              <div className="flex flex-wrap gap-2">
                {instructionExamples.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => onChange({ instructionText: example })}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-left text-xs text-slate-300 transition hover:border-sky-400/24 hover:bg-sky-400/10 hover:text-white"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(145deg,rgba(10,16,30,0.82),rgba(8,12,24,0.84))] p-5">
            <button
              type="button"
              onClick={() => setAdvancedOpen((value) => !value)}
              className="flex w-full items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-sky-200" />
                <div className="text-left">
                  <p className="text-sm font-medium text-white">Advanced context</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Reference answer, evaluator notes, constraints, and output guidance.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{advancedCount} fields filled</Badge>
                <ChevronDown className={`h-4 w-4 text-slate-400 transition ${advancedOpen ? "rotate-180" : ""}`} />
              </div>
            </button>

            {advancedOpen ? (
              <div className="mt-5 space-y-5">
                <div className="grid gap-4 xl:grid-cols-2">
                  <div className="space-y-2 rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
                    <Label>Teacher / evaluator notes</Label>
                    <Textarea
                      rows={4}
                      value={draft.evaluatorNotes}
                      onChange={(event) => onChange({ evaluatorNotes: event.target.value })}
                      className="border-white/10 bg-slate-950/50 text-slate-100 placeholder:text-slate-500"
                      placeholder="Give partial credit if the core concept is correct even if terminology is imperfect."
                    />
                  </div>
                  <div className="space-y-2 rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
                    <Label>Additional context</Label>
                    <Textarea
                      rows={4}
                      value={draft.additionalContext}
                      onChange={(event) => onChange({ additionalContext: event.target.value })}
                      className="border-white/10 bg-slate-950/50 text-slate-100 placeholder:text-slate-500"
                      placeholder="Mention any class-level context, moderation guidance, or special handling notes."
                    />
                  </div>
                </div>

                {profile.showReferenceAnswer ? (
                  <div className="space-y-2 rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
                    <Label>Reference answer / answer key</Label>
                    <Textarea
                      rows={6}
                      value={draft.referenceAnswer}
                      onChange={(event) => onChange({ referenceAnswer: event.target.value })}
                      className="border-white/10 bg-slate-950/50 text-slate-100 placeholder:text-slate-500"
                      placeholder="The expected answer should mention X, Y, and Z concepts..."
                    />
                  </div>
                ) : null}

                {profile.showConstraints ? (
                  <div className="space-y-2 rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
                    <Label>Constraints / rules</Label>
                    <Textarea
                      rows={4}
                      value={draft.constraints}
                      onChange={(event) => onChange({ constraints: event.target.value })}
                      className="border-white/10 bg-slate-950/50 text-slate-100 placeholder:text-slate-500"
                      placeholder="Do not award full marks if the balanced equation is missing."
                    />
                  </div>
                ) : null}

                <div className="space-y-2 rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
                  <Label>Expected output format</Label>
                  <Input
                    value={draft.expectedOutputFormat}
                    onChange={(event) => onChange({ expectedOutputFormat: event.target.value })}
                    className="border-white/10 bg-slate-950/50 text-slate-100 placeholder:text-slate-500"
                    placeholder="Return overall score, rubric breakdown, missing concepts, and reviewer summary."
                  />
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-[22px] border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-400">
                Keep this collapsed for a fast run, or expand it when you need answer keys, evaluator notes, or rule-level guidance.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-[26px] border border-white/10 bg-[linear-gradient(145deg,rgba(10,16,30,0.82),rgba(8,12,24,0.86))] p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="flex items-start gap-3 text-xs text-slate-500">
              <FilePenLine className="mt-0.5 h-4 w-4 text-sky-200" />
              <div>
                <p className="text-sm text-slate-300">{runReadiness}</p>
                <p className="mt-1">
                  The workflow run will use the attached source, task instructions, and any advanced context provided here.
                </p>
                {validationMessage ? <p className="mt-2 text-amber-200">{validationMessage}</p> : null}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{draft.uploadedFile ? "File input ready" : "No file attached"}</Badge>
              <Badge variant="outline">{draft.instructionText.trim().length > 0 ? "Instruction ready" : "Instruction missing"}</Badge>
              <Badge variant="outline">{advancedCount > 0 ? `${advancedCount} advanced fields set` : "Advanced context optional"}</Badge>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={onClear}>
              {clearLabel}
            </Button>
            {onSaveTestCase ? (
              <Button variant="outline" onClick={() => onSaveTestCase()}>
                <Command className="h-4 w-4" />
                {saveTestCaseLabel}
              </Button>
            ) : null}
            <Button onClick={onRun} disabled={isRunning} className="min-w-[168px] justify-center">
              <Sparkles className="h-4 w-4" />
              {isRunning ? "Preparing run..." : runLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
