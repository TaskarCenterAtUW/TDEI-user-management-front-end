import React from "react";
import styles from "./ReferralBanner.module.css";
import { clearWorkspacesReturnTo } from "../../utils/workspacesReturn";

// Banner for people who came from a TDEI Workspaces team invite.
// Shown on Register, Email Verification and Login. On the last two it also
// has a button to go back to Workspaces.
export default function WorkspacesReturnBanner({ returnTo, context = "register" }) {
  if (!returnTo) return null;

  const message = {
    register: "After you create your account, you'll go straight back to TDEI Workspaces to sign in and join the team you were invited to.",
    verify: "Once you've verified your email, continue to TDEI Workspaces and sign in to join the team you were invited to.",
    login: "Your account is ready? Continue to TDEI Workspaces and sign in to join the team you were invited to.",
  }[context];

  return (
    <div className={`${styles.referralBanner} mb-3`} data-testid="workspaces-return-banner">
      <div className={styles.referralInfo}>
        <div className={styles.referralTitle}>Joining a Workspaces team</div>
        <div className={styles.referralSubtle}>{message}</div>
        {context !== "register" && (
          <a
            className="btn btn-primary tdei-primary-button mt-3"
            href={returnTo}
            onClick={clearWorkspacesReturnTo}
          >
            Continue to TDEI Workspaces
          </a>
        )}
      </div>
    </div>
  );
}
