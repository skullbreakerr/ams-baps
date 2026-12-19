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
              <KTIcon icon-name="chart-simple" icon-class="fs-1 text-primary me-1" />
              All
            </div>
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-3"
              @click="type = 'place'; filter = ''"
              :class="{ 'border border-info-subtle rounded-pill border-3 py-1 px-3': type === 'place' }"
            >
              <KTIcon icon-name="geolocation" icon-class="fs-1 text-info me-1" />
              By Place
            </div>
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-3"
              @click="type = 'session'; filter = ''"
              :class="{ 'border border-success-subtle rounded-pill border-3 py-1 px-3': type === 'session' }"
            >
              <KTIcon icon-name="calendar" icon-class="fs-1 text-success me-1" />
              By Session
            </div>
          </div>

          <div class="sub-filter-btn d-flex flex-wrap align-items-center justify-content-center mb-2">
            <div
              class="d-flex align-items-center cursor-pointer mx-2"
              @click="filter = filter === 'target_met' ? '' : 'target_met'"
              :class="filter === 'target_met' ? 'border border-success-subtle rounded-pill border-3 py-1 px-3' : ''"
            >
              <KTIcon icon-name="check-circle" icon-class="fs-1 text-success me-1" />
              ≥ 85% Rate
            </div>
            <div
              class="d-flex align-items-center cursor-pointer mx-2"
              @click="filter = filter === 'attention' ? '' : 'attention'"
              :class="filter === 'attention' ? 'border border-danger-subtle rounded-pill border-3 py-1 px-3' : ''"
            >
              <KTIcon icon-name="chart-line-down-2" icon-class="fs-1 text-danger me-1" />
              &lt; 85% Needs Attention
            </div>
          </div>
        </div>

        <div class="card-toolbar">
          <div class="d-flex justify-content-end">
            <button type="button" class="btn btn-primary" @click="exportReports">
              <KTIcon icon-name="exit-up" icon-class="fs-2" />
              Export Report
            </button>
          </div>
        </div>
      </div>

      <div class="card-header border-0 d-flex text-dark fw-bold fs-3 flex-row justify-content-between align-items-center my-2 py-4">
        <h2>
          Total {{ type === "all" ? "" : type.charAt(0).toUpperCase() + type.slice(1) }} Entries :
          {{ meta?.total || 0 }}
        </h2>
        <h2>
          Overall Attendance Rate :
          {{ meta?.secondary_value || "0%" }}
        </h2>
        <el-tooltip content="Refresh Reports" placement="top">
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
            <template v-slot:name="{ row: rep }">
              <span class="fw-bold text-gray-800">{{ rep.name }}</span>
            </template>
            <template v-slot:category="{ row: rep }">
              <span class="badge badge-light-primary">{{ rep.category }}</span>
            </template>
            <template v-slot:place="{ row: rep }">
              <span>{{ rep.place }}</span>
            </template>
            <template v-slot:scheduled="{ row: rep }">
              <span>{{ rep.scheduled }}</span>
            </template>
            <template v-slot:present="{ row: rep }">
              <span class="text-success fw-bold">{{ rep.present }}</span>
            </template>
            <template v-slot:absent="{ row: rep }">
              <span class="text-danger fw-bold">{{ rep.absent }}</span>
            </template>
            <template v-slot:late="{ row: rep }">
              <span class="text-warning fw-bold">{{ rep.late }}</span>
            </template>
            <template v-slot:leave="{ row: rep }">
              <span>{{ rep.leave }}</span>
            </template>
            <template v-slot:rate_num="{ row: rep }">
              <span
                class="badge"
                :class="rep.rate_num >= 85 ? 'badge-light-success' : 'badge-light-warning'"
              >
                {{ rep.rate }}
              </span>
            </template>
          </Datatable>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
export default {
  name: "AttendanceReports",
};
</script>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import Filter from "@/components/widgets/filter/Filter.vue";
import Searchbar from "@/components/search/Searchbar.vue";
import Datatable from "@/components/kt-datatable/KTDataTable.vue";
import { debounce } from "@/core/helpers/debounce";
import { downloadCsv, useAttendanceStore } from "@/stores/attendanceStore";

const attendanceStore = useAttendanceStore();

const placeFilter = ref("");

const filterWithLabel = computed(() => {
  const filters: Array<{ label: string; value: string }> = [];
  if (placeFilter.value) filters.push({ label: "Place", value: placeFilter.value });
  return filters;
});

const placeholderTexts = ["Place", "Session", "Category", "Rate"];
const tableData = computed(() => attendanceStore.getReportsList);
const meta = computed(() => attendanceStore.reportsMeta);
const loading = computed(() => attendanceStore.isLoading);

const tableHeader = ref([
  { columnName: "Place / Session", columnLabel: "name", sortEnabled: true, columnWidth: 180 },
  { columnName: "Category", columnLabel: "category", columnWidth: 110 },
  { columnName: "Place", columnLabel: "place", sortEnabled: true, columnWidth: 140 },
  { columnName: "Scheduled", columnLabel: "scheduled", sortEnabled: true, columnWidth: 110 },
  { columnName: "Present", columnLabel: "present", sortEnabled: true, columnWidth: 100 },
  { columnName: "Absent", columnLabel: "absent", sortEnabled: true, columnWidth: 100 },
  { columnName: "Late", columnLabel: "late", sortEnabled: true, columnWidth: 90 },
  { columnName: "Leave", columnLabel: "leave", sortEnabled: true, columnWidth: 90 },
  { columnName: "Attendance Rate", columnLabel: "rate_num", sortEnabled: true, columnWidth: 130 },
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

const fetchReportsData = async () => {
  await attendanceStore.fetchReports({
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
  });
};

const debouncedSearchItems = debounce((event: Event) => {
  search.value = (event.target as HTMLInputElement).value;
}, 400);

watch(
  [perPage, page, search, type, filter, recallFlag, startDate, endDate, sortCol, sortOrder, placeFilter],
  () => {
    fetchReportsData();
  }
);

onMounted(() => {
  fetchReportsData();
});

const exportReports = () => {
  const headers = ["Name", "Category", "Place", "Scheduled", "Present", "Absent", "Late", "Leave", "Rate"];
  const rows = tableData.value.map((r) => [
    r.name,
    r.category,
    r.place,
    r.scheduled,
    r.present,
    r.absent,
    r.late,
    r.leave,
    r.rate,
  ]);
  downloadCsv("attendance-reports.csv", headers, rows);
};

const removeCustomFilter = (label: string) => {
  if (label === "Place") placeFilter.value = "";
};
</script>
