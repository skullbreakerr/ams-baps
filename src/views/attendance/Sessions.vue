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
        <span class="form-label fw-semibold mb-1">Status</span>
        <el-select class="my-2 w-100" v-model="statusFilter" clearable filterable placeholder="All Statuses">
          <el-option v-for="item in ENTITY_STATUS_OPTIONS" :key="item.value" :value="item.value" :label="item.label" />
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
              @click="type = 'regular'; filter = ''"
              :class="{ 'border border-success-subtle rounded-pill border-3 py-1 px-3': type === 'regular' }"
            >
              <KTIcon icon-name="calendar-tick" icon-class="fs-1 text-success me-1" />
              Regular
            </div>
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-3"
              @click="type = 'special'; filter = ''"
              :class="{ 'border border-warning-subtle rounded-pill border-3 py-1 px-3': type === 'special' }"
            >
              <KTIcon icon-name="calendar-add" icon-class="fs-1 text-warning me-1" />
              Special Event
            </div>
          </div>

          <div class="sub-filter-btn d-flex flex-wrap align-items-center justify-content-center mb-2">
            <div
              v-for="freq in ['Daily', 'Weekly', 'Weekend']"
              :key="freq"
              class="d-flex align-items-center cursor-pointer mx-2"
              @click="filter = filter === freq ? '' : freq"
              :class="filter === freq ? 'border border-info-subtle rounded-pill border-3 py-1 px-3' : ''"
            >
              <KTIcon icon-name="time" icon-class="fs-1 text-info me-1" />
              {{ freq }}
            </div>
          </div>
        </div>

        <div class="card-toolbar">
          <div class="d-flex justify-content-end">
            <button type="button" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#kt_modal_add_session">
              <KTIcon icon-name="plus" icon-class="fs-2" />
              Add Session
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
                    <el-dropdown-item @click="exportSessions">
                      <KTIcon icon-name="exit-up" icon-class="fs-3 me-2 text-primary" />
                      Export Sessions CSV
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
          Total {{ type === "all" ? "" : type.charAt(0).toUpperCase() + type.slice(1) }} Sessions :
          {{ meta?.total || 0 }}
        </h2>
        <h2>
          Expected Participants :
          {{ meta?.secondary_value || 0 }}
        </h2>
        <el-tooltip content="Refresh Sessions" placement="top">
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
            <template v-slot:id_syntax="{ row: session }">
              <span class="fw-bold text-primary">{{ session.id_syntax }}</span>
            </template>
            <template v-slot:name="{ row: session }">
              <span class="fw-bold text-gray-800">{{ session.name }}</span>
            </template>
            <template v-slot:category="{ row: session }">
              <span class="badge badge-light-info">{{ session.category }}</span>
            </template>
            <template v-slot:place="{ row: session }">
              <span>{{ session.place }}</span>
            </template>
            <template v-slot:duration="{ row: session }">
              <span>{{ session.duration }}</span>
            </template>
            <template v-slot:schedule="{ row: session }">
              <span>{{ session.schedule }}</span>
            </template>
            <template v-slot:participants="{ row: session }">
              <span class="fw-semibold">{{ session.participants }}</span>
            </template>
            <template v-slot:status="{ row: session }">
              <span class="badge" :class="getStatusBadgeClass(session.status)">{{ session.status }}</span>
            </template>
            <template v-slot:updated_at="{ row: session }">
              <span>
                {{ formatDate(session.updated_at, "DD-MM-YY HH:mm") }}<br />
                ({{ session.updated_by || "--" }})
              </span>
            </template>
            <template v-slot:actions="{ row: session }">
              <div class="d-flex justify-content-end align-items-center">
                <el-tooltip content="Edit Session" placement="top" :teleported="true">
                  <a
                    type="button"
                    data-bs-toggle="modal"
                    data-bs-target="#kt_modal_update_session"
                    @click="selectedSession = session"
                  >
                    <KTIcon
                      icon-name="pencil"
                      icon-class="fs-3 text-primary bg-primary bg-opacity-10 p-3 rounded me-2 text-hover-white bg-hover-primary"
                    />
                  </a>
                </el-tooltip>
                <el-tooltip content="Delete Session" placement="top" :teleported="true">
                  <a type="button" @click="deleteConfirmation(session)">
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

  <AddSessionModal @submit="recallFlag = !recallFlag" />
  <UpdateSessionModal @submit="recallFlag = !recallFlag" :sessionData="selectedSession" />
