import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import RequireGuest from "./RequireGuest";
import { goToWorkspaces } from "../../utils/workspacesReturn";

jest.mock("referral-codes", () => ({}));

let mockUser = null;
jest.mock("../../hooks/useAuth", () => ({ useAuth: () => ({ user: mockUser }) }));
let mockTeamInvite = true;
jest.mock("../../utils/constant", () => ({
  ...jest.requireActual("../../utils/constant"),
  get ENABLE_WORKSPACES_TEAM_INVITE() {
    return mockTeamInvite;
  },
}));
jest.mock("../../utils/workspacesReturn", () => ({
  ...jest.requireActual("../../utils/workspacesReturn"),
  goToWorkspaces: jest.fn(),
}));

const CODE = "ALPL-RV8-JCF-CA";
const INVITE = `https://workspaces-dev.example/join/1726?team=111&code=${CODE}`;

function Home() {
  const location = useLocation();
  return <div>home {location.state?.loggedInReferralCode || "no referral"}</div>;
}

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<RequireGuest />}>
          <Route path="/register" element={<div>register page</div>} />
          <Route path="/login" element={<div>login page</div>} />
        </Route>
        <Route path="/" element={<Home />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("RequireGuest", () => {
  const savedEnv = process.env.REACT_APP_TDEI_WORKSPACE_URL;

  beforeEach(() => {
    process.env.REACT_APP_TDEI_WORKSPACE_URL = "https://workspaces-dev.example";
    goToWorkspaces.mockReset();
    mockUser = { name: "Ada" };
    mockTeamInvite = true;
  });

  afterAll(() => {
    process.env.REACT_APP_TDEI_WORKSPACE_URL = savedEnv;
  });

  it("sends a signed-in user from a Workspaces team invite back to the invite", () => {
    renderAt(`/register?code=${CODE}&returnTo=${encodeURIComponent(INVITE)}`);

    expect(goToWorkspaces).toHaveBeenCalledWith(INVITE);
    expect(screen.queryByText(/home/)).toBeNull();
  });

  it("keeps the referral join for a signed-in user with a plain referral link", () => {
    renderAt(`/register?code=${CODE}`);

    expect(screen.getByText(`home ${CODE}`)).toBeInTheDocument();
    expect(goToWorkspaces).not.toHaveBeenCalled();
  });

  it("treats a returnTo that isn't Workspaces as a plain referral link", () => {
    renderAt(`/register?code=${CODE}&returnTo=${encodeURIComponent("https://evil.example/join/1")}`);

    expect(screen.getByText(`home ${CODE}`)).toBeInTheDocument();
    expect(goToWorkspaces).not.toHaveBeenCalled();
  });

  it("with team invites turned off, treats the invite as a plain referral link", () => {
    mockTeamInvite = false;
    renderAt(`/register?code=${CODE}&returnTo=${encodeURIComponent(INVITE)}`);

    expect(screen.getByText(`home ${CODE}`)).toBeInTheDocument();
    expect(goToWorkspaces).not.toHaveBeenCalled();
  });

  it("shows guest pages when nobody is signed in", () => {
    mockUser = null;
    renderAt(`/register?code=${CODE}&returnTo=${encodeURIComponent(INVITE)}`);

    expect(screen.getByText("register page")).toBeInTheDocument();
    expect(goToWorkspaces).not.toHaveBeenCalled();
  });
});
