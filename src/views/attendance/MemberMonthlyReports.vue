<template>
  <div class="d-flex flex-column gap-7">
    <!-- Filter Header Card -->
    <div class="card card-flush">
      <div class="card-header pt-6">
        <div class="card-title">
          <h2 class="fw-bold mb-0">Member-Wise Monthly Attendance Reports</h2>
        </div>
        <div class="card-toolbar d-flex gap-3 flex-wrap">
          <el-button type="success" plain :loading="store.loading" @click="doExport('csv')">
            <KTIcon icon-name="exit-up" icon-class="fs-4 me-1" />
            Export CSV
          </el-button>
          <el-button type="primary" :loading="store.loading" @click="doExport('xlsx')">
            <KTIcon icon-name="exit-up" icon-class="fs-4 me-1" />
            Export XLSX
          </el-button>
        </div>
      </div>

      <div class="card-body">
        <div class="row g-4 align-items-end">
          <div class="col-md-2">
            <label class="form-label fw-semibold">Month</label>
            <el-date-picker
              v-model="filters.month"
              type="month"
              value-format="YYYY-MM"
              class="w-100"
              :clearable="false"
              @change="loadReport"
            />
          </div>
          <div class="col-md-3">
            <label class="form-label fw-semibold">Place</label>
            <el-select v-model="filters.place_id" class="w-100" clearable filterable placeholder="All Places" @change="loadReport">
              <el-option v-for="p in store.getAllPlaces" :key="p.id" :label="p.name" :value="p.id" />
            </el-select>
          </div>
          <div class="col-md-3">
            <label class="form-label fw-semibold">Class Session</label>
            <el-select v-model="filters.class_session_id" class="w-100" clearable filterable placeholder="All Sessions" @change="loadReport">
              <el-option v-for="s in store.getAllSessions" :key="s.id" :label="s.name" :value="s.id" />
            </el-select>
          </div>
          <div class="col-md-2">
            <label class="form-label fw-semibold">Member</label>
            <el-select v-model="filters.member_id" class="w-100" clearable filterable placeholder="All Members" @change="loadReport">
              <el-option v-for="u in store.getAllUsers" :key="u.id" :label="u.name" :value="u.id" />
            </el-select>
          </div>
          <div class="col-md-2">
            <label class="form-label fw-semibold">Status Filter</label>
            <el-select v-model="filters.status" class="w-100" clearable placeholder="All Results" @change="loadReport">
              <el-option label="PRESENT" value="PRESENT" />
              <el-option label="LATE" value="LATE" />
              <el-option label="ABSENT" value="ABSENT" />
              <el-option label="LEAVE" value="LEAVE" />
              <el-option label="PENDING" value="PENDING" />
              <el-option label="REJECTED" value="REJECTED" />
              <el-option label="NOT MARKED" value="NOT MARKED" />
            </el-select>
          </div>
        </div>
      </div>
    </div>

    <!-- Overall Totals Strip -->
    <div class="row g-4" v-if="totals">
      <div class="col-6 col-md-2">
        <div class="card card-flush p-5 text-center">
          <div class="text-muted fs-8 fw-bold text-uppercase">Scheduled</div>
          <div class="fs-2 fw-bold text-gray-900">{{ totals.total_scheduled ?? 0 }}</div>
        </div>
      </div>
      <div class="col-6 col-md-2">
        <div class="card card-flush p-5 text-center">
          <div class="text-muted fs-8 fw-bold text-uppercase">Present</div>
          <div class="fs-2 fw-bold text-success">{{ totals.present_count ?? 0 }}</div>
        </div>
      </div>
      <div class="col-6 col-md-2">
        <div class="card card-flush p-5 text-center">
          <div class="text-muted fs-8 fw-bold text-uppercase">Late</div>
          <div class="fs-2 fw-bold text-warning">{{ totals.late_count ?? 0 }}</div>
        </div>
      </div>
      <div class="col-6 col-md-2">
        <div class="card card-flush p-5 text-center">
          <div class="text-muted fs-8 fw-bold text-uppercase">Absent</div>
          <div class="fs-2 fw-bold text-danger">{{ totals.absent_count ?? 0 }}</div>
        </div>
      </div>
      <div class="col-6 col-md-2">
        <div class="card card-flush p-5 text-center">
          <div class="text-muted fs-8 fw-bold text-uppercase">Not Marked</div>
          <div class="fs-2 fw-bold text-gray-600">{{ totals.not_marked_count ?? 0 }}</div>
        </div>
      </div>
      <div class="col-6 col-md-2">
        <div class="card card-flush p-5 text-center bg-light-primary">
          <div class="text-primary fs-8 fw-bold text-uppercase">Overall Rate</div>
          <div class="fs-2 fw-bold text-primary">{{ totals.attendance_percentage || "N/A" }}</div>
        </div>
      </div>
    </div>

    <!-- Member Summaries Table -->
    <ItemListContainer
      title="Member Monthly Totals"
      :refresh="true"
      :refresh-loading="store.loading"
      @refresh="loadReport"
    >
      <div class="table-responsive">
        <table class="table align-middle table-row-dashed fs-6 gy-4">
          <thead>
            <tr class="text-start text-muted fw-bold fs-7 text-uppercase gs-0">
              <th>Code</th>
              <th>Member</th>
              <th>Scheduled</th>
              <th>Attended</th>
              <th>Present</th>
              <th>Late</th>
              <th>Absent</th>
              <th>Leave</th>
              <th>Pending</th>
              <th>Rejected</th>
              <th>Not Marked</th>
              <th>Rate</th>
              <th class="text-end">Details</th>
            </tr>
          </thead>
          <tbody class="fw-semibold text-gray-700">
            <tr v-for="m in memberSummaries" :key="m.member_id">
              <td class="fw-bold text-primary">{{ m.member_code }}</td>
              <td class="fw-bold text-gray-900">{{ m.member_name }}</td>
              <td>{{ m.total_scheduled }}</td>
              <td class="fw-bold">{{ m.attended_count }}</td>
              <td class="text-success">{{ m.present_count }}</td>
              <td class="text-warning">{{ m.late_count }}</td>
              <td class="text-danger">{{ m.absent_count }}</td>
              <td class="text-info">{{ m.leave_count }}</td>
              <td>{{ m.pending_count }}</td>
              <td>{{ m.rejected_count }}</td>
              <td>{{ m.not_marked_count }}</td>
              <td>
                <span class="badge badge-light-primary fw-bold">{{ m.attendance_percentage }}</span>
              </td>
              <td class="text-end">
                <router-link
                  :to="{ name: 'person-monthly-report', params: { id: m.member_id } }"
                  class="btn btn-sm btn-light-primary"
                >
                  Open Profile
                </router-link>
              </td>
            </tr>
            <tr v-if="memberSummaries.length === 0">
              <td colspan="13" class="text-center text-muted py-6">No member monthly summaries match these filters.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </ItemListContainer>

    <!-- Occurrence Detail Breakdown Table -->
    <ItemListContainer title="Occurrence-Wise Attendance Detail">
      <div class="table-responsive">
        <table class="table align-middle table-row-dashed fs-6 gy-4">
          <thead>
            <tr class="text-start text-muted fw-bold fs-7 text-uppercase gs-0">
              <th>Member</th>
              <th>Place</th>
              <th>Session</th>
              <th>Date</th>
              <th>Result</th>
              <th>Submitted At</th>
              <th>Official Clock-In</th>
              <th>Approval</th>
              <th>Reviewer</th>
            </tr>
          </thead>
          <tbody class="fw-semibold text-gray-700">
            <tr v-for="(d, idx) in detailRows" :key="`${d.occurrence_id}-${d.member_id}-${idx}`">
              <td>
                <div class="fw-bold text-gray-900">{{ d.member_name }}</div>
                <div class="text-muted fs-8">{{ d.member_code }}</div>
              </td>
              <td>{{ d.place }}</td>
              <td>{{ d.session_name }}</td>
              <td>{{ d.session_date }} ({{ d.scheduled_start }})</td>
              <td>
                <span class="badge" :class="resultBadge(d.attendance_result)">{{ d.attendance_result }}</span>
              </td>
              <td>{{ formatTs(d.submitted_at) }}</td>
              <td>{{ formatTs(d.official_clock_in) }}</td>
              <td>{{ d.approval_status }}</td>
              <td>{{ d.reviewer || "--" }}</td>
            </tr>
            <tr v-if="detailRows.length === 0">
              <td colspan="9" class="text-center text-muted py-6">No occurrence records found for the selected filters.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </ItemListContainer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from "vue";
