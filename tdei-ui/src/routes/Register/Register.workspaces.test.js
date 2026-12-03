import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import axios from "axios";
import Register from "./Register";

jest.mock("axios", () => ({ __esModule: true, default: { post: jest.fn() } }));
jest.mock("referral-codes", () => ({}));
jest.mock("react-redux", () => ({ useDispatch: () => jest.fn() }));
jest.mock("../../hooks/useAuth", () => ({ useAuth: () => ({ user: null }) }));
jest.mock("../../components/SuccessModal/CustomModal", () => () => null);
jest.mock("../../components/ToastMessage/ResponseToast", () => () => null);
jest.mock("../../components/Referral/ReferralBanner", () => () => <div>referral banner</div>);

const INVITE = "https://workspaces-dev.example/join/1726?team=111&code=ALPL-RV8-JCF-CA";

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/emailVerify" element={<div>verify page</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Register from a Workspaces team invite", () => {
  const savedEnv = process.env.REACT_APP_TDEI_WORKSPACE_URL;

  beforeEach(() => {
    process.env.REACT_APP_TDEI_WORKSPACE_URL = "https://workspaces-dev.example";
    localStorage.clear();
    axios.post.mockReset();
  });

  afterAll(() => {
    process.env.REACT_APP_TDEI_WORKSPACE_URL = savedEnv;
  });

  it("shows the Workspaces banner, sends Sign in back to the invite, and remembers it", () => {
    renderAt(`/register?returnTo=${encodeURIComponent(INVITE)}`);

    expect(screen.getByText(/joining a workspaces team/i)).toBeInTheDocument();
    expect(screen.queryByText("referral banner")).toBeNull();
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", INVITE);
    expect(JSON.parse(localStorage.getItem("workspacesReturnTo")).url).toBe(INVITE);
  });

  it("registers without the campaign code", async () => {
    axios.post.mockResolvedValue({ data: { data: {} } });
    renderAt(`/register?returnTo=${encodeURIComponent(INVITE)}`);

    fireEvent.change(screen.getByLabelText("First Name*"), { target: { value: "Ada" } });
    fireEvent.change(screen.getByLabelText("Email Id*"), { target: { value: "ada@example.com" } });
    fireEvent.change(screen.getByLabelText("Password*"), { target: { value: "Passw0rd!" } });
    fireEvent.change(screen.getByLabelText("Confirm Password*"), { target: { value: "Passw0rd!" } });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    await waitFor(() => expect(axios.post).toHaveBeenCalled());
    const payload = axios.post.mock.calls[0][1];
    expect(payload.email).toBe("ada@example.com");
    expect(payload).not.toHaveProperty("code");
  });

  it("ignores a returnTo that isn't Workspaces", () => {
    renderAt(`/register?returnTo=${encodeURIComponent("https://evil.example/join/1")}`);

    expect(screen.queryByText(/joining a workspaces team/i)).toBeNull();
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
    expect(localStorage.getItem("workspacesReturnTo")).toBeNull();
  });
});
