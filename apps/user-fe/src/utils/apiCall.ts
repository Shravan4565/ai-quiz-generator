import { API_ENDPOINTS } from "../apiConfig";

// type Method = "GET" | "POST" | "PUT" | "DELETE";

interface ApiConfig {
  endPoint: string;
  method: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export const apiCall = async <T>(
  key: keyof typeof API_ENDPOINTS, // key from API_ENDPOINTS
  body?: Record<string, any>,      // optional body or params
  customHeaders: HeadersInit = {}  // optional extra headers
): Promise<ApiResponse<T>> => {
  const { endPoint, method }: ApiConfig = API_ENDPOINTS[key];

  try {
    let finalUrl = endPoint;
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...customHeaders,
    };

    // For GET → convert body object into query params
    if (method === "GET" && body) {
      const params = new URLSearchParams(body).toString();
      finalUrl += `?${params}`;
    }

    // For POST → send body as JSON
    const options: RequestInit = {
      method,
      headers,
      ...(method !== "GET" && body ? { body: JSON.stringify(body) } : {}),
    };

    const response = await fetch(finalUrl, options);
    const data = await response.json();

    return { success: response.ok, data };
  } catch (err: any) {
    console.error(`Error calling API: ${key}`, err);
    return { success: false, error: err.message };
  }
};
