<template>
  <div
    class="modal fade"
    id="kt_modal_add_record"
    ref="addRecordModal"
    tabindex="-1"
    aria-hidden="true"
    data-bs-focus="false"
  >
    <div class="modal-dialog modal-dialog-centered mw-100 mx-xl-20 mx-lg-20 mx-md-10 mx-5">
      <div class="modal-content">
        <div
          class="modal-header d-flex align-items-center justify-content-between"
          id="kt_modal_add_record_header"
        >
          <div class="d-flex align-items-center">
            <h2 class="fw-bold text-primary me-3">Add Attendance Record</h2>
          </div>
          <div
            data-bs-dismiss="modal"
            class="btn btn-icon btn-sm btn-active-icon-primary"
            style="position: absolute; top: 10px; right: 10px;"
            @click="closeModal"
          >
            <KTIcon icon-name="cross" icon-class="fs-1" />
          </div>
        </div>

        <el-form @submit.prevent="submit" ref="formRef">
          <div class="modal-body py-10 px-lg-17">
            <div>
              <div class="row">
                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="d-flex flex-column fv-row mb-4">
                    <div class="d-flex flex-column align-items-start flex-sm-row align-items-sm-center mb-2">
                      <label class="fs-6 fw-semibold me-sm-3">Record ID</label>
                      <el-tooltip content="Auto-generated, or you can enter manually" placement="top" :teleported="true">
                        <i class="fas fa-exclamation-circle ms-1 mt-1 fs-3"></i>
                      </el-tooltip>
                    </div>
                    <el-form-item>
                      <el-input v-model="formData.id_syntax" type="text" placeholder="Auto or Enter ID" clearable />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="d-flex flex-column fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Entry Mode</label>
                    <el-radio-group v-model="formData.entry_mode">
                      <el-radio-button label="Manual" />
                      <el-radio-button label="Self Submission" />
                    </el-radio-group>
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="fv-row mt-4 d-flex align-items-center gap-4">
                    <label class="fs-6 fw-semibold">Needs Approval?</label>
                    <el-switch
                      v-model="formData.requires_approval"
                      :active-value="true"
                      :inactive-value="false"
                      active-text="Yes"
                      inactive-text="No"
                    />
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Session Date</label>
                    <el-form-item>
                      <el-date-picker
                        :teleported="false"
                        v-model="formData.date"
                        type="date"
                        placeholder="Select Date"
                        format="DD-MM-YYYY"
                        value-format="YYYY-MM-DD"
                        class="w-100"
                      />
                    </el-form-item>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Place</label>
                    <el-form-item>
                      <el-select filterable :teleported="false" v-model="formData.place" placeholder="Select Place" required>
                        <el-option v-for="item in attendanceStore.getAllPlaces" :key="item.uuid" :value="item.name" :label="item.name" />
                      </el-select>
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Session</label>
                    <el-form-item>
                      <el-select filterable :teleported="false" v-model="formData.session" placeholder="Select Session" required>
                        <el-option v-for="item in attendanceStore.getAllSessions" :key="item.uuid" :value="item.name" :label="item.name" />
                      </el-select>
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">Marked By</label>
                    <el-form-item>
                      <el-select filterable :teleported="false" v-model="formData.markedBy" placeholder="Select Marker">
                        <el-option v-for="item in attendanceStore.getManagersList" :key="item.uuid" :value="item.name" :label="item.name" />
                      </el-select>
                    </el-form-item>
                  </div>
                </div>
              </div>

              <div class="row mt-2">
                <div class="col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">Session Remarks</label>
                    <el-input v-model="formData.remarks" type="textarea" :rows="2" placeholder="Optional remarks" />
                  </div>
                </div>
              </div>

              <div>
                <el-table
                  :data="rows"
                  style="width: 100%"
                  size="small"
                  header-cell-class-name="bg-light text-primary fw-bold"
                  border
                >
                  <el-table-column label="Member *">
                    <template #default="scope">
                      <el-select
                        v-model="scope.row.member_name"
                        filterable
                        allow-create
                        :popper-options="{ strategy: 'fixed' }"
                        @change="(val) => onMemberSelect(scope.row, val)"
                        placeholder="Select or Type Member"
                      >
                        <el-option v-for="item in attendanceStore.getAllUsers" :key="item.uuid" :value="item.name" :label="item.name" />
                      </el-select>
                    </template>
                  </el-table-column>

                  <el-table-column label="Member ID">
                    <template #default="scope">
                      <el-input v-model="scope.row.member_code" placeholder="MEM-..." />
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
                        @change="(val) => handleForAllInput('status', val, scope.$index, scope.row)"
                        placeholder="Status"
                      >
                        <el-option v-for="opt in RECORD_STATUS_OPTIONS" :key="opt.value" :value="opt.value" :label="opt.label" />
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
                        @change="(val) => handleForAllInput('check_in_time', val, scope.$index, scope.row)"
                      />
                    </template>
                  </el-table-column>

                  <el-table-column label="Remarks">
                    <template #default="scope">
                      <el-input v-model="scope.row.remarks" placeholder="Notes" />
                    </template>
                  </el-table-column>

                  <el-table-column label="Actions" width="80">
                    <template #default="scope">
                      <a type="button" class="ms-2" @click="removeRow(scope.$index)">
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
                      <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Entries</span>
                    </template>
                    <el-table-column>
                      <template #header>
                        <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.total }}</span>
                      </template>
                    </el-table-column>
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
                      <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Absent / Late</span>
                    </template>
                    <el-table-column>
                      <template #header>
                        <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.absentOrLate }}</span>
                      </template>
                    </el-table-column>
                  </el-table-column>
                </el-table>

                <div class="d-flex justify-content-start align-items-center mt-4">
                  <button type="button" @click="addSingleRow" class="btn btn-primary">
                    <KTIcon icon-name="plus" icon-class="fs-2" />
                    Add Member Entry
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer flex-center">
            <button :data-kt-indicator="loading ? 'on' : null" class="btn btn-lg btn-primary" type="submit" :disabled="loading">
              <span v-if="!loading" class="indicator-label d-flex align-items-center">
                Submit
                <KTIcon icon-name="arrow-right" icon-class="fs-2 ms-2 me-0" />
              </span>
              <span v-if="loading" class="indicator-progress">
                Please wait...
                <span class="spinner-border spinner-border-sm align-middle ms-2"></span>
              </span>
            </button>
          </div>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { hideModal } from "@/core/helpers/modal";
