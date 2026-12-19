<template>
  <Filter
    @onfiltered="setDates"
    @onreset="recallFlag = !recallFlag; startDate = ''; endDate = ''"
    :appliedFilter="filterWithLabel"
    @removeCustomFilter="removeCustomFilter"
  >
    <template #dropdown>
      <div class="my-2">
        <span class="form-label fw-semibold mb-1">Scope</span>
        <el-select class="my-2 w-100" v-model="scopeFilter" clearable filterable placeholder="All Scopes">
          <el-option v-for="item in HOLIDAY_SCOPES" :key="item.value" :value="item.value" :label="item.label" />
        </el-select>
      </div>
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
              <KTIcon icon-name="calendar" icon-class="fs-1 text-primary me-1" />
              All
            </div>
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-3"
              @click="type = 'organization'; filter = ''"
              :class="{ 'border border-info-subtle rounded-pill border-3 py-1 px-3': type === 'organization' }"
            >
              <KTIcon icon-name="home" icon-class="fs-1 text-info me-1" />
              Organization
            </div>
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-3"
              @click="type = 'place'; filter = ''"
              :class="{ 'border border-success-subtle rounded-pill border-3 py-1 px-3': type === 'place' }"
            >
              <KTIcon icon-name="geolocation" icon-class="fs-1 text-success me-1" />
              Place Specific
            </div>
          </div>

          <div class="sub-filter-btn d-flex flex-wrap align-items-center justify-content-center mb-2">
            <div
              class="d-flex align-items-center cursor-pointer mx-2"
              @click="filter = filter === 'upcoming' ? '' : 'upcoming'"
              :class="filter === 'upcoming' ? 'border border-primary-subtle rounded-pill border-3 py-1 px-3' : ''"
            >
              <KTIcon icon-name="calendar-add" icon-class="fs-1 text-primary me-1" />
              Upcoming
            </div>
            <div
              class="d-flex align-items-center cursor-pointer mx-2"
              @click="filter = filter === 'skip' ? '' : 'skip'"
              :class="filter === 'skip' ? 'border border-warning-subtle rounded-pill border-3 py-1 px-3' : ''"
            >
              <KTIcon icon-name="shield-tick" icon-class="fs-1 text-warning me-1" />
              Sessions Skipped
            </div>
          </div>
        </div>

        <div class="card-toolbar">
          <div class="d-flex justify-content-end">
            <button type="button" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#kt_modal_add_holiday">
              <KTIcon icon-name="plus" icon-class="fs-2" />
              Add Holiday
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
                    <el-dropdown-item @click="exportHolidays">
                      <KTIcon icon-name="exit-up" icon-class="fs-3 me-2 text-primary" />
                      Export Holidays CSV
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
          Total {{ type === "all" ? "" : type.charAt(0).toUpperCase() + type.slice(1) }} Holidays :
          {{ meta?.total || 0 }}
        </h2>
        <h2>
          Upcoming Holidays :
          {{ meta?.secondary_value || 0 }}
        </h2>
        <el-tooltip content="Refresh Holidays" placement="top">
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
            <template v-slot:id_syntax="{ row: holiday }">
              <span class="fw-bold text-primary">{{ holiday.id_syntax }}</span>
            </template>
            <template v-slot:title="{ row: holiday }">
              <span class="fw-bold text-gray-800">{{ holiday.title }}</span>
            </template>
            <template v-slot:date="{ row: holiday }">
              <span>{{ formatDate(holiday.date) }}</span>
            </template>
            <template v-slot:scope="{ row: holiday }">
              <span class="badge" :class="getStatusBadgeClass(holiday.scope)">{{ holiday.scope }}</span>
            </template>
            <template v-slot:place="{ row: holiday }">
              <span>{{ holiday.place }}</span>
            </template>
            <template v-slot:createdBy="{ row: holiday }">
              <span>{{ holiday.createdBy }}</span>
            </template>
            <template v-slot:actions="{ row: holiday }">
              <div class="d-flex justify-content-end align-items-center">
                <el-tooltip content="Edit Holiday" placement="top" :teleported="true">
                  <a
                    type="button"
                    data-bs-toggle="modal"
                    data-bs-target="#kt_modal_update_holiday"
                    @click="selectedHoliday = holiday"
                  >
                    <KTIcon
                      icon-name="pencil"
                      icon-class="fs-3 text-primary bg-primary bg-opacity-10 p-3 rounded me-2 text-hover-white bg-hover-primary"
                    />
                  </a>
                </el-tooltip>
                <el-tooltip content="Delete Holiday" placement="top" :teleported="true">
                  <a type="button" @click="deleteConfirmation(holiday)">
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

  <AddHolidayModal @submit="recallFlag = !recallFlag" />
  <UpdateHolidayModal @submit="recallFlag = !recallFlag" :holidayData="selectedHoliday" />
