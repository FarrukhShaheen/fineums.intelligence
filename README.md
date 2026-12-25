See AUTOMATION.txt for the new reporting controls and deployment steps.

# University OS demonstration
Live demo [https://fineums.vercel.app/](https://fineums.vercel.app/) · Read START_HERE.txt for the Vercel build.

## Presenting the demo
Select a username, password or Sign in on any portal. Choose 10 accounts or 50 accounts to search teaching staff or students. Portal titles open the account menu with manual login for accounts added later. The 15 office logins use their role identifiers. The seeded logins use Demo-<username>-26! with student01–50 and teacher01–10. Use fictional information only. Anyone with the public link can use every demo role, including administration, and change shared records.

1. Open Chairman or Vice Chancellor for an overview. Select a department or report and change the semester. Use the report filters, CSV, Excel XML or Print / PDF. Select Save as PDF in the print dialogue.
2. In Fall 2026 open teacher06, take roll for a section and save a date in July–December. Open Student eligibility to review attendance and graded work. Sign out, select student01 and check the same subject. Refresh after someone else saves changes.
3. Open Head of Department and set eligibility rules for a subject or all subjects. Defaults are 80% attendance and 50% average graded assignments. These are informational. Missing scores may show Pending.
4. Under Dean review the submitted curriculum proposal. Approve it, then use Curriculum Office to implement it. Return to Head of Department to allocate the new offering.
5. Submit marks as Teacher, verify under Head of Department and publish in Examinations. The Student portal shows published results.
6. Open Registrar for applications and enrolment. Finance can generate missing challans and collect fees. HR prepares and approves payroll before Finance marks it paid. Student Affairs handles conduct cases.
7. Library, Campus Services, Procurement and Research have registers and forms in their sidebars. Some operational workflows are generic registers.

## Administration
Use Administration, Manage users, Create user. Link each student or teacher to an active identity. Use Edit to change access or set a new demo password. Seed buttons keep their original credentials, so manual login is necessary after a change. Backup downloads a data snapshot without password hashes. Reset demo under admin replaces all shared data and accounts with the initial fictional records. No automatic restore from downloads. Sessions last one hour.

## Build and deployment
The hosted version requires only a browser. For local development use Node.js 24, npm and Python 3 available as python. Run npm test, then npm run dev and visit http://127.0.0.1:3000/. No dependencies to install. local.cjs uses campus.sqlite. The original server.js supplies reusable business actions to build.py. Do not run it as the web entry point.
Run npm run build to bundle the client and server as dist/server/index.js. For Cloudflare Workers, create a D1 database, bind it as DB and deploy this ES module with a current compatibility date. For Sites, use the existing hosting manifest in its registered project or replace project_id with a new assigned ID. schema.sql is initialized at first login. model.js and domain.js generate the records. The hosted database uses a revision-checked JSON campus snapshot and a separate session table. Concurrent writers must refresh after a conflict. The local and hosted databases are separate.

## Scope
This is a shared demonstration, not a production SIS. It uses a single main programme and fixed 2026 terms. There is no production identity provider, normalized per-module SQL schema, scheduled notification service or live push. Seed credentials are public. Do not enter real passwords, student data or financial records. Automated checks use local SQLite and do not certify every UI action, export, mobile layout or concurrent hosted session. See TESTS.txt for the actual checks.
