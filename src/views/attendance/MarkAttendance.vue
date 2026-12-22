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
          <el-option v-for="item in sessionsForPlace" :key="item.uuid" :value="item.name" :label="item.name" />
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
          <div class="filter-type-btn d-flex flex-wrap align-items-center justify-content-center mb-2 gap-2">
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-2"
              @click="activeView = 'remaining'"
              :class="{ 'border border-primary-subtle rounded-pill border-3 py-1 px-3': activeView === 'remaining' }"
            >
              <KTIcon icon-name="people" icon-class="fs-2 text-primary me-1" />
              Remaining ({{ remainingRows.length }})
            </div>
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-2"
              @click="activeView = 'pending_save'"
              :class="{ 'border border-warning-subtle rounded-pill border-3 py-1 px-3': activeView === 'pending_save' }"
            >
              <KTIcon icon-name="time" icon-class="fs-2 text-warning me-1" />
              Ready to Submit ({{ pendingSaveRows.length }})
            </div>
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-2"
              @click="activeView = 'saved'"
              :class="{ 'border border-success-subtle rounded-pill border-3 py-1 px-3': activeView === 'saved' }"
            >
              <KTIcon icon-name="check-circle" icon-class="fs-2 text-success me-1" />
              Saved ({{ savedRows.length }})
            </div>
          </div>
        </div>

        <div class="card-toolbar">
          <div class="d-flex justify-content-end gap-2 flex-wrap">
            <button
              type="button"
              class="btn btn-light-success"
              :disabled="remainingRows.length === 0"
              @click="markAllRemaining('PRESENT')"
            >
              <KTIcon icon-name="check-circle" icon-class="fs-2" />
              Mark Remaining Present
            </button>
            <button type="button" class="btn btn-primary" @click="openAddMemberModal">
              <KTIcon icon-name="user-tick" icon-class="fs-2 me-1" />
              Add New Member
            </button>
          </div>
        </div>
      </div>

      <div class="card-header border-0 d-flex flex-wrap text-dark fw-bold fs-4 justify-content-between align-items-center my-2 py-4 gap-3">
        <div>
          <h2 class="mb-1">
            {{ selectedPlace }} · {{ selectedSession || "No Session" }} ({{ formatDate(sessionDate) }})
          </h2>
          <div v-if="sessionMeta.session_start_time" class="text-muted fs-7 fw-semibold">
            Starts: {{ sessionMeta.session_start_time }} · Grace: {{ sessionMeta.grace_minutes ?? 15 }} min
            (Present clicks after {{ sessionMeta.late_after }} auto-mark as LATE on submit)
          </div>
        </div>

        <div class="d-flex align-items-center gap-4">
          <h2 class="mb-0">
            Marked: {{ summary.attended }} / {{ participants.length }} ({{ summary.rate }}%)
          </h2>
          <el-tooltip content="Reload Participants" placement="top">
            <button type="button" class="btn btn-icon btn-sm" @click="loadParticipants">
              <KTIcon icon-name="arrows-circle" icon-class="fs-2" :class="loading ? 'sync-icon-rotate' : ''" />
            </button>
          </el-tooltip>
        </div>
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
            <label class="fs-6 fw-semibold mb-2 required">Session (Scoped to Place)</label>
            <el-select v-model="selectedSession" filterable class="w-100" placeholder="Select Session">
              <el-option v-for="item in sessionsForPlace" :key="item.uuid" :value="item.name" :label="item.name" />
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
          :data="displayedRows"
          style="width: 100%"
          size="small"
          header-cell-class-name="bg-light text-primary fw-bold"
          border
        >
          <el-table-column label="Member ID" prop="code" width="130" />
          <el-table-column label="Member Name" min-width="180">
            <template #default="scope">
              <div class="fw-bold text-gray-800">{{ scope.row.name }}</div>
            </template>
          </el-table-column>

          <el-table-column v-if="activeView !== 'remaining'" label="Status / Check-In" width="180">
            <template #default="scope">
              <span class="badge me-2" :class="getStatusBadgeClass(scope.row.status)">
                {{ scope.row.status || "UNMARKED" }}
              </span>
              <span v-if="scope.row.check_in_time" class="text-muted fs-8">
                @ {{ scope.row.check_in_time.slice(0, 5) }}
              </span>
            </template>
          </el-table-column>

          <el-table-column label="Mark Attendance (1-Click)" min-width="280">
            <template #default="scope">
              <div class="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  class="btn btn-sm"
                  :class="scope.row.status === 'PRESENT' ? 'btn-success' : 'btn-light-success'"
                  @click="markRow(scope.row, 'PRESENT')"
                >
                  Present
                </button>
                <button
                  type="button"
                  class="btn btn-sm"
                  :class="scope.row.status === 'ABSENT' ? 'btn-danger' : 'btn-light-danger'"
                  @click="markRow(scope.row, 'ABSENT')"
                >
                  Absent
                </button>
                <button
                  type="button"
                  class="btn btn-sm"
                  :class="scope.row.status === 'LEAVE' ? 'btn-info' : 'btn-light-info'"
                  @click="markRow(scope.row, 'LEAVE')"
                >
                  Leave
                </button>
                <button
                  v-if="activeView === 'pending_save'"
                  type="button"
                  class="btn btn-sm btn-light"
                  @click="clearRowMark(scope.row)"
                >
                  Undo
                </button>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="Remarks" min-width="180">
            <template #default="scope">
              <el-input v-model="scope.row.remarks" placeholder="Optional remark" />
            </template>
          </el-table-column>
        </el-table>

        <div v-if="displayedRows.length === 0" class="text-center text-muted py-8 fs-6">
          <span v-if="activeView === 'remaining'">
            All members for {{ selectedPlace }} · {{ selectedSession }} have been marked. Switch to "Ready to Submit" or "Saved" to review.
          </span>
          <span v-else-if="activeView === 'pending_save'">
            No unsaved marks waiting. Mark members in the Remaining tab.
          </span>
          <span v-else>
            No attendance records saved yet for this date.
          </span>
        </div>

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
              <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Late (Saved)</span>
            </template>
            <el-table-column>
              <template #header>
                <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.late }}</span>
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
              <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Remaining</span>
            </template>
            <el-table-column>
              <template #header>
                <span style="font-weight: bold; font-size: 1.1rem;">{{ remainingRows.length }}</span>
              </template>
            </el-table-column>
          </el-table-column>
        </el-table>

        <div class="d-flex justify-content-between align-items-center mt-5 flex-wrap gap-3">
          <button type="button" @click="openAddMemberModal" class="btn btn-light-primary">
            <KTIcon icon-name="plus" icon-class="fs-2" />
            Add New Member
          </button>

          <div class="d-flex gap-3">
            <button
              type="button"
              class="btn btn-light"
              :disabled="remainingRows.length === 0"
              @click="markAllRemaining('ABSENT')"
            >
              Mark Remaining Absent
            </button>
            <button
              type="button"
              class="btn btn-lg btn-primary"
              :data-kt-indicator="loading ? 'on' : null"
              :disabled="loading || submitQueue.length === 0"
              @click="submitAttendance"
            >
              <span v-if="!loading" class="indicator-label d-flex align-items-center">
                Submit Attendance ({{ submitQueue.length }})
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

  <!-- Problem 4 Solution: Add New Member Dialog (Auto-fills Place & Session, appends directly to table) -->
  <el-dialog
    v-model="addMemberVisible"
    title="Add New Member to Session"
    width="560px"
    :close-on-click-modal="false"
  >
    <el-form label-position="top" @submit.prevent="submitNewMember">
      <div class="row g-4">
        <div class="col-12">
          <el-form-item label="Full Name" required>
            <el-input v-model="newMemberForm.name" placeholder="Enter member's full name" clearable />
          </el-form-item>
        </div>
        <div class="col-md-6">
          <el-form-item label="Email Address">
            <el-input v-model="newMemberForm.email" type="email" placeholder="member@example.org" clearable />
          </el-form-item>
        </div>
        <div class="col-md-6">
          <el-form-item label="Mobile Number">
            <el-input v-model="newMemberForm.phone" placeholder="+91 98765 43210" clearable />
          </el-form-item>
        </div>
        <div class="col-md-6">
          <el-form-item label="Place (Auto-fetched from Filter)" required>
            <el-select v-model="newMemberForm.primary_place" filterable class="w-100" @change="onNewMemberPlaceChange">
              <el-option v-for="item in attendanceStore.getAllPlaces" :key="item.uuid" :value="item.name" :label="item.name" />
            </el-select>
          </el-form-item>
        </div>
        <div class="col-md-6">
          <el-form-item label="Session (Auto-fetched from Filter)" required>
            <el-select v-model="newMemberForm.session_name" filterable class="w-100">
              <el-option
                v-for="item in sessionsForPlaceName(newMemberForm.primary_place)"
                :key="item.uuid"
                :value="item.name"
                :label="item.name"
              />
            </el-select>
          </el-form-item>
        </div>
        <div class="col-12">
          <el-form-item label="Reports To">
            <el-select v-model="newMemberForm.manager_id" filterable clearable class="w-100" placeholder="Select Reporting Manager">
              <el-option
                v-for="item in attendanceStore.getManagersList"
                :key="item.id || item.uuid"
                :value="item.id || Number(item.uuid)"
                :label="`${item.name} (${item.role})`"
              />
            </el-select>
          </el-form-item>
        </div>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="addMemberVisible = false">Cancel</el-button>
      <el-button type="primary" :loading="loading" @click="submitNewMember">
        Save &amp; Append to List
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from "vue";
import { ElNotification } from "element-plus";
import Filter from "@/components/widgets/filter/Filter.vue";
import Searchbar from "@/components/search/Searchbar.vue";
import { debounce } from "@/core/helpers/debounce";
import { formatDate } from "@/core/helpers/date";
import { getStatusBadgeClass } from "@/core/data/attendanceConstants";
import { sessionAppliesToPlace, useAttendanceStore, type MarkParticipantRow } from "@/stores/attendanceStore";
import moment from "moment";

