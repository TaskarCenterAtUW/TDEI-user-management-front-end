// Return link for people who arrive from a TDEI Workspaces team invite QR
// without an account. Workspaces opens
//   /register?code=<campaign code>&returnTo=<its /join link>
// The code makes it a referral registration (no email verification; the new
// account joins the campaign's project group). Because returnTo is set, the
// usual invite-instructions page and campaign redirect are skipped and the
// user goes straight back to Workspaces to sign in and join the team.
// If registration falls back to the email-verification flow, Email
// Verification and Login offer "Continue to TDEI Workspaces" instead.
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

// Leaves the portal for the Workspaces invite. A function so tests can stub it.
export function goToWorkspaces(url) {
  clearWorkspacesReturnTo();
  window.location.replace(url);
}
