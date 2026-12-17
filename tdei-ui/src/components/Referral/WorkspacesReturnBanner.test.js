import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import WorkspacesReturnBanner from "./WorkspacesReturnBanner";
import { WORKSPACES_RETURN_KEY } from "../../utils/workspacesReturn";

const INVITE = "https://workspaces-dev.example/join/1726?team=111&code=ALPL-RV8-JCF-CA";

describe("WorkspacesReturnBanner", () => {
  it("renders nothing without a return link", () => {
    const { container } = render(<WorkspacesReturnBanner returnTo={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("on Register, explains the way back without a Continue button", () => {
    render(<WorkspacesReturnBanner returnTo={INVITE} context="register" />);

    expect(screen.getByText(/go straight back to TDEI Workspaces/i)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /continue to tdei workspaces/i })).toBeNull();
  });

  it.each(["verify", "login"])("on %s, Continue goes back to the invite and forgets it", (context) => {
    localStorage.setItem(WORKSPACES_RETURN_KEY, JSON.stringify({ url: INVITE, expiresAt: Date.now() + 1000 }));
    render(<WorkspacesReturnBanner returnTo={INVITE} context={context} />);

    const link = screen.getByRole("link", { name: /continue to tdei workspaces/i });
    expect(link).toHaveAttribute("href", INVITE);

    link.addEventListener("click", e => e.preventDefault());
    fireEvent.click(link);
    expect(localStorage.getItem(WORKSPACES_RETURN_KEY)).toBeNull();
  });
});
