# StudentOS

**A semester planner for students balancing more than one degree.**

[**Open StudentOS**](https://studentosv1.vercel.app/) · [Run locally](#run-locally) · [Try the simulator](#try-the-simulator) · [Architecture](docs/architecture.md) · [Tests](tests/)

I started StudentOS while juggling two degrees. An exam for one programme could mean missing a class for the other. I wanted to know what that would do to my attendance before deciding how to plan the week.

![StudentOS dashboard showing a fictional semester with scheduled classes, tasks, attendance and exams](docs/images/dashboard.webp)

## Try the simulator

New visitors start with an empty planner. The screenshots illustrate a fictional semester. To try an attendance projection, use the following example.

1. Add a subject under **Subjects** with 18 classes attended out of 25.
2. Open **Simulator → Attendance** and enter **3** under **Classes to attend**. The projection moves from **72%** to **75%**.
3. Return to **Attendance**. The original record still shows **72%**.

Use **Simulator → Target** to work backwards from a target CGPA. Grades are credit-weighted, and an improvement attempt can replace an earlier grade.

## What you can manage

| Area | What it does |
| --- | --- |
| Today | Arrange widgets, review classes and check deadlines. |
| Workspaces | Keep programmes separate or combine their daily schedules. |
| Subjects | Connect attendance, tasks, exams, links and files to each subject. |
| Planner | Organise recurring tasks and goals, set reminders and export a calendar. |
| Insights | Review subject performance and save a printable semester report. |
| Semester history | Preserve completed work and carry selected items into the next term. |

<details>
<summary>See the phone layout</summary>

<img src="docs/images/mobile.webp" alt="Today dashboard on a phone" width="310" />
<img src="docs/images/target.webp" alt="Target CGPA simulator on a phone" width="310" />

</details>

## Run locally

Use Node.js 22.13 or later and npm. In a terminal, run the following commands.

```sh
git clone https://github.com/mohdhuzaifa007/StudentOSv1.git
cd StudentOSv1
npm ci
npm run dev
```

Open [127.0.0.1:5173](http://127.0.0.1:5173). To work in VS Code, open the folder containing `package.json`. The development server rebuilds source changes. Refresh the browser to see them.

| Command | Purpose |
| --- | --- |
| `npm run check` | Check TypeScript types. |
| `npm test` | Run the academic, semester and sample-data tests. |
| `npm run build` | Build the static website in `dist/`. |

## Make it yours

Choose **Set up semester** on desktop or **Set up** on mobile to personalise your workspace. You can also add your first task or subject directly. No account is required.

On **Today**, select the photo icon in the greeting banner. Choose a photo, adjust its position and select **Save**. Use **Restore default** and **Save** to bring back the moon landscape. The wallpaper stays in this browser and is excluded from JSON backups.

**Data stays in this browser.** This public edition has no cloud account or shared student database. Export a JSON backup from Settings before clearing browser storage or changing devices. Save attached files separately. Reminder checks run while the page is open. Grade projections are estimates and can differ from institutional rules.

## Inside the repository

| Path | Responsibility |
| --- | --- |
| [src/App.tsx](src/App.tsx) | Workspace navigation, editing and dashboard |
| [src/components](src/components/) | Reusable controls |
| [src/features](src/features/) | Academic simulator, semester insights and setup |
| [src/services](src/services/) | Browser storage, files and calendar export |
| [src/utils](src/utils/) | Academic calculations, scheduling and semester transitions |
| [src/styles](src/styles/) | Responsive layout, themes and print styles |
| [scripts](scripts/) | esbuild configuration and generated landscape illustration |
| [public](public/) | Icons, manifest and offline cache worker |
| [tests](tests/) | Automated domain tests |

[Deployment notes](docs/deployment.md) · [Third-party notices](THIRD_PARTY_NOTICES.txt)

## Credits and permissions

Product concept, workflows and testing by **Mohd Huzaifa**. Implementation developed with AI assistance.

This repository is shared for portfolio review. No general open-source licence is granted for the original project code. Please contact the repository owner before reusing or redistributing it. Third-party components retain their own licences.
