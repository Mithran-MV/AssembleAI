"use client";

import { create } from "zustand";

import {
  flagshipExpectedAnswer,
  flagshipRules,
  flagshipRubric,
  followUpPromptSuggestions,
  savedWorkflowOptions,
  seedRuns,
  workbenchAssets,
} from "@/data/phase2";
import { AIRequestError, requestGroundedChat, requestWorkflowEvaluation } from "@/lib/ai/browser";
import { inferWorkflowInputProfile } from "@/lib/workflow/input-profile";
import type {
  EvaluationRequest,
  ExecutionTraceStage,
  RunInputFile,
  RunChatMessage,
  WorkflowAsset,
  WorkflowRunInput,
  WorkflowRunRecord,
} from "@/types/phase2";

const initialRun = seedRuns[0] ?? null;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function buildIntroMessage(run: WorkflowRunRecord | null): RunChatMessage[] {
  return [
    {
      id: crypto.randomUUID(),
      role: "assistant",
      content: run
        ? `I’m grounded to ${run.id}. Ask about rubric scoring, matched evidence, review signals, or the expected answer.`
        : "Run a workflow first. I’ll stay grounded to the active run package only.",
    },
  ];
}

function makePendingTrace(): ExecutionTraceStage[] {
  const base = initialRun?.trace ?? [];
  return base.map((stage) => ({
    ...stage,
    status: "pending",
    warnings: [],
    outputPreview: "Queued for execution...",
  }));
}

function assetToRunInputFile(asset: WorkflowAsset): RunInputFile {
  return {
    id: `sample-${asset.id}`,
    name: asset.name,
    kind: asset.kind,
    sizeLabel: asset.sizeLabel,
    uploadedAt: asset.uploadedAt,
  };
}

function createDefaultRunInput(workflowId: string, asset: WorkflowAsset | null): WorkflowRunInput {
  return {
    workflowId,
    uploadedFile: asset ? assetToRunInputFile(asset) : null,
    sourceText: "",
    instructionText:
      "Evaluate this student answer sheet using the rubric. Be strict on concept accuracy but allow minor grammar mistakes.",
    additionalContext: "",
    referenceAnswer: flagshipExpectedAnswer,
    evaluatorNotes:
      "Give partial credit if the core concept is correct even if terminology is imperfect.",
    constraints: flagshipRules[0],
    expectedOutputFormat:
      "Return an overall score, rubric breakdown, missing concepts, improvement suggestions, and review recommendation.",
    submittedAt: null,
  };
}

function buildRunInputFromExistingRun(run: WorkflowRunRecord): WorkflowRunInput {
  return {
    workflowId: run.workflowId,
    uploadedFile: assetToRunInputFile(run.asset),
    sourceText: run.inputText,
    instructionText: "Re-run this evaluation with the same workflow and grounded scoring behavior.",
    additionalContext: "",
    referenceAnswer: flagshipExpectedAnswer,
    evaluatorNotes: "",
    constraints: "",
    expectedOutputFormat:
      "Return an overall score, rubric breakdown, missing concepts, improvement suggestions, and review recommendation.",
    submittedAt: run.createdAt,
  };
}

