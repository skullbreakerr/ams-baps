<template>
  <Filter
    @onfiltered="setDates"
    @onreset="recallFlag = !recallFlag; startDate = ''; endDate = ''"
    :appliedFilter="filterWithLabel"
    @removeCustomFilter="removeCustomFilter"
  >
    <template #dropdown>
      <div class="my-2">
        <span class="form-label fw-semibold mb-1">Place</span>
        <el-select class="my-2 w-100" v-model="placeFilter" clearable filterable placeholder="All Places">
          <el-option v-for="item in attendanceStore.getAllPlaces" :key="item.uuid" :value="item.name" :label="item.name" />
        </el-select>
      </div>
      <div class="my-2">
        <span class="form-label fw-semibold mb-1">Session</span>
        <el-select class="my-2 w-100" v-model="sessionFilter" clearable filterable placeholder="All Sessions">
          <el-option v-for="item in attendanceStore.getAllSessions" :key="item.uuid" :value="item.name" :label="item.name" />
        </el-select>
      </div>
      <div class="my-2">
        <span class="form-label fw-semibold mb-1">Status</span>
        <el-select class="my-2 w-100" v-model="statusFilter" clearable filterable placeholder="All Statuses">
          <el-option v-for="item in RECORD_STATUS_OPTIONS" :key="item.value" :value="item.value" :label="item.label" />
        </el-select>
      </div>
    </template>
  </Filter>

  <div>
    <div class="card">
      <div class="card-header border-0 pt-6">
        <div class="card-title">
          <Searchbar
            v-model="search"
            :placeholder-texts="placeholderTexts"
            @input="debouncedSearchItems($event)"
          />
        </div>

        <div class="filter-opt">
          <div class="filter-type-btn d-flex flex-wrap align-items-center justify-content-center mb-2">
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-3"
              @click="type = 'all'; filter = ''"
              :class="{ 'border border-primary-subtle rounded-pill border-3 py-1 px-3': type === 'all' }"
            >
              <KTIcon icon-name="questionnaire-tablet" icon-class="fs-1 text-primary me-1" />
              All
            </div>
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-3"
              @click="type = 'today'; filter = ''"
              :class="{ 'border border-success-subtle rounded-pill border-3 py-1 px-3': type === 'today' }"
            >
              <KTIcon icon-name="calendar-tick" icon-class="fs-1 text-success me-1" />
              Today
            </div>
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-3"
              @click="type = 'self'; filter = ''"
              :class="{ 'border border-warning-subtle rounded-pill border-3 py-1 px-3': type === 'self' }"
            >
              <KTIcon icon-name="user-tick" icon-class="fs-1 text-warning me-1" />
              Self Submitted
            </div>
          </div>

          <div class="sub-filter-btn d-flex flex-wrap align-items-center justify-content-center mb-2">
            <div
              v-for="st in RECORD_STATUS_OPTIONS"
              :key="st.value"
              class="d-flex align-items-center cursor-pointer mx-2"
              @click="filter = filter === st.value ? '' : st.value"
              :class="filter === st.value ? `border border-${st.color}-subtle rounded-pill border-3 py-1 px-3` : ''"
            >
              <KTIcon :icon-name="st.icon" :icon-class="`fs-1 text-${st.color} me-1`" />
              {{ st.label }}
            </div>
          </div>
        </div>

        <div class="card-toolbar">
          <div class="d-flex justify-content-end">
            <button
              v-if="canManageRecords"
              type="button"
              class="btn btn-primary"
              data-bs-toggle="modal"
              data-bs-target="#kt_modal_add_record"
            >
              <KTIcon icon-name="plus" icon-class="fs-2" />
              Add Record
            </button>

            <el-tooltip content="More options" placement="top">
              <el-dropdown trigger="click" placement="bottom-end">
                <button
                  type="button"
                  class="btn btn-icon btn-custom btn-active-color-primary ms-2"
                  style="border-radius: 8px"
                >
                  <KTIcon icon-name="dots-vertical" icon-class="fs-2" />
                </button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="$router.push('/attendance/mark')">
                      <KTIcon icon-name="calendar-tick" icon-class="fs-3 me-2 text-success" />
                      Mark Session Attendance
                    </el-dropdown-item>
                    <el-dropdown-item divided @click="exportRecords">
                      <KTIcon icon-name="exit-up" icon-class="fs-3 me-2 text-primary" />
                      Export Records CSV
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </el-tooltip>
          </div>
        </div>
      </div>

      <div class="card-header border-0 d-flex text-dark fw-bold fs-3 flex-row justify-content-between align-items-center my-2 py-4">
        <h2>
          Total {{ type === "all" ? "" : type.charAt(0).toUpperCase() + type.slice(1) }} Records :
          {{ meta?.total || 0 }}
        </h2>
        <h2>
          Present / Late Rate :
          {{ meta?.secondary_value || "0%" }}
        </h2>
        <el-tooltip content="Refresh Records" placement="top">
          <button type="button" class="btn btn-icon btn-sm me-2" @click="recallFlag = !recallFlag">
            <KTIcon icon-name="arrows-circle" icon-class="fs-2" :class="loading ? 'sync-icon-rotate' : ''" />
          </button>
        </el-tooltip>
      </div>

      <div class="tab-content">
        <div class="card-body pt-0">
          <Datatable
            :data="tableData"
            :header="tableHeader"
            :loading="loading"
            :enable-items-per-page-dropdown="true"
            @onSort="sortOrder = $event.order; sortCol = $event.label"
            @page-change="page = $event"
            :items-per-page="meta.per_page"
            @on-items-per-page-change="perPage = $event"
            :items-per-page-dropdown-enabled="true"
            :total="meta.total"
          >
            <template v-slot:id_syntax="{ row: rec }">
              <span class="fw-bold text-primary">{{ rec.id_syntax }}</span>
            </template>
            <template v-slot:member="{ row: rec }">
              <span class="fw-bold text-gray-800">{{ rec.member }}</span>
              <div class="text-muted fs-7">{{ rec.member_code }}</div>
            </template>
            <template v-slot:place="{ row: rec }">
              <span>{{ rec.place }}</span>
            </template>
            <template v-slot:session="{ row: rec }">
              <span>{{ rec.session }}</span>
            </template>
            <template v-slot:date="{ row: rec }">
              <span>{{ formatDate(rec.date) }}</span>
            </template>
            <template v-slot:check_in_time="{ row: rec }">
              <span>{{ rec.check_in_time || "--" }}</span>
            </template>
            <template v-slot:markedBy="{ row: rec }">
              <span>{{ rec.markedBy }}</span>
            </template>
            <template v-slot:status="{ row: rec }">
              <AttendanceStatusDropdown
                v-if="canManageRecords"
                v-model="rec.status"
                :options="RECORD_STATUS_OPTIONS"
                @statusChanged="(val) => attendanceStore.updateRecordStatus(rec.uuid, val)"
              />
              <span v-else class="badge" :class="statusBadgeClass(rec.status)">
                {{ rec.status || "PENDING" }}
              </span>
            </template>
            <template v-slot:actions="{ row: rec }">
              <div v-if="canManageRecords" class="d-flex justify-content-end align-items-center">
                <el-tooltip content="Edit Record" placement="top" :teleported="true">
                  <a
                    type="button"
                    data-bs-toggle="modal"
                    data-bs-target="#kt_modal_update_record"
                    @click="selectedRecord = rec"
                  >
                    <KTIcon
                      icon-name="pencil"
                      icon-class="fs-3 text-primary bg-primary bg-opacity-10 p-3 rounded me-2 text-hover-white bg-hover-primary"
                    />
                  </a>
                </el-tooltip>
                <el-tooltip content="Delete Record" placement="top" :teleported="true">
                  <a type="button" @click="deleteConfirmation(rec)">
                    <KTIcon
                      icon-name="trash"
                      icon-class="fs-3 text-danger bg-danger bg-opacity-10 p-3 rounded text-hover-white bg-hover-danger"
                    />
                  </a>
                </el-tooltip>
              </div>
              <span v-else class="text-muted fs-8">Read-only</span>
            </template>
          </Datatable>
        </div>
      </div>
    </div>
  </div>

  <AddAttendanceRecordModal @submit="recallFlag = !recallFlag" />
  <UpdateAttendanceRecordModal @submit="recallFlag = !recallFlag" :recordData="selectedRecord" />
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import Filter from "@/components/widgets/filter/Filter.vue";
import Searchbar from "@/components/search/Searchbar.vue";
import Datatable from "@/components/kt-datatable/KTDataTable.vue";
import AttendanceStatusDropdown from "@/components/dropdown/AttendanceStatusDropdown.vue";
import AddAttendanceRecordModal from "@/components/modals/attendance/AddAttendanceRecordModal.vue";
import UpdateAttendanceRecordModal from "@/components/modals/attendance/UpdateAttendanceRecordModal.vue";
import { debounce } from "@/core/helpers/debounce";
import { formatDate } from "@/core/helpers/date";
import { downloadCsv, useAttendanceStore, type AttendanceRecordItem } from "@/stores/attendanceStore";
import { RECORD_STATUS_OPTIONS } from "@/core/data/attendanceConstants";
import { useAuthStore } from "@/stores/auth";
import swal from "@/components/swal/swalFire";

