"use client";

import { AlertTriangle, Bot, LoaderCircle, MessageSquareText, ScanSearch } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { RunChatMessage, WorkflowRunRecord } from "@/types/phase2";

type WorkbenchContextualAssistantProps = {
  currentRun: WorkflowRunRecord | null;
  currentAssetName: string | null;
  isFallbackMode: boolean;
  chat: RunChatMessage[];
  suggestedQuestions: string[];
  questionInput: string;
  isChatting: boolean;
  error: {
    title: string;
    message: string;
    retryable: boolean;
  } | null;
  onQuestionInputChange: (value: string) => void;
  onSuggestedQuestion: (question: string) => void;
  onAsk: () => void;
  onDismissError: () => void;
};

export function WorkbenchContextualAssistant({
  currentRun,
  currentAssetName,
  isFallbackMode,
  chat,
  suggestedQuestions,
  questionInput,
  isChatting,
  error,
  onQuestionInputChange,
  onSuggestedQuestion,
  onAsk,
  onDismissError,
}: WorkbenchContextualAssistantProps) {
  return (
    <Card className="glass-panel-strong rounded-[32px] overflow-hidden">
      <CardHeader className="border-b border-white/10 pb-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="section-kicker">Grounded Support</div>
            <CardTitle className="mt-3 flex items-center gap-2 text-lg text-white">
              <MessageSquareText className="h-5 w-5 text-sky-200" />
              Contextual assistant
            </CardTitle>
            <CardDescription className="mt-2 max-w-3xl leading-7">
              Ask grounded questions about the current workflow run, extracted content, rubric scoring, and final evaluation.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{currentRun?.id ?? "No active run"}</Badge>
            <Badge variant="outline">{currentAssetName ?? "No source attached"}</Badge>
            <Badge variant={isFallbackMode ? "warning" : "success"}>
              {isFallbackMode ? "Fallback package" : "Server-side OpenAI"}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6 p-6">
        <div className="flex flex-col gap-4 rounded-[24px] border border-white/10 bg-white/[0.03] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm text-slate-300">Grounded follow-up workspace</p>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              This assistant is tied to the current run only and is best used after inspecting the execution preview and stage outputs above.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{chat.length} messages</Badge>
            <Badge variant={currentRun ? "success" : "outline"}>{currentRun ? "Grounded context ready" : "Awaiting run context"}</Badge>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[1.1fr_320px]">
        <div className="space-y-4">
          <div className="rounded-[26px] border border-white/10 bg-slate-950/45 p-5">
            <div className="mb-4 flex items-center gap-2 text-sm text-slate-200">
              <Bot className="h-4 w-4 text-sky-200" />
              Conversation thread
            </div>
            <div className="max-h-[460px] min-h-[320px] space-y-3 overflow-y-auto pr-1">
              {chat.map((message) => (
                <div
                  key={message.id}
                  className={`rounded-[20px] px-4 py-3 text-sm leading-6 ${
                    message.role === "assistant"
                      ? "border border-white/10 bg-white/[0.03]"
                      : "border border-sky-400/20 bg-sky-400/10"
                  }`}
                >
                  <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-slate-500">
                    {message.role === "assistant" ? (
                      <>
                        <Bot className="h-3.5 w-3.5 text-sky-200" />
                        Assistant
                      </>
                    ) : (
                      "You"
                    )}
                  </div>
                  <p className="text-slate-200">{message.content}</p>
                </div>
              ))}
              {isChatting ? (
                <div className="flex items-center gap-2 rounded-[20px] border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-300">
                  <LoaderCircle className="h-4 w-4 animate-spin text-sky-200" />
                  Generating grounded response from the active run package...
                </div>
              ) : null}
            </div>
          </div>

          <div className="rounded-[26px] border border-white/10 bg-white/[0.03] p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Ask a follow-up</p>
            <Textarea
              rows={4}
              value={questionInput}
              onChange={(event) => onQuestionInputChange(event.target.value)}
              className="mt-3 border-white/10 bg-slate-950/50 text-slate-100 placeholder:text-slate-500"
              placeholder="Ask why the score was assigned, which evidence was missing, whether review is required, or how the rubric affected the result..."
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">The assistant remains scoped to the active run package only.</p>
              <Button onClick={onAsk} disabled={!questionInput.trim() || !currentRun || isChatting}>
                <Bot className="h-4 w-4" />
                Ask
              </Button>
            </div>
          </div>

          {error ? (
            <div className="rounded-[22px] border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{error.title}</p>
                  <p className="mt-1 text-red-50/90">{error.message}</p>
                  <p className="mt-2 text-xs text-red-100/70">
                    {error.retryable
                      ? "You can retry the request. If OpenAI is not configured, fallback mode remains available."
                      : "Review the request payload or active run context before trying again."}
                  </p>
                </div>
                {error.retryable ? (
                  <Button variant="outline" size="sm" onClick={onDismissError}>
                    Dismiss
                  </Button>
                ) : (
                  <Badge variant="outline">Action required</Badge>
                )}
              </div>
            </div>
          ) : null}
        </div>

        <div className="space-y-4">
          <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center gap-2 text-sm text-slate-200">
              <ScanSearch className="h-4 w-4 text-sky-200" />
              Active context
            </div>
            <div className="mt-3 grid gap-3">
              <div className="rounded-[18px] border border-white/10 bg-slate-950/50 p-3">
                <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Run scope</p>
                <p className="mt-2 text-sm text-white">{currentRun?.id ?? "No active run"}</p>
              </div>
              <div className="rounded-[18px] border border-white/10 bg-slate-950/50 p-3">
                <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Selected asset</p>
                <p className="mt-2 text-sm text-white">{currentAssetName ?? "No source attached"}</p>
              </div>
              <div className="rounded-[18px] border border-white/10 bg-slate-950/50 p-3">
                <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Review state</p>
                <p className="mt-2 text-sm text-white">
                  {currentRun?.result.needsHumanReview ? currentRun.result.reviewReason : "No mandatory review"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Suggested questions</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {suggestedQuestions.map((question) => (
                <Button
                  key={question}
                  type="button"
                  variant="outline"
                  onClick={() => onSuggestedQuestion(question)}
                  disabled={!currentRun || isChatting}
                  className="h-auto whitespace-normal px-3 py-2 text-left text-xs"
                >
                  {question}
                </Button>
              ))}
            </div>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-400">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-200" />
              <span>
                This assistant does not generalize beyond the active run. Questions are answered using the current evidence package only.
              </span>
            </div>
          </div>
        </div>
        </div>
      </CardContent>
    </Card>
  );
}
