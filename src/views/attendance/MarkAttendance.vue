<template>
  <Filter
    @onfiltered="setDates"
    @onreset="startDate = ''; endDate = ''"
    :appliedFilter="filterWithLabel"
    @removeCustomFilter="removeCustomFilter"
  >
    <template #dropdown>
      <div class="my-2">
        <span class="form-label fw-semibold mb-1">Place</span>
        <el-select class="my-2 w-100" v-model="selectedPlace" filterable placeholder="Select Place">
          <el-option v-for="item in attendanceStore.getAllPlaces" :key="item.uuid" :value="item.name" :label="item.name" />
        </el-select>
      </div>
      <div class="my-2">
        <span class="form-label fw-semibold mb-1">Session</span>
        <el-select class="my-2 w-100" v-model="selectedSession" filterable placeholder="Select Session">
          <el-option v-for="item in attendanceStore.getAllSessions" :key="item.uuid" :value="item.name" :label="item.name" />
        </el-select>
      </div>
      <div class="my-2">
        <span class="form-label fw-semibold mb-1">Session Date</span>
        <el-date-picker
          v-model="sessionDate"
          type="date"
          format="DD-MM-YYYY"
          value-format="YYYY-MM-DD"
          class="my-2 w-100"
        />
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
              @click="statusFilter = ''"
              :class="{ 'border border-primary-subtle rounded-pill border-3 py-1 px-3': statusFilter === '' }"
            >
              <KTIcon icon-name="people" icon-class="fs-1 text-primary me-1" />
              All
            </div>
            <div
              v-for="opt in MARK_STATUS_OPTIONS"
              :key="opt.value"
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-2"
              @click="statusFilter = statusFilter === opt.value ? '' : opt.value"
              :class="statusFilter === opt.value ? `border border-${opt.color}-subtle rounded-pill border-3 py-1 px-3` : ''"
            >
              <KTIcon :icon-name="opt.icon" :icon-class="`fs-1 text-${opt.color} me-1`" />
              {{ opt.label }}
            </div>
          </div>
        </div>

        <div class="card-toolbar">
          <div class="d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-light-success" @click="setAll('PRESENT')">
              <KTIcon icon-name="check-circle" icon-class="fs-2" />
              All Present
            </button>
            <button type="button" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#kt_modal_add_record">
              <KTIcon icon-name="plus" icon-class="fs-2" />
              Add Entry
            </button>
          </div>
        </div>
      </div>

      <div class="card-header border-0 d-flex text-dark fw-bold fs-3 flex-row justify-content-between align-items-center my-2 py-4">
        <h2>
          {{ selectedPlace }} · {{ selectedSession }} ({{ formatDate(sessionDate) }})
        </h2>
        <h2>
          Present : {{ summary.present }} / {{ participants.length }} ({{ summary.rate }}%)
        </h2>
        <el-tooltip content="Reset Form" placement="top">
          <button type="button" class="btn btn-icon btn-sm me-2" @click="resetParticipants">
            <KTIcon icon-name="arrows-circle" icon-class="fs-2" :class="loading ? 'sync-icon-rotate' : ''" />
          </button>
        </el-tooltip>
      </div>

      <div class="card-body pt-0">
        <div class="row mb-6">
          <div class="col-xl-4 col-lg-4 col-md-4 col-12 mb-3">
            <label class="fs-6 fw-semibold mb-2 required">Place</label>
            <el-select v-model="selectedPlace" filterable class="w-100">
              <el-option v-for="item in attendanceStore.getAllPlaces" :key="item.uuid" :value="item.name" :label="item.name" />
            </el-select>
          </div>
          <div class="col-xl-4 col-lg-4 col-md-4 col-12 mb-3">
            <label class="fs-6 fw-semibold mb-2 required">Session</label>
            <el-select v-model="selectedSession" filterable class="w-100">
              <el-option v-for="item in attendanceStore.getAllSessions" :key="item.uuid" :value="item.name" :label="item.name" />
            </el-select>
          </div>
          <div class="col-xl-4 col-lg-4 col-md-4 col-12 mb-3">
            <label class="fs-6 fw-semibold mb-2 required">Session Date</label>
            <el-date-picker
              v-model="sessionDate"
              type="date"
              format="DD-MM-YYYY"
              value-format="YYYY-MM-DD"
              class="w-100"
            />
          </div>
        </div>

        <el-table
          :data="filteredParticipants"
          style="width: 100%"
          size="small"
          header-cell-class-name="bg-light text-primary fw-bold"
          border
        >
          <el-table-column label="Member ID" prop="code" width="130" />
          <el-table-column label="Member Name *">
            <template #default="scope">
              <el-input v-model="scope.row.name" placeholder="Member Name" />
            </template>
          </el-table-column>

          <el-table-column>
            <template #header>
              <div class="d-flex flex-row align-items-center">
                <label class="mb-0 me-2">Status *</label>
                <el-tooltip content="Apply to all" placement="top">
                  <el-checkbox v-model="sameForAll.status" size="small" />
                </el-tooltip>
              </div>
            </template>
            <template #default="scope">
              <el-select
                v-model="scope.row.status"
                filterable
                :popper-options="{ strategy: 'fixed' }"
                @change="(val) => handleForAllInput('status', val, scope.row)"
              >
                <el-option v-for="opt in MARK_STATUS_OPTIONS" :key="opt.value" :value="opt.value" :label="opt.label" />
              </el-select>
            </template>
          </el-table-column>

          <el-table-column>
            <template #header>
              <div class="d-flex flex-row align-items-center">
                <label class="mb-0 me-2">Check-In</label>
                <el-tooltip content="Apply to all" placement="top">
                  <el-checkbox v-model="sameForAll.check_in_time" size="small" />
                </el-tooltip>
              </div>
            </template>
            <template #default="scope">
              <el-input
                v-model="scope.row.check_in_time"
                type="time"
                @change="(val) => handleForAllInput('check_in_time', val, scope.row)"
              />
            </template>
          </el-table-column>

          <el-table-column label="Remarks">
            <template #default="scope">
              <el-input v-model="scope.row.remarks" placeholder="Optional remark" />
            </template>
          </el-table-column>

          <el-table-column label="Actions" width="80">
            <template #default="scope">
              <a type="button" class="ms-2" @click="removeParticipant(scope.row.uuid)">
                <KTIcon icon-name="trash" icon-class="fs-3 text-danger p-3" />
              </a>
            </template>
          </el-table-column>
        </el-table>

        <el-table :data="[{}]" style="width: 100%; margin-top: 1%;" size="small" :show-header="false" border>
          <el-table-column>
            <template #header>
              <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Summary</span>
            </template>
          </el-table-column>
          <el-table-column>
            <template #header>
              <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Present</span>
            </template>
            <el-table-column>
              <template #header>
                <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.present }}</span>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column>
            <template #header>
              <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Absent</span>
            </template>
            <el-table-column>
              <template #header>
                <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.absent }}</span>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column>
            <template #header>
              <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Late</span>
            </template>
            <el-table-column>
              <template #header>
                <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.late }}</span>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column>
            <template #header>
              <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Leave</span>
            </template>
            <el-table-column>
              <template #header>
                <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.leave }}</span>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column>
            <template #header>
              <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Attendance Rate</span>
            </template>
            <el-table-column>
              <template #header>
                <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.rate }}%</span>
              </template>
            </el-table-column>
          </el-table-column>
        </el-table>

        <div class="d-flex justify-content-between align-items-center mt-5">
          <button type="button" @click="addWalkIn" class="btn btn-light-primary">
            <KTIcon icon-name="plus" icon-class="fs-2" />
            Add Walk-in Member
          </button>

          <div class="d-flex gap-3">
            <button type="button" class="btn btn-light" @click="setAll('ABSENT')">Mark All Absent</button>
            <button
              type="button"
              class="btn btn-lg btn-primary"
              :data-kt-indicator="loading ? 'on' : null"
              :disabled="loading"
              @click="submitAttendance"
            >
              <span v-if="!loading" class="indicator-label d-flex align-items-center">
                Submit Attendance
                <KTIcon icon-name="arrow-right" icon-class="fs-2 ms-2 me-0" />
              </span>
              <span v-if="loading" class="indicator-progress">
                Please wait...
                <span class="spinner-border spinner-border-sm align-middle ms-2"></span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <AddAttendanceRecordModal />
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import Filter from "@/components/widgets/filter/Filter.vue";
import Searchbar from "@/components/search/Searchbar.vue";
import AddAttendanceRecordModal from "@/components/modals/attendance/AddAttendanceRecordModal.vue";
import { debounce } from "@/core/helpers/debounce";
import { formatDate } from "@/core/helpers/date";
import { RECORD_STATUS_OPTIONS } from "@/core/data/attendanceConstants";
import { useAttendanceStore, type MarkParticipantRow } from "@/stores/attendanceStore";
import moment from "moment";