const attendanceStore = useAttendanceStore();

const selectedPlace = ref("Main Centre");
const selectedSession = ref("Morning Session");
const sessionDate = ref(moment().format("YYYY-MM-DD"));
const activeView = ref<"remaining" | "pending_save" | "saved">("remaining");
const search = ref("");
const startDate = ref("");
const endDate = ref("");

const placeholderTexts = ["Member Name", "Member ID", "Remarks"];
const participants = ref<MarkParticipantRow[]>([]);

const sessionsForPlaceName = (placeName: string) => {
  if (!placeName) return attendanceStore.getAllSessions;
  return attendanceStore.getAllSessions.filter((s) => sessionAppliesToPlace(s, placeName));
};

const sessionsForPlace = computed(() => sessionsForPlaceName(selectedPlace.value));
const sessionMeta = computed(() => attendanceStore.markSessionMeta || {});

const loadParticipants = async () => {
  if (!selectedPlace.value || !selectedSession.value) {
    participants.value = [];
    return;
  }
  const list = await attendanceStore.fetchMarkParticipants(
    selectedPlace.value,
    selectedSession.value,
    sessionDate.value
  );
  participants.value = list.map((p) => ({
    ...p,
    is_dirty: false,
  }));
};

onMounted(async () => {
  await loadParticipants();
  const valid = sessionsForPlace.value;
  if (valid.length > 0 && !valid.some((s) => s.name === selectedSession.value)) {
    selectedSession.value = valid[0].name;
  }
});

