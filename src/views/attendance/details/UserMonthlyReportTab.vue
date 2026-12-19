<template>
  <div class="d-flex flex-column gap-7">
    <ItemListContainer
      :title="`Monthly Attendance Breakdown (${selectedMonth})`"
      :show-export="true"
      export-label="Export CSV"
      :loading="store.loading"
      :refresh="true"
      :refresh-loading="store.loading"
      @export="exportReport('csv')"
      @refresh="loadReport"
    >
      <template #actions>
        <el-date-picker
          v-model="selectedMonth"
          type="month"
          value-format="YYYY-MM"
          placeholder="Select month"
          :clearable="false"
          @change="loadReport"
        />
        <el-button size="large" class="btn btn-light-primary" :loading="store.loading" @click="exportReport('xlsx')">
          <KTIcon icon-name="exit-up" icon-class="fs-2 me-2" />
          Export XLSX
        </el-button>
      </template>

      <!-- Monthly Summary Totals -->
      <div v-if="summary" class="row g-4 mb-6">
        <div class="col-6 col-md-2">
          <div class="border rounded p-4 text-center">
            <div class="text-muted fs-8 text-uppercase fw-bold">Scheduled</div>
            <div class="fs-2 fw-bold text-gray-900">{{ summary.total_scheduled }}</div>
          </div>
        </div>
        <div class="col-6 col-md-2">
          <div class="border rounded p-4 text-center">
            <div class="text-muted fs-8 text-uppercase fw-bold">Present</div>
            <div class="fs-2 fw-bold text-success">{{ summary.present_count }}</div>
          </div>
        </div>
        <div class="col-6 col-md-2">
          <div class="border rounded p-4 text-center">
            <div class="text-muted fs-8 text-uppercase fw-bold">Late</div>
            <div class="fs-2 fw-bold text-warning">{{ summary.late_count }}</div>
          </div>
        </div>
        <div class="col-6 col-md-2">
          <div class="border rounded p-4 text-center">
            <div class="text-muted fs-8 text-uppercase fw-bold">Absent</div>
            <div class="fs-2 fw-bold text-danger">{{ summary.absent_count }}</div>
          </div>
        </div>
        <div class="col-6 col-md-2">
          <div class="border rounded p-4 text-center">
            <div class="text-muted fs-8 text-uppercase fw-bold">Not Marked</div>
            <div class="fs-2 fw-bold text-gray-600">{{ summary.not_marked_count }}</div>
          </div>
        </div>
        <div class="col-6 col-md-2">
          <div class="border rounded p-4 text-center bg-light-primary">
            <div class="text-primary fs-8 text-uppercase fw-bold">Attendance %</div>
            <div class="fs-2 fw-bold text-primary">{{ summary.attendance_percentage }}</div>
          </div>
        </div>
      </div>

      <!-- Day-by-Day Session Detail Table -->
      <div class="table-responsive">
        <table class="table align-middle table-row-dashed fs-6 gy-4">
          <thead>
            <tr class="text-start text-muted fw-bold fs-7 text-uppercase gs-0">
              <th>Date</th>
              <th>Session</th>
              <th>Place</th>
              <th>Time</th>
              <th>Result</th>
              <th>Submitted At</th>
              <th>Official Clock-In</th>
              <th>Approval</th>
              <th>Reviewer</th>
            </tr>
          </thead>
          <tbody class="fw-semibold text-gray-700">
            <tr v-for="(row, idx) in details" :key="`${row.occurrence_id}-${idx}`">
              <td>{{ row.session_date }}</td>
              <td class="fw-bold text-gray-900">{{ row.session_name }}</td>
              <td>{{ row.place }}</td>
              <td>{{ row.scheduled_start }} - {{ row.scheduled_end }}</td>
              <td>
                <span class="badge" :class="resultBadge(row.attendance_result)">{{ row.attendance_result }}</span>
              </td>
              <td>{{ formatTs(row.submitted_at) }}</td>
              <td>{{ formatTs(row.official_clock_in) }}</td>
              <td>{{ row.approval_status }}</td>
              <td>{{ row.reviewer || "--" }}</td>
            </tr>
            <tr v-if="details.length === 0">
              <td colspan="9" class="text-center text-muted py-6">
                No scheduled session occurrences found for {{ selectedMonth }}.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </ItemListContainer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import ItemListContainer from "@/components/cards/ItemListContainer.vue";
import { useAttendanceStore, type UserRecord } from "@/stores/attendanceStore";

const props = defineProps<{
  userDetails: UserRecord | null;
}>();

const route = useRoute();
const store = useAttendanceStore();

const now = new Date();
const selectedMonth = ref(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`);
const summary = ref<Record<string, any> | null>(null);
const details = ref<Array<any>>([]);

const loadReport = async () => {
  const userId = props.userDetails?.id || String(route.params.id || "");
  if (!userId) return;
  const data = await store.fetchMemberMonthlyDetail(userId, selectedMonth.value);
  if (data) {
    summary.value = data.summary || null;
    details.value = data.details || [];
  }
};

const exportReport = async (format: "csv" | "xlsx") => {
  const userId = props.userDetails?.id || String(route.params.id || "");
  if (!userId) return;
  await store.exportMembersMonthlyReport(
    {
      month: selectedMonth.value,
      member_id: userId,
    },
    format
  );
};

const resultBadge = (result: string) => {
  if (result === "PRESENT") return "badge-light-success";
  if (result === "LATE") return "badge-light-warning";
  if (result === "ABSENT" || result === "REJECTED") return "badge-light-danger";
  if (result === "LEAVE") return "badge-light-info";
  return "badge-light-secondary";
};

const formatTs = (val?: string | null) => {
  if (!val) return "--";
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? val : d.toLocaleString();
};

watch(
  () => props.userDetails?.id,
  () => {
    loadReport();
  }
);

onMounted(() => {
  loadReport();
});
</script>
