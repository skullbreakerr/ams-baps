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
        <span class="form-label fw-semibold mb-1">Weekday</span>
        <el-select class="my-2 w-100" v-model="dayFilter" clearable filterable placeholder="All Weekdays">
          <el-option v-for="d in WEEKDAYS" :key="d" :value="d" :label="d" />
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
              <KTIcon icon-name="calendar" icon-class="fs-1 text-primary me-1" />
              All
            </div>
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-3"
              @click="type = 'active'; filter = ''"
              :class="{ 'border border-success-subtle rounded-pill border-3 py-1 px-3': type === 'active' }"
            >
              <KTIcon icon-name="check-circle" icon-class="fs-1 text-success me-1" />
              Active
            </div>
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-3"
              @click="type = 'paused'; filter = ''"
              :class="{ 'border border-warning-subtle rounded-pill border-3 py-1 px-3': type === 'paused' }"
            >
              <KTIcon icon-name="timer" icon-class="fs-1 text-warning me-1" />
              Paused
            </div>
          </div>

          <div class="sub-filter-btn d-flex flex-wrap align-items-center justify-content-center mb-2">
            <div
              class="d-flex align-items-center cursor-pointer mx-2"
              @click="filter = filter === 'weekdays' ? '' : 'weekdays'"
              :class="filter === 'weekdays' ? 'border border-info-subtle rounded-pill border-3 py-1 px-3' : ''"
            >
              <KTIcon icon-name="time" icon-class="fs-1 text-info me-1" />
              Mon–Fri
            </div>
            <div
              class="d-flex align-items-center cursor-pointer mx-2"
              @click="filter = filter === 'weekend' ? '' : 'weekend'"
              :class="filter === 'weekend' ? 'border border-success-subtle rounded-pill border-3 py-1 px-3' : ''"
            >
              <KTIcon icon-name="calendar-tick" icon-class="fs-1 text-success me-1" />
              Weekend
            </div>
            <div
              class="d-flex align-items-center cursor-pointer mx-2"
              @click="filter = filter === 'auto' ? '' : 'auto'"
              :class="filter === 'auto' ? 'border border-primary-subtle rounded-pill border-3 py-1 px-3' : ''"
            >
              <KTIcon icon-name="arrows-circle" icon-class="fs-1 text-primary me-1" />
              Auto-Generate
            </div>
          </div>
        </div>

        <div class="card-toolbar">
          <div class="d-flex justify-content-end">
            <button type="button" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#kt_modal_add_schedule">
              <KTIcon icon-name="plus" icon-class="fs-2" />
              Add Schedule Rule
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
                    <el-dropdown-item @click="exportSchedules">
                      <KTIcon icon-name="exit-up" icon-class="fs-3 me-2 text-primary" />
                      Export Schedules CSV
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
          Total {{ type === "all" ? "" : type.charAt(0).toUpperCase() + type.slice(1) }} Rules :
          {{ meta?.total || 0 }}
        </h2>
        <h2>
          Configured Time Slots :
          {{ meta?.secondary_value || 0 }}
        </h2>
        <el-tooltip content="Refresh Schedules" placement="top">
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
            <template v-slot:id_syntax="{ row: schedule }">
              <span class="fw-bold text-primary">{{ schedule.id_syntax }}</span>
            </template>
            <template v-slot:rule_name="{ row: schedule }">
              <span class="fw-bold text-gray-800">{{ schedule.rule_name }}</span>
            </template>
            <template v-slot:session="{ row: schedule }">
              <span>{{ schedule.session }}</span>
            </template>
            <template v-slot:place="{ row: schedule }">
              <span>{{ schedule.place }}</span>
            </template>
            <template v-slot:day="{ row: schedule }">
              <span class="badge badge-light-primary">{{ schedule.day }}</span>
            </template>
            <template v-slot:timing="{ row: schedule }">
              <span>{{ schedule.start }} – {{ schedule.end }}</span>
            </template>
            <template v-slot:effective="{ row: schedule }">
              <span>{{ schedule.effective }}</span>
            </template>
            <template v-slot:status="{ row: schedule }">
              <span class="badge" :class="getStatusBadgeClass(schedule.status)">{{ schedule.status }}</span>
            </template>
            <template v-slot:actions="{ row: schedule }">
              <div class="d-flex justify-content-end align-items-center">
                <el-tooltip content="Edit Schedule Rule" placement="top" :teleported="true">
                  <a
                    type="button"
                    data-bs-toggle="modal"
                    data-bs-target="#kt_modal_update_schedule"
                    @click="selectedSchedule = schedule"
                  >
                    <KTIcon
                      icon-name="pencil"
                      icon-class="fs-3 text-primary bg-primary bg-opacity-10 p-3 rounded me-2 text-hover-white bg-hover-primary"
                    />
                  </a>
                </el-tooltip>
                <el-tooltip content="Delete Schedule Rule" placement="top" :teleported="true">
                  <a type="button" @click="deleteConfirmation(schedule)">
                    <KTIcon
                      icon-name="trash"
                      icon-class="fs-3 text-danger bg-danger bg-opacity-10 p-3 rounded text-hover-white bg-hover-danger"
                    />
                  </a>
                </el-tooltip>
              </div>
            </template>
          </Datatable>
        </div>
      </div>
    </div>
  </div>

  <AddScheduleModal @submit="recallFlag = !recallFlag" />
  <UpdateScheduleModal @submit="recallFlag = !recallFlag" :scheduleData="selectedSchedule" />
