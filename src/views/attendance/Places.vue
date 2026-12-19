<template>
  <Filter
    @onfiltered="setDates"
    @onreset="recallFlag = !recallFlag; startDate = ''; endDate = ''"
    :appliedFilter="filterWithLabel"
    @removeCustomFilter="removeCustomFilter"
  >
    <template #dropdown>
      <div class="my-2">
        <span class="form-label fw-semibold mb-1">City</span>
        <el-select class="my-2 w-100" v-model="cityFilter" clearable filterable placeholder="All Cities">
          <el-option v-for="city in uniqueCities" :key="city" :value="city" :label="city" />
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
              <KTIcon icon-name="geolocation" icon-class="fs-1 text-primary me-1" />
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
              @click="type = 'inactive'; filter = ''"
              :class="{ 'border border-danger-subtle rounded-pill border-3 py-1 px-3': type === 'inactive' }"
            >
              <KTIcon icon-name="cross-circle" icon-class="fs-1 text-danger me-1" />
              Inactive
            </div>
          </div>

          <div class="sub-filter-btn d-flex flex-wrap align-items-center justify-content-center mb-2">
            <div
              class="d-flex align-items-center cursor-pointer mx-2"
              @click="filter = filter === 'Main Centre' ? '' : 'Main Centre'"
              :class="filter === 'Main Centre' ? 'border border-primary-subtle rounded-pill border-3 py-1 px-3' : ''"
            >
              <KTIcon icon-name="home" icon-class="fs-1 text-primary me-1" />
              Main Centres
            </div>
            <div
              class="d-flex align-items-center cursor-pointer mx-2"
              @click="filter = filter === 'Sub Branch' ? '' : 'Sub Branch'"
              :class="filter === 'Sub Branch' ? 'border border-info-subtle rounded-pill border-3 py-1 px-3' : ''"
            >
              <KTIcon icon-name="geolocation" icon-class="fs-1 text-info me-1" />
              Sub Branches
            </div>
            <div
              class="d-flex align-items-center cursor-pointer mx-2"
              @click="filter = filter === 'high_capacity' ? '' : 'high_capacity'"
              :class="filter === 'high_capacity' ? 'border border-warning-subtle rounded-pill border-3 py-1 px-3' : ''"
            >
              <KTIcon icon-name="people" icon-class="fs-1 text-warning me-1" />
              300+ Members
            </div>
          </div>
        </div>

        <div class="card-toolbar">
          <div class="d-flex justify-content-end">
            <button type="button" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#kt_modal_add_place">
              <KTIcon icon-name="plus" icon-class="fs-2" />
              Add Place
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
                    <el-dropdown-item @click="exportPlaces">
                      <KTIcon icon-name="exit-up" icon-class="fs-3 me-2 text-primary" />
                      Export Places CSV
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
          Total {{ type === "all" ? "" : type.charAt(0).toUpperCase() + type.slice(1) }} Places :
          {{ meta?.total || 0 }}
        </h2>
        <h2>
          Total Assigned Members :
          {{ meta?.secondary_value || 0 }}
        </h2>
        <el-tooltip content="Refresh Places" placement="top">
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
            <template v-slot:id_syntax="{ row: place }">
              <span class="fw-bold text-primary">{{ place.id_syntax }}</span>
            </template>
            <template v-slot:name="{ row: place }">
              <span class="fw-bold text-gray-800">{{ place.name }}</span>
            </template>
            <template v-slot:place_type="{ row: place }">
              <span class="badge badge-light-primary">{{ place.place_type }}</span>
            </template>
            <template v-slot:city="{ row: place }">
              <span>{{ place.city }}</span>
            </template>
            <template v-slot:manager="{ row: place }">
              <span>{{ place.manager || "--" }}</span>
            </template>
            <template v-slot:members="{ row: place }">
              <span class="fw-semibold">{{ place.members }}</span>
            </template>
            <template v-slot:rooms_count="{ row: place }">
              <span>{{ place.rooms?.length || 0 }} halls</span>
            </template>
            <template v-slot:status="{ row: place }">
              <span class="badge" :class="getStatusBadgeClass(place.status)">{{ place.status }}</span>
            </template>
            <template v-slot:updated_at="{ row: place }">
              <span>
                {{ formatDate(place.updated_at, "DD-MM-YY HH:mm") }}<br />
                ({{ place.updated_by || "--" }})
              </span>
            </template>
            <template v-slot:actions="{ row: place }">
              <div class="d-flex justify-content-end align-items-center">
                <el-tooltip content="Edit Place" placement="top" :teleported="true">
                  <a
                    type="button"
                    data-bs-toggle="modal"
                    data-bs-target="#kt_modal_update_place"
                    @click="selectedPlace = place"
                  >
                    <KTIcon
                      icon-name="pencil"
                      icon-class="fs-3 text-primary bg-primary bg-opacity-10 p-3 rounded me-2 text-hover-white bg-hover-primary"
                    />
                  </a>
                </el-tooltip>
                <el-tooltip content="Delete Place" placement="top" :teleported="true">
                  <a type="button" @click="deleteConfirmation(place)">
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

  <AddPlaceModal @submit="recallFlag = !recallFlag" />
  <UpdatePlaceModal @submit="recallFlag = !recallFlag" :placeData="selectedPlace" />
