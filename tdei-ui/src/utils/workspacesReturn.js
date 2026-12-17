// Workspaces team invites open /register?code=...&returnTo=<invite link>, and
// after sign-up we send people back to that invite. We keep the link for a day
// because email verification often happens in another tab, and only accept
// Workspaces origins. Switched off by ENABLE_WORKSPACES_TEAM_INVITE.

import { ENABLE_WORKSPACES_TEAM_INVITE } from "./constant";

export const WORKSPACES_RETURN_KEY = "workspacesReturnTo";
export const WORKSPACES_RETURN_TTL_MS = 24 * 60 * 60 * 1000;

// REACT_APP_WORKSPACES_RETURN_ORIGINS is a comma-separated list, handy for localhost.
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
      // skip bad URLs
    }
  }
  return origins;
}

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
    // storage blocked, the link still works on this page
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
    // nothing saved or bad JSON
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

// Separate so tests can mock it.
export function goToWorkspaces(url) {
  clearWorkspacesReturnTo();
  window.location.replace(url);
}
