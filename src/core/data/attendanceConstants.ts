export interface FilterOption {
  value: string;
  label: string;
  color: string;
  icon: string;
}

export const USER_ROLES: FilterOption[] = [
  { value: "ADMIN", label: "Admin", color: "primary", icon: "shield-tick" },
  { value: "SUB_ADMIN", label: "Sub-Admin", color: "info", icon: "user-tick" },
  { value: "EMPLOYEE", label: "Employee", color: "success", icon: "profile-user" },
  { value: "MEMBER", label: "Member", color: "warning", icon: "people" },
];

export const RECORD_STATUS_OPTIONS: FilterOption[] = [
  { value: "PRESENT", label: "Present", color: "success", icon: "check-circle" },
  { value: "ABSENT", label: "Absent", color: "danger", icon: "cross-circle" },
  { value: "LATE", label: "Late", color: "warning", icon: "timer" },
  { value: "LEAVE", label: "Leave", color: "info", icon: "calendar" },
  { value: "PENDING", label: "Pending", color: "primary", icon: "time" },
];

export const APPROVAL_DECISION_OPTIONS: FilterOption[] = [
  { value: "PENDING", label: "Pending", color: "warning", icon: "time" },
  { value: "APPROVED", label: "Approved", color: "success", icon: "check-circle" },
  { value: "REJECTED", label: "Rejected", color: "danger", icon: "cross-circle" },
];

export const ENTITY_STATUS_OPTIONS: FilterOption[] = [
  { value: "ACTIVE", label: "Active", color: "success", icon: "check-circle" },
  { value: "INACTIVE", label: "Inactive", color: "danger", icon: "cross-circle" },
];

export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const HOLIDAY_SCOPES: FilterOption[] = [
  { value: "ORGANIZATION", label: "Organization", color: "info", icon: "home" },
  { value: "PLACE", label: "Place Specific", color: "primary", icon: "geolocation" },
];

export const getStatusBadgeClass = (status: string): string => {
  const val = (status || "").toUpperCase();
  if (["ACTIVE", "APPROVED", "PRESENT", "COMPLETED"].includes(val)) {
    return "badge-light-success";
  }
  if (["PENDING", "LATE", "SCHEDULED", "PAUSED"].includes(val)) {
    return "badge-light-warning";
  }
  if (["INACTIVE", "REJECTED", "ABSENT", "CANCELLED"].includes(val)) {
    return "badge-light-danger";
  }
  if (["LEAVE", "ORGANIZATION"].includes(val)) {
    return "badge-light-info";
  }
  return "badge-light-primary";
};

export const getRoleBadgeClass = (role: string): string => {
  const val = (role || "").toUpperCase();
  if (val === "ADMIN") return "badge-light-primary";
  if (val === "SUB_ADMIN") return "badge-light-info";
  if (val === "EMPLOYEE") return "badge-light-success";
  return "badge-light-warning";
};