</template>

<script lang="ts">
export default {
  name: "AttendanceHolidays",
};
</script>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import Filter from "@/components/widgets/filter/Filter.vue";
import Searchbar from "@/components/search/Searchbar.vue";
import Datatable from "@/components/kt-datatable/KTDataTable.vue";
import AddHolidayModal from "@/components/modals/attendance/AddHolidayModal.vue";
import UpdateHolidayModal from "@/components/modals/attendance/UpdateHolidayModal.vue";
import { debounce } from "@/core/helpers/debounce";
import { formatDate } from "@/core/helpers/date";
import { downloadCsv, useAttendanceStore, type HolidayRecord } from "@/stores/attendanceStore";
import { getStatusBadgeClass, HOLIDAY_SCOPES } from "@/core/data/attendanceConstants";
import swal from "@/components/swal/swalFire";

const attendanceStore = useAttendanceStore();

const scopeFilter = ref("");
const placeFilter = ref("");

const filterWithLabel = computed(() => {
  const filters: Array<{ label: string; value: string }> = [];
  if (scopeFilter.value) filters.push({ label: "Scope", value: scopeFilter.value });
  if (placeFilter.value) filters.push({ label: "Place", value: placeFilter.value });
  return filters;
});

const placeholderTexts = ["Holiday ID", "Title", "Scope", "Place"];
const selectedHoliday = ref<Partial<HolidayRecord>>({});
const tableData = computed(() => attendanceStore.getHolidaysList);
const meta = computed(() => attendanceStore.holidaysMeta);
const loading = computed(() => attendanceStore.isLoading);

const tableHeader = ref([
  { columnName: "ID", columnLabel: "id_syntax", sortEnabled: true, columnWidth: 110 },
  { columnName: "Holiday", columnLabel: "title", sortEnabled: true, columnWidth: 200 },
  { columnName: "Date", columnLabel: "date", sortEnabled: true, columnWidth: 130 },
  { columnName: "Scope", columnLabel: "scope", columnWidth: 140 },
  { columnName: "Place", columnLabel: "place", columnWidth: 150 },
  { columnName: "Created By", columnLabel: "createdBy", columnWidth: 130 },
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

const fetchHolidaysData = async () => {
  await attendanceStore.fetchHolidays({
    perPage: perPage.value,
    page: page.value,
    startDate: startDate.value,
    endDate: endDate.value,
    filter: filter.value,
    type: type.value,
    search: search.value,
    sortOrder: sortOrder.value,
    sortCol: sortCol.value,
    scopeFilter: scopeFilter.value,
    placeFilter: placeFilter.value,
  });
};

const debouncedSearchItems = debounce((event: Event) => {
  search.value = (event.target as HTMLInputElement).value;
}, 400);

watch(
  [perPage, page, search, type, filter, recallFlag, startDate, endDate, sortCol, sortOrder, scopeFilter, placeFilter],
  () => {
    fetchHolidaysData();
  }
);

onMounted(() => {
  fetchHolidaysData();
});

const exportHolidays = () => {
  const headers = ["ID", "Holiday", "Date", "Scope", "Place", "Created By"];
  const rows = tableData.value.map((h) => [
    h.id_syntax,
    h.title,
    h.date,
    h.scope,
    h.place,
    h.createdBy,
  ]);
  downloadCsv("holidays.csv", headers, rows);
};

const deleteConfirmation = async (holiday: HolidayRecord) => {
  const result = await swal.delete({
    title: "Are you sure?",
    html: `
      <div class="fs-4 mb-2">You are about to delete holiday <span class="text-primary fw-bold">#${holiday.id_syntax}</span>.</div>
      <div class="fs-5">Holiday: <strong class="fw-bolder">${holiday.title}</strong>.</div>
      <div class="text-muted mt-4">This action cannot be undone.</div>
    `,
  });
  if (result.isConfirmed) {
    await attendanceStore.deleteHoliday(holiday.uuid);
    recallFlag.value = !recallFlag.value;
  }
};

const removeCustomFilter = (label: string) => {
  if (label === "Scope") scopeFilter.value = "";
  else if (label === "Place") placeFilter.value = "";
};
</script>