import ItemListContainer from "@/components/cards/ItemListContainer.vue";
import { useAttendanceStore } from "@/stores/attendanceStore";

const store = useAttendanceStore();
const now = new Date();

const filters = reactive<{
  month: string;
  place_id: number | undefined;
  class_session_id: number | undefined;
  member_id: number | undefined;
  status: string | undefined;
}>({
  month: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`,
  place_id: undefined,
  class_session_id: undefined,
  member_id: undefined,
  status: undefined,
});

const totals = computed(() => store.monthlyMembersReport?.totals || null);
const memberSummaries = computed(() => store.monthlyMembersReport?.member_summaries || []);
const detailRows = computed(() => store.monthlyMembersReport?.details || []);

const cleanParams = () => {
  const out: Record<string, any> = { month: filters.month };
  if (filters.place_id) out.place_id = filters.place_id;
  if (filters.class_session_id) out.class_session_id = filters.class_session_id;
  if (filters.member_id) out.member_id = filters.member_id;
  if (filters.status) out.status = filters.status;
  return out;
};

const loadReport = async () => {
  await store.fetchMembersMonthlyReport(cleanParams());
};

const doExport = async (format: "csv" | "xlsx") => {
  await store.exportMembersMonthlyReport(cleanParams(), format);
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

onMounted(async () => {
  await Promise.all([
    store.fetchPlaces({ perPage: 100 }),
    store.fetchSessions({ perPage: 100 }),
    store.fetchUsers({ perPage: 100 }),
  ]);
  await loadReport();
});
</script>
