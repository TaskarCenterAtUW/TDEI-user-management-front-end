// Return link for people who arrive from a TDEI Workspaces team invite QR
// without an account. Workspaces opens /register?returnTo=<its /join link>.
// The campaign code rides inside that link: registration here does NOT use it
// (no ?code=), so the code is redeemed only when the user clicks Join Team back
// in Workspaces. After registering and verifying their email, the user is
// offered "Continue to TDEI Workspaces".
//
// The link is kept in localStorage, not sessionStorage, because email
// verification often finishes in another tab. Only Workspaces origins are
// accepted, so this can't be used as an open redirect.

export const WORKSPACES_RETURN_KEY = "workspacesReturnTo";
export const WORKSPACES_RETURN_TTL_MS = 24 * 60 * 60 * 1000;

// The Workspaces origins a returnTo may point at: REACT_APP_TDEI_WORKSPACE_URL,
// plus any in REACT_APP_WORKSPACES_RETURN_ORIGINS (comma separated; e.g. a
// local Workspaces at http://localhost:3000 during development).
export function workspacesReturnOrigins(
  workspaceUrl = process.env.REACT_APP_TDEI_WORKSPACE_URL,
  extraOrigins = process.env.REACT_APP_WORKSPACES_RETURN_ORIGINS
) {
  const origins = [];
  for (const value of [workspaceUrl, ...String(extraOrigins || "").split(",")]) {
    try {
      const origin = new URL(String(value || "").trim()).origin;
      if (origin && origin !== "null" && !origins.includes(origin)) {
        origins.push(origin);
      }
    } catch {
      // Not a URL; skip it.
    }
  }
  return origins;
}

// The returnTo as a full URL when it points at Workspaces, else null.
export function safeWorkspacesReturnTo(value, origins = workspacesReturnOrigins()) {
  if (!value || typeof value !== "string") return null;

  let url;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (!origins.includes(url.origin)) return null;
  return url.toString();
}

export function rememberWorkspacesReturnTo(url, now = Date.now()) {
  try {
    localStorage.setItem(
      WORKSPACES_RETURN_KEY,
      JSON.stringify({ url, expiresAt: now + WORKSPACES_RETURN_TTL_MS })
    );
  } catch {
    // Storage blocked: the link still works within this page.
  }
}

export function readWorkspacesReturnTo(origins = workspacesReturnOrigins(), now = Date.now()) {
  try {
    const stored = JSON.parse(localStorage.getItem(WORKSPACES_RETURN_KEY) || "null");
    if (stored && typeof stored.url === "string" && typeof stored.expiresAt === "number"
      && stored.expiresAt > now) {
      return safeWorkspacesReturnTo(stored.url, origins);
    }
  } catch {
    // Missing or malformed; fall through.
  }
  return null;
}

export function clearWorkspacesReturnTo() {
  try {
    localStorage.removeItem(WORKSPACES_RETURN_KEY);
  } catch {
    // ignore
  }
}
