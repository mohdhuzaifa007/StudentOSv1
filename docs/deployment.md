# Deploy the website from GitHub

Import the existing StudentOSv1 GitHub repository into Vercel. Choose the repository root and the **Other** framework preset. The [project configuration](../vercel.json) defines the following settings.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Install | `npm ci` |
| Build | `npm run check && npm test && npm run build` |
| Output | `dist` |
| Environment variables | None |

Only the static build is needed. Keep personal exports, local configuration and credentials out of commits. Use the same production hostname for routine use because browser storage is scoped to the origin.

After deployment, open the production URL in a fresh browser profile and verify that the dashboard is empty. Save a task, reload, and check that it appears only in the browser profile where it was created. To check offline support, close the tab after the first complete online load, reopen it and reload offline.
