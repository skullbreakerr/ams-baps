<template>
  <div
    class="modal fade"
    id="kt_modal_update_session"
    ref="updateSessionModal"
    tabindex="-1"
    aria-hidden="true"
    data-bs-focus="false"
  >
    <div class="modal-dialog modal-dialog-centered mw-100 mx-xl-20 mx-lg-20 mx-md-10 mx-5">
      <div class="modal-content">
        <div
          class="modal-header d-flex align-items-center justify-content-between"
          id="kt_modal_update_session_header"
        >
          <div class="d-flex align-items-center">
            <h2 class="fw-bold text-primary me-3">Update Session Type</h2>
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
                    <label class="required fs-6 fw-semibold mb-2">Session Code</label>
                    <el-form-item>
                      <el-input v-model="formData.id_syntax" type="text" placeholder="Session Code" clearable required />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="d-flex flex-column fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Category</label>
                    <el-radio-group v-model="formData.category">
                      <el-radio-button label="Regular" />
                      <el-radio-button label="Special Event" />
                    </el-radio-group>
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="fv-row mt-4 d-flex align-items-center gap-4">
                    <label class="fs-6 fw-semibold">Self Check-in?</label>
                    <el-switch
                      v-model="formData.self_checkin_allowed"
                      :active-value="true"
                      :inactive-value="false"
                      active-text="Yes"
                      inactive-text="No"
                    />
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Primary Place</label>
                    <el-form-item>
                      <el-select filterable :teleported="false" v-model="formData.place" placeholder="Select Place" required>
                        <el-option v-for="item in attendanceStore.getAllPlaces" :key="item.uuid" :value="item.name" :label="item.name" />
                      </el-select>
                    </el-form-item>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Session Name</label>
                    <el-form-item>
                      <el-input v-model="formData.name" type="text" placeholder="Enter Session Name" clearable required />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Frequency</label>
                    <el-form-item>
                      <el-select filterable :teleported="false" v-model="formData.frequency" placeholder="Select Frequency" required>
                        <el-option label="Daily" value="Daily" />
                        <el-option label="Weekly" value="Weekly" />
                        <el-option label="Weekend" value="Weekend" />
                      </el-select>
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Duration (Minutes)</label>
                    <el-form-item>
                      <el-input v-model.number="formData.duration_minutes" type="number" min="15" step="15" placeholder="e.g. 120" required />
                    </el-form-item>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">Schedule Label</label>
                    <el-form-item>
                      <el-input v-model="formData.schedule" type="text" placeholder="e.g. Mon–Fri / Sunday" clearable />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Status</label>
                    <el-form-item>
                      <el-select filterable :teleported="false" v-model="formData.status" placeholder="Select Status" required>
                        <el-option v-for="item in ENTITY_STATUS_OPTIONS" :key="item.value" :value="item.value" :label="item.label" />
                      </el-select>
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">Description</label>
                    <el-input v-model="formData.description" type="textarea" :rows="1" placeholder="Enter Description" />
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
                  <el-table-column label="Participant Group *">
                    <template #default="scope">
                      <el-input v-model="scope.row.group_name" placeholder="e.g. Karyakar Group A" />
                    </template>
                  </el-table-column>

                  <el-table-column>
                    <template #header>
                      <div class="d-flex flex-row align-items-center">
                        <label class="mb-0 me-2">Place *</label>
                        <el-tooltip content="Apply to all" placement="top">
                          <el-checkbox v-model="sameForAll.place_name" size="small" />
                        </el-tooltip>
                      </div>
                    </template>
                    <template #default="scope">
                      <el-select
                        v-model="scope.row.place_name"
                        filterable
                        :popper-options="{ strategy: 'fixed' }"
                        @change="(val) => handleForAllInput('place_name', val, scope.$index, scope.row)"
                        placeholder="Select Place"
                      >
                        <el-option v-for="item in attendanceStore.getAllPlaces" :key="item.uuid" :value="item.name" :label="item.name" />
                      </el-select>
                    </template>
                  </el-table-column>

                  <el-table-column>
                    <template #header>
                      <div class="d-flex flex-row align-items-center">
                        <label class="mb-0 me-2">Coordinator</label>
                        <el-tooltip content="Apply to all" placement="top">
                          <el-checkbox v-model="sameForAll.coordinator" size="small" />
                        </el-tooltip>
                      </div>
                    </template>
                    <template #default="scope">
                      <el-select
                        v-model="scope.row.coordinator"
                        filterable
                        :popper-options="{ strategy: 'fixed' }"
                        @change="(val) => handleForAllInput('coordinator', val, scope.$index, scope.row)"
                        placeholder="Coordinator"
                      >
                        <el-option v-for="item in attendanceStore.getManagersList" :key="item.uuid" :value="item.name" :label="item.name" />
                      </el-select>
                    </template>
                  </el-table-column>

                  <el-table-column label="Expected Count *">
                    <template #default="scope">
                      <el-input v-model.number="scope.row.target_count" type="number" min="0" placeholder="Count" />
                    </template>
                  </el-table-column>

                  <el-table-column label="Group Remarks">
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
                      <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Groups</span>
                    </template>
                    <el-table-column>
                      <template #header>
                        <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.totalGroups }}</span>
                      </template>
                    </el-table-column>
                  </el-table-column>
                  <el-table-column>
                    <template #header>
                      <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Total Expected Participants</span>
                    </template>
                    <el-table-column>
                      <template #header>
                        <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.totalParticipants }}</span>
                      </template>
                    </el-table-column>
                  </el-table-column>
                </el-table>

                <div class="d-flex justify-content-start align-items-center mt-4">
                  <button type="button" @click="addSingleRow" class="btn btn-primary" :disabled="loading">
                    <KTIcon icon-name="plus" icon-class="fs-2" />
                    Add Group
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
import { useAttendanceStore, type SessionGroupRow, type SessionRecord } from "@/stores/attendanceStore";
import { ENTITY_STATUS_OPTIONS } from "@/core/data/attendanceConstants";