const attendanceStore = useAttendanceStore();
const authStore = useAuthStore();
const canManageRecords = computed(() =>
  ["ADMIN", "SUB_ADMIN"].includes(authStore.user?.role || "")
);

const statusBadgeClass = (status: string) => {
  if (status === "PRESENT") return "badge-light-success";
  if (status === "LATE") return "badge-light-warning";
  if (status === "ABSENT") return "badge-light-danger";
  if (status === "LEAVE") return "badge-light-info";
  return "badge-light-secondary";
};

const placeFilter = ref("");
const sessionFilter = ref("");
const statusFilter = ref("");

const filterWithLabel = computed(() => {
  const filters: Array<{ label: string; value: string }> = [];
  if (placeFilter.value) filters.push({ label: "Place", value: placeFilter.value });
  if (sessionFilter.value) filters.push({ label: "Session", value: sessionFilter.value });
  if (statusFilter.value) filters.push({ label: "Status", value: statusFilter.value });
  return filters;
});

const placeholderTexts = ["Record ID", "Member", "Place", "Session", "Marked By"];
const selectedRecord = ref<Partial<AttendanceRecordItem>>({});
const tableData = computed(() => attendanceStore.getRecordsList);
const meta = computed(() => attendanceStore.recordsMeta);
const loading = computed(() => attendanceStore.isLoading);