const attendanceStore = useAttendanceStore();

const MARK_STATUS_OPTIONS = RECORD_STATUS_OPTIONS.filter((o) => o.value !== "PENDING");

const selectedPlace = ref("Main Centre");
const selectedSession = ref("Morning Session");
const sessionDate = ref(moment().format("YYYY-MM-DD"));
const statusFilter = ref("");
const search = ref("");
const startDate = ref("");
const endDate = ref("");

const placeholderTexts = ["Member Name", "Member ID", "Remarks"];

const participants = ref<MarkParticipantRow[]>([]);

const loadParticipants = async () => {
  const list = await attendanceStore.fetchMarkParticipants(
    selectedPlace.value,
    selectedSession.value,
    sessionDate.value
  );
  participants.value = list.map((p) => ({ ...p }));
};

onMounted(() => {
  loadParticipants();
});

watch([selectedPlace, selectedSession, sessionDate], () => {
  loadParticipants();
});

const sameForAll = ref({
  status: false,
  check_in_time: false,
});

const loading = computed(() => attendanceStore.isLoading);

const filterWithLabel = computed(() => {
  const filters: Array<{ label: string; value: string }> = [];
  if (selectedPlace.value) filters.push({ label: "Place", value: selectedPlace.value });
  if (selectedSession.value) filters.push({ label: "Session", value: selectedSession.value });
  return filters;
});

