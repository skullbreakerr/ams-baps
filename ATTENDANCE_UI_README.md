# Attendance Management UI update

## What this archive contains
- Updated `src/views/Dashboard.vue` with attendance KPIs, place-level attendance, pending self-attendance approvals, and upcoming sessions.
- New attendance module screens:
  - People & Access
  - Places
  - Session Types
  - Schedule Rules
  - Holidays
  - Mark Attendance
  - Attendance Records
  - Approval Queue
  - Attendance Reports
- Shared `ModuleTablePage.vue` component for searchable, locally editable CRUD-style tables and CSV export.
- Updated router entries and sidebar navigation for the attendance system.
- English navigation labels added to the existing i18n messages.

## Important limitations
1. The uploaded archive contained the `src/` directory only. It did not include `package.json`, lockfile, `vite.config.*`, `tsconfig*`, or the public/index.html project root. Therefore this is a source overlay, not a complete standalone runnable project, and a full build could not be run against the supplied archive.
2. Screens currently use clearly illustrative in-memory sample data. Create/archive actions, approval buttons, attendance save, filters and CSV export are UI demonstrations; they do not persist to MySQL.
3. Vue/Flutter must call a backend API. Do not connect a browser directly to MySQL or expose DB credentials.
4. Existing starter authentication still uses the template's original API contract (`Token` header and legacy login/verify endpoints). It must be aligned with the Laravel Sanctum API before production login is enabled.
5. The UI routes inherit the starter's existing `auth` route middleware. Test through the project's current login flow or temporarily adjust auth only in local development.
6. Notifications are intentionally excluded.

## Apply the update
1. Back up your current project `src/` folder.
2. Extract this archive into the Laravel/Vue template project root, allowing the included `src/` folder to merge/replace.
3. Keep your existing root `package.json`, lockfile, Vite config, `tsconfig`, and public assets.
4. Run `npm install` only if your project dependencies are not already installed.
5. Run `npm run dev`.
6. Open the Attendance Management navigation group.

## UI routes
- `/dashboard`
- `/people`
- `/places`
- `/scheduling/sessions`
- `/scheduling/rules`
- `/scheduling/holidays`
- `/attendance/mark`
- `/attendance/records`
- `/attendance/approvals`
- `/reports/attendance`

## Recommended next integration step
Create a typed API client matching your final MySQL schema and Laravel API resources. Replace each page's local sample arrays with API responses, and replace local mutations with POST/PUT/PATCH requests. Keep role and place-scope authorization enforced by the backend.