</template>

<script lang="ts">
export default {
  name: "AttendancePlaces",
};
</script>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import Filter from "@/components/widgets/filter/Filter.vue";
import Searchbar from "@/components/search/Searchbar.vue";
import Datatable from "@/components/kt-datatable/KTDataTable.vue";
import AddPlaceModal from "@/components/modals/attendance/AddPlaceModal.vue";
import UpdatePlaceModal from "@/components/modals/attendance/UpdatePlaceModal.vue";
import { debounce } from "@/core/helpers/debounce";
import { formatDate } from "@/core/helpers/date";
import { downloadCsv, useAttendanceStore, type PlaceRecord } from "@/stores/attendanceStore";
import { ENTITY_STATUS_OPTIONS, getStatusBadgeClass } from "@/core/data/attendanceConstants";
import swal from "@/components/swal/swalFire";

const attendanceStore = useAttendanceStore();

const cityFilter = ref("");
const statusFilter = ref("");

const uniqueCities = computed(() =>
  Array.from(new Set(attendanceStore.getAllPlaces.map((p) => p.city).filter(Boolean)))
);

const filterWithLabel = computed(() => {
  const filters: Array<{ label: string; value: string }> = [];
  if (cityFilter.value) filters.push({ label: "City", value: cityFilter.value });
  if (statusFilter.value) filters.push({ label: "Status", value: statusFilter.value });
  return filters;
});

const placeholderTexts = ["Place Code", "Name", "City", "Manager"];
const selectedPlace = ref<Partial<PlaceRecord>>({});
const tableData = computed(() => attendanceStore.getPlacesList);
const meta = computed(() => attendanceStore.placesMeta);
const loading = computed(() => attendanceStore.isLoading);

const tableHeader = ref([
  { columnName: "Code", columnLabel: "id_syntax", sortEnabled: true, columnWidth: 110 },
  { columnName: "Place Name", columnLabel: "name", sortEnabled: true, columnWidth: 160 },
  { columnName: "Type", columnLabel: "place_type", columnWidth: 120 },
  { columnName: "City", columnLabel: "city", sortEnabled: true, columnWidth: 130 },
  { columnName: "Place Manager", columnLabel: "manager", columnWidth: 140 },
  { columnName: "Members", columnLabel: "members", sortEnabled: true, columnWidth: 100 },
  { columnName: "Halls", columnLabel: "rooms_count", columnWidth: 100 },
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

const fetchPlacesData = async () => {
  await attendanceStore.fetchPlaces({
    perPage: perPage.value,
    page: page.value,
    startDate: startDate.value,
    endDate: endDate.value,
    filter: filter.value,
    type: type.value,
    search: search.value,
    sortOrder: sortOrder.value,
    sortCol: sortCol.value,
    cityFilter: cityFilter.value,
    statusFilter: statusFilter.value,
  });
};

const debouncedSearchItems = debounce((event: Event) => {
  search.value = (event.target as HTMLInputElement).value;
}, 400);

watch(
  [perPage, page, search, type, filter, recallFlag, startDate, endDate, sortCol, sortOrder, cityFilter, statusFilter],
  () => {
    fetchPlacesData();
  }
);

onMounted(() => {
  fetchPlacesData();
});

const exportPlaces = () => {
  const headers = ["Code", "Place Name", "Type", "City", "Manager", "Members", "Status"];
  const rows = tableData.value.map((p) => [
    p.id_syntax,
    p.name,
    p.place_type,
    p.city,
    p.manager,
    p.members,
    p.status,
  ]);
  downloadCsv("places.csv", headers, rows);
};

const deleteConfirmation = async (place: PlaceRecord) => {
  const result = await swal.delete({
    title: "Are you sure?",
    html: `
      <div class="fs-4 mb-2">You are about to delete place <span class="text-primary fw-bold">#${place.id_syntax}</span>.</div>
      <div class="fs-5">Place: <strong class="fw-bolder">${place.name}</strong>.</div>
      <div class="text-muted mt-4">This action cannot be undone.</div>
    `,
  });
  if (result.isConfirmed) {
    await attendanceStore.deletePlace(place.uuid);
    recallFlag.value = !recallFlag.value;
  }
};

const removeCustomFilter = (label: string) => {
  if (label === "City") cityFilter.value = "";
  else if (label === "Status") statusFilter.value = "";
};
</script>
