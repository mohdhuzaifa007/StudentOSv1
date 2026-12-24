# How StudentOS works

## First visit

The [entry point](../src/main.tsx) mounts React. The [record store](../src/services/store.ts) reads the saved workspace or starts with an empty workspace in memory. The first edit saves it in this browser. Earlier installations hide the original examples while preserving edited records and their dependencies. No user account or API key is needed.

## Records and files

The app stores records by ID in local storage. Workspace and subject IDs connect classes, exams, notes and tasks. Each edit receives a timestamp. When another tab changes a record, the newer version wins. Deletions leave a marker so an older tab cannot restore a removed item by mistake.

IndexedDB stores attachments separately. JSON export includes records and preferences only. Clearing site data removes the local workspace. Anyone using the same browser profile can access it.

## Academic calculations

[Academic logic](../src/utils/model.ts) computes attendance and credit-weighted projections. A replacement removes the earlier grade points and their credits before adding the new attempt. Simulator inputs belong to the simulator screen and never update the student's recorded marks.

[Semester transitions](../src/utils/semesters.ts) keep archived work separate from the current term. Carried tasks get new IDs. Personal goals and other programmes stay independent.

## Verification

The [tests](../tests/) cover target boundaries, replacement grades, timetable overlaps, data reconciliation, sample cleanup and semester rollover. To check the interface manually, change a projected grade, return to the subject, and verify its real grade stayed the same. Add a task, reload the page and check it persists.