</template>

<script lang="ts">
export default {
  name: "AttendanceSessions",
};
</script>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import Filter from "@/components/widgets/filter/Filter.vue";
import Searchbar from "@/components/search/Searchbar.vue";
import Datatable from "@/components/kt-datatable/KTDataTable.vue";
import AddSessionModal from "@/components/modals/attendance/AddSessionModal.vue";
import UpdateSessionModal from "@/components/modals/attendance/UpdateSessionModal.vue";
import { debounce } from "@/core/helpers/debounce";
import { formatDate } from "@/core/helpers/date";
import { downloadCsv, useAttendanceStore, type SessionRecord } from "@/stores/attendanceStore";
import { ENTITY_STATUS_OPTIONS, getStatusBadgeClass } from "@/core/data/attendanceConstants";
import swal from "@/components/swal/swalFire";

const attendanceStore = useAttendanceStore();

const placeFilter = ref("");
const statusFilter = ref("");

const filterWithLabel = computed(() => {
  const filters: Array<{ label: string; value: string }> = [];
  if (placeFilter.value) filters.push({ label: "Place", value: placeFilter.value });
  if (statusFilter.value) filters.push({ label: "Status", value: statusFilter.value });
  return filters;
});

const placeholderTexts = ["Session Code", "Name", "Place", "Schedule"];
const selectedSession = ref<Partial<SessionRecord>>({});
const tableData = computed(() => attendanceStore.getSessionsList);
const meta = computed(() => attendanceStore.sessionsMeta);
const loading = computed(() => attendanceStore.isLoading);

const tableHeader = ref([
  { columnName: "Code", columnLabel: "id_syntax", sortEnabled: true, columnWidth: 110 },
  { columnName: "Session Name", columnLabel: "name", sortEnabled: true, columnWidth: 160 },
  { columnName: "Category", columnLabel: "category", columnWidth: 120 },
  { columnName: "Place", columnLabel: "place", sortEnabled: true, columnWidth: 140 },
  { columnName: "Duration", columnLabel: "duration", columnWidth: 100 },
  { columnName: "Schedule", columnLabel: "schedule", columnWidth: 120 },
  { columnName: "Participants", columnLabel: "participants", sortEnabled: true, columnWidth: 110 },
  { columnName: "Status", columnLabel: "status", columnWidth: 110 },
  { columnName: "Last Updated", columnLabel: "updated_at", sortEnabled: true, columnWidth: 145 },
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

const fetchSessionsData = async () => {
  await attendanceStore.fetchSessions({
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
    statusFilter: statusFilter.value,
  });
};

const debouncedSearchItems = debounce((event: Event) => {
  search.value = (event.target as HTMLInputElement).value;
}, 400);

watch(
  [perPage, page, search, type, filter, recallFlag, startDate, endDate, sortCol, sortOrder, placeFilter, statusFilter],
  () => {
    fetchSessionsData();
  }
);

onMounted(() => {
  fetchSessionsData();
});

const exportSessions = () => {
  const headers = ["Code", "Session Name", "Category", "Place", "Duration", "Schedule", "Participants", "Status"];
  const rows = tableData.value.map((s) => [
    s.id_syntax,
    s.name,
    s.category,
    s.place,
    s.duration,
    s.schedule,
    s.participants,
    s.status,
  ]);
  downloadCsv("session-types.csv", headers, rows);
};

const deleteConfirmation = async (session: SessionRecord) => {
  const result = await swal.delete({
    title: "Are you sure?",
    html: `
      <div class="fs-4 mb-2">You are about to delete session <span class="text-primary fw-bold">#${session.id_syntax}</span>.</div>
      <div class="fs-5">Session: <strong class="fw-bolder">${session.name}</strong>.</div>
      <div class="text-muted mt-4">This action cannot be undone.</div>
    `,
  });
  if (result.isConfirmed) {
    await attendanceStore.deleteSession(session.uuid);
    recallFlag.value = !recallFlag.value;
  }
};

const removeCustomFilter = (label: string) => {
  if (label === "Place") placeFilter.value = "";
  else if (label === "Status") statusFilter.value = "";
};
</script>
