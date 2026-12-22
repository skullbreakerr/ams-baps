import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { ElNotification } from "element-plus";
import ApiService from "@/core/services/ApiService";
import { useAuthStore } from "@/stores/auth";

export interface PaginationMeta {
  total: number;
  per_page: number;
  current_page: number;
  secondary_value: number | string;
}

export interface FetchQuery {
  perPage?: number;
  page?: number;
  startDate?: string;
  endDate?: string;
  filter?: string;
  type?: string;
  search?: string;
  sortOrder?: string;
  sortCol?: string;
  [key: string]: any;
}

export interface UserAssignmentRow {
  uuid?: string;
  place_id?: number;
  place_uuid: string;
  session_uuid: string;
  access_level: string;
  can_mark: boolean;
  remarks: string;
  is_new?: boolean;
}

export interface UserRecord {
  id?: number;
  uuid: string;
  id_syntax: string;
  member_code?: string;
  employee_code?: string;
  joining_date?: string;
  force_password_change?: boolean;
  password_changed_at?: string;
  account_created_by_name?: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  manager_uuid: string;
  manager: string;
  primary_place: string;
  self_attendance_allowed: boolean;
  access_type: "Staff" | "Member";
  status: string;
  address: string;
  remarks: string;
  created_at: string;
  updated_at: string;
  updated_by: string;
  assignments: UserAssignmentRow[];
  assigned_places?: Array<any>;
  enrolled_sessions?: Array<any>;
  attendance_summary?: {
    total_records: number;
    present: number;
    late: number;
    absent: number;
    leave: number;
    pending: number;
    attendance_percentage: string;
  };
  recent_records?: Array<any>;
}

export interface PlaceRoomRow {
  uuid?: string;
  room_name: string;
  capacity: number;
  coordinator_name: string;
  floor: string;
  status: string;
  remarks: string;
  is_new?: boolean;
}

export interface PlaceRecord {
  id?: number;
  uuid: string;
  id_syntax: string;
  name: string;
  place_type: "Main Centre" | "Sub Branch";
  city: string;
  state: string;
  manager: string;
  phone: string;
  email: string;
  members: number;
  is_active: boolean;
  status: string;
  address: string;
  remarks: string;
  created_at: string;
  updated_at: string;
  updated_by: string;
  rooms: PlaceRoomRow[];
}

export interface SessionGroupRow {
  uuid?: string;
  group_name: string;
  place_name: string;
  coordinator: string;
  target_count: number;
  status: string;
  remarks: string;
  is_new?: boolean;
}

export interface SessionRecord {
  id?: number;
  uuid: string;
  id_syntax: string;
  name: string;
  category: "Regular" | "Special Event";
  place: string;
  duration_minutes: number;
  duration: string;
  frequency: "Daily" | "Weekly" | "Weekend";
  schedule: string;
  participants: number;
  self_checkin_allowed: boolean;
  status: string;
  description: string;
  created_at: string;
  updated_at: string;
  updated_by: string;
  groups: SessionGroupRow[];
}

export function sessionAppliesToPlace(session: SessionRecord, placeName?: string): boolean {
  if (!placeName) return true;
  if ((session.place || "").toLowerCase() === placeName.toLowerCase()) return true;
  return Array.isArray(session.groups) && session.groups.some((g) => (g.place_name || "").toLowerCase() === placeName.toLowerCase());
}

export interface ScheduleSlotRow {
  uuid?: string;
  weekday: string;
  start_time: string;
  end_time: string;
  grace_minutes: number;
  room_name: string;
  remarks: string;
  is_new?: boolean;
}

export interface ScheduleRecord {
  id?: number;
  uuid: string;
  id_syntax: string;
  rule_name: string;
  session: string;
  place: string;
  recurrence_type: "Weekly" | "Custom";
  auto_generate: boolean;
  day: string;
  start: string;
  end: string;
  effective: string;
  effective_from: string;
  status: string;
  remarks: string;
  created_at: string;
  updated_at: string;
  updated_by: string;
  slots: ScheduleSlotRow[];
}

export interface HolidayPlaceRow {
  uuid?: string;
  place_name: string;
  notify_members: boolean;
  remarks: string;
  is_new?: boolean;
}

export interface HolidayRecord {
  id?: number;
  uuid: string;
  id_syntax: string;
  title: string;
  date: string;
  scope: "ORGANIZATION" | "PLACE";
  place: string;
  skip_sessions: boolean;
  createdBy: string;
  status: string;
  remarks: string;
  created_at: string;
  updated_at: string;
  updated_by: string;
  places: HolidayPlaceRow[];
}