</template>

<script lang="ts">
export default {
  name: "AttendanceSchedules",
};
</script>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import Filter from "@/components/widgets/filter/Filter.vue";
import Searchbar from "@/components/search/Searchbar.vue";
import Datatable from "@/components/kt-datatable/KTDataTable.vue";
import AddScheduleModal from "@/components/modals/attendance/AddScheduleModal.vue";
import UpdateScheduleModal from "@/components/modals/attendance/UpdateScheduleModal.vue";
import { debounce } from "@/core/helpers/debounce";
import { downloadCsv, useAttendanceStore, type ScheduleRecord } from "@/stores/attendanceStore";
import { getStatusBadgeClass, WEEKDAYS } from "@/core/data/attendanceConstants";
import swal from "@/components/swal/swalFire";

const attendanceStore = useAttendanceStore();

const placeFilter = ref("");
const sessionFilter = ref("");
const dayFilter = ref("");

const filterWithLabel = computed(() => {
  const filters: Array<{ label: string; value: string }> = [];
  if (placeFilter.value) filters.push({ label: "Place", value: placeFilter.value });
  if (sessionFilter.value) filters.push({ label: "Session", value: sessionFilter.value });
  if (dayFilter.value) filters.push({ label: "Weekday", value: dayFilter.value });
  return filters;
});

const placeholderTexts = ["Rule ID", "Rule Name", "Session", "Place", "Weekday"];
const selectedSchedule = ref<Partial<ScheduleRecord>>({});
const tableData = computed(() => attendanceStore.getSchedulesList);
const meta = computed(() => attendanceStore.schedulesMeta);
const loading = computed(() => attendanceStore.isLoading);

const tableHeader = ref([
  { columnName: "Rule ID", columnLabel: "id_syntax", sortEnabled: true, columnWidth: 110 },
  { columnName: "Rule Name", columnLabel: "rule_name", sortEnabled: true, columnWidth: 170 },
  { columnName: "Session", columnLabel: "session", sortEnabled: true, columnWidth: 140 },
  { columnName: "Place", columnLabel: "place", sortEnabled: true, columnWidth: 130 },
  { columnName: "Primary Day", columnLabel: "day", columnWidth: 110 },
  { columnName: "Timing", columnLabel: "timing", columnWidth: 120 },
  { columnName: "Effective From", columnLabel: "effective", columnWidth: 130 },
  { columnName: "Status", columnLabel: "status", columnWidth: 100 },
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

const fetchSchedulesData = async () => {
  await attendanceStore.fetchSchedules({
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
    dayFilter: dayFilter.value,
  });
};

const debouncedSearchItems = debounce((event: Event) => {
  search.value = (event.target as HTMLInputElement).value;
}, 400);

watch(
  [perPage, page, search, type, filter, recallFlag, startDate, endDate, sortCol, sortOrder, placeFilter, sessionFilter, dayFilter],
  () => {
    fetchSchedulesData();
  }
);

onMounted(() => {
  fetchSchedulesData();
});

const exportSchedules = () => {
  const headers = ["Rule ID", "Rule Name", "Session", "Place", "Day", "Start", "End", "Effective", "Status"];
  const rows = tableData.value.map((s) => [
    s.id_syntax,
    s.rule_name,
    s.session,
    s.place,
    s.day,
    s.start,
    s.end,
    s.effective,
    s.status,
  ]);
  downloadCsv("schedule-rules.csv", headers, rows);
};

const deleteConfirmation = async (schedule: ScheduleRecord) => {
  const result = await swal.delete({
    title: "Are you sure?",
    html: `
      <div class="fs-4 mb-2">You are about to delete schedule rule <span class="text-primary fw-bold">#${schedule.id_syntax}</span>.</div>
      <div class="fs-5">Rule: <strong class="fw-bolder">${schedule.rule_name}</strong>.</div>
      <div class="text-muted mt-4">This action cannot be undone.</div>
    `,
  });
  if (result.isConfirmed) {
    await attendanceStore.deleteSchedule(schedule.uuid);
    recallFlag.value = !recallFlag.value;
  }
};

const removeCustomFilter = (label: string) => {
  if (label === "Place") placeFilter.value = "";
  else if (label === "Session") sessionFilter.value = "";
  else if (label === "Weekday") dayFilter.value = "";
};
</script>
