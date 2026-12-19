# BAPS Attendance Management System — User & Product Help Guide

Welcome to the **BAPS Attendance Management System (AMS)**. This guide explains every feature, screen, and workflow by user role so administrators, coordinators, staff, and members can use the application effectively.

---

## 1. Getting Started

### Signing In (`/sign-in`)
1. Open the login page and enter either your **Email address** or **Mobile Phone number**, along with your password.
2. Click **Sign In**.
3. After signing in, the system automatically takes you to your **Role-Wise Dashboard** (`/dashboard`).

### Setting Up Your Password (Activation & Reset Links)
- When an Administrator creates your account and sends a **Welcome Activation** or **Password Reset** email, open the single-use link in that email (`/reset-password`).
- Links are valid for **60 minutes** and work **once**.
- Enter a password of at least **8 characters**, confirm it, and save. You can then sign in normally.

### Temporary Password Notice
- If an Administrator sets a temporary password for your account, a **Password Update Required** banner appears at the top of your Dashboard.
- Click **Change Password** to set your private password.

### Top Bar Controls
- **Quick Search (Magnifier Icon)**: Jump quickly to pages you are permitted to view (plus People, Places, and Sessions for Admin/Sub-Admin).
- **Theme Switcher**: Toggle between Light, Dark, and System display modes.
- **Account Menu**: View your role and sign out cleanly.

---

## 2. Roles & Access Permissions

Access across navigation menus, screens, and backend APIs is strictly enforced by role:

| Feature / Module | Admin (`ADMIN`) | Sub-Admin (`SUB_ADMIN`) | Employee (`EMPLOYEE`) | Member (`MEMBER`) |
| :--- | :---: | :---: | :---: | :---: |
| **Dashboard** | Full Org Overview | Scoped Place Overview | Personal Analytics & Clock-In | Personal Analytics & Clock-In |
| **Attendance -> Attendance Records** | Full (All Places) | Scoped Places (Manage) | Own Records Only (Read-Only) | Own Records Only (Read-Only) |
| **Mark Attendance & Approval Queue** | Full | Assigned Places Only | Blocked | Blocked |
| **People & Access + Person Details** | Full | Assigned Places / Team | Blocked | Blocked |
| **Places & Scheduling** | Full | Assigned Places Only | Blocked | Blocked |
| **Attendance & Monthly Reports + CSV/XLSX** | Full | Assigned Places Only | Blocked | Blocked |
| **Security & Password Reset Tools** | Full | Blocked | Blocked | Blocked |
| **Communication & Reminder Center** | Full | Blocked | Blocked | Blocked |

> **Note:** Employees and Members only see **Dashboard** and **Attendance Management -> Attendance -> Attendance Records** in the navigation menu. Direct URL attempts to restricted modules redirect back to `/dashboard` and return `403 Forbidden` on the API.

---

## 3. Using Your Role-Wise Dashboard (`/dashboard`)

### A. Admin & Sub-Admin Dashboard
Displays a real-time organization or assigned-place snapshot:
- **KPI Cards**: Total Members across active places, Present/Late logs, Absent logs, and Pending Approvals requiring review.
- **Place-wise Attendance**: Completion progress bars for each active Centre or Branch.
- **Approval Queue Preview**: Quick look at the newest pending self clock-in requests with a direct **Review requests** button.
- **Active Sessions**: Overview of active classes, schedules, durations, and expected participants.

### B. Employee & Member Personal Analytics Dashboard
Displays your personal attendance history, timing habits, and self clock-in panel:
1. **Session Summary KPIs**:
   - **Sessions Attended**: Total sessions marked `PRESENT` or `LATE`.
   - **Sessions Missed**: Total sessions marked `ABSENT`, `REJECTED`, or past scheduled sessions that ended unmarked.
   - **Attendance Rate**: Percentage of attended sessions out of evaluated sessions.
   - **Pending / Leave**: Self clock-ins awaiting review and approved leave sessions.
2. **Clock-In Timing Ratios**:
   - Breaks down all attended sessions by how early or late you clocked in compared to the scheduled start time:
     - **Clocked In Early**: More than **5 minutes before** session start.
     - **Clocked In On Time**: Within **±5 minutes** of session start.
     - **Clocked In Late**: More than **5 minutes after** session start (or manually marked `LATE`).
   - Example: Across 4 attended sessions (1 early, 1 on time, 2 late), your dashboard displays **25% Early**, **25% On Time**, and **50% Late**.
