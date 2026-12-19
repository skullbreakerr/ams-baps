<template>
  <div class="d-flex flex-column gap-7">
    <!-- Hero Current Session Clock-In Card -->
    <div class="card card-flush border border-dashed border-primary">
      <div class="card-header pt-6">
        <div class="card-title flex-column align-items-start">
          <h2 class="fw-bold text-gray-900 mb-1">Self Clock-In</h2>
          <span class="text-muted fs-7">
            Clock-in opens 15 minutes before session start through 15 minutes after session end. Official attendance activates upon reviewer approval.
          </span>
        </div>
        <div class="card-toolbar">
          <button
            type="button"
            class="btn btn-sm btn-light-primary"
            :disabled="store.loading"
            @click="refreshDashboard"
          >
            <KTIcon icon-name="arrows-circle" icon-class="fs-4 me-1" />
            Refresh
          </button>
        </div>
      </div>

      <div class="card-body">
        <div v-if="currentSession" class="row align-items-center g-6">
          <div class="col-lg-7">
            <div class="d-flex align-items-center gap-3 mb-2">
              <span class="badge badge-lg badge-light-primary">{{ currentSession.session_code || "SESSION" }}</span>
              <span
                class="badge badge-lg"
                :class="currentSession.window_open ? 'badge-light-success' : 'badge-light-warning'"
              >
                {{ currentSession.window_open ? "Clock-In Window Open" : "Outside Grace Window" }}
              </span>
            </div>
            <h3 class="fs-2 fw-bold text-gray-900 mb-2">{{ currentSession.session_name }}</h3>
            <div class="text-gray-600 fs-6 d-flex flex-wrap gap-4">
              <span><strong>Place:</strong> {{ currentSession.place_name }}</span>
              <span><strong>Date:</strong> {{ currentSession.session_date }}</span>
              <span><strong>Time:</strong> {{ currentSession.start_time }} - {{ currentSession.end_time }} ({{ currentSession.place_timezone }})</span>
            </div>

            <div v-if="currentSession.approval_status" class="mt-4 p-4 rounded bg-light-secondary">
              <div class="d-flex flex-wrap gap-4 align-items-center">
                <span class="badge" :class="decisionBadge(currentSession.approval_status)">
                  {{ currentSession.approval_status }}
                </span>
                <span v-if="currentSession.submitted_at" class="fs-7 text-gray-700">
                  <strong>Submitted:</strong> {{ formatDateTime(currentSession.submitted_at) }}
                </span>
                <span class="fs-7 text-gray-700">
                  <strong>Official Clock-In:</strong>
                  {{ currentSession.clock_in_at ? formatDateTime(currentSession.clock_in_at) : "Pending approval" }}
                </span>
              </div>
              <div v-if="currentSession.reviewer_notes" class="mt-2 fs-7 text-danger">
                <strong>Reviewer Note:</strong> {{ currentSession.reviewer_notes }}
              </div>
            </div>
          </div>

          <div class="col-lg-5">
            <div v-if="currentSession.can_clock_in" class="d-flex flex-column gap-3">
              <el-input
                v-model="clockInRemark"
                placeholder="Optional note (e.g., Present in main hall)"
                maxlength="250"
                clearable
              />
              <button
                type="button"
                class="btn btn-primary btn-lg w-100 fw-bold"
                :disabled="store.loading"
                @click="handleClockIn(currentSession.id)"
              >
                <KTIcon icon-name="check-circle" icon-class="fs-2 me-2" />
                Clock In Now
              </button>
            </div>
            <div v-else class="alert alert-light-info mb-0">
              <div class="fw-semibold text-gray-800">
                <span v-if="currentSession.approval_status === 'PENDING'">
                  Your clock-in request is awaiting Sub-Admin/Admin approval.
                </span>
                <span v-else-if="currentSession.approval_status === 'APPROVED'">
                  Your attendance is approved and recorded.
                </span>
                <span v-else-if="currentSession.approval_status === 'REJECTED'">
                  This request was rejected. Self resubmission is disabled for this occurrence.
                </span>
                <span v-else-if="!currentSession.self_checkin_allowed">
                  Self clock-in is disabled for this session; staff will mark attendance.
                </span>
                <span v-else>
                  Clock-in button activates 15 minutes before {{ currentSession.start_time }}.
                </span>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="text-center py-8 text-muted fs-6">
          No upcoming sessions are scheduled for your account in the next 14 days.
        </div>
      </div>
    </div>

    <!-- Upcoming Enrolled Sessions -->
    <ItemListContainer title="Upcoming Assigned Sessions" :refresh="true" :refresh-loading="store.loading" @refresh="refreshDashboard">
      <div class="table-responsive">
        <table class="table align-middle table-row-dashed fs-6 gy-4">
          <thead>
            <tr class="text-start text-muted fw-bold fs-7 text-uppercase gs-0">
              <th>Date</th>
              <th>Session</th>
              <th>Place</th>
              <th>Time Window</th>
              <th>Window</th>
              <th class="text-end">Action / Status</th>
            </tr>
          </thead>
          <tbody class="text-gray-700 fw-semibold">
            <tr v-for="occ in upcomingSessions" :key="occ.id">
              <td>{{ occ.session_date }}</td>
              <td>
                <div class="fw-bold text-gray-900">{{ occ.session_name }}</div>
                <span class="text-muted fs-8">{{ occ.occurrence_code }}</span>
              </td>
              <td>{{ occ.place_name }}</td>
              <td>{{ occ.start_time }} - {{ occ.end_time }}</td>
              <td>
                <span class="badge" :class="occ.window_open ? 'badge-light-success' : 'badge-light-secondary'">
                  {{ occ.window_open ? "Open" : "Closed" }}
                </span>
              </td>
              <td class="text-end">
                <button
                  v-if="occ.can_clock_in"
                  type="button"
                  class="btn btn-sm btn-primary"
                  :disabled="store.loading"
                  @click="handleClockIn(occ.id)"
                >
                  Clock In
                </button>
                <span v-else-if="occ.approval_status" class="badge" :class="decisionBadge(occ.approval_status)">
                  {{ occ.approval_status }}
                </span>
                <span v-else class="text-muted fs-7">Not open</span>
              </td>
            </tr>
            <tr v-if="upcomingSessions.length === 0">
              <td colspan="6" class="text-center text-muted py-6">No upcoming assigned sessions.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </ItemListContainer>

    <!-- Request Statuses & Approval Outcome History -->
    <ItemListContainer title="My Clock-In Requests & Approval Status">
      <div class="table-responsive">
        <table class="table align-middle table-row-dashed fs-6 gy-4">
          <thead>
            <tr class="text-start text-muted fw-bold fs-7 text-uppercase gs-0">
              <th>Request Code</th>
              <th>Session & Place</th>
              <th>Session Date</th>
              <th>Submitted At</th>
              <th>Official Clock-In</th>
              <th>Decision</th>
              <th>Reviewer Notes</th>
            </tr>
          </thead>
          <tbody class="text-gray-700 fw-semibold">
            <tr v-for="req in requestStatuses" :key="req.id">
              <td class="fw-bold text-primary">{{ req.request_code }}</td>
              <td>
                <div class="fw-bold text-gray-900">{{ req.session_name }}</div>
                <div class="text-muted fs-8">{{ req.place_name }}</div>
              </td>
              <td>{{ req.session_date }} ({{ req.start_time }})</td>
              <td>{{ formatDateTime(req.submitted_at) }}</td>
              <td>
                <span v-if="req.clock_in_at" class="text-success fw-bold">{{ formatDateTime(req.clock_in_at) }}</span>
                <span v-else class="text-muted">--</span>
              </td>
              <td>
                <span class="badge" :class="decisionBadge(req.approval_status)">
                  {{ req.approval_status }}
                </span>
              </td>
              <td>{{ req.reviewer_notes || "--" }}</td>
            </tr>
            <tr v-if="requestStatuses.length === 0">
              <td colspan="7" class="text-center text-muted py-6">No clock-in requests submitted yet.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </ItemListContainer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import ItemListContainer from "@/components/cards/ItemListContainer.vue";
import { useAttendanceStore } from "@/stores/attendanceStore";

const store = useAttendanceStore();
const clockInRemark = ref("");

const currentSession = computed(() => store.memberDashboardData?.current_session || null);
const upcomingSessions = computed(() => store.memberDashboardData?.upcoming_sessions || []);
const requestStatuses = computed(() => store.memberDashboardData?.request_statuses || []);

const refreshDashboard = async () => {
  await store.fetchMemberDashboard();
};

const handleClockIn = async (occurrenceId: number) => {
  await store.submitMemberClockIn(occurrenceId, clockInRemark.value);
  clockInRemark.value = "";
};

const decisionBadge = (decision: string) => {
  if (decision === "APPROVED") return "badge-light-success";
  if (decision === "REJECTED") return "badge-light-danger";
  return "badge-light-warning";
};

const formatDateTime = (iso?: string | null) => {
  if (!iso) return "--";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
};

onMounted(() => {
  refreshDashboard();
});
</script>
