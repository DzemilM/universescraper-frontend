// True if a login token is saved and hasn't expired yet.
// An expired or unreadable token is removed, so every page treats you as logged out.
export function hasValidToken() {
  const token = localStorage.getItem("accessToken");
  if (!token) {
    return false;
  }

  try {
    // The middle part of a token is base64url text holding e.g. {"sub": "...", "exp": 1795118717}
    const middle = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(middle));
    // exp is in seconds, Date.now() in milliseconds
    if (payload.exp * 1000 > Date.now()) {
      return true;
    }
  } catch {
    // Not a readable token: treat it like an expired one.
  }

  localStorage.removeItem("accessToken");
  return false;
}