export interface AttendanceRecordItem {
  id?: number;
  uuid: string;
  id_syntax: string;
  member: string;
  member_code: string;
  place: string;
  session: string;
  date: string;
  check_in_time: string;
  markedBy: string;
  entry_mode: "Manual" | "Self Submission";
  requires_approval: boolean;
  status: string;
  remarks: string;
  created_at: string;
  updated_at: string;
  updated_by: string;
  details: Array<{
    uuid?: string;
    member_name: string;
    member_code: string;
    status: string;
    check_in_time: string;
    remarks: string;
    is_new?: boolean;
  }>;
}

export interface ApprovalItem {
  id?: number;
  uuid: string;
  id_syntax: string;
  user_id?: number;
  member: string;
  member_code: string;
  place: string;
  session: string;
  date: string;
  requested: string;
  check_in_time: string;
  submitted_at?: string;
  approved_at?: string | null;
  reviewed_at?: string | null;
  clock_in_at?: string | null;
  remark: string;
  reviewer_notes: string;
  decision: "PENDING" | "APPROVED" | "REJECTED";
  reviewed_by: string;
  created_at: string;
  updated_at: string;
}

export interface MarkParticipantRow {
  uuid: string;
  user_id?: number;
  id_syntax: string;
  name: string;
  code: string;
  place: string;
  session: string;
  date: string;
  status: string;
  is_saved?: boolean;
  is_dirty?: boolean;
  check_in_time: string;
  remarks: string;
}

export interface ReportSummaryRow {
  uuid: string;
  name: string;
  category: "Place" | "Session" | "Member";
  place: string;
  scheduled: number;
  present: number;
  absent: number;
  late: number;
  leave: number;
  rate_num: number;
  rate: string;
  date: string;
}

