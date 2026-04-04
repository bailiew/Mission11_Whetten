const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5221";

// Normalize API base URL so env values with a trailing slash still work.
export const API_BASE_URL = configuredApiBaseUrl.replace(/\/+$/, "");
