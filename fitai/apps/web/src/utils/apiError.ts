import { AxiosError } from "axios";

interface ValidationIssue {
  field: string;
  message: string;
}

interface ErrorPayload {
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

  const payload = error.response?.data as ErrorPayload | undefined;
  const statusCode = error.response?.status;
  const description = payload?.message || error.message || fallback.description;
  const details = payload?.error?.details || payload?.data?.errors || [];

  return {
    title: statusCode ? `Error ${statusCode}` : "Request Failed",
    description,
    validationItems: details.map((item) => `${item.field}: ${item.message}`),
  };
}
