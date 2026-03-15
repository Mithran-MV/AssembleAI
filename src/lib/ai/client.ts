import OpenAI from "openai";

let client: OpenAI | null = null;

export class AIServiceError extends Error {
  code: string;
  retryable: boolean;
  status: number;

  constructor(message: string, options?: { code?: string; retryable?: boolean; status?: number }) {
    super(message);
    this.name = "AIServiceError";
    this.code = options?.code ?? "ai_service_error";
    this.retryable = options?.retryable ?? true;
    this.status = options?.status ?? 500;
  }
}

export function resolveAIModel() {
  return process.env.OPENAI_MODEL ?? "gpt-4o-mini";
}

export function isAIConfigured() {
  return Boolean(process.env.OPENAI_API_KEY);
}

export function getAISetupState() {
  return {
    configured: isAIConfigured(),
    model: resolveAIModel(),
    message: isAIConfigured()
      ? "Server-side OpenAI evaluation is configured."
      : "OPENAI_API_KEY is missing. The app will fall back to seeded evaluation responses until you configure it.",
  };
}

export function getOpenAIClient() {
  if (!isAIConfigured()) {
    return null;
  }

  if (!client) {
    client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  return client;
}

export function normalizeAIServiceError(
  error: unknown,
  fallbackMessage: string,
  code = "ai_service_error",
) {
  if (error instanceof AIServiceError) {
    return error;
  }

  if (error instanceof Error) {
    return new AIServiceError(error.message || fallbackMessage, {
      code,
      retryable: true,
      status: 500,
    });
  }

  return new AIServiceError(fallbackMessage, {
    code,
    retryable: true,
    status: 500,
  });
}