export interface DashboardSummary {
  total_members: number;
  places_count: number;
  present_logs: number;
  absent_logs: number;
  total_logs: number;
  pending_approvals_count: number;
  pending_approvals: Array<{
    uuid: string;
    member: string;
    session: string;
    place: string;
    decision: string;
  }>;
  place_breakdown: Array<{
    name: string;
    scheduled: number;
    present: number;
    rate_num: number;
    rate: string;
  }>;
  active_sessions: Array<{
    uuid: string;
    id_syntax: string;
    name: string;
    place: string;
    schedule: string;
    duration: string;
    participants: number;
    status: string;
  }>;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
) {
  const csv = [headers, ...rows]
    .map((line) =>
      line.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function extractApiError(err: any, fallback = "Operation failed"): string {
  const msg = err?.response?.data?.message;
  const errors = err?.response?.data?.errors;
  if (errors && typeof errors === "object") {
    const first = Object.values(errors).flat()[0];
    if (typeof first === "string") return first;
  }
  return msg || err?.message || fallback;
}

export const useAttendanceStore = defineStore("attendanceStore", () => {
  const loading = ref(false);
  const isLoading = computed(() => loading.value);

  // Reference lists for modal dropdowns & global search
  const allUsers = ref<UserRecord[]>([]);
  const allPlaces = ref<PlaceRecord[]>([]);
  const allSessions = ref<SessionRecord[]>([]);
  const allSchedules = ref<ScheduleRecord[]>([]);
  const allHolidays = ref<HolidayRecord[]>([]);
  const allRecords = ref<AttendanceRecordItem[]>([]);
  const allApprovals = ref<ApprovalItem[]>([]);
  const allMarkParticipants = ref<MarkParticipantRow[]>([]);
  const allReports = ref<ReportSummaryRow[]>([]);

  const dashboardData = ref<DashboardSummary>({
    total_members: 0,
    places_count: 0,
    present_logs: 0,
    absent_logs: 0,
    total_logs: 0,
    pending_approvals_count: 0,
    pending_approvals: [],
    place_breakdown: [],
    active_sessions: [],
  });

  // Paginated view lists + metas
  const usersData = ref<UserRecord[]>([]);
  const usersMeta = ref<PaginationMeta>({ total: 0, per_page: 10, current_page: 1, secondary_value: 0 });

  const placesData = ref<PlaceRecord[]>([]);
  const placesMeta = ref<PaginationMeta>({ total: 0, per_page: 10, current_page: 1, secondary_value: 0 });

  const sessionsData = ref<SessionRecord[]>([]);
  const sessionsMeta = ref<PaginationMeta>({ total: 0, per_page: 10, current_page: 1, secondary_value: 0 });

  const schedulesData = ref<ScheduleRecord[]>([]);
  const schedulesMeta = ref<PaginationMeta>({ total: 0, per_page: 10, current_page: 1, secondary_value: 0 });

  const holidaysData = ref<HolidayRecord[]>([]);
  const holidaysMeta = ref<PaginationMeta>({ total: 0, per_page: 10, current_page: 1, secondary_value: 0 });

  const recordsData = ref<AttendanceRecordItem[]>([]);
  const recordsMeta = ref<PaginationMeta>({ total: 0, per_page: 10, current_page: 1, secondary_value: "0%" });

  const approvalsData = ref<ApprovalItem[]>([]);
  const approvalsMeta = ref<PaginationMeta>({ total: 0, per_page: 10, current_page: 1, secondary_value: 0 });

  const reportsData = ref<ReportSummaryRow[]>([]);
  const reportsMeta = ref<PaginationMeta>({ total: 0, per_page: 10, current_page: 1, secondary_value: "0%" });

  // Getters
  const getUsersList = computed(() => usersData.value);
  const getAllUsers = computed(() => allUsers.value);
  const getManagersList = computed(() =>
    allUsers.value.filter((u) => ["ADMIN", "SUB_ADMIN", "EMPLOYEE"].includes(u.role))
  );
  const getPlacesList = computed(() => placesData.value);
  const getAllPlaces = computed(() => allPlaces.value);
  const getSessionsList = computed(() => sessionsData.value);
  const getAllSessions = computed(() => allSessions.value);
  const getSchedulesList = computed(() => schedulesData.value);
  const getHolidaysList = computed(() => holidaysData.value);
  const getRecordsList = computed(() => recordsData.value);
  const getApprovalsList = computed(() => approvalsData.value);
  const getReportsList = computed(() => reportsData.value);

  async function ensureReferenceOptions() {
    try {
      const authStore = useAuthStore();
      if (!["ADMIN", "SUB_ADMIN"].includes(authStore.user?.role || "")) {
        return;
      }
      const promises: Promise<any>[] = [];
      if (allPlaces.value.length === 0) {
        promises.push(
          ApiService.query("places", { perPage: 100 }).then(({ data }) => {
            allPlaces.value = data?.data || [];
          })
        );
      }
      if (allSessions.value.length === 0) {
        promises.push(
          ApiService.query("class-sessions", { perPage: 100 }).then(({ data }) => {
            allSessions.value = data?.data || [];
          })
        );
      }
      if (allUsers.value.length === 0) {
        promises.push(
          ApiService.query("users", { perPage: 100 }).then(({ data }) => {
            allUsers.value = data?.data || [];
          })
        );
      }
      if (promises.length > 0) {
        await Promise.allSettled(promises);
      }
    } catch {
      // Non-blocking reference preload
    }
  }

  // ==================== FETCH METHODS ====================
  async function fetchDashboard() {
    loading.value = true;
    try {
      const { data } = await ApiService.get("reports/attendance/dashboard");
      if (data?.success && data?.data) {
        dashboardData.value = data.data;
      }
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to load dashboard") });
    } finally {
      loading.value = false;
    }
  }

  async function fetchUsers(query: FetchQuery) {
    loading.value = true;
    try {
      await ensureReferenceOptions();
      const { data } = await ApiService.query("users", query);
      usersData.value = data?.data || [];
      if (data?.meta) usersMeta.value = data.meta;
      if (!query.search && !query.filter && !query.type) {
        allUsers.value = usersData.value;
      }
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to load users") });
    } finally {
      loading.value = false;
    }
  }

  async function fetchPlaces(query: FetchQuery) {
    loading.value = true;
    try {
      await ensureReferenceOptions();
      const { data } = await ApiService.query("places", query);
      placesData.value = data?.data || [];
      if (data?.meta) placesMeta.value = data.meta;
      if (!query.search && !query.filter && !query.type) {
        allPlaces.value = placesData.value;
      }
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to load places") });
    } finally {
      loading.value = false;
    }
  }

  async function fetchSessions(query: FetchQuery) {
    loading.value = true;
    try {
      await ensureReferenceOptions();
      const { data } = await ApiService.query("class-sessions", query);
      sessionsData.value = data?.data || [];
      if (data?.meta) sessionsMeta.value = data.meta;
      if (!query.search && !query.filter && !query.type) {
        allSessions.value = sessionsData.value;
      }
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to load sessions") });
    } finally {
      loading.value = false;
    }
  }

  async function fetchSchedules(query: FetchQuery) {
    loading.value = true;
    try {
      await ensureReferenceOptions();
      const { data } = await ApiService.query("schedule-rules", query);
      schedulesData.value = data?.data || [];
      allSchedules.value = schedulesData.value;
      if (data?.meta) schedulesMeta.value = data.meta;
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to load schedules") });
    } finally {
      loading.value = false;
    }
  }

  async function fetchHolidays(query: FetchQuery) {
    loading.value = true;
    try {
      await ensureReferenceOptions();
      const { data } = await ApiService.query("holidays", query);
      holidaysData.value = data?.data || [];
      allHolidays.value = holidaysData.value;
      if (data?.meta) holidaysMeta.value = data.meta;
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to load holidays") });
    } finally {
      loading.value = false;
    }
  }

  async function fetchRecords(query: FetchQuery) {
    loading.value = true;
    try {
      await ensureReferenceOptions();
      const { data } = await ApiService.query("attendance", query);
      recordsData.value = data?.data || [];
      allRecords.value = recordsData.value;
      if (data?.meta) recordsMeta.value = data.meta;
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to load attendance records") });
    } finally {
      loading.value = false;
    }
  }

  async function fetchApprovals(query: FetchQuery) {
    loading.value = true;
    try {
      await ensureReferenceOptions();
      const { data } = await ApiService.query("attendance/approvals", query);
      approvalsData.value = data?.data || [];
      allApprovals.value = approvalsData.value;
      if (data?.meta) approvalsMeta.value = data.meta;
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to load approvals") });
    } finally {
      loading.value = false;
    }
  }

  async function fetchReports(query: FetchQuery) {
    loading.value = true;
    try {
      await ensureReferenceOptions();
      const { data } = await ApiService.query("reports/attendance/daily", query);
      reportsData.value = data?.data || [];
      allReports.value = reportsData.value;
      if (data?.meta) reportsMeta.value = data.meta;
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to load reports") });
    } finally {
      loading.value = false;
    }
  }

  const markSessionMeta = ref<{
    session_start_time?: string | null;
    grace_minutes?: number;
    late_after?: string | null;
    place_timezone?: string;
  }>({});

  async function fetchMarkParticipants(place: string, session: string, date: string) {
    loading.value = true;
    try {
      await ensureReferenceOptions();
      const { data } = await ApiService.query("attendance/mark-participants", { place, session, date });
      allMarkParticipants.value = data?.data || [];
      markSessionMeta.value = data?.meta || {};
      return allMarkParticipants.value;
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to load participants") });
      return [];
    } finally {
      loading.value = false;
    }
  }

  async function createQuickMember(payload: {
    name: string;
    email?: string;
    phone?: string;
    primary_place: string;
    session_name: string;
    manager_id?: number | null;
    effective_from?: string;
  }): Promise<UserRecord | null> {
    loading.value = true;
    try {
      const body = {
        name: payload.name,
        email: payload.email || null,
        phone: payload.phone || null,
        role: "MEMBER",
        access_type: "Member",
        self_attendance_allowed: true,
        status: "ACTIVE",
        primary_place: payload.primary_place,
        session_name: payload.session_name,
        effective_from: payload.effective_from || null,
        manager_id: payload.manager_id || null,
        assignments: [
          {
            place_uuid: payload.primary_place,
            session_uuid: payload.session_name,
            access_level: "Member",
            can_mark: false,
            remarks: "Added during attendance marking",
          },
        ],
      };
      const { data } = await ApiService.post("users", body);
      if (data?.success && data?.data) {
        const created = data.data as UserRecord;
        allUsers.value = [...allUsers.value, created];
        ElNotification.success({
          title: "Member Added",
          message: `${created.name} added to ${payload.primary_place} · ${payload.session_name}.`,
        });
        return created;
      }
      return null;
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to add member") });
      return null;
    } finally {
      loading.value = false;
    }
  }

  // ==================== MUTATIONS ====================
  async function addUser(
    payload: { formData: any; rows: UserAssignmentRow[] },
    closeModal: () => void,
    emit: (event: "submit") => void,
    modalLoading: { value: boolean }
  ) {
    modalLoading.value = true;
    try {
      const f = payload.formData;
      const body = {
        ...f,
        manager_id: f.manager_uuid ? Number(f.manager_uuid) : null,
        assignments: payload.rows,
      };
      const { data } = await ApiService.post("users", body);
      allUsers.value = [];
      ElNotification.success({ title: "Success", message: data?.message || "User created successfully." });
      closeModal();
      emit("submit");
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to create user") });
    } finally {
      modalLoading.value = false;
    }
  }

  async function updateUser(
    payload: { recordId: string; formData: any; rows: UserAssignmentRow[] },
    closeModal: () => void,
    emit: (event: "submit") => void,
    modalLoading: { value: boolean }
  ) {
    modalLoading.value = true;
    try {
      const f = payload.formData;
      const body = {
        ...f,
        manager_id: f.manager_uuid ? Number(f.manager_uuid) : null,
        assignments: payload.rows,
      };
      const { data } = await ApiService.update("users", payload.recordId, body);
      allUsers.value = [];
      ElNotification.success({ title: "Updated", message: data?.message || "User updated successfully." });
      closeModal();
      emit("submit");
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to update user") });
    } finally {
      modalLoading.value = false;
    }
  }

  async function deleteUser(uuid: string) {
    try {
      await ApiService.delete(`users/${uuid}`);
      allUsers.value = [];
      ElNotification.success({ title: "Deactivated", message: "User deactivated successfully." });
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to deactivate user") });
    }
  }

  async function toggleUserStatus(uuid: string, newStatus: string) {
    const existing = usersData.value.find((u) => u.uuid === uuid);
    if (!existing) return;
    try {
      await ApiService.update("users", uuid, {
        ...existing,
        manager_id: existing.manager_uuid ? Number(existing.manager_uuid) : null,
        status: newStatus,
      });
      ElNotification.success({ title: "Status Updated", message: `${existing.name} marked as ${newStatus}.` });
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to update status") });
    }
  }

  async function addPlace(
    payload: { formData: any; rows: PlaceRoomRow[] },
    closeModal: () => void,
    emit: (event: "submit") => void,
    modalLoading: { value: boolean }
  ) {
    modalLoading.value = true;
    try {
      const { data } = await ApiService.post("places", { ...payload.formData, rooms: payload.rows });
      allPlaces.value = [];
      ElNotification.success({ title: "Success", message: data?.message || "Place created successfully." });
      closeModal();
      emit("submit");
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to create place") });
    } finally {
      modalLoading.value = false;
    }
  }

  async function updatePlace(
    payload: { recordId: string; formData: any; rows: PlaceRoomRow[] },
    closeModal: () => void,
    emit: (event: "submit") => void,
    modalLoading: { value: boolean }
  ) {
    modalLoading.value = true;
    try {
      const { data } = await ApiService.update("places", payload.recordId, { ...payload.formData, rooms: payload.rows });
      allPlaces.value = [];
      ElNotification.success({ title: "Updated", message: data?.message || "Place updated successfully." });
      closeModal();
      emit("submit");
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to update place") });
    } finally {
      modalLoading.value = false;
    }
  }

  async function deletePlace(uuid: string) {
    try {
      await ApiService.delete(`places/${uuid}`);
      allPlaces.value = [];
      ElNotification.success({ title: "Archived", message: "Place archived successfully." });
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to archive place") });
    }
  }

  async function addSession(
    payload: { formData: any; rows: SessionGroupRow[] },
    closeModal: () => void,
    emit: (event: "submit") => void,
    modalLoading: { value: boolean }
  ) {
    modalLoading.value = true;
    try {
      const { data } = await ApiService.post("class-sessions", { ...payload.formData, groups: payload.rows });
      allSessions.value = [];
      ElNotification.success({ title: "Success", message: data?.message || "Session created successfully." });
      closeModal();
      emit("submit");
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to create session") });
    } finally {
      modalLoading.value = false;
    }
  }

  async function updateSession(
    payload: { recordId: string; formData: any; rows: SessionGroupRow[] },
    closeModal: () => void,
    emit: (event: "submit") => void,
    modalLoading: { value: boolean }
  ) {
    modalLoading.value = true;
    try {
      const { data } = await ApiService.update("class-sessions", payload.recordId, {
        ...payload.formData,
        groups: payload.rows,
      });
      allSessions.value = [];
      ElNotification.success({ title: "Updated", message: data?.message || "Session updated successfully." });
      closeModal();
      emit("submit");
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to update session") });
    } finally {
      modalLoading.value = false;
    }
  }

  async function deleteSession(uuid: string) {
    try {
      await ApiService.delete(`class-sessions/${uuid}`);
      allSessions.value = [];
      ElNotification.success({ title: "Archived", message: "Session archived successfully." });
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to delete session") });
    }
  }

  async function addSchedule(
    payload: { formData: any; rows: ScheduleSlotRow[] },
    closeModal: () => void,
    emit: (event: "submit") => void,
    modalLoading: { value: boolean }
  ) {
    modalLoading.value = true;
    try {
      const { data } = await ApiService.post("schedule-rules", { ...payload.formData, slots: payload.rows });
      ElNotification.success({ title: "Success", message: data?.message || "Schedule rule created." });
      closeModal();
      emit("submit");
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to create schedule rule") });
    } finally {
      modalLoading.value = false;
    }
  }

  async function updateSchedule(
    payload: { recordId: string; formData: any; rows: ScheduleSlotRow[] },
    closeModal: () => void,
    emit: (event: "submit") => void,
    modalLoading: { value: boolean }
  ) {
    modalLoading.value = true;
    try {
      const { data } = await ApiService.update("schedule-rules", payload.recordId, {
        ...payload.formData,
        slots: payload.rows,
      });
      ElNotification.success({ title: "Updated", message: data?.message || "Schedule rule updated." });
      closeModal();
      emit("submit");
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to update schedule rule") });
    } finally {
      modalLoading.value = false;
    }
  }

  async function deleteSchedule(uuid: string) {
    try {
      await ApiService.delete(`schedule-rules/${uuid}`);
      ElNotification.success({ title: "Paused", message: "Schedule rule paused." });
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to pause schedule rule") });
    }
  }

  async function addHoliday(
    payload: { formData: any; rows: HolidayPlaceRow[] },
    closeModal: () => void,
    emit: (event: "submit") => void,
    modalLoading: { value: boolean }
  ) {
    modalLoading.value = true;
    try {
      const { data } = await ApiService.post("holidays", { ...payload.formData, places: payload.rows });
      ElNotification.success({ title: "Success", message: data?.message || "Holiday created." });
      closeModal();
      emit("submit");
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to create holiday") });
    } finally {
      modalLoading.value = false;
    }
  }

  async function updateHoliday(
    payload: { recordId: string; formData: any; rows: HolidayPlaceRow[] },
    closeModal: () => void,
    emit: (event: "submit") => void,
    modalLoading: { value: boolean }
  ) {
    modalLoading.value = true;
    try {
      const { data } = await ApiService.update("holidays", payload.recordId, {
        ...payload.formData,
        places: payload.rows,
      });
      ElNotification.success({ title: "Updated", message: data?.message || "Holiday updated." });
      closeModal();
      emit("submit");
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to update holiday") });
    } finally {
      modalLoading.value = false;
    }
  }

  async function deleteHoliday(uuid: string) {
    try {
      await ApiService.delete(`holidays/${uuid}`);
      ElNotification.success({ title: "Deleted", message: "Holiday removed." });
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to remove holiday") });
    }
  }

  async function addRecord(
    payload: { formData: any; rows: any[] },
    closeModal: () => void,
    emit: (event: "submit") => void,
    modalLoading: { value: boolean }
  ) {
    modalLoading.value = true;
    try {
      const f = payload.formData;
      if (f.entry_mode === "Self Submission") {
        const first = payload.rows[0] || {};
        const { data } = await ApiService.post("attendance/self-submit", {
          place: f.place,
          session: f.session,
          date: f.date,
          requested_status: first.status || "PRESENT",
          check_in_time: first.check_in_time || null,
          remark: first.remarks || f.remarks || "",
        });
        ElNotification.success({ title: "Submitted", message: data?.message || "Self-attendance submitted for approval." });
      } else {
        const { data } = await ApiService.post("attendance/manual", {
          place: f.place,
          session: f.session,
          date: f.date,
          entries: payload.rows,
        });
        ElNotification.success({ title: "Saved", message: data?.message || "Attendance saved." });
      }
      closeModal();
      emit("submit");
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to save attendance") });
    } finally {
      modalLoading.value = false;
    }
  }

  async function updateRecord(
    payload: { recordId: string; formData: any; rows: any[] },
    closeModal: () => void,
    emit: (event: "submit") => void,
    modalLoading: { value: boolean }
  ) {
    modalLoading.value = true;
    try {
      const primary = payload.rows[0] || {};
      const { data } = await ApiService.update("attendance", payload.recordId, {
        status: primary.status || payload.formData.status,
        check_in_time: primary.check_in_time || null,
        remarks: primary.remarks || payload.formData.remarks || "",
      });
      ElNotification.success({ title: "Updated", message: data?.message || "Attendance record updated." });
      closeModal();
      emit("submit");
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to update attendance record") });
    } finally {
      modalLoading.value = false;
    }
  }

  async function deleteRecord(_uuid: string) {
    ElNotification.warning({
      title: "Protected Audit Record",
      message: "Attendance records are immutable and cannot be hard-deleted. Use Edit to correct status with audit history.",
    });
  }

  async function updateRecordStatus(uuid: string, status: string) {
    try {
      await ApiService.update("attendance", uuid, { status });
      ElNotification.success({ title: "Status Updated", message: `Attendance status updated to ${status}.` });
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to update attendance status") });
    }
  }

  async function decideApproval(
    uuid: string,
    decision: "APPROVED" | "REJECTED",
    reviewerNotes = ""
  ) {
    try {
      const action = decision === "APPROVED" ? "approve" : "reject";
      const { data } = await ApiService.post(`attendance/approvals/${uuid}/${action}`, {
        reviewer_notes: reviewerNotes,
      });
      ElNotification.success({
        title: `Request ${decision}`,
        message: data?.message || `Request ${decision.toLowerCase()}.`,
      });
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to process approval") });
    }
  }

  async function saveMarkAttendance(
    place: string,
    session: string,
    date: string,
    rows: MarkParticipantRow[]
  ): Promise<boolean> {
    loading.value = true;
    try {
      const entries = rows.map((r) => ({
        user_id: r.user_id || (Number(r.uuid) || undefined),
        member_name: r.name,
        member_code: r.code,
        status: r.status,
        check_in_time: r.check_in_time || null,
        remarks: r.remarks || null,
      }));
      const { data } = await ApiService.post("attendance/manual", {
        place,
        session,
        date,
        entries,
      });
      ElNotification.success({
        title: "Attendance Saved",
        message: data?.message || `Saved attendance for ${rows.length} participants.`,
      });
      return true;
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to save attendance") });
      return false;
    } finally {
      loading.value = false;
    }
  }

  // --- Addendum v1.1: Details, Member Dashboard, Monthly Member Reports, Security & Communication ---
  const selectedUserDetails = ref<UserRecord | null>(null);
  const memberDashboardData = ref<any>({
    profile: {},
    current_session: null,
    upcoming_sessions: [],
    request_statuses: [],
  });
  const monthlyMembersReport = ref<{
    month: string;
    totals: Record<string, any>;
    member_summaries: Array<any>;
    details: Array<any>;
  }>({
    month: "",
    totals: {},
    member_summaries: [],
    details: [],
  });
  const communicationSettings = ref<any>({});
  const emailTemplates = ref<Array<any>>([]);
  const reminderRules = ref<Array<any>>([]);
  const emailLogs = ref<Array<any>>([]);
  const emailLogsMeta = ref<PaginationMeta>({ total: 0, per_page: 20, current_page: 1, secondary_value: 0 });

  async function fetchUserDetails(userId: string | number) {
    loading.value = true;
    try {
      const { data } = await ApiService.get(`users/${userId}`);
      if (data?.success) {
        selectedUserDetails.value = data.data;
        return data.data as UserRecord;
      }
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to load user details") });
    } finally {
      loading.value = false;
    }
    return null;
  }

  async function fetchMemberDashboard() {
    loading.value = true;
    try {
      const { data } = await ApiService.get("member/dashboard");
      if (data?.success && data?.data) {
        memberDashboardData.value = data.data;
      }
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to load member dashboard") });
    } finally {
      loading.value = false;
    }
  }

  async function submitMemberClockIn(occurrenceId: number, remark = "") {
    loading.value = true;
    try {
      const { data } = await ApiService.post("member/clock-in", {
        occurrence_id: occurrenceId,
        remark: remark || null,
      });
      ElNotification.success({
        title: "Clock-In Submitted",
        message: data?.message || "Your clock-in request has been submitted for approval.",
      });
      await Promise.all([fetchMemberDashboard(), fetchDashboard()]);
      return data?.data;
    } catch (err) {
      ElNotification.error({ title: "Clock-In Failed", message: extractApiError(err, "Could not submit clock-in") });
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function fetchMembersMonthlyReport(params: Record<string, any> = {}) {
    loading.value = true;
    try {
      const { data } = await ApiService.query("reports/members/monthly", params);
      if (data?.success && data?.data) {
        monthlyMembersReport.value = data.data;
      }
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to load monthly member report") });
    } finally {
      loading.value = false;
    }
  }

  async function fetchMemberMonthlyDetail(userId: string | number, month: string) {
    loading.value = true;
    try {
      const { data } = await ApiService.query(`reports/members/${userId}/monthly`, { month });
      if (data?.success && data?.data) {
        return data.data;
      }
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to load member monthly summary") });
    } finally {
      loading.value = false;
    }
    return null;
  }

  async function exportMembersMonthlyReport(params: Record<string, any> = {}, format: "csv" | "xlsx" = "csv") {
    loading.value = true;
    try {
      const response = await ApiService.vueInstance.axios.get("reports/members/monthly/export", {
        params: { ...params, format },
        responseType: "blob",
      });
      const blob = new Blob([response.data], {
        type:
          format === "xlsx"
            ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            : "text/csv;charset=utf-8;",
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `baps-attendance-${params.month || "monthly"}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      ElNotification.success({ title: "Export Ready", message: `Downloaded ${format.toUpperCase()} report.` });
    } catch (err) {
      ElNotification.error({ title: "Export Error", message: extractApiError(err, "Failed to export monthly report") });
    } finally {
      loading.value = false;
    }
  }

  async function initiateUserPasswordReset(
    userId: string | number,
    payload: {
      mode: "reset_link" | "temporary_password";
      temporary_password?: string;
      force_password_change?: boolean;
      revoke_sessions?: boolean;
    }
  ) {
    loading.value = true;
    try {
      const { data } = await ApiService.post(`users/${userId}/password-reset`, payload);
      ElNotification.success({ title: "Security Updated", message: data?.message || "Password action completed." });
      return data?.data;
    } catch (err) {
      ElNotification.error({ title: "Security Error", message: extractApiError(err, "Password action failed") });
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function sendUserActivationEmail(userId: string | number) {
    loading.value = true;
    try {
      const { data } = await ApiService.post(`users/${userId}/activation-email`, {});
      ElNotification.success({ title: "Activation Queued", message: data?.message || "Welcome activation email queued." });
      return data?.data;
    } catch (err) {
      ElNotification.error({ title: "Email Error", message: extractApiError(err, "Failed to queue activation email") });
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function fetchCommunicationSettings() {
    loading.value = true;
    try {
      const { data } = await ApiService.get("admin/communication/settings");
      if (data?.success) communicationSettings.value = data.data;
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to fetch communication settings") });
    } finally {
      loading.value = false;
    }
  }

  async function saveCommunicationSettings(payload: Record<string, any>) {
    loading.value = true;
    try {
      const { data } = await ApiService.put("admin/communication/settings", payload);
      if (data?.success) communicationSettings.value = data.data;
      ElNotification.success({ title: "Saved", message: data?.message || "Communication settings saved." });
      return true;
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to save settings") });
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function fetchEmailTemplates() {
    try {
      const { data } = await ApiService.get("admin/communication/templates");
      if (data?.success) emailTemplates.value = data.data || [];
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to fetch email templates") });
    }
  }

  async function updateEmailTemplate(id: number, payload: Record<string, any>) {
    loading.value = true;
    try {
      const { data } = await ApiService.put(`admin/communication/templates/${id}`, payload);
      ElNotification.success({ title: "Template Saved", message: data?.message || "Email template updated." });
      await fetchEmailTemplates();
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to update template") });
    } finally {
      loading.value = false;
    }
  }

  async function sendTestEmail(payload: { recipient_email: string; template_key?: string | null }) {
    loading.value = true;
    try {
      const { data } = await ApiService.post("admin/communication/test-email", payload);
      ElNotification.success({ title: "Test Email Queued", message: data?.message || "Test email queued." });
      await fetchEmailLogs();
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to send test email") });
    } finally {
      loading.value = false;
    }
  }

  async function fetchEmailLogs(params: Record<string, any> = {}) {
    try {
      const { data } = await ApiService.query("admin/communication/logs", params);
      if (data?.success) {
        emailLogs.value = data.data || [];
        if (data.meta) emailLogsMeta.value = data.meta;
      }
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to fetch email logs") });
    }
  }

  async function fetchReminderRules() {
    try {
      const { data } = await ApiService.get("admin/communication/reminder-rules");
      if (data?.success) reminderRules.value = data.data || [];
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to load reminder rules") });
    }
  }

  async function upsertReminderRule(payload: Record<string, any>) {
    loading.value = true;
    try {
      const { data } = await ApiService.put("admin/communication/reminder-rules", payload);
      ElNotification.success({ title: "Rule Saved", message: data?.message || "Reminder rule saved." });
      await fetchReminderRules();
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to save reminder rule") });
    } finally {
      loading.value = false;
    }
  }

  async function dispatchRemindersNow() {
    loading.value = true;
    try {
      const { data } = await ApiService.post("admin/communication/send-reminders", {});
      ElNotification.success({
        title: "Reminders Dispatched",
        message: `Queued: ${data?.data?.queued ?? 0}, Dedup skipped: ${data?.data?.dedup_skipped ?? 0}`,
      });
      await fetchEmailLogs();
    } catch (err) {
      ElNotification.error({ title: "Error", message: extractApiError(err, "Failed to dispatch reminders") });
    } finally {
      loading.value = false;
    }
  }

  return {
    loading,
    isLoading,
    selectedUserDetails,
    memberDashboardData,
    monthlyMembersReport,
    communicationSettings,
    emailTemplates,
    reminderRules,
    emailLogs,
    emailLogsMeta,
    allUsers,
    allPlaces,
    allSessions,
    allSchedules,
    allHolidays,
    allRecords,
    allApprovals,
    allMarkParticipants,
    allReports,
    dashboardData,
    usersData,
    usersMeta,
    placesData,
    placesMeta,
    sessionsData,
    sessionsMeta,
    schedulesData,
    schedulesMeta,
    holidaysData,
    holidaysMeta,
    recordsData,
    recordsMeta,
    approvalsData,
    approvalsMeta,
    reportsData,
    reportsMeta,
    getUsersList,
    getAllUsers,
    getManagersList,
    getPlacesList,
    getAllPlaces,
    getSessionsList,
    getAllSessions,
    getSchedulesList,
    getHolidaysList,
    getRecordsList,
    getApprovalsList,
    getReportsList,
    fetchDashboard,
    fetchUsers,
    fetchPlaces,
    fetchSessions,
    fetchSchedules,
    fetchHolidays,
    fetchRecords,
    fetchApprovals,
    fetchReports,
    fetchMarkParticipants,
    markSessionMeta,
    createQuickMember,
    addUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    addPlace,
    updatePlace,
    deletePlace,
    addSession,
    updateSession,
    deleteSession,
    addSchedule,
    updateSchedule,
    deleteSchedule,
    addHoliday,
    updateHoliday,
    deleteHoliday,
    addRecord,
    updateRecord,
    deleteRecord,
    updateRecordStatus,
    decideApproval,
    saveMarkAttendance,
    fetchUserDetails,
    fetchMemberDashboard,
    submitMemberClockIn,
    fetchMembersMonthlyReport,
    fetchMemberMonthlyDetail,
    exportMembersMonthlyReport,
    initiateUserPasswordReset,
    sendUserActivationEmail,
    fetchCommunicationSettings,
    saveCommunicationSettings,
    fetchEmailTemplates,
    updateEmailTemplate,
    sendTestEmail,
    fetchEmailLogs,
    fetchReminderRules,
    upsertReminderRule,
    dispatchRemindersNow,
  };
});
