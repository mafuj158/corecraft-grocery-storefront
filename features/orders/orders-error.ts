import axios from "axios";

export function getOrdersErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: string } | undefined)
      ?.message;
    if (message) return message;
    if (error.code === "ECONNABORTED") {
      return "The request timed out. Check your connection and retry.";
    }
    if (!error.response) {
      return "Could not reach your orders. Check your connection and retry.";
    }
  }

  return error instanceof Error
    ? error.message
    : "Could not load your orders. Please retry.";
}