const tableHeader = ref([
  { columnName: "Record ID", columnLabel: "id_syntax", sortEnabled: true, columnWidth: 130 },
  { columnName: "Member", columnLabel: "member", sortEnabled: true, columnWidth: 150 },
  { columnName: "Place", columnLabel: "place", sortEnabled: true, columnWidth: 130 },
  { columnName: "Session", columnLabel: "session", sortEnabled: true, columnWidth: 140 },
  { columnName: "Date", columnLabel: "date", sortEnabled: true, columnWidth: 120 },
  { columnName: "Check-In", columnLabel: "check_in_time", columnWidth: 95 },
  { columnName: "Marked By", columnLabel: "markedBy", columnWidth: 130 },
  { columnName: "Status", columnLabel: "status", columnWidth: 140 },
  { columnName: "Actions", columnLabel: "actions", columnWidth: 100 },
]);

const recallFlag = ref(false);
const perPage = ref(10);
const filter = ref("");
const type = ref("all");
const page = ref(1);
const sortOrder = ref("");
const sortCol = ref("");
const search = ref("");
const startDate = ref("");
const endDate = ref("");

const setDates = (fromDate = "", toDate = "") => {
  startDate.value = fromDate ? `${fromDate} 00:00:00` : "";
  endDate.value = toDate ? `${toDate} 23:59:59` : "";
};

const fetchRecordsData = async () => {
  await attendanceStore.fetchRecords({
    perPage: perPage.value,
    page: page.value,
    startDate: startDate.value,
    endDate: endDate.value,
    filter: filter.value,
    type: type.value,
    search: search.value,
    sortOrder: sortOrder.value,
    sortCol: sortCol.value,
    placeFilter: placeFilter.value,
    sessionFilter: sessionFilter.value,
    statusFilter: statusFilter.value,
  });
};

const debouncedSearchItems = debounce((event: Event) => {
  search.value = (event.target as HTMLInputElement).value;
}, 400);

watch(
  [perPage, page, search, type, filter, recallFlag, startDate, endDate, sortCol, sortOrder, placeFilter, sessionFilter, statusFilter],
  () => {
    fetchRecordsData();
  }
);

onMounted(() => {
  fetchRecordsData();
});

const exportRecords = () => {
  const headers = ["Record ID", "Member", "Code", "Place", "Session", "Date", "Check-In", "Marked By", "Status"];
  const rows = tableData.value.map((r) => [
    r.id_syntax,
    r.member,
    r.member_code,
    r.place,
    r.session,
    r.date,
    r.check_in_time,
    r.markedBy,
    r.status,
  ]);
  downloadCsv("attendance-records.csv", headers, rows);
};

const deleteConfirmation = async (record: AttendanceRecordItem) => {
  const result = await swal.delete({
    title: "Are you sure?",
    html: `
      <div class="fs-4 mb-2">You are about to delete attendance record <span class="text-primary fw-bold">#${record.id_syntax}</span>.</div>
      <div class="fs-5">Member: <strong class="fw-bolder">${record.member}</strong>.</div>
      <div class="text-muted mt-4">This action cannot be undone.</div>
    `,
  });
  if (result.isConfirmed) {
    await attendanceStore.deleteRecord(record.uuid);
    recallFlag.value = !recallFlag.value;
  }
};

const removeCustomFilter = (label: string) => {
  if (label === "Place") placeFilter.value = "";
  else if (label === "Session") sessionFilter.value = "";
  else if (label === "Status") statusFilter.value = "";
};
</script>
