<template>
  <div
    class="modal fade"
    id="kt_modal_update_schedule"
    ref="updateScheduleModal"
    tabindex="-1"
    aria-hidden="true"
    data-bs-focus="false"
  >
    <div class="modal-dialog modal-dialog-centered mw-100 mx-xl-20 mx-lg-20 mx-md-10 mx-5">
      <div class="modal-content">
        <div
          class="modal-header d-flex align-items-center justify-content-between"
          id="kt_modal_update_schedule_header"
        >
          <div class="d-flex align-items-center">
            <h2 class="fw-bold text-primary me-3">Update Schedule Rule</h2>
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
                    <label class="required fs-6 fw-semibold mb-2">Rule ID</label>
                    <el-form-item>
                      <el-input v-model="formData.id_syntax" type="text" placeholder="Rule ID" clearable required />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="d-flex flex-column fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Recurrence Type</label>
                    <el-radio-group v-model="formData.recurrence_type">
                      <el-radio-button label="Weekly" />
                      <el-radio-button label="Custom" />
                    </el-radio-group>
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="fv-row mt-4 d-flex align-items-center gap-4">
                    <label class="fs-6 fw-semibold">Auto-Generate?</label>
                    <el-switch
                      v-model="formData.auto_generate"
                      :active-value="true"
                      :inactive-value="false"
                      active-text="Yes"
                      inactive-text="No"
                    />
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Rule Status</label>
                    <el-form-item>
                      <el-select filterable :teleported="false" v-model="formData.status" placeholder="Select Status" required>
                        <el-option label="Active" value="ACTIVE" />
                        <el-option label="Paused" value="PAUSED" />
                      </el-select>
                    </el-form-item>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Rule Name</label>
                    <el-form-item>
                      <el-input v-model="formData.rule_name" type="text" placeholder="Enter Rule Name" clearable required />
                    </el-form-item>
                  </div>
                </div>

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
              </div>

              <div class="row">
                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Effective From</label>
                    <el-form-item>
                      <el-date-picker
                        :teleported="false"
                        v-model="formData.effective_from"
                        type="date"
                        placeholder="Select Effective Date"
                        format="DD-MM-YYYY"
                        value-format="YYYY-MM-DD"
                        class="w-100"
                      />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-8 col-lg-8 col-md-8 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">Remarks</label>
                    <el-input v-model="formData.remarks" type="textarea" :rows="1" placeholder="Please Enter Schedule Notes" />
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
                  <el-table-column label="Weekday *">
                    <template #default="scope">
                      <el-select v-model="scope.row.weekday" filterable :popper-options="{ strategy: 'fixed' }" placeholder="Day">
                        <el-option v-for="day in WEEKDAYS" :key="day" :value="day" :label="day" />
                      </el-select>
                    </template>
                  </el-table-column>

                  <el-table-column>
                    <template #header>
                      <div class="d-flex flex-row align-items-center">
                        <label class="mb-0 me-2">Start Time *</label>
                        <el-tooltip content="Apply to all" placement="top">
                          <el-checkbox v-model="sameForAll.start_time" size="small" />
                        </el-tooltip>
                      </div>
                    </template>
                    <template #default="scope">
                      <el-input
                        v-model="scope.row.start_time"
                        type="time"
                        @change="(val) => handleForAllInput('start_time', val, scope.$index, scope.row)"
                      />
                    </template>
                  </el-table-column>

                  <el-table-column>
                    <template #header>
                      <div class="d-flex flex-row align-items-center">
                        <label class="mb-0 me-2">End Time *</label>
                        <el-tooltip content="Apply to all" placement="top">
                          <el-checkbox v-model="sameForAll.end_time" size="small" />
                        </el-tooltip>
                      </div>
                    </template>
                    <template #default="scope">
                      <el-input
                        v-model="scope.row.end_time"
                        type="time"
                        @change="(val) => handleForAllInput('end_time', val, scope.$index, scope.row)"
                      />
                    </template>
                  </el-table-column>

                  <el-table-column>
                    <template #header>
                      <div class="d-flex flex-row align-items-center">
                        <label class="mb-0 me-2">Grace (min)</label>
                        <el-tooltip content="Apply to all" placement="top">
                          <el-checkbox v-model="sameForAll.grace_minutes" size="small" />
                        </el-tooltip>
                      </div>
                    </template>
                    <template #default="scope">
                      <el-input
                        v-model.number="scope.row.grace_minutes"
                        type="number"
                        min="0"
                        @change="(val) => handleForAllInput('grace_minutes', val, scope.$index, scope.row)"
                      />
                    </template>
                  </el-table-column>

                  <el-table-column>
                    <template #header>
                      <div class="d-flex flex-row align-items-center">
                        <label class="mb-0 me-2">Hall / Room</label>
                        <el-tooltip content="Apply to all" placement="top">
                          <el-checkbox v-model="sameForAll.room_name" size="small" />
                        </el-tooltip>
                      </div>
                    </template>
                    <template #default="scope">
                      <el-input
                        v-model="scope.row.room_name"
                        placeholder="Hall Name"
                        @input="(val) => handleForAllInput('room_name', val, scope.$index, scope.row)"
                      />
                    </template>
                  </el-table-column>

                  <el-table-column label="Slot Remarks">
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
                      <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Total</span>
                    </template>
                  </el-table-column>
                  <el-table-column>
                    <template #header>
                      <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Active Slots</span>
                    </template>
                    <el-table-column>
                      <template #header>
                        <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.totalSlots }}</span>
                      </template>
                    </el-table-column>
                  </el-table-column>
                  <el-table-column>
                    <template #header>
                      <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Avg Grace (min)</span>
                    </template>
                    <el-table-column>
                      <template #header>
                        <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.avgGrace }}</span>
                      </template>
                    </el-table-column>
                  </el-table-column>
                </el-table>

                <div class="d-flex justify-content-start align-items-center mt-4">
                  <button type="button" @click="addSingleRow" class="btn btn-primary" :disabled="loading">
                    <KTIcon icon-name="plus" icon-class="fs-2" />
                    Add Time Slot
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
import { computed, ref, watch } from "vue";
import { hideModal } from "@/core/helpers/modal";
import { useAttendanceStore, type ScheduleRecord, type ScheduleSlotRow } from "@/stores/attendanceStore";
import { WEEKDAYS } from "@/core/data/attendanceConstants";

