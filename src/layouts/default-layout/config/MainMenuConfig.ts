import type { MenuItem } from "@/layouts/default-layout/config/types";

const MainMenuConfig: Array<MenuItem> = [
  {
    pages: [
      {
        heading: "dashboard",
        route: "/dashboard",
        keenthemesIcon: "element-11",
        bootstrapIcon: "bi-speedometer2",
      },
    ],
  },
  {
    heading: "attendanceManagement",
    route: "/attendance",
    pages: [
      {
        heading: "peopleAccess",
        route: "/people",
        keenthemesIcon: "profile-user",
        bootstrapIcon: "bi-people",
        roles: ["ADMIN", "SUB_ADMIN"],
      },
      {
        heading: "places",
        route: "/places",
        keenthemesIcon: "geolocation",
        bootstrapIcon: "bi-geo-alt",
        roles: ["ADMIN", "SUB_ADMIN"],
      },
      {
        sectionTitle: "scheduling",
        route: "/scheduling",
        keenthemesIcon: "calendar",
        bootstrapIcon: "bi-calendar-week",
        roles: ["ADMIN", "SUB_ADMIN"],
        sub: [
          { heading: "sessions", route: "/scheduling/sessions", roles: ["ADMIN", "SUB_ADMIN"] },
          { heading: "scheduleRules", route: "/scheduling/rules", roles: ["ADMIN", "SUB_ADMIN"] },
          { heading: "holidays", route: "/scheduling/holidays", roles: ["ADMIN", "SUB_ADMIN"] },
        ],
      },
      {
        sectionTitle: "attendance",
        route: "/attendance",
        keenthemesIcon: "calendar-tick",
        bootstrapIcon: "bi-clipboard-check",
        sub: [
          { heading: "markAttendance", route: "/attendance/mark", roles: ["ADMIN", "SUB_ADMIN"] },
          { heading: "attendanceRecords", route: "/attendance/records" },
          { heading: "approvalQueue", route: "/attendance/approvals", roles: ["ADMIN", "SUB_ADMIN"] },
        ],
      },
      {
        heading: "attendanceReports",
        route: "/reports/attendance",
        keenthemesIcon: "chart-simple",
        bootstrapIcon: "bi-bar-chart",
        roles: ["ADMIN", "SUB_ADMIN"],
      },
      {
        heading: "memberMonthlyReports",
        route: "/reports/members-monthly",
        keenthemesIcon: "calendar-8",
        bootstrapIcon: "bi-calendar2-check",
        roles: ["ADMIN", "SUB_ADMIN"],
      },
      {
        heading: "communicationCenter",
        route: "/admin/communication",
        keenthemesIcon: "sms",
        bootstrapIcon: "bi-envelope",
        roles: ["ADMIN"],
      },
    ],
  },
];

export default MainMenuConfig;