watch(selectedPlace, () => {
  const valid = sessionsForPlace.value;
  if (valid.length > 0 && !valid.some((s) => s.name === selectedSession.value)) {
    selectedSession.value = valid[0].name;
  } else if (valid.length === 0) {
    selectedSession.value = "";
    participants.value = [];
  }
});

watch([selectedPlace, selectedSession, sessionDate], () => {
  loadParticipants();
});

const loading = computed(() => attendanceStore.isLoading);

const filterWithLabel = computed(() => {
  const filters: Array<{ label: string; value: string }> = [];
  if (selectedPlace.value) filters.push({ label: "Place", value: selectedPlace.value });
  if (selectedSession.value) filters.push({ label: "Session", value: selectedSession.value });
  return filters;
});

const matchesSearch = (p: MarkParticipantRow) => {
  const q = search.value.trim().toLowerCase();
  if (!q) return true;
  return (
    p.name.toLowerCase().includes(q) ||
    p.code.toLowerCase().includes(q) ||
    (p.remarks || "").toLowerCase().includes(q)
  );
};

const remainingRows = computed(() =>
  participants.value.filter((p) => !p.is_saved && !p.status && matchesSearch(p))
);

const pendingSaveRows = computed(() =>
  participants.value.filter((p) => !p.is_saved && Boolean(p.status) && matchesSearch(p))
);

const savedRows = computed(() =>
  participants.value.filter((p) => Boolean(p.is_saved) && matchesSearch(p))
);

const displayedRows = computed(() => {
  if (activeView.value === "pending_save") return pendingSaveRows.value;
  if (activeView.value === "saved") return savedRows.value;
  return remainingRows.value;
});

const submitQueue = computed(() =>
  participants.value.filter(
    (p) => Boolean(p.status) && (!p.is_saved || Boolean(p.is_dirty))
  )
);

const summary = computed(() => {
  const total = participants.value.length;
  const present = participants.value.filter((p) => p.status === "PRESENT").length;
  const late = participants.value.filter((p) => p.status === "LATE").length;
  const absent = participants.value.filter((p) => p.status === "ABSENT").length;
  const leave = participants.value.filter((p) => p.status === "LEAVE").length;
  const attended = present + late;
  const markedTotal = attended + absent + leave;
  const rate = total ? Math.round((attended / total) * 100) : 0;
  return { present, late, absent, leave, attended, markedTotal, rate };
});

