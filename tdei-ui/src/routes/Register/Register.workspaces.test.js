import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import axios from "axios";
import Register from "./Register";
import { goToWorkspaces } from "../../utils/workspacesReturn";

jest.mock("axios", () => ({ __esModule: true, default: { post: jest.fn() } }));
jest.mock("referral-codes", () => ({}));
jest.mock("react-redux", () => ({ useDispatch: () => jest.fn() }));
jest.mock("../../hooks/useAuth", () => ({ useAuth: () => ({ user: null }) }));
jest.mock("../../components/SuccessModal/CustomModal", () => () => null);
jest.mock("../../components/ToastMessage/ResponseToast", () => () => null);
jest.mock("../../components/Referral/ReferralBanner", () => ({ code }) => <div>referral banner {code}</div>);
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
const FROM_INVITE = `/register?code=${CODE}&returnTo=${encodeURIComponent(INVITE)}`;

function fillAndSubmit() {
  fireEvent.change(screen.getByLabelText("First Name*"), { target: { value: "Ada" } });
  fireEvent.change(screen.getByLabelText("Email Id*"), { target: { value: "ada@example.com" } });
  fireEvent.change(screen.getByLabelText("Password*"), { target: { value: "Passw0rd!" } });
  fireEvent.change(screen.getByLabelText("Confirm Password*"), { target: { value: "Passw0rd!" } });
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Create Account" }));
}

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/emailVerify" element={<div>verify page</div>} />
        <Route path="/invite-instructions" element={<div>instructions page</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Register from a Workspaces team invite", () => {
  const savedEnv = process.env.REACT_APP_TDEI_WORKSPACE_URL;

  beforeEach(() => {
    process.env.REACT_APP_TDEI_WORKSPACE_URL = "https://workspaces-dev.example";
    localStorage.clear();
    sessionStorage.clear();
    mockTeamInvite = true;
    axios.post.mockReset();
    goToWorkspaces.mockReset();
  });

  afterAll(() => {
    process.env.REACT_APP_TDEI_WORKSPACE_URL = savedEnv;
  });

  it("shows the referral and Workspaces banners, sends Sign in back to the invite, and remembers it", () => {
    renderAt(FROM_INVITE);

    expect(screen.getByText(`referral banner ${CODE}`)).toBeInTheDocument();
    expect(screen.getByText(/joining a workspaces team/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", INVITE);
    expect(JSON.parse(localStorage.getItem("workspacesReturnTo")).url).toBe(INVITE);
  });

  it("clears the campaign code when Sign in goes back to Workspaces", () => {
    renderAt(FROM_INVITE);
    expect(sessionStorage.getItem("referralCode")).toBe(CODE);

    const signIn = screen.getByRole("link", { name: "Sign in" });
    signIn.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(signIn);

    expect(sessionStorage.getItem("referralCode")).toBeNull();
  });

  it("registers with the campaign code, then skips the instructions and goes back to Workspaces", async () => {
    axios.post.mockResolvedValue({ data: { data: {
      token: "one-time", instructions_url: "https://example.org/how-to", redirect_url: "https://portal.example/app-link"
    } } });
    renderAt(FROM_INVITE);

    fillAndSubmit();

    await waitFor(() => expect(goToWorkspaces).toHaveBeenCalledWith(INVITE));
    const payload = axios.post.mock.calls[0][1];
    expect(payload).toMatchObject({ email: "ada@example.com", code: CODE });
    expect(screen.queryByText("instructions page")).toBeNull();
  });

  it("falls back to email verification when the registration isn't a referral one", async () => {
    axios.post.mockResolvedValue({ data: { data: {} } });
    renderAt(FROM_INVITE);

    fillAndSubmit();

    expect(await screen.findByText("verify page", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(goToWorkspaces).not.toHaveBeenCalled();
  });

  it("with team invites turned off, treats the invite as a plain referral link", async () => {
    mockTeamInvite = false;
    axios.post.mockResolvedValue({ data: { data: {
      token: "one-time", instructions_url: "https://example.org/how-to", redirect_url: "https://portal.example/app-link"
    } } });
    renderAt(FROM_INVITE);

    expect(screen.queryByText(/joining a workspaces team/i)).toBeNull();
    expect(screen.getByRole("link", { name: "Sign in" }))
      .toHaveAttribute("href", `/login?code=${encodeURIComponent(CODE)}`);
    expect(localStorage.getItem("workspacesReturnTo")).toBeNull();

    fillAndSubmit();

    expect(await screen.findByText("instructions page")).toBeInTheDocument();
    expect(goToWorkspaces).not.toHaveBeenCalled();
  });

  it("ignores a returnTo that isn't Workspaces", () => {
    renderAt(`/register?returnTo=${encodeURIComponent("https://evil.example/join/1")}`);

    expect(screen.queryByText(/joining a workspaces team/i)).toBeNull();
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
    expect(localStorage.getItem("workspacesReturnTo")).toBeNull();
  });
});
