export async function post(route, payload, headers = {}) {
  let response;
  try {
    response = await fetch(
      (import.meta.env.VITE_API_BASE || "/api") + "/" + route,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(100000),
      },
    );
  } catch (error) {
    throw new Error(
      error.name === "TimeoutError"
        ? "The request timed out. Retry with the same details."
        : "Cannot reach the API. Check your connection and retry.",
    );
  }
  if (!response.ok)
    throw new Error(
      response.status === 422
        ? "Check the deal fields and try again."
        : "The service is unavailable. Your inputs are saved here. Try again.",
    );
  return response.json();
}