const filteredParticipants = computed(() => {
  const q = search.value.trim().toLowerCase();
  return participants.value.filter((p) => {
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.remarks.toLowerCase().includes(q);
    const matchesStatus = !statusFilter.value || p.status === statusFilter.value;
    return matchesSearch && matchesStatus;
  });
});

const summary = computed(() => {
  const total = participants.value.length;
  const present = participants.value.filter((p) => p.status === "PRESENT").length;
  const absent = participants.value.filter((p) => p.status === "ABSENT").length;
  const late = participants.value.filter((p) => p.status === "LATE").length;
  const leave = participants.value.filter((p) => p.status === "LEAVE").length;
  const rate = total ? Math.round(((present + late) / total) * 100) : 0;
  return { present, absent, late, leave, rate };
});

const debouncedSearchItems = debounce((event: Event) => {
  search.value = (event.target as HTMLInputElement).value;
}, 300);

const setDates = (fromDate = "", toDate = "") => {
  startDate.value = fromDate;
  endDate.value = toDate;
};

const removeCustomFilter = (label: string) => {
  if (label === "Place") selectedPlace.value = "Main Centre";
  else if (label === "Session") selectedSession.value = "Morning Session";
};

const handleForAllInput = (column: "status" | "check_in_time", value: string, row: MarkParticipantRow) => {
  if (sameForAll.value[column]) {
    participants.value.forEach((r) => {
      r[column] = value;
    });
  } else {
    row[column] = value;
  }
};

const setAll = (status: string) => {
  participants.value.forEach((p) => {
    p.status = status;
  });
};

const addWalkIn = () => {
  const nextNum = participants.value.length + 1;
  participants.value.push({
    uuid: `mp-${Date.now()}`,
    id_syntax: `MEM-00${nextNum}`,
    name: "",
    code: `MEM-${String(nextNum).padStart(3, "0")}`,
    place: selectedPlace.value,
    session: selectedSession.value,
    date: sessionDate.value,
    status: "PRESENT",
    check_in_time: moment().format("HH:mm"),
    remarks: "Walk-in attendee",
  });
};

const removeParticipant = (uuid: string) => {
  participants.value = participants.value.filter((p) => p.uuid !== uuid);
};

const resetParticipants = () => {
  loadParticipants();
};

const submitAttendance = async () => {
  await attendanceStore.saveMarkAttendance(
    selectedPlace.value,
    selectedSession.value,
    sessionDate.value,
    participants.value
  );
};
</script>
