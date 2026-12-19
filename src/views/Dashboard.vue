<template>
  <!-- ==================== ADMIN & SUB-ADMIN DASHBOARD ==================== -->
  <div v-if="isManager" class="d-flex flex-column gap-6">
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
      <div>
        <h1 class="fs-2hx fw-bold text-gray-900 mb-2">Attendance Overview</h1>
        <div class="text-gray-600 fs-6">Organization-wide attendance snapshot for today.</div>
      </div>
      <div class="d-flex align-items-center gap-2">
        <span class="badge badge-light-primary fs-7">{{ todayLabel }}</span>
        <router-link to="/attendance/mark" class="btn btn-primary">
          <KTIcon icon-name="calendar-tick" icon-class="fs-2 me-1" />
          Mark Attendance
        </router-link>
      </div>
    </div>

    <div class="row g-5 g-xl-8">
      <div v-for="stat in managerStats" :key="stat.label" class="col-sm-6 col-xl-3">
        <div class="card card-flush h-100">
          <div class="card-body d-flex flex-column">
            <div class="d-flex align-items-center justify-content-between mb-4">
              <span class="text-gray-500 fw-semibold fs-7">{{ stat.label }}</span>
              <span class="symbol symbol-40px" :class="stat.color">
                <span class="symbol-label">
                  <KTIcon :icon-name="stat.icon" icon-class="fs-2" />
                </span>
              </span>
            </div>
            <span class="fs-2hx fw-bold text-gray-900">{{ stat.value }}</span>
            <span class="text-gray-500 fs-7 mt-2">{{ stat.note }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="row g-5 g-xl-8">
      <div class="col-xl-8">
        <div class="card h-100">
          <div class="card-header border-0 pt-5">
            <div>
              <h3 class="card-title fw-bold text-gray-900">Place-wise Attendance</h3>
              <div class="text-gray-500 fs-7">Active centres &amp; branch summary</div>
            </div>
            <router-link to="/attendance/records" class="btn btn-sm btn-light-primary">View records</router-link>
          </div>
          <div class="card-body pt-2">
            <div class="d-flex flex-column gap-5">
              <div v-for="place in placeStats" :key="place.name">
                <div class="d-flex justify-content-between mb-2">
                  <span class="fw-semibold text-gray-800">{{ place.name }}</span>
                  <span class="text-gray-600">{{ place.present }} / {{ place.scheduled }} present ({{ place.rate }})</span>
                </div>
                <div class="progress h-8px bg-light">
                  <div class="progress-bar bg-primary rounded" :style="{ width: `${place.rate_num}%` }"></div>
                </div>
              </div>
              <div v-if="placeStats.length === 0" class="text-muted text-center py-6">
                No place attendance data yet.
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-xl-4">
        <div class="card h-100">
          <div class="card-header border-0 pt-5">
            <h3 class="card-title fw-bold text-gray-900">Approval Queue</h3>
            <span class="badge badge-light-warning">{{ pendingApprovals.length }} pending</span>
          </div>
          <div class="card-body pt-2">
            <div v-for="req in pendingApprovals.slice(0, 3)" :key="req.uuid" class="d-flex align-items-center mb-6">
              <span class="symbol symbol-45px me-3">
                <span class="symbol-label bg-light-warning text-warning fw-bold">
                  {{ req.member.split(" ").map((n: string) => n[0]).slice(0, 2).join("") }}
                </span>
              </span>
              <div class="flex-grow-1">
                <div class="fw-bold text-gray-800">{{ req.member }}</div>
                <div class="text-gray-500 fs-7">{{ req.session }} · {{ req.place }}</div>
              </div>
              <span class="badge badge-light-warning">{{ req.decision }}</span>
            </div>
            <div v-if="pendingApprovals.length === 0" class="text-muted py-6 text-center">
              All requests reviewed.
            </div>
            <router-link to="/attendance/approvals" class="btn btn-light-primary w-100">Review requests</router-link>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header border-0 pt-5">
        <h3 class="card-title fw-bold text-gray-900">Active Sessions</h3>
        <router-link to="/scheduling/sessions" class="btn btn-sm btn-light-primary">Manage sessions</router-link>
      </div>
      <div class="card-body pt-0 table-responsive">
        <table class="table align-middle table-row-dashed fs-6 gy-4">
          <thead>
            <tr class="text-gray-500 fw-bold fs-7 text-uppercase">
              <th>Code</th>
              <th>Session</th>
              <th>Place</th>
              <th>Schedule</th>
              <th>Participants</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody class="fw-semibold text-gray-700">
            <tr v-for="session in activeSessions" :key="session.uuid">
              <td class="fw-bold text-primary">{{ session.id_syntax }}</td>
              <td>{{ session.name }}</td>
              <td>{{ session.place }}</td>
              <td>{{ session.schedule }} · {{ session.duration }}</td>
              <td>{{ session.participants }}</td>
              <td>
                <span class="badge badge-light-success">{{ session.status }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- ==================== EMPLOYEE & MEMBER PERSONAL ANALYTICS DASHBOARD ==================== -->
  <div v-else class="d-flex flex-column gap-6">
    <!-- Forced Password Change Alert if active -->
    <div v-if="authStore.user?.force_password_change" class="alert alert-warning d-flex flex-wrap align-items-center justify-content-between gap-4 mb-0">
      <div>
        <h5 class="mb-1 text-warning-emphasis">Password Update Required</h5>
        <span class="fs-6">An administrator set a temporary password for your account. Please update your password.</span>
      </div>
      <el-button type="warning" @click="passwordDialogVisible = true">Change Password</el-button>
    </div>

    <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
      <div>
        <div class="d-flex align-items-center gap-3 mb-1">
          <h1 class="fs-2hx fw-bold text-gray-900 mb-0">My Attendance Dashboard</h1>
          <span class="badge badge-light-info fw-bold">{{ authStore.user?.role }}</span>
        </div>
        <div class="text-gray-600 fs-6">
          Personal session attendance analytics and clock-in timing ratios for {{ authStore.user?.name }}.
        </div>
      </div>
      <div class="d-flex align-items-center gap-3">
        <span class="badge badge-light-primary fs-7">{{ todayLabel }}</span>
        <router-link to="/attendance/records" class="btn btn-primary">
          <KTIcon icon-name="questionnaire-tablet" icon-class="fs-2 me-1" />
          My Attendance Records
        </router-link>
      </div>
    </div>

    <!-- Personal KPI Cards: Attended vs Missed vs Rate vs Pending/Leave -->
    <div class="row g-5 g-xl-8">
      <div v-for="stat in personalStats" :key="stat.label" class="col-sm-6 col-xl-3">
        <div class="card card-flush h-100">
          <div class="card-body d-flex flex-column">
            <div class="d-flex align-items-center justify-content-between mb-4">
              <span class="text-gray-500 fw-semibold fs-7">{{ stat.label }}</span>
              <span class="symbol symbol-40px" :class="stat.color">
                <span class="symbol-label">
                  <KTIcon :icon-name="stat.icon" icon-class="fs-2" />
                </span>
              </span>
            </div>
            <span class="fs-2hx fw-bold text-gray-900">{{ stat.value }}</span>
            <span class="text-gray-500 fs-7 mt-2">{{ stat.note }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="row g-5 g-xl-8">
      <!-- Clock-In Timing Ratios (Early / On Time / Late) -->
      <div class="col-xl-7">
        <div class="card card-flush h-100">
          <div class="card-header border-0 pt-5">
            <div>
              <h3 class="card-title fw-bold text-gray-900">Clock-In Timing Ratios</h3>
              <div class="text-gray-500 fs-7">
                Across {{ ratios.total_clocked_sessions ?? 0 }} attended session(s):
                {{ ratios.early_percentage ?? 0 }}% Early, {{ ratios.on_time_percentage ?? 0 }}% On Time, {{ ratios.late_percentage ?? 0 }}% Late
              </div>
            </div>
          </div>

          <div class="card-body pt-2 d-flex flex-column gap-6">
            <!-- Combined Stacked Progress Bar -->
            <div>
              <div class="progress h-15px bg-light rounded-pill overflow-hidden">
                <div
                  class="progress-bar bg-info"
                  role="progressbar"
                  :style="{ width: `${ratios.early_percentage || 0}%` }"
                  :title="`Early: ${ratios.early_percentage || 0}%`"
                ></div>
                <div
                  class="progress-bar bg-success"
                  role="progressbar"
                  :style="{ width: `${ratios.on_time_percentage || 0}%` }"
                  :title="`On Time: ${ratios.on_time_percentage || 0}%`"
                ></div>
                <div
                  class="progress-bar bg-danger"
                  role="progressbar"
                  :style="{ width: `${ratios.late_percentage || 0}%` }"
                  :title="`Late: ${ratios.late_percentage || 0}%`"
                ></div>
              </div>
            </div>

            <!-- 3 Individual Breakdown Progress Bars -->
            <div class="d-flex flex-column gap-4">
              <div>
                <div class="d-flex justify-content-between mb-1">
                  <span class="fw-semibold text-gray-800">Clocked In Early (&gt; 5 min before start)</span>
                  <span class="fw-bold text-info">
                    {{ ratios.early_percentage ?? 0 }}% ({{ ratios.early_count ?? 0 }} / {{ ratios.total_clocked_sessions ?? 0 }})
                  </span>
                </div>
                <div class="progress h-8px bg-light">
                  <div class="progress-bar bg-info rounded" :style="{ width: `${ratios.early_percentage || 0}%` }"></div>
                </div>
              </div>

              <div>
                <div class="d-flex justify-content-between mb-1">
                  <span class="fw-semibold text-gray-800">Clocked In On Time (within ±5 min of start)</span>
                  <span class="fw-bold text-success">
                    {{ ratios.on_time_percentage ?? 0 }}% ({{ ratios.on_time_count ?? 0 }} / {{ ratios.total_clocked_sessions ?? 0 }})
                  </span>
                </div>
                <div class="progress h-8px bg-light">
                  <div class="progress-bar bg-success rounded" :style="{ width: `${ratios.on_time_percentage || 0}%` }"></div>
                </div>
              </div>

              <div>
                <div class="d-flex justify-content-between mb-1">
                  <span class="fw-semibold text-gray-800">Clocked In Late (&gt; 5 min after start / marked LATE)</span>
                  <span class="fw-bold text-danger">
                    {{ ratios.late_percentage ?? 0 }}% ({{ ratios.late_count ?? 0 }} / {{ ratios.total_clocked_sessions ?? 0 }})
                  </span>
                </div>
                <div class="progress h-8px bg-light">
                  <div class="progress-bar bg-danger rounded" :style="{ width: `${ratios.late_percentage || 0}%` }"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Current Session Self Clock-In Card -->
      <div class="col-xl-5">
        <div class="card card-flush h-100 border border-dashed border-primary">
          <div class="card-header border-0 pt-5">
            <h3 class="card-title fw-bold text-gray-900">Active Session Clock-In</h3>
            <span
              v-if="currentSession"
              class="badge"
              :class="currentSession.window_open ? 'badge-light-success' : 'badge-light-warning'"
            >
              {{ currentSession.window_open ? "Window Open" : "Outside Window" }}
            </span>
          </div>
          <div class="card-body pt-2 d-flex flex-column justify-content-between gap-4">
            <template v-if="currentSession">
              <div>
                <div class="fs-3 fw-bold text-gray-900 mb-1">{{ currentSession.session_name }}</div>
                <div class="text-muted fs-7">
                  {{ currentSession.place_name }} · {{ currentSession.session_date }} ({{ currentSession.start_time }} - {{ currentSession.end_time }})
                </div>
              </div>

              <div v-if="currentSession.approval_status" class="p-3 rounded bg-light-secondary">
                <span class="badge me-2" :class="decisionBadge(currentSession.approval_status)">
                  {{ currentSession.approval_status }}
                </span>
                <span class="fs-7 text-gray-700" v-if="currentSession.submitted_at">
                  Submitted {{ formatTs(currentSession.submitted_at) }}
                </span>
                <div v-if="currentSession.reviewer_notes" class="text-danger fs-7 mt-1">
                  Note: {{ currentSession.reviewer_notes }}
                </div>
              </div>

              <div v-if="currentSession.can_clock_in" class="d-flex flex-column gap-3">
                <el-input v-model="clockInRemark" placeholder="Optional note" maxlength="250" clearable />
                <button
                  type="button"
                  class="btn btn-primary w-100 fw-bold"
                  :disabled="attendanceStore.loading"
                  @click="handleClockIn(currentSession.id)"
                >
                  <KTIcon icon-name="check-circle" icon-class="fs-2 me-2" />
                  Clock In Now
                </button>
              </div>
              <div v-else class="text-muted fs-7">
                <span v-if="currentSession.approval_status === 'PENDING'">Awaiting Sub-Admin/Admin approval.</span>
                <span v-else-if="currentSession.approval_status === 'APPROVED'">Attendance approved for this occurrence.</span>
                <span v-else-if="currentSession.approval_status === 'REJECTED'">Request rejected. Resubmission disabled.</span>
                <span v-else>Clock-in opens 15 minutes before {{ currentSession.start_time }}.</span>
              </div>
            </template>
            <div v-else class="text-muted text-center py-8">
              No active upcoming session scheduled right now.
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Session Attendance & Timing History -->
    <div class="card">
      <div class="card-header border-0 pt-5">
        <h3 class="card-title fw-bold text-gray-900">Recent Sessions &amp; Clock-In Timing</h3>
        <router-link to="/attendance/records" class="btn btn-sm btn-light-primary">View all records</router-link>
      </div>
      <div class="card-body pt-0 table-responsive">
        <table class="table align-middle table-row-dashed fs-6 gy-4">
          <thead>
            <tr class="text-gray-500 fw-bold fs-7 text-uppercase">
              <th>Date</th>
              <th>Session</th>
              <th>Place</th>
              <th>Scheduled</th>
              <th>Clock-In Time</th>
              <th>Timing</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody class="fw-semibold text-gray-700">
            <tr v-for="row in recentPersonalSessions" :key="row.occurrence_id">
              <td>{{ row.session_date }}</td>
              <td class="fw-bold text-gray-900">{{ row.session_name }}</td>
              <td>{{ row.place_name }}</td>
              <td>{{ row.scheduled_start }} - {{ row.scheduled_end }}</td>
              <td>{{ row.clock_in_time || "--" }}</td>
              <td>
                <span class="badge" :class="timingBadge(row.timing_bucket)">{{ row.timing_bucket }}</span>
              </td>
              <td>
                <span class="badge" :class="statusBadge(row.status)">{{ row.status }}</span>
              </td>
            </tr>
            <tr v-if="recentPersonalSessions.length === 0">
              <td colspan="7" class="text-center text-muted py-6">No evaluated sessions recorded yet.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <el-dialog v-model="passwordDialogVisible" title="Set New Password" width="440px" :close-on-click-modal="false">
      <el-form label-position="top">
        <el-form-item label="New Password (min 8 chars)" required>
          <el-input v-model="pwForm.password" type="password" show-password autocomplete="new-password" />
        </el-form-item>
        <el-form-item label="Confirm New Password" required>
          <el-input v-model="pwForm.password_confirmation" type="password" show-password autocomplete="new-password" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">Later</el-button>
        <el-button type="primary" :loading="savingPw" @click="submitPasswordChange">Update Password</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts">
export default {
  name: "AttendanceDashboard",
};
</script>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import { ElNotification } from "element-plus";
import { useAttendanceStore } from "@/stores/attendanceStore";
import { useAuthStore } from "@/stores/auth";

const attendanceStore = useAttendanceStore();
const authStore = useAuthStore();

const isManager = computed(() =>
  ["ADMIN", "SUB_ADMIN"].includes(authStore.user?.role || "")
);

onMounted(() => {
  attendanceStore.fetchDashboard();
});

const todayLabel = computed(() =>
  new Intl.DateTimeFormat("en-IN", { dateStyle: "full" }).format(new Date())
);

// Manager computed properties
const pendingApprovals = computed(() => attendanceStore.dashboardData.pending_approvals || []);
const placeStats = computed(() => attendanceStore.dashboardData.place_breakdown || []);
const activeSessions = computed(() => attendanceStore.dashboardData.active_sessions || []);

const managerStats = computed(() => {
  const d = attendanceStore.dashboardData;
  return [
    {
      label: "Total Members",
      value: Number(d.total_members || 0).toLocaleString(),
      note: `Across ${d.places_count || 0} places`,
      icon: "people",
      color: "bg-light-primary text-primary",
    },
    {
      label: "Present / Late Logs",
      value: String(d.present_logs || 0),
      note: `${d.total_logs || 0} total logs recorded`,
      icon: "check-circle",
      color: "bg-light-success text-success",
    },
    {
      label: "Absent Logs",
      value: String(d.absent_logs || 0),
      note: "Marked absent",
      icon: "cross-circle",
      color: "bg-light-danger text-danger",
    },
    {
      label: "Pending Approvals",
      value: String(d.pending_approvals_count || 0),
      note: "Require reviewer action",
      icon: "time",
      color: "bg-light-warning text-warning",
    },
  ];
});

// Employee & Member personal computed properties
const personalSummary = computed(() => attendanceStore.dashboardData.summary || {});
const ratios = computed(() => attendanceStore.dashboardData.clock_in_ratios || {});
const currentSession = computed(() => attendanceStore.dashboardData.current_session || null);
const recentPersonalSessions = computed(() => attendanceStore.dashboardData.recent_sessions || []);

const personalStats = computed(() => {
  const s = personalSummary.value;
  return [
    {
      label: "Sessions Attended",
      value: String(s.sessions_attended ?? 0),
      note: `${s.present_count ?? 0} Present · ${s.late_status_count ?? 0} Late`,
      icon: "check-circle",
      color: "bg-light-success text-success",
    },
    {
      label: "Sessions Missed",
      value: String(s.sessions_missed ?? 0),
      note: `Absent: ${s.absent_count ?? 0} · Unmarked: ${s.unmarked_missed_count ?? 0}`,
      icon: "cross-circle",
      color: "bg-light-danger text-danger",
    },
    {
      label: "Attendance Rate",
      value: `${s.attendance_rate ?? 0}%`,
      note: `Across ${s.total_evaluated_sessions ?? 0} evaluated sessions`,
      icon: "chart-simple",
      color: "bg-light-primary text-primary",
    },
    {
      label: "Pending / Leave",
      value: `${s.pending_count ?? 0} Pending`,
      note: `${s.leave_count ?? 0} Approved Leave`,
      icon: "time",
      color: "bg-light-warning text-warning",
    },
  ];
});

const clockInRemark = ref("");
const handleClockIn = async (occurrenceId: number) => {
  await attendanceStore.submitMemberClockIn(occurrenceId, clockInRemark.value);
  clockInRemark.value = "";
};

const decisionBadge = (decision: string) => {
  if (decision === "APPROVED") return "badge-light-success";
  if (decision === "REJECTED") return "badge-light-danger";
  return "badge-light-warning";
};

const timingBadge = (bucket: string) => {
  if (bucket === "EARLY") return "badge-light-info";
  if (bucket === "ON_TIME") return "badge-light-success";
  if (bucket === "LATE" || bucket === "MISSED") return "badge-light-danger";
  return "badge-light-secondary";
};

const statusBadge = (status: string) => {
  if (status === "PRESENT") return "badge-light-success";
  if (status === "LATE") return "badge-light-warning";
  if (status === "MISSED" || status === "ABSENT" || status === "REJECTED") return "badge-light-danger";
  if (status === "LEAVE") return "badge-light-info";
  return "badge-light-secondary";
};

const formatTs = (iso?: string | null) => {
  if (!iso) return "--";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
};

const passwordDialogVisible = ref(false);
const savingPw = ref(false);
const pwForm = reactive({
  password: "",
  password_confirmation: "",
});

const submitPasswordChange = async () => {
  if (!pwForm.password || pwForm.password.length < 8) {
    ElNotification.warning({ title: "Validation", message: "Password must be at least 8 characters." });
    return;
  }
  if (pwForm.password !== pwForm.password_confirmation) {
    ElNotification.warning({ title: "Validation", message: "Passwords do not match." });
    return;
  }
  savingPw.value = true;
  const res = await authStore.changePassword({
    password: pwForm.password,
    password_confirmation: pwForm.password_confirmation,
  });
  savingPw.value = false;
  if (res.ok) {
    ElNotification.success({ title: "Updated", message: res.message });
    passwordDialogVisible.value = false;
    pwForm.password = "";
    pwForm.password_confirmation = "";
  } else {
    ElNotification.error({ title: "Error", message: res.message });
  }
};
</script>