const emit = defineEmits<{ (e: "submit"): void }>();
const props = defineProps<{ sessionData?: Partial<SessionRecord> }>();

const DefaultFormValue = {
  uuid: "",
  id_syntax: "",
  name: "",
  category: "Regular" as "Regular" | "Special Event",
  place: "Main Centre",
  duration_minutes: 120,
  frequency: "Weekly" as "Daily" | "Weekly" | "Weekend",
  schedule: "Weekly",
  participants: 0,
  self_checkin_allowed: true,
  status: "ACTIVE",
  description: "",
};

const DefaultRowsValue: SessionGroupRow[] = [
  {
    uuid: "",
    group_name: "",
    place_name: "Main Centre",
    coordinator: "Riya Shah",
    target_count: 40,
    status: "ACTIVE",
    remarks: "",
    is_new: true,
  },
];

const DefaultSameForAll = {
  place_name: false,
  coordinator: false,
};

const formData = ref(structuredClone(DefaultFormValue));
const rows = ref<SessionGroupRow[]>([]);
const sameForAll = ref(structuredClone(DefaultSameForAll));
const recordId = ref("");
const loading = ref(false);
const updateSessionModal = ref<HTMLElement | null>(null);

const attendanceStore = useAttendanceStore();

watch(
  () => props.sessionData,
  (newVal) => {
    if (!newVal) return;
    Object.keys(DefaultFormValue).forEach((key) => {
      const val = (newVal as any)[key];
      if (key === "self_checkin_allowed") {
        (formData.value as any)[key] = Boolean(val);
      } else if (val !== null && val !== undefined && val !== "null") {
        (formData.value as any)[key] = val;
      } else {
        (formData.value as any)[key] = (DefaultFormValue as any)[key];
      }
    });
    recordId.value = newVal.uuid || "";
    const groups = newVal.groups || [];
    if (groups.length > 0) {
      rows.value = groups.map((item) => {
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
  const totalParticipants = rows.value.reduce((sum, r) => sum + Number(r.target_count || 0), 0);
  return {
    totalGroups: rows.value.length,
    totalParticipants,
  };
});

const closeModal = () => {
  formData.value = structuredClone(DefaultFormValue);
  sameForAll.value = structuredClone(DefaultSameForAll);
  rows.value = [];
  hideModal(updateSessionModal.value);
};

const submit = async () => {
  await attendanceStore.updateSession(
    { recordId: recordId.value, formData: formData.value, rows: rows.value },
    closeModal,
    emit,
    loading
  );
};
</script>
