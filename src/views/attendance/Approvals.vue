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
        <span class="form-label fw-semibold mb-1">Decision</span>
        <el-select class="my-2 w-100" v-model="decisionFilter" clearable filterable placeholder="All Decisions">
          <el-option v-for="item in APPROVAL_DECISION_OPTIONS" :key="item.value" :value="item.value" :label="item.label" />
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
              <KTIcon icon-name="shield-tick" icon-class="fs-1 text-primary me-1" />
              All
            </div>
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-3"
              @click="type = 'pending'; filter = ''"
              :class="{ 'border border-warning-subtle rounded-pill border-3 py-1 px-3': type === 'pending' }"
            >
              <KTIcon icon-name="time" icon-class="fs-1 text-warning me-1" />
              Pending Review
            </div>
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-3"
              @click="type = 'reviewed'; filter = ''"
              :class="{ 'border border-success-subtle rounded-pill border-3 py-1 px-3': type === 'reviewed' }"
            >
              <KTIcon icon-name="check-circle" icon-class="fs-1 text-success me-1" />
              Reviewed
            </div>
          </div>

          <div class="sub-filter-btn d-flex flex-wrap align-items-center justify-content-center mb-2">
            <div
              v-for="dec in APPROVAL_DECISION_OPTIONS"
              :key="dec.value"
              class="d-flex align-items-center cursor-pointer mx-2"
              @click="filter = filter === dec.value ? '' : dec.value"
              :class="filter === dec.value ? `border border-${dec.color}-subtle rounded-pill border-3 py-1 px-3` : ''"
            >
              <KTIcon :icon-name="dec.icon" :icon-class="`fs-1 text-${dec.color} me-1`" />
              {{ dec.label }}
            </div>
          </div>
        </div>

        <div class="card-toolbar">
          <div class="d-flex justify-content-end">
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
                    <el-dropdown-item @click="exportApprovals">
                      <KTIcon icon-name="exit-up" icon-class="fs-3 me-2 text-primary" />
                      Export Approvals CSV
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
          Total {{ type === "all" ? "" : type.charAt(0).toUpperCase() + type.slice(1) }} Requests :
          {{ meta?.total || 0 }}
        </h2>
        <h2>
          Pending Review :
          {{ meta?.secondary_value || 0 }}
        </h2>
        <el-tooltip content="Refresh Requests" placement="top">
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
            <template v-slot:id_syntax="{ row: req }">
              <span class="fw-bold text-primary">{{ req.id_syntax }}</span>
            </template>
            <template v-slot:member="{ row: req }">
              <router-link
                v-if="req.user_id"
                :to="{ name: 'person-overview', params: { id: req.user_id } }"
                class="fw-bold text-gray-800 text-hover-primary"
              >
                {{ req.member }}
              </router-link>
              <span v-else class="fw-bold text-gray-800">{{ req.member }}</span>
              <div class="text-muted fs-8">{{ req.member_code }}</div>
            </template>
            <template v-slot:place="{ row: req }">
              <span>{{ req.place }}</span>
              <div class="text-muted fs-7">{{ req.session }}</div>
            </template>
            <template v-slot:date="{ row: req }">
              <span>{{ formatDate(req.date) }}</span>
              <div class="text-muted fs-8">Submitted: {{ formatTs(req.submitted_at) }}</div>
              <div class="text-success fs-8" v-if="req.clock_in_at">Clock-In: {{ formatTs(req.clock_in_at) }}</div>
            </template>
            <template v-slot:requested="{ row: req }">
              <span class="badge" :class="getStatusBadgeClass(req.requested)">{{ req.requested }}</span>
            </template>
            <template v-slot:remark="{ row: req }">
              <span>{{ req.remark || "--" }}</span>
            </template>
            <template v-slot:decision="{ row: req }">
              <span class="badge" :class="getStatusBadgeClass(req.decision)">{{ req.decision }}</span>
            </template>
            <template v-slot:actions="{ row: req }">
              <div class="d-flex justify-content-end align-items-center gap-2">
                <template v-if="req.decision === 'PENDING'">
                  <el-tooltip content="Approve Request" placement="top">
                    <a type="button" @click="quickDecide(req, 'APPROVED')">
                      <KTIcon
                        icon-name="check-circle"
                        icon-class="fs-3 text-success bg-success bg-opacity-10 p-3 rounded text-hover-white bg-hover-success"
                      />
                    </a>
                  </el-tooltip>
                  <el-tooltip content="Reject Request (Reason Required)" placement="top">
                    <a
                      type="button"
                      data-bs-toggle="modal"
                      data-bs-target="#kt_modal_review_approval"
                      @click="selectedApproval = { ...req, decision: 'REJECTED' }"
                    >
                      <KTIcon
                        icon-name="cross-circle"
                        icon-class="fs-3 text-danger bg-danger bg-opacity-10 p-3 rounded text-hover-white bg-hover-danger"
                      />
                    </a>
                  </el-tooltip>
                </template>
                <el-tooltip content="Review with Notes" placement="top">
                  <a
                    type="button"
                    data-bs-toggle="modal"
                    data-bs-target="#kt_modal_review_approval"
                    @click="selectedApproval = req"
                  >
                    <KTIcon
                      icon-name="pencil"
                      icon-class="fs-3 text-primary bg-primary bg-opacity-10 p-3 rounded text-hover-white bg-hover-primary"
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

  <ReviewApprovalModal @submit="recallFlag = !recallFlag" :approvalData="selectedApproval" />