3. **Active Session Self Clock-In**:
   - Shows your next/current session and whether the **15-minute grace window** (15 minutes before start through 15 minutes after session end, in the place's local timezone) is currently **Open**.
   - Click **Clock In Now** (with an optional note) to submit your request for Sub-Admin/Admin approval.
4. **Recent Sessions & Clock-In Timing**:
   - Lists recent evaluated sessions with scheduled times, actual clock-in time, timing classification (`EARLY`, `ON_TIME`, `LATE`, `MISSED`), and final status.

---

## 4. Attendance Operations (Admin & Sub-Admin)

### Marking Attendance Manually (`/attendance/mark`)
1. Open **Attendance Management -> Attendance -> Mark Attendance**.
2. Select **Place**, **Session**, and **Date**.
3. Enrolled participants load automatically for that date.
4. Choose each person's status (`PRESENT`, `ABSENT`, `LATE`, or `LEAVE`), adjust check-in time or remarks if needed, and save.
5. Manual entries are finalized immediately without needing separate approval.

### Reviewing Self Clock-In Approvals (`/attendance/approvals`)
When a Member or eligible Employee taps **Clock In Now**, a `PENDING` request enters the Approval Queue:
- **Official Clock-In Timestamp Rule**: While `PENDING`, official `clock_in_at` remains blank and attendance is not counted yet.
- **Approve**: Clicking **Approve** atomically marks the session `PRESENT` (or requested status), sets `approved_at = clock_in_at` to the approval timestamp, logs the audit trail, and emails the member.
- **Reject**: Clicking **Reject** opens the review modal where a **Reviewer Reason is mandatory**. Rejected submissions leave `clock_in_at` blank and **disable self-resubmission** for that occurrence (if a correction is needed, staff can mark attendance manually).

### Viewing Attendance Records (`/attendance/records`)
- **Admin / Sub-Admin**: Filter by Date Range, Place, Session, Status, Entry Mode (`All`, `Today`, `Self Submitted`), edit or delete records, and export CSV.
- **Employee / Member**: View your own attendance logs in read-only mode, filter by Status/Date Range, or search by session/place.

---

## 5. People, Details, Places & Scheduling (Admin & Sub-Admin)

### People & Access Directory (`/people`)
- Click **Add Person / Access** to create an `ADMIN`, `SUB_ADMIN`, `EMPLOYEE`, or `MEMBER`.
- Fill in identifiers (`User ID`, optional `Member Code` or `Employee Code`, `Joining Date`), contact details (`Email` and/or `Phone`), reporting manager, and place assignments.
- Toggle **Send Welcome Activation Email** (Admin) to automatically email a single-use password setup link on creation.

### Person Details View (`/people/:id/...`)
Click any user's ID, name, or the eye icon in People & Access to open their tabbed profile:
1. **Overview**: Identity & Contact card (with one-click Copy buttons), Role & Hierarchy card, Attendance Summary card, and Governance Remarks.
2. **Places & Sessions**: Active place assignments (including approval authority), enrolled class sessions, and recent attendance history with submitted vs official clock-in timestamps.
3. **Monthly Report**: Month-by-month breakdown for that individual person with **Export CSV** and **Export XLSX** buttons.
4. **Security & Lifecycle** *(Admin only)*:
   - **Send Password Reset Link** (emails a 60-minute single-use link and optionally revokes active sessions).
   - **Send Welcome Activation Email**.
   - **Set Temporary Password** (immediately sets a password, forces password change at next sign-in, and revokes old tokens without ever emailing or logging the plaintext password).

### Places & Scheduling (`/places`, `/scheduling/...`)
- **Places (`/places`)**: Configure Centres/Branches, city, local timezone (default `Asia/Kolkata`), capacity, halls/rooms, and assigned managers.
- **Sessions (`/scheduling/sessions`)**: Define recurring or special sessions, duration, self check-in eligibility, and participant groups.
- **Schedule Rules (`/scheduling/rules`)**: Set weekly weekday time slots (`start_time`, `end_time`, `grace_minutes`) and auto-generate future session occurrences.
- **Holidays (`/scheduling/holidays`)**: Add Organization-wide or Place-specific holidays with **Skip Sessions** enabled so holiday dates are automatically excluded from attendance evaluation and monthly schedules.

---

## 6. Monthly Member Reports & Exports (`/reports/members-monthly`)

1. Filter by **Month**, **Place**, **Class Session**, **Member**, or **Result Status**.
2. Every status remains clearly separated:
   - `PRESENT`: Attended on schedule.
   - `LATE`: Attended, counted in attended total, and tracked separately.
   - `ABSENT`: Explicitly marked absent.
   - `LEAVE`: Approved leave (excluded from the denominator when calculating Attendance %).
   - `PENDING` / `REJECTED`: Self clock-in awaiting or declined approval.
   - `NOT MARKED`: Scheduled occurrence with no record entered yet (never automatically converted to `ABSENT`).
3. **Attendance Percentage Formula**:
   $$\text{Attendance \%} = \frac{\text{Present} + \text{Late}}{\text{Total Scheduled} - \text{Approved Leave}} \times 100$$
4. Click **Export CSV** or **Export XLSX** to download the full monthly detail sheet. Every export is recorded in `audit_logs`.

---

## 7. Admin Communication & Reminder Center (`/admin/communication`)

Accessible exclusively to **Admin** users (`SUB_ADMIN`, `EMPLOYEE`, and `MEMBER` receive `403`):

### Sender Email Configuration
- Enter only your **Mail From (Sender Email)**, **Mail Password / App Password**, **Sender Display Name**, and **Email Delivery Active/Paused** switch.
- SMTP host, port, and TLS/SSL encryption are detected automatically from the sender's email domain (for example, `@gmail.com` configures `smtp.gmail.com:587` TLS automatically).
- For Gmail accounts with 2-Step Verification enabled, use a **16-character Google App Password** rather than your regular Google login password.
- Passwords are encrypted at rest and always masked (`********`) in the interface and API responses.

### Upcoming Session Reminder Rules
- Built-in rules support **24 hours (`1440` minutes)** and **1 hour (`60` minutes)** before session start, plus custom lead-minute rules.
- Scheduled reminders run automatically every 15 minutes (`app:send-session-reminders`), or you can click **Dispatch Upcoming Reminders Now** manually.
- Deduplication prevents sending the same reminder twice for the same member, occurrence, and lead rule.

### Email Templates, Test Email & Delivery Logs
- Customize subjects and HTML bodies for **Welcome & Account Setup**, **Password Setup / Reset Link**, **Upcoming Session Reminder**, and **Self Clock-In Approval Outcome** (using `{{variable}}` placeholders).
- Use **Send Test Email** to verify sender credentials immediately; any delivery error appears directly in the notification and **Email Outbox Delivery Logs** (`SENT` / `FAILED`).

---

## 8. Frequently Asked Questions & Troubleshooting

- **Why is my "Clock In Now" button disabled on the Dashboard?**
  Self clock-in is only open from **15 minutes before session start until 15 minutes after session end** (in the place's timezone), on non-holiday scheduled occurrences where self check-in is enabled. Once you submit once, duplicate requests or resubmissions after rejection are blocked (`409 Conflict`).
- **What if my self clock-in was rejected by mistake?**
  Self-resubmission is disabled after rejection. Ask your Sub-Admin or Admin to update your record manually under **Mark Attendance** or **Attendance Records**.
- **Why did a Test Email fail with an authentication error?**
  If using Gmail, make sure you created and pasted a **Google App Password** into **Mail Password / App Password** in the Communication Center and clicked **Save Sender Settings** before testing.
- **What seeded demo accounts exist in local development?** *(Passwords come from `backend/.env` `BOOTSTRAP_ADMIN_PASSWORD` and `SEED_STAFF_PASSWORD`)*:
  - **Admin**: `dhruv@baps-attendance.org` (`Dhruv Patel`)
  - **Sub-Admin**: `riya@baps-attendance.org` (`Riya Shah`, Main Centre), `kavya@baps-attendance.org` (`Kavya Patel`, East Branch)
  - **Employee**: `aarav@baps-attendance.org` (`Aarav Mehta`, West Branch)
  - **Member**: `anaya@baps-attendance.org` (`Anaya Desai`, `MEM-001`), `vivaan@baps-attendance.org` (`Vivaan Shah`, `MEM-002`)
