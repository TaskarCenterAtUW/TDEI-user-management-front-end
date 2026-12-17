// Sends people back to TDEI Workspaces after they sign up from a team invite.
//
// Workspaces opens /register?code=<campaign code>&returnTo=<its invite link>.
// The code makes it a referral sign-up (no email check, and they join the
// project group). Because returnTo is set, we skip the usual instructions page
// and send them straight back to Workspaces to sign in and join the team.
// If they end up on the email check instead, Email Verification and Login
// show a "Continue to TDEI Workspaces" button.
//
// We keep the link in localStorage because the email check often finishes in
// another tab. Only Workspaces addresses are allowed, so nobody can use this
// to redirect people to some other site.
//
// All of this is behind ENABLE_WORKSPACES_TEAM_INVITE in constant.js. When it
// is off, no return link is ever accepted, so every page acts as if there
// were no team invite.

import { ENABLE_WORKSPACES_TEAM_INVITE } from "./constant";

export const WORKSPACES_RETURN_KEY = "workspacesReturnTo";
export const WORKSPACES_RETURN_TTL_MS = 24 * 60 * 60 * 1000;

// The Workspaces addresses we'll send people back to: REACT_APP_TDEI_WORKSPACE_URL,
// plus any listed in REACT_APP_WORKSPACES_RETURN_ORIGINS (comma separated, for
// example http://localhost:3000 for local testing).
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
      // Not a valid address; skip it.
    }
  }
  return origins;
}

// Returns the full link if it points to Workspaces, otherwise null.
export function safeWorkspacesReturnTo(
  value,
  origins = workspacesReturnOrigins(),
  enabled = ENABLE_WORKSPACES_TEAM_INVITE
) {
  if (!enabled) return null;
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
    // Storage is blocked; the link still works on this page.
  }
}

export function readWorkspacesReturnTo(
  origins = workspacesReturnOrigins(),
  now = Date.now(),
  enabled = ENABLE_WORKSPACES_TEAM_INVITE
) {
  if (!enabled) return null;
  try {
    const stored = JSON.parse(localStorage.getItem(WORKSPACES_RETURN_KEY) || "null");
    if (stored && typeof stored.url === "string" && typeof stored.expiresAt === "number"
      && stored.expiresAt > now) {
      return safeWorkspacesReturnTo(stored.url, origins, enabled);
    }
  } catch {
    // Nothing saved, or it's broken.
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

// Goes back to the Workspaces invite. Kept as its own function so tests can fake it.
export function goToWorkspaces(url) {
  clearWorkspacesReturnTo();
  window.location.replace(url);
}
