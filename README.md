# TDEI-user-management-web

This repo holds the code for TDEI User Management front end application. The app is written in React
The app uses the APIs defined in https://github.com/TaskarCenterAtUW/TDEI-user-management-ts (backend application for user management)

## For local development

- Go to tdei-ui folder
- Do npm install
- Do npm start
- Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

## For production build

- Go to tdei-ui folder
- Do npm install
- Do npm run build
- This will builds the app for production to the `build` folder.

## Environment Variables

```shell
REACT_APP_URL = <User management backend URL>
REACT_APP_MAP_KEY = <Map API Key for mapbox>
REACT_APP_OSM_URL = <gateway URL for TDEI APIs>
REACT_APP_ADMIN_EMAIL = <Admin email>
REACT_APP_TDEI_WORKSPACE_URL = <TDEI Workspace URL>
# Optional: more Workspaces origins that /register?returnTo= may send users
# back to, comma separated (e.g. http://localhost:3000 for local Workspaces).
REACT_APP_WORKSPACES_RETURN_ORIGINS = <origin>,<origin>
```

### Sign-up from a Workspaces team invite

TDEI Workspaces sends a signed-out person who scanned a team invite QR to
`/register?code=<campaign code>&returnTo=<Workspaces /join link>`. The code
makes it a referral registration (no email verification; the account joins the
campaign's project group). Because `returnTo` is set, the campaign's
instructions page and redirect are skipped: the user goes straight back to the
Workspaces invite to sign in and click Join Team. If registration falls back to
email verification, Email Verification and Login offer "Continue to TDEI
Workspaces" (the link is remembered for 24 hours). Only
`REACT_APP_TDEI_WORKSPACE_URL`'s origin (and any listed above) is accepted.
