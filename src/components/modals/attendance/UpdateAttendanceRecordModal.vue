<template>
  <div
    class="modal fade"
    id="kt_modal_update_record"
    ref="updateRecordModal"
    tabindex="-1"
    aria-hidden="true"
    data-bs-focus="false"
  >
    <div class="modal-dialog modal-dialog-centered mw-100 mx-xl-20 mx-lg-20 mx-md-10 mx-5">
      <div class="modal-content">
        <div
          class="modal-header d-flex align-items-center justify-content-between"
          id="kt_modal_update_record_header"
        >
          <div class="d-flex align-items-center">
            <h2 class="fw-bold text-primary me-3">Update Attendance Record</h2>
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
                    <label class="required fs-6 fw-semibold mb-2">Record ID</label>
                    <el-form-item>
                      <el-input v-model="formData.id_syntax" type="text" placeholder="Record ID" clearable required />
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
                      <el-input v-model="formData.markedBy" type="text" clearable />
                    </el-form-item>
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
                      <el-input v-model="scope.row.member_name" placeholder="Member Name" />
                    </template>
                  </el-table-column>

                  <el-table-column label="Member ID">
                    <template #default="scope">
                      <el-input v-model="scope.row.member_code" placeholder="MEM-..." />
                    </template>
                  </el-table-column>

                  <el-table-column label="Status *">
                    <template #default="scope">
                      <el-select v-model="scope.row.status" filterable :popper-options="{ strategy: 'fixed' }" placeholder="Status">
                        <el-option v-for="opt in RECORD_STATUS_OPTIONS" :key="opt.value" :value="opt.value" :label="opt.label" />
                      </el-select>
                    </template>
                  </el-table-column>

                  <el-table-column label="Check-In">
                    <template #default="scope">
                      <el-input v-model="scope.row.check_in_time" type="time" />
                    </template>
                  </el-table-column>

                  <el-table-column label="Remarks">
                    <template #default="scope">
                      <el-input v-model="scope.row.remarks" placeholder="Notes" />
                    </template>
                  </el-table-column>
                </el-table>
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
import { ref, watch } from "vue";
import { hideModal } from "@/core/helpers/modal";
import { useAttendanceStore, type AttendanceRecordItem } from "@/stores/attendanceStore";
import { RECORD_STATUS_OPTIONS } from "@/core/data/attendanceConstants";

const emit = defineEmits<{ (e: "submit"): void }>();
const props = defineProps<{ recordData?: Partial<AttendanceRecordItem> }>();

const DefaultFormValue = {
  uuid: "",
  id_syntax: "",
  member: "",
  member_code: "",
  place: "Main Centre",
  session: "Morning Session",
  date: "",
  check_in_time: "",
  markedBy: "",
  entry_mode: "Manual" as "Manual" | "Self Submission",
  requires_approval: false,
  status: "PRESENT",
  remarks: "",
};

const formData = ref(structuredClone(DefaultFormValue));
const rows = ref<any[]>([]);
const recordId = ref("");
const loading = ref(false);
const updateRecordModal = ref<HTMLElement | null>(null);

const attendanceStore = useAttendanceStore();

watch(
  () => props.recordData,
  (newVal) => {
    if (!newVal) return;
    Object.keys(DefaultFormValue).forEach((key) => {
      const val = (newVal as any)[key];
      if (key === "requires_approval") {
        (formData.value as any)[key] = Boolean(val);
      } else if (val !== null && val !== undefined && val !== "null") {
        (formData.value as any)[key] = val;
      } else {
        (formData.value as any)[key] = (DefaultFormValue as any)[key];
      }
    });
    recordId.value = newVal.uuid || "";
    rows.value = (newVal.details && newVal.details.length)
      ? newVal.details.map((d) => ({ ...d, is_new: false }))
      : [
          {
            member_name: newVal.member || "",
            member_code: newVal.member_code || "",
            status: newVal.status || "PRESENT",
            check_in_time: newVal.check_in_time || "",
            remarks: newVal.remarks || "",
            is_new: false,
          },
        ];
  }
);

const closeModal = () => {
  formData.value = structuredClone(DefaultFormValue);
  rows.value = [];
  hideModal(updateRecordModal.value);
};

const submit = async () => {
  await attendanceStore.updateRecord(
    { recordId: recordId.value, formData: formData.value, rows: rows.value },
    closeModal,
    emit,
    loading
  );
};
</script>
