<template>
  <div
    class="modal fade"
    id="kt_modal_add_holiday"
    ref="addHolidayModal"
    tabindex="-1"
    aria-hidden="true"
    data-bs-focus="false"
  >
    <div class="modal-dialog modal-dialog-centered mw-100 mx-xl-20 mx-lg-20 mx-md-10 mx-5">
      <div class="modal-content">
        <div
          class="modal-header d-flex align-items-center justify-content-between"
          id="kt_modal_add_holiday_header"
        >
          <div class="d-flex align-items-center">
            <h2 class="fw-bold text-primary me-3">Add Holiday</h2>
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
                      <label class="fs-6 fw-semibold me-sm-3">Holiday ID</label>
                      <el-tooltip content="Auto-generated, or you can enter manually" placement="top" :teleported="true">
                        <i class="fas fa-exclamation-circle ms-1 mt-1 fs-3"></i>
                      </el-tooltip>
                    </div>
                    <el-form-item>
                      <el-input v-model="formData.id_syntax" type="text" placeholder="e.g. HOL-004" clearable />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="d-flex flex-column fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Holiday Scope</label>
                    <el-radio-group v-model="formData.scope">
                      <el-radio-button label="ORGANIZATION" />
                      <el-radio-button label="PLACE" />
                    </el-radio-group>
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="fv-row mt-4 d-flex align-items-center gap-4">
                    <label class="fs-6 fw-semibold">Skip Sessions?</label>
                    <el-switch
                      v-model="formData.skip_sessions"
                      :active-value="true"
                      :inactive-value="false"
                      active-text="Yes"
                      inactive-text="No"
                    />
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Holiday Date</label>
                    <el-form-item>
                      <el-date-picker
                        :teleported="false"
                        v-model="formData.date"
                        type="date"
                        placeholder="Select Holiday Date"
                        format="DD-MM-YYYY"
                        value-format="YYYY-MM-DD"
                        class="w-100"
                      />
                    </el-form-item>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-xl-6 col-lg-6 col-md-6 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Holiday Title</label>
                    <el-form-item>
                      <el-input v-model="formData.title" type="text" placeholder="Enter Holiday Title" clearable required />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-6 col-lg-6 col-md-6 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">Remarks</label>
                    <el-input v-model="formData.remarks" type="textarea" :rows="1" placeholder="Enter Holiday Notes" />
                  </div>
                </div>
              </div>

              <div v-if="formData.scope === 'PLACE'">
                <el-table
                  :data="rows"
                  style="width: 100%"
                  size="small"
                  header-cell-class-name="bg-light text-primary fw-bold"
                  border
                >
                  <el-table-column label="Applicable Place *">
                    <template #default="scope">
                      <el-select v-model="scope.row.place_name" filterable :popper-options="{ strategy: 'fixed' }" placeholder="Select Place">
                        <el-option v-for="item in attendanceStore.getAllPlaces" :key="item.uuid" :value="item.name" :label="item.name" />
                      </el-select>
                    </template>
                  </el-table-column>

                  <el-table-column>
                    <template #header>
                      <div class="d-flex flex-row align-items-center">
                        <label class="mb-0 me-2">Notify Members?</label>
                        <el-tooltip content="Apply to all" placement="top">
                          <el-checkbox v-model="sameForAll.notify_members" size="small" />
                        </el-tooltip>
                      </div>
                    </template>
                    <template #default="scope">
                      <el-switch
                        v-model="scope.row.notify_members"
                        active-text="Yes"
                        inactive-text="No"
                        @change="(val) => handleForAllInput('notify_members', val, scope.$index, scope.row)"
                      />
                    </template>
                  </el-table-column>

                  <el-table-column label="Place Remarks">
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

                <div class="d-flex justify-content-start align-items-center mt-4">
                  <button type="button" @click="addSingleRow" class="btn btn-primary">
                    <KTIcon icon-name="plus" icon-class="fs-2" />
                    Add Place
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
import { ref } from "vue";
import { hideModal } from "@/core/helpers/modal";
import { useAttendanceStore, type HolidayPlaceRow } from "@/stores/attendanceStore";
import moment from "moment";

const emit = defineEmits<{ (e: "submit"): void }>();

const DefaultFormValue = {
  id_syntax: "",
  title: "",
  date: moment().format("YYYY-MM-DD"),
  scope: "ORGANIZATION" as "ORGANIZATION" | "PLACE",
  skip_sessions: true,
  remarks: "",
};

const DefaultRowsValue: HolidayPlaceRow[] = [
  {
    place_name: "Main Centre",
    notify_members: true,
    remarks: "",
  },
];

const DefaultSameForAll = {
  notify_members: false,
};

const formData = ref(structuredClone(DefaultFormValue));
const rows = ref<HolidayPlaceRow[]>(structuredClone(DefaultRowsValue));
const sameForAll = ref(structuredClone(DefaultSameForAll));
const loading = ref(false);
const addHolidayModal = ref<HTMLElement | null>(null);

const attendanceStore = useAttendanceStore();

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

const closeModal = () => {
  formData.value = structuredClone(DefaultFormValue);
  rows.value = structuredClone(DefaultRowsValue);
  sameForAll.value = structuredClone(DefaultSameForAll);
  hideModal(addHolidayModal.value);
};

const submit = async () => {
  await attendanceStore.addHoliday({ formData: formData.value, rows: rows.value }, closeModal, emit, loading);
};
</script>
