<template>
  <div class="d-flex flex-column gap-7">
    <!-- Assigned Places Card (InquiryParts.vue ItemListContainer pattern) -->
    <ItemListContainer
      title="Assigned Places & Authority"
      :refresh="true"
      :refresh-loading="loading"
      @refresh="emit('refresh')"
    >
      <div class="table-responsive">
        <table class="table align-middle table-row-dashed fs-6 gy-4">
          <thead>
            <tr class="text-start text-muted fw-bold fs-7 text-uppercase gs-0">
              <th>Place Code</th>
              <th>Place Name</th>
              <th>City / Timezone</th>
              <th>Assignment Type</th>
              <th>Can Approve</th>
              <th>Started At</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody class="fw-semibold text-gray-700">
            <tr v-for="pa in assignedPlaces" :key="pa.id">
              <td class="fw-bold text-primary">{{ pa.place_code || "--" }}</td>
              <td class="fw-bold text-gray-900">{{ pa.place_name }}</td>
              <td>{{ pa.city || "--" }} ({{ pa.timezone }})</td>
              <td>
                <span class="badge badge-light-info">{{ pa.assignment_type }}</span>
              </td>
              <td>
                <span class="badge" :class="pa.can_approve ? 'badge-light-success' : 'badge-light-secondary'">
                  {{ pa.can_approve ? "Yes" : "No" }}
                </span>
              </td>
              <td>{{ pa.started_at || "--" }}</td>
              <td>{{ pa.remarks || "--" }}</td>
            </tr>
            <tr v-if="assignedPlaces.length === 0">
              <td colspan="7" class="text-center text-muted py-6">No active place assignments found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </ItemListContainer>

    <!-- Enrolled Class Sessions Card -->
    <ItemListContainer title="Enrolled Class Sessions">
      <div class="table-responsive">
        <table class="table align-middle table-row-dashed fs-6 gy-4">
          <thead>
            <tr class="text-start text-muted fw-bold fs-7 text-uppercase gs-0">
              <th>Session Code</th>
              <th>Session Name</th>
              <th>Place</th>
              <th>Schedule</th>
              <th>Effective Window</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody class="fw-semibold text-gray-700">
            <tr v-for="es in enrolledSessions" :key="es.id">
              <td class="fw-bold text-primary">{{ es.session_code || "--" }}</td>
              <td class="fw-bold text-gray-900">{{ es.session_name }}</td>
              <td>{{ es.place_name || "--" }}</td>
              <td>{{ es.schedule_label || "--" }}</td>
              <td>{{ es.effective_from || "--" }} to {{ es.effective_until || "Ongoing" }}</td>
              <td>
                <span class="badge badge-light-success">{{ es.status }}</span>
              </td>
            </tr>
            <tr v-if="enrolledSessions.length === 0">
              <td colspan="6" class="text-center text-muted py-6">No enrolled sessions assigned.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </ItemListContainer>

    <!-- Recent Attendance Logs Card -->
    <ItemListContainer title="Recent Attendance Records">
      <div class="table-responsive">
        <table class="table align-middle table-row-dashed fs-6 gy-4">
          <thead>
            <tr class="text-start text-muted fw-bold fs-7 text-uppercase gs-0">
              <th>Record Code</th>
              <th>Date</th>
              <th>Session & Place</th>
              <th>Source</th>
              <th>Status</th>
              <th>Submitted At</th>
              <th>Official Clock-In</th>
              <th>Reviewer / Marker</th>
            </tr>
          </thead>
          <tbody class="fw-semibold text-gray-700">
            <tr v-for="rec in recentRecords" :key="rec.id">
              <td class="fw-bold text-primary">{{ rec.record_code }}</td>
              <td>{{ rec.session_date || "--" }}</td>
              <td>
                <div class="fw-bold text-gray-900">{{ rec.session_name }}</div>
                <div class="text-muted fs-8">{{ rec.place_name }}</div>
              </td>
              <td>
                <span class="badge badge-light-secondary">{{ rec.marking_source }}</span>
              </td>
              <td>
                <span class="badge" :class="statusBadge(rec.status)">{{ rec.status }}</span>
              </td>
              <td>{{ formatTs(rec.submitted_at) }}</td>
              <td>{{ formatTs(rec.clock_in_at) }}</td>
              <td>{{ rec.reviewer_name || "--" }}</td>
            </tr>
            <tr v-if="recentRecords.length === 0">
              <td colspan="8" class="text-center text-muted py-6">No attendance records logged yet.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </ItemListContainer>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import ItemListContainer from "@/components/cards/ItemListContainer.vue";
import type { UserRecord } from "@/stores/attendanceStore";

const emit = defineEmits<{ (e: "refresh"): void }>();

const props = defineProps<{
  userDetails: UserRecord | null;
  loading?: boolean;
}>();

const assignedPlaces = computed(() => props.userDetails?.assigned_places || []);
const enrolledSessions = computed(() => props.userDetails?.enrolled_sessions || []);
const recentRecords = computed(() => props.userDetails?.recent_records || []);

const statusBadge = (status: string) => {
  if (status === "PRESENT") return "badge-light-success";
  if (status === "LATE") return "badge-light-warning";
  if (status === "ABSENT" || status === "REJECTED") return "badge-light-danger";
  if (status === "LEAVE") return "badge-light-info";
  return "badge-light-secondary";
};

const formatTs = (val?: string | null) => {
  if (!val) return "--";
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? val : d.toLocaleString();
};
</script>