function splitConstraints(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function validateRunInput(inputDraft: WorkflowRunInput) {
  const profile = inferWorkflowInputProfile({ workflowId: inputDraft.workflowId });
  const hasSource = Boolean(inputDraft.uploadedFile) || inputDraft.sourceText.trim().length > 0;

  if (profile.prefersFile && !hasSource) {
    return "Upload a source file or paste source text to run this workflow.";
  }

  if (!profile.prefersFile && inputDraft.sourceText.trim().length === 0) {
    return "Paste source text before running this workflow.";
  }

  if (inputDraft.instructionText.trim().length === 0) {
    return "Add task instructions so the workflow knows how to evaluate the input.";
  }

  return null;
}

function buildSimulatedSourceText(inputDraft: WorkflowRunInput, workflowName: string) {
  if (inputDraft.sourceText.trim().length > 0) {
    return inputDraft.sourceText.trim();
  }

  if (inputDraft.uploadedFile?.kind === "text") {
    return "Typed submission loaded from the uploaded text file for evaluation against the configured rubric.";
  }

  if (workflowName.toLowerCase().includes("paper evaluation")) {
    return `Recovered answer from ${inputDraft.uploadedFile?.name ?? "uploaded paper"}: Photosynthesis is the process by which green plants use sunlight to make food from carbon dioxide and water. Chlorophyll captures sunlight and oxygen is released, but the balanced equation is not stated.`;
  }

  return `Simulated extraction from ${inputDraft.uploadedFile?.name ?? "uploaded source"} for ${workflowName}.`;
}

function formatTeacherInstructions(inputDraft: WorkflowRunInput) {
  return [
    `Primary instruction: ${inputDraft.instructionText.trim()}`,
    inputDraft.evaluatorNotes ? `Evaluator notes: ${inputDraft.evaluatorNotes.trim()}` : null,
    inputDraft.additionalContext ? `Additional context: ${inputDraft.additionalContext.trim()}` : null,
    inputDraft.expectedOutputFormat ? `Expected output format: ${inputDraft.expectedOutputFormat.trim()}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

function resolveWorkbenchError(error: unknown, fallbackTitle: string, fallbackMessage: string): WorkbenchError {
  if (error instanceof AIRequestError) {
    if (error.code === "invalid_request") {
      return {
        title: "Invalid request",
        message: error.message,
        retryable: false,
      };
    }

    if (error.code === "evaluation_failed") {
      return {
        title: "Evaluation service unavailable",
        message: error.message,
        retryable: true,
      };
    }

    if (error.code === "chat_failed") {
      return {
        title: "Grounded follow-up unavailable",
        message: error.message,
        retryable: true,
      };
    }

    return {
      title: fallbackTitle,
      message: error.message,
      retryable: error.retryable,
    };
  }

  if (error instanceof Error) {
    return {
      title: fallbackTitle,
      message: error.message || fallbackMessage,
      retryable: true,
    };
  }

  return {
    title: fallbackTitle,
    message: fallbackMessage,
    retryable: true,
  };
}

type WorkbenchError = {
  title: string;
  message: string;
  retryable: boolean;
};

type RuntimePhase = "idle" | "preparing" | "evaluating" | "fallback" | "complete";

type WorkbenchStore = {
  activeWorkflowId: string;
  activeAssetId: string | null;
  selectedRunId: string | null;
  inputDraft: WorkflowRunInput;
  validationMessage: string | null;
  runs: WorkflowRunRecord[];
  trace: ExecutionTraceStage[];
  currentRun: WorkflowRunRecord | null;
  chat: RunChatMessage[];
  suggestedQuestions: string[];
  isRunning: boolean;
  isChatting: boolean;
  runtimePhase: RuntimePhase;
  source: "openai" | "fallback";
  setupConfigured: boolean;
  setupMessage: string;
  setupModel: string;
  error: WorkbenchError | null;
  setWorkflow: (workflowId: string) => void;
  setAsset: (assetId: string) => void;
  updateInputDraft: (patch: Partial<WorkflowRunInput>) => void;
  setUploadedFile: (file: File) => void;
  removeUploadedFile: () => void;
  selectRun: (runId: string) => void;
  resetComposer: () => void;
  saveTestCase: () => void;
  clearError: () => void;
  runEvaluation: () => Promise<void>;
  askQuestion: (question: string) => Promise<void>;
};

export const useWorkbenchStore = create<WorkbenchStore>((set, get) => ({
  activeWorkflowId: "wf-paper-eval",
  activeAssetId: workbenchAssets[0]?.id ?? "asset-bio-s2",
  selectedRunId: initialRun?.id ?? null,
  inputDraft: initialRun
    ? buildRunInputFromExistingRun(initialRun)
    : createDefaultRunInput("wf-paper-eval", workbenchAssets[0] ?? null),
  validationMessage: null,
  runs: seedRuns,
  trace: initialRun?.trace ?? [],
  currentRun: initialRun,
  chat: buildIntroMessage(initialRun),
  suggestedQuestions: followUpPromptSuggestions,
  isRunning: false,
  isChatting: false,
  runtimePhase: "idle",
  source: initialRun?.source ?? "fallback",
  setupConfigured: false,
  setupMessage: "OPENAI_API_KEY is not configured yet. Fallback evaluation remains available.",
  setupModel: "gpt-4o-mini",
  error: null,
  setWorkflow: (activeWorkflowId) =>
    set((state) => ({
      activeWorkflowId,
      inputDraft: {
        ...state.inputDraft,
        workflowId: activeWorkflowId,
      },
      validationMessage: null,
    })),
  setAsset: (activeAssetId) =>
    set((state) => {
      const asset = workbenchAssets.find((item) => item.id === activeAssetId) ?? null;

      return {
        activeAssetId,
        inputDraft: {
          ...createDefaultRunInput(state.activeWorkflowId, asset),
          workflowId: state.activeWorkflowId,
          instructionText:
            "Evaluate this uploaded sample using the rubric. Be strict on concept accuracy but allow minor grammar mistakes.",
        },
        validationMessage: null,
      };
    }),
  updateInputDraft: (patch) =>
    set((state) => ({
      inputDraft: {
        ...state.inputDraft,
        ...patch,
      },
      validationMessage: null,
    })),
  setUploadedFile: (file) =>
    set((state) => {
      const extension = file.name.split(".").pop()?.toLowerCase();
      const kind: RunInputFile["kind"] =
        extension === "pdf"
          ? "pdf"
          : extension === "docx"
            ? "docx"
            : extension === "txt"
              ? "text"
              : "image";

      return {
        activeAssetId: null,
        inputDraft: {
          ...state.inputDraft,
          uploadedFile: {
            id: crypto.randomUUID(),
            name: file.name,
            kind,
            sizeLabel: file.size > 1024 * 1024 ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : `${Math.ceil(file.size / 1024)} KB`,
            uploadedAt: "Just now",
            mimeType: file.type || undefined,
            sizeBytes: file.size,
          },
        },
        validationMessage: null,
      };
    }),
  removeUploadedFile: () =>
    set((state) => ({
      activeAssetId: null,
      inputDraft: {
        ...state.inputDraft,
        uploadedFile: null,
      },
      validationMessage: null,
    })),
  selectRun: (runId) =>
    set((state) => {
      const run = state.runs.find((item) => item.id === runId) ?? null;
      return {
        selectedRunId: runId,
        currentRun: run,
        trace: run?.trace ?? [],
        inputDraft: run ? buildRunInputFromExistingRun(run) : state.inputDraft,
        chat: buildIntroMessage(run),
        source: run?.source ?? state.source,
        runtimePhase: "complete",
        error: null,
      };
    }),
  resetComposer: () =>
    set((state) => ({
      activeAssetId: workbenchAssets[0]?.id ?? state.activeAssetId,
      inputDraft: createDefaultRunInput(state.activeWorkflowId, workbenchAssets[0] ?? null),
      currentRun: state.currentRun,
      trace: state.currentRun?.trace ?? [],
      chat: buildIntroMessage(state.currentRun),
      runtimePhase: state.currentRun ? "complete" : "idle",
      validationMessage: null,
      error: null,
    })),
  saveTestCase: () => undefined,
  clearError: () => set({ error: null }),
  runEvaluation: async () => {
    const state = get();
    const workflow = savedWorkflowOptions.find((item) => item.id === state.activeWorkflowId) ?? savedWorkflowOptions[0];
    const asset = state.activeAssetId
      ? workbenchAssets.find((item) => item.id === state.activeAssetId) ?? null
      : null;
    const validationMessage = validateRunInput(state.inputDraft);

    if (validationMessage) {
      set({
        validationMessage,
        error: {
          title: "Run input incomplete",
          message: validationMessage,
          retryable: false,
        },
      });
      return;
    }

    const payload: EvaluationRequest = {
      workflowId: workflow?.id ?? "wf-paper-eval",
      workflowName: workflow?.name ?? "Paper Evaluation AI",
      workflowVersion: workflow?.version ?? "v2.4",
      inputText: buildSimulatedSourceText(state.inputDraft, workflow?.name ?? "Paper Evaluation AI"),
      fileName: state.inputDraft.uploadedFile?.name ?? asset?.name,
      assetKind: state.inputDraft.uploadedFile?.kind ?? asset?.kind ?? "text",
      expectedAnswer: state.inputDraft.referenceAnswer || flagshipExpectedAnswer,
      teacherInstructions: formatTeacherInstructions(state.inputDraft),
      rules: [...flagshipRules, ...splitConstraints(state.inputDraft.constraints)],
      rubric: {
        maxMarks: 10,
        criteria: flagshipRubric,
      },
    };

    set({
      isRunning: true,
      runtimePhase: "preparing",
      error: null,
      validationMessage: null,
      trace: makePendingTrace(),
      chat: buildIntroMessage(null),
      currentRun: null,
    });

    try {
      const json = await requestWorkflowEvaluation(payload);
      const run = json.data.run;
      set({
        selectedRunId: run.id,
        source: json.source,
        setupConfigured: json.setup.configured,
        setupMessage: json.setup.message,
        setupModel: json.setup.model,
        runtimePhase: json.source === "fallback" ? "fallback" : "evaluating",
        inputDraft: {
          ...state.inputDraft,
          submittedAt: new Date().toISOString(),
        },
      });

      for (let index = 0; index < run.trace.length; index += 1) {
        const current = run.trace[index];
        set({
          trace: run.trace.map((stage, stageIndex) =>
            stageIndex < index
              ? stage
              : stageIndex === index
                ? { ...current, status: current.status === "warning" ? "warning" : "running" }
                : {
                    ...stage,
                    status: "pending",
                    outputPreview: "Queued for execution...",
                    warnings: [],
                  },
          ),
        });
        await delay(120);
        set({
          trace: run.trace.slice(0, index + 1).concat(
            run.trace.slice(index + 1).map((stage) => ({
              ...stage,
              status: "pending",
              outputPreview: "Queued for execution...",
              warnings: [],
            })),
          ),
        });
        await delay(90);
      }

      set((innerState) => ({
        isRunning: false,
        runtimePhase: "complete",
        currentRun: run,
        trace: run.trace,
        runs: [run, ...innerState.runs.filter((item) => item.id !== run.id)].slice(0, 8),
        chat: [
          ...buildIntroMessage(run),
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content:
              "Run completed. I can explain the score, highlight missing evidence, compare against the expected answer, or justify the review posture.",
          },
        ],
      }));
    } catch (error) {
      const resolved = resolveWorkbenchError(
        error,
        "Execution failed",
        "The workflow could not be evaluated from the backend.",
      );
      set({
        isRunning: false,
        runtimePhase: "idle",
        error: resolved,
      });
    }
  },
  askQuestion: async (question) => {
    const { currentRun, chat } = get();
    if (!currentRun) {
      return;
    }

    const nextMessages = [...chat, { id: crypto.randomUUID(), role: "user", content: question } as RunChatMessage];
    set({
      isChatting: true,
      chat: nextMessages,
      error: null,
    });

    try {
      const json = await requestGroundedChat({
        runId: currentRun.id,
        question,
        messages: nextMessages,
        run: currentRun,
      });
      set((state) => ({
        isChatting: false,
        source: json.source,
        setupConfigured: json.setup.configured,
        setupMessage: json.setup.message,
        setupModel: json.setup.model,
        suggestedQuestions: json.data.response.suggestedNextQuestions,
        chat: [
          ...state.chat,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: json.data.response.answer,
          },
        ],
      }));
    } catch (error) {
      const resolved = resolveWorkbenchError(
        error,
        "Follow-up failed",
        "The server could not generate a grounded follow-up response.",
      );
      set((state) => ({
        isChatting: false,
        error: resolved,
        chat: [
          ...state.chat,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: "I couldn’t produce a grounded follow-up response for that question.",
          },
        ],
      }));
    }
  },
}));
