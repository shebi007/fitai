import { AxiosError } from "axios";

interface ValidationIssue {
  field: string;
  message: string;
}

interface ErrorResponsePayload {
  message?: string;
  data?: {
    errors?: ValidationIssue[];
    detail?: string;
  };
  error?: {
    type?: string;
    details?: ValidationIssue[];
  };
}

export interface ParsedApiError {
  title: string;
  description: string;
  validationItems: string[];
}

export function parseApiError(error: unknown): ParsedApiError {
  const fallback: ParsedApiError = {
    title: "Request Failed",
    description: "Something went wrong. Please try again.",
    validationItems: [],
  };

  if (!(error instanceof AxiosError)) {
    return fallback;
  }

  const payload = error.response?.data as ErrorResponsePayload | undefined;
  const status = error.response?.status;
  const message = payload?.message || error.message || fallback.description;
  const issues =
    payload?.error?.details ||
    payload?.data?.errors ||
    [];

  return {
    title: status ? `Error ${status}` : "Request Failed",
    description: message,
    validationItems: issues.map((issue) => `${issue.field}: ${issue.message}`),
  };
}
