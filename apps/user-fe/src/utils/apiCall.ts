import { API_ENDPOINTS } from "../apiConfig";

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
  key: keyof typeof API_ENDPOINTS,
  body?: any,
  queryParams?: Record<string, string | number | boolean>
): Promise<ApiResponse<T>> => {
  try {
    const config: ApiConfig = API_ENDPOINTS[key];

    if (!config) {
      throw new Error(`API config for key "${String(key)}" not found`);
    }

    const { endPoint, method } = config;

    let finalUrl = endPoint;

    if (queryParams && Object.keys(queryParams).length > 0) {
      const searchParams = new URLSearchParams();
      Object.entries(queryParams).forEach(([k, v]) => {
        searchParams.append(k, String(v));
      });
      finalUrl += `?${searchParams.toString()}`;
    }

    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    const options: RequestInit = {
      method,
      headers,
      ...(method !== "GET" && body ? { body: JSON.stringify(body) } : {}),
    };

    const response = await fetch(finalUrl, options);
    const data = await response.json();

    return {
      success: response.ok,
      data,
    };
  } catch (err: any) {
    console.error(`Error calling API: ${String(key)}`, err);
    return { success: false, error: err.message || "Unknown error" };
  }
};