</template>

<script lang="ts">
export default {
  name: "AttendanceApprovals",
};
</script>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import Filter from "@/components/widgets/filter/Filter.vue";
import Searchbar from "@/components/search/Searchbar.vue";
import Datatable from "@/components/kt-datatable/KTDataTable.vue";
import ReviewApprovalModal from "@/components/modals/attendance/ReviewApprovalModal.vue";
import { debounce } from "@/core/helpers/debounce";
import { formatDate } from "@/core/helpers/date";
import { downloadCsv, useAttendanceStore, type ApprovalItem } from "@/stores/attendanceStore";
import { APPROVAL_DECISION_OPTIONS, getStatusBadgeClass } from "@/core/data/attendanceConstants";

const attendanceStore = useAttendanceStore();

const placeFilter = ref("");
const decisionFilter = ref("");

const filterWithLabel = computed(() => {
  const filters: Array<{ label: string; value: string }> = [];
  if (placeFilter.value) filters.push({ label: "Place", value: placeFilter.value });
  if (decisionFilter.value) filters.push({ label: "Decision", value: decisionFilter.value });
  return filters;
});

const placeholderTexts = ["Request ID", "Member", "Place", "Session", "Remark"];
const selectedApproval = ref<Partial<ApprovalItem>>({});
const tableData = computed(() => attendanceStore.getApprovalsList);
const meta = computed(() => attendanceStore.approvalsMeta);
const loading = computed(() => attendanceStore.isLoading);

const tableHeader = ref([
  { columnName: "Request ID", columnLabel: "id_syntax", sortEnabled: true, columnWidth: 130 },
  { columnName: "Member", columnLabel: "member", sortEnabled: true, columnWidth: 150 },
  { columnName: "Place / Session", columnLabel: "place", sortEnabled: true, columnWidth: 160 },
  { columnName: "Date / Time", columnLabel: "date", sortEnabled: true, columnWidth: 130 },
  { columnName: "Requested", columnLabel: "requested", columnWidth: 110 },
  { columnName: "Remark", columnLabel: "remark", columnWidth: 200 },
  { columnName: "Decision", columnLabel: "decision", columnWidth: 110 },
  { columnName: "Review", columnLabel: "actions", columnWidth: 140 },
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

const fetchApprovalsData = async () => {
  await attendanceStore.fetchApprovals({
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
    decisionFilter: decisionFilter.value,
  });
};

const debouncedSearchItems = debounce((event: Event) => {
  search.value = (event.target as HTMLInputElement).value;
}, 400);

watch(
  [perPage, page, search, type, filter, recallFlag, startDate, endDate, sortCol, sortOrder, placeFilter, decisionFilter],
  () => {
    fetchApprovalsData();
  }
);

onMounted(() => {
  fetchApprovalsData();
});

const quickDecide = async (req: ApprovalItem, decision: "APPROVED" | "REJECTED") => {
  await attendanceStore.decideApproval(req.uuid, decision);
  recallFlag.value = !recallFlag.value;
};

const formatTs = (val?: string | null) => {
  if (!val) return "--";
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? val : d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const exportApprovals = () => {
  const headers = ["Request ID", "Member", "Place", "Session", "Date", "Requested", "Decision", "Reviewed By"];
  const rows = tableData.value.map((a) => [
    a.id_syntax,
    a.member,
    a.place,
    a.session,
    a.date,
    a.requested,
    a.decision,
    a.reviewed_by,
  ]);
  downloadCsv("attendance-approvals.csv", headers, rows);
};

const removeCustomFilter = (label: string) => {
  if (label === "Place") placeFilter.value = "";
  else if (label === "Decision") decisionFilter.value = "";
};
</script>
