export async function readJsonSafe<T = Record<string, unknown>>(
  res: Response
): Promise<{ data: T | null; serverMessage: string | null }> {
  const raw = await res.text();
  if (!raw) {
    return {
      data: null,
      serverMessage: res.ok
        ? null
        : `Server returned empty response (HTTP ${res.status}${res.statusText ? ` ${res.statusText}` : ""}).`,
    };
  }

  try {
    const parsed = JSON.parse(raw) as T & { error?: string };
    return {
      data: parsed,
      serverMessage: typeof parsed?.error === "string" ? parsed.error : null,
    };
  } catch {
    return {
      data: null,
      serverMessage: `Unexpected server response (HTTP ${res.status}). Check server logs for details.`,
    };
  }
}