const debouncedSearchItems = debounce((event: Event) => {
  search.value = (event.target as HTMLInputElement).value;
}, 300);

const setDates = (fromDate = "", toDate = "") => {
  startDate.value = fromDate;
  endDate.value = toDate;
};

const removeCustomFilter = (label: string) => {
  if (label === "Place") {
    selectedPlace.value = attendanceStore.getAllPlaces[0]?.name || "Main Centre";
  } else if (label === "Session") {
    selectedSession.value = sessionsForPlace.value[0]?.name || "";
  }
};

// Problem 3: 1-click marking captures current check-in time under the hood on PRESENT; moves row out of Remaining
const markRow = (row: MarkParticipantRow, status: "PRESENT" | "ABSENT" | "LEAVE") => {
  row.status = status;
  row.check_in_time = status === "PRESENT" ? moment().format("HH:mm:ss") : "";
  row.is_dirty = true;
};

const clearRowMark = (row: MarkParticipantRow) => {
  row.status = "";
  row.check_in_time = "";
  row.is_dirty = false;
};

const markAllRemaining = (status: "PRESENT" | "ABSENT") => {
  const currentTime = status === "PRESENT" ? moment().format("HH:mm:ss") : "";
  remainingRows.value.forEach((p) => {
    p.status = status;
    p.check_in_time = currentTime;
    p.is_dirty = true;
  });
};

const submitAttendance = async () => {
  if (submitQueue.value.length === 0) return;
  const ok = await attendanceStore.saveMarkAttendance(
    selectedPlace.value,
    selectedSession.value,
    sessionDate.value,
    submitQueue.value
  );
  if (ok) {
    await loadParticipants();
  }
};

// Problem 4: Quick Add New Member form auto-filled from Place/Session filters, appended without disturbing existing marks
const addMemberVisible = ref(false);
const newMemberForm = reactive<{
  name: string;
  email: string;
  phone: string;
  primary_place: string;
  session_name: string;
  manager_id: number | undefined;
}>({
  name: "",
  email: "",
  phone: "",
  primary_place: "",
  session_name: "",
  manager_id: undefined,
});

const openAddMemberModal = () => {
  newMemberForm.name = "";
  newMemberForm.email = "";
  newMemberForm.phone = "";
  newMemberForm.primary_place = selectedPlace.value || attendanceStore.getAllPlaces[0]?.name || "";
  newMemberForm.session_name =
    selectedSession.value || sessionsForPlaceName(newMemberForm.primary_place)[0]?.name || "";
  newMemberForm.manager_id = undefined;
  addMemberVisible.value = true;
};

const onNewMemberPlaceChange = (placeName: string) => {
  const valid = sessionsForPlaceName(placeName);
  newMemberForm.session_name = valid[0]?.name || "";
};

const submitNewMember = async () => {
  if (!newMemberForm.name.trim()) {
    ElNotification.warning({ title: "Validation", message: "Full Name is required." });
    return;
  }
  if (!newMemberForm.email.trim() && !newMemberForm.phone.trim()) {
    ElNotification.warning({ title: "Validation", message: "Please provide at least an Email or Mobile Number." });
    return;
  }
  if (!newMemberForm.primary_place || !newMemberForm.session_name) {
    ElNotification.warning({ title: "Validation", message: "Place and Session are required." });
    return;
  }

  const created = await attendanceStore.createQuickMember({
    name: newMemberForm.name.trim(),
    email: newMemberForm.email.trim() || undefined,
    phone: newMemberForm.phone.trim() || undefined,
    primary_place: newMemberForm.primary_place,
    session_name: newMemberForm.session_name,
    manager_id: newMemberForm.manager_id || null,
    effective_from: sessionDate.value,
  });

  if (created) {
    addMemberVisible.value = false;
    // Append to end of current table ONLY if matching active filter, preserving ALL existing unsaved marks
    if (
      newMemberForm.primary_place === selectedPlace.value &&
      newMemberForm.session_name === selectedSession.value
    ) {
      participants.value.push({
        uuid: String(created.id || created.uuid),
        user_id: created.id,
        id_syntax: created.id_syntax,
        name: created.name,
        code: created.member_code || created.id_syntax,
        place: selectedPlace.value,
        session: selectedSession.value,
        date: sessionDate.value,
        status: "",
        is_saved: false,
        is_dirty: false,
        check_in_time: "",
        remarks: "",
      });
      activeView.value = "remaining";
    }
  }
};
</script>
