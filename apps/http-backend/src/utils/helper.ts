export function cleanJsonString(jsonString: string): any {
  try {
    let cleaned = jsonString.trim();
    cleaned = cleaned.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const pattern = /^json\s*(.*?)\s*$/s;
    cleaned = cleaned.replace(pattern, "$1").trim();
    return JSON.parse(cleaned);
  } catch (error) {
    console.error("Invalid JSON input:", error);
    return null;
  }
}