import { useAttendanceStore } from "@/stores/attendanceStore";
import { RECORD_STATUS_OPTIONS } from "@/core/data/attendanceConstants";
import moment from "moment";

const emit = defineEmits<{ (e: "submit"): void }>();

const DefaultFormValue = {
  id_syntax: "",
  place: "Main Centre",
  session: "Morning Session",
  date: moment().format("YYYY-MM-DD"),
  markedBy: "Dhruv Patel",
  entry_mode: "Manual" as "Manual" | "Self Submission",
  requires_approval: false,
  remarks: "",
};

const DefaultRowsValue = [
  {
    member_name: "",
    member_code: "",
    status: "PRESENT",
    check_in_time: "07:05",
    remarks: "",
  },
];

const DefaultSameForAll = {
  status: false,
  check_in_time: false,
};

const formData = ref(structuredClone(DefaultFormValue));
const rows = ref(structuredClone(DefaultRowsValue));
const sameForAll = ref(structuredClone(DefaultSameForAll));
const loading = ref(false);
const addRecordModal = ref<HTMLElement | null>(null);

const attendanceStore = useAttendanceStore();

const onMemberSelect = (row: any, name: string) => {
  const user = attendanceStore.getAllUsers.find((u) => u.name === name);
  if (user) {
    row.member_code = user.id_syntax;
  }
};

const addSingleRow = () => {
  rows.value.push(structuredClone(DefaultRowsValue[0]));
};

const removeRow = (index: number) => {
  rows.value.splice(index, 1);
};

const handleForAllInput = (column: keyof typeof DefaultSameForAll, value: any, _index: number, row: any) => {
  if (sameForAll.value[column]) {
    rows.value.forEach((r: any) => {
      r[column] = value;
    });
  } else {
    row[column] = value;
  }
};

const summary = computed(() => {
  const present = rows.value.filter((r) => r.status === "PRESENT").length;
  const absentOrLate = rows.value.filter((r) => ["ABSENT", "LATE"].includes(r.status)).length;
  return {
    total: rows.value.length,
    present,
    absentOrLate,
  };
});

const closeModal = () => {
  formData.value = structuredClone(DefaultFormValue);
  rows.value = structuredClone(DefaultRowsValue);
  sameForAll.value = structuredClone(DefaultSameForAll);
  hideModal(addRecordModal.value);
};

const submit = async () => {
  await attendanceStore.addRecord({ formData: formData.value, rows: rows.value }, closeModal, emit, loading);
};
</script>
