export function cleanJsonString(jsonString: string): any {
  try {
    if (typeof jsonString !== "string") return jsonString;

    let cleaned = jsonString.trim();
    cleaned = cleaned.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const pattern = /^json\s*(.*?)\s*$/s;
    cleaned = cleaned.replace(pattern, "$1").trim();

    cleaned = cleaned
      .replace(/[\u0000-\u001F]+/g, " ")
      .replace(/(?<!\\)\r/g, "\\r")
      .replace(/(?<!\\)\n/g, "\\n");

    return JSON.parse(cleaned);
  } catch (error) {
    console.error("Invalid JSON input:", error);
    console.error("Raw input that failed:", jsonString);
    return null;
  }
}
