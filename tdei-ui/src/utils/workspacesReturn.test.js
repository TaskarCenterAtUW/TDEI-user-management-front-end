import {
  WORKSPACES_RETURN_KEY,
  WORKSPACES_RETURN_TTL_MS,
  clearWorkspacesReturnTo,
  readWorkspacesReturnTo,
  rememberWorkspacesReturnTo,
  safeWorkspacesReturnTo,
  workspacesReturnOrigins,
} from "./workspacesReturn";

jest.mock("./constant", () => ({ ENABLE_WORKSPACES_TEAM_INVITE: true }));

const ORIGINS = ["https://workspaces-dev.example", "http://localhost:3000"];
const INVITE = "https://workspaces-dev.example/join/1726?team=111&code=ALPL-RV8-JCF-CA";

describe("workspacesReturnOrigins", () => {
  it("takes the Workspaces URL's origin plus any extra origins", () => {
    expect(workspacesReturnOrigins(
      "https://workspaces-dev.example/some/path",
      " http://localhost:3000 , not a url,"
    )).toEqual(ORIGINS);
  });

  it("is empty when nothing is configured", () => {
    expect(workspacesReturnOrigins("", "")).toEqual([]);
  });
});

describe("safeWorkspacesReturnTo", () => {
  it("accepts a link on a Workspaces origin, code and team included", () => {
    expect(safeWorkspacesReturnTo(INVITE, ORIGINS)).toBe(INVITE);
    expect(safeWorkspacesReturnTo("http://localhost:3000/join/1?team=2&code=X", ORIGINS))
      .toBe("http://localhost:3000/join/1?team=2&code=X");
  });

  it("rejects other sites, other schemes and junk (no open redirect)", () => {
    expect(safeWorkspacesReturnTo("https://evil.example/join/1?team=2&code=X", ORIGINS)).toBeNull();
    expect(safeWorkspacesReturnTo("https://workspaces-dev.example.evil.example/join", ORIGINS)).toBeNull();
    expect(safeWorkspacesReturnTo("javascript:alert(1)", ORIGINS)).toBeNull();
    expect(safeWorkspacesReturnTo("/join/1", ORIGINS)).toBeNull();
    expect(safeWorkspacesReturnTo("", ORIGINS)).toBeNull();
    expect(safeWorkspacesReturnTo(null, ORIGINS)).toBeNull();
  });
});

describe("remembered return link", () => {
  beforeEach(() => localStorage.clear());

  it("is read back until it expires", () => {
    rememberWorkspacesReturnTo(INVITE, 1000);

    expect(readWorkspacesReturnTo(ORIGINS, 1000 + WORKSPACES_RETURN_TTL_MS - 1)).toBe(INVITE);
    expect(readWorkspacesReturnTo(ORIGINS, 1000 + WORKSPACES_RETURN_TTL_MS)).toBeNull();
  });

  it("is checked again on read, and cleared on request", () => {
    localStorage.setItem(WORKSPACES_RETURN_KEY, JSON.stringify({ url: "https://evil.example/", expiresAt: Date.now() + 1000 }));
    expect(readWorkspacesReturnTo(ORIGINS)).toBeNull();

    rememberWorkspacesReturnTo(INVITE);
    clearWorkspacesReturnTo();
    expect(readWorkspacesReturnTo(ORIGINS)).toBeNull();
  });

  it("ignores a malformed value", () => {
    localStorage.setItem(WORKSPACES_RETURN_KEY, "{not json");
    expect(readWorkspacesReturnTo(ORIGINS)).toBeNull();
  });
});

describe("when ENABLE_WORKSPACES_TEAM_INVITE is off", () => {
  beforeEach(() => localStorage.clear());

  it("accepts no return link, even a Workspaces one", () => {
    expect(safeWorkspacesReturnTo(INVITE, ORIGINS, false)).toBeNull();
  });

  it("ignores a saved return link", () => {
    rememberWorkspacesReturnTo(INVITE, 1000);
    expect(readWorkspacesReturnTo(ORIGINS, 2000, false)).toBeNull();
  });
});