const emit = defineEmits<{ (e: "submit"): void }>();
const props = defineProps<{ scheduleData?: Partial<ScheduleRecord> }>();

const DefaultFormValue = {
  uuid: "",
  id_syntax: "",
  rule_name: "",
  session: "Morning Session",
  place: "Main Centre",
  recurrence_type: "Weekly" as "Weekly" | "Custom",
  auto_generate: true,
  effective_from: "",
  status: "ACTIVE",
  remarks: "",
};

const DefaultRowsValue: ScheduleSlotRow[] = [
  {
    uuid: "",
    weekday: "Monday",
    start_time: "07:00",
    end_time: "09:00",
    grace_minutes: 15,
    room_name: "Sabha Hall A",
    remarks: "",
    is_new: true,
  },
];

const DefaultSameForAll = {
  start_time: false,
  end_time: false,
  grace_minutes: false,
  room_name: false,
};

const formData = ref(structuredClone(DefaultFormValue));
const rows = ref<ScheduleSlotRow[]>([]);
const sameForAll = ref(structuredClone(DefaultSameForAll));
const recordId = ref("");
const loading = ref(false);
const updateScheduleModal = ref<HTMLElement | null>(null);

const attendanceStore = useAttendanceStore();

watch(
  () => props.scheduleData,
  (newVal) => {
    if (!newVal) return;
    Object.keys(DefaultFormValue).forEach((key) => {
      const val = (newVal as any)[key];
      if (key === "auto_generate") {
        (formData.value as any)[key] = Boolean(val);
      } else if (val !== null && val !== undefined && val !== "null") {
        (formData.value as any)[key] = val;
      } else {
        (formData.value as any)[key] = (DefaultFormValue as any)[key];
      }
    });
    recordId.value = newVal.uuid || "";
    const slots = newVal.slots || [];
    if (slots.length > 0) {
      rows.value = slots.map((item) => {
        const obj: any = {};
        Object.keys(DefaultRowsValue[0]).forEach((k) => {
          obj[k] = (item as any)[k] !== undefined && (item as any)[k] !== null ? (item as any)[k] : (DefaultRowsValue[0] as any)[k];
        });
        obj.is_new = false;
        return obj;
      });
    } else {
      rows.value = [structuredClone(DefaultRowsValue[0])];
    }
  }
);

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
  const totalSlots = rows.value.length;
  const totalGrace = rows.value.reduce((s, r) => s + Number(r.grace_minutes || 0), 0);
  return {
    totalSlots,
    avgGrace: totalSlots ? Math.round(totalGrace / totalSlots) : 0,
  };
});

const closeModal = () => {
  formData.value = structuredClone(DefaultFormValue);
  sameForAll.value = structuredClone(DefaultSameForAll);
  rows.value = [];
  hideModal(updateScheduleModal.value);
};

const submit = async () => {
  await attendanceStore.updateSchedule(
    { recordId: recordId.value, formData: formData.value, rows: rows.value },
    closeModal,
    emit,
    loading
  );
};
</script>
