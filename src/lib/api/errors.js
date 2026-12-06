// Turns a failed backend reply into a message people can read.
export async function errorMessage(response, fallback) {
  // Rate limit: the reply has no "detail", so go by the status code.
  if (response.status === 429) {
    return "Too many attempts, please try again later.";
  }

  // Some failures (e.g. a server error page) aren't JSON at all.
  const result = await response.json().catch(() => ({}));
  // 422 validation errors come as a list of problems: show the first one.
  const detail = Array.isArray(result.detail) ? result.detail[0]?.msg : result.detail;
  return detail || fallback;
}
