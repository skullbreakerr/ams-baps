<template>
  <div
    class="modal fade"
    id="kt_modal_update_user"
    ref="updateUserModal"
    tabindex="-1"
    aria-hidden="true"
    data-bs-focus="false"
  >
    <div class="modal-dialog modal-dialog-centered mw-100 mx-xl-20 mx-lg-20 mx-md-10 mx-5">
      <div class="modal-content">
        <div
          class="modal-header d-flex align-items-center justify-content-between"
          id="kt_modal_update_user_header"
        >
          <div class="d-flex align-items-center">
            <h2 class="fw-bold text-primary me-3">Update Person / Access</h2>
          </div>
          <div
            id="kt_modal_update_user_close"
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
                      <label class="required fs-6 fw-semibold me-sm-3">User ID</label>
                      <el-tooltip content="Auto-generated, or you can enter manually" placement="top" :teleported="true">
                        <i class="fas fa-exclamation-circle ms-1 mt-1 fs-3"></i>
                      </el-tooltip>
                    </div>
                    <el-form-item>
                      <el-input v-model="formData.id_syntax" type="text" placeholder="Enter User ID" clearable />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="d-flex flex-column fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Access Category</label>
                    <el-radio-group v-model="formData.access_type" @change="handleAccessTypeChange">
                      <el-radio-button label="Staff" />
                      <el-radio-button label="Member" />
                    </el-radio-group>
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="fv-row mt-4 d-flex align-items-center gap-4">
                    <label class="fs-6 fw-semibold">Self Attendance?</label>
                    <el-switch
                      v-model="formData.self_attendance_allowed"
                      :active-value="true"
                      :inactive-value="false"
                      active-text="Yes"
                      inactive-text="No"
                    />
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">Reports To</label>
                    <el-form-item>
                      <el-select
                        filterable
                        clearable
                        :teleported="false"
                        v-model="formData.manager_uuid"
                        placeholder="Select Reporting Manager"
                      >
                        <el-option
                          v-for="item in attendanceStore.getManagersList"
                          :key="item.uuid"
                          :value="item.uuid"
                          :label="item.name + ' (' + item.role + ')'"
                        />
                      </el-select>
                    </el-form-item>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Full Name</label>
                    <el-form-item>
                      <el-input v-model="formData.name" type="text" placeholder="Please Enter Full Name" clearable required />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Email</label>
                    <el-form-item>
                      <el-input v-model="formData.email" type="email" placeholder="Please Enter Email" clearable required />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Mobile Number</label>
                    <el-form-item>
                      <el-input v-model="formData.phone" type="text" placeholder="Please Enter Mobile Number" clearable required />
                    </el-form-item>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="d-flex flex-column fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">System Role</label>
                    <el-form-item>
                      <el-select filterable :teleported="false" v-model="formData.role" placeholder="Select Role" required>
                        <el-option v-for="item in USER_ROLES" :key="item.value" :value="item.value" :label="item.label" />
                      </el-select>
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="d-flex flex-column fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Primary Place</label>
                    <el-form-item>
                      <el-select filterable :teleported="false" v-model="formData.primary_place" placeholder="Select Primary Place" required>
                        <el-option v-for="item in attendanceStore.getAllPlaces" :key="item.uuid" :value="item.name" :label="item.name" />
                      </el-select>
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="d-flex flex-column fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Account Status</label>
                    <el-form-item>
                      <el-select filterable :teleported="false" v-model="formData.status" placeholder="Select Status" required>
                        <el-option v-for="item in ENTITY_STATUS_OPTIONS" :key="item.value" :value="item.value" :label="item.label" />
                      </el-select>
                    </el-form-item>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">Member Code</label>
                    <el-input v-model="formData.member_code" type="text" placeholder="e.g., MEM-010" clearable />
                  </div>
                </div>
                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">Employee Code</label>
                    <el-input v-model="formData.employee_code" type="text" placeholder="e.g., EMP-010" clearable />
                  </div>
                </div>
                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">Joining Date</label>
                    <el-date-picker
                      v-model="formData.joining_date"
                      type="date"
                      value-format="YYYY-MM-DD"
                      placeholder="Select Date"
                      class="w-100"
                    />
                  </div>
                </div>
              </div>

              <div class="row mt-2 align-items-center justify-content-between">
                <div class="col-xl-6 col-lg-6 col-md-6 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">Address</label>
                    <el-input v-model="formData.address" type="textarea" :rows="2" placeholder="Please Enter Address" />
                  </div>
                </div>
                <div class="col-xl-6 col-lg-6 col-md-6 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">Remarks</label>
                    <el-input v-model="formData.remarks" type="textarea" :rows="2" placeholder="Please Enter Remarks" />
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
                  <el-table-column>
                    <template #header>
                      <div class="d-flex flex-row align-items-center">
                        <label class="mb-0 me-2">Place *</label>
                        <el-tooltip content="Apply to all" placement="top">
                          <el-checkbox v-model="sameForAll.place_uuid" size="small" />
                        </el-tooltip>
                      </div>
                    </template>
                    <template #default="scope">
                      <el-select
                        v-model="scope.row.place_uuid"
                        filterable
                        :popper-options="{ strategy: 'fixed' }"
                        @change="(val) => handlePlaceChange(val, scope.$index, scope.row)"
                        placeholder="Select Place"
                      >
                        <el-option v-for="item in attendanceStore.getAllPlaces" :key="item.uuid" :value="item.name" :label="item.name" />
                      </el-select>
                    </template>
                  </el-table-column>

                  <el-table-column>
                    <template #header>
                      <div class="d-flex flex-row align-items-center">
                        <label class="mb-0 me-2">Session *</label>
                        <el-tooltip content="Apply to all" placement="top">
                          <el-checkbox v-model="sameForAll.session_uuid" size="small" />
                        </el-tooltip>
                      </div>
                    </template>
                    <template #default="scope">
                      <el-select
                        v-model="scope.row.session_uuid"
                        filterable
                        clearable
                        :popper-options="{ strategy: 'fixed' }"
                        @change="(val) => handleForAllInput('session_uuid', val, scope.$index, scope.row)"
                        placeholder="Select Session"
                      >
                        <el-option
                          v-for="item in sessionsForPlace(scope.row.place_uuid)"
                          :key="item.uuid"
                          :value="item.name"
                          :label="item.name"
                        />
                      </el-select>
                    </template>
                  </el-table-column>

                  <el-table-column>
                    <template #header>
                      <div class="d-flex flex-row align-items-center">
                        <label class="mb-0 me-2">Access Level *</label>
                        <el-tooltip content="Apply to all" placement="top">
                          <el-checkbox v-model="sameForAll.access_level" size="small" />
                        </el-tooltip>
                      </div>
                    </template>
                    <template #default="scope">
                      <el-select
                        v-model="scope.row.access_level"
                        filterable
                        :popper-options="{ strategy: 'fixed' }"
                        @change="(val) => handleForAllInput('access_level', val, scope.$index, scope.row)"
                        placeholder="Access Level"
                      >
                        <el-option label="Full Control" value="Full Control" />
                        <el-option label="Approver" value="Approver" />
                        <el-option label="Marker" value="Marker" />
                        <el-option label="Member" value="Member" />
                      </el-select>
                    </template>
                  </el-table-column>

                  <el-table-column label="Can Mark?">
                    <template #default="scope">
                      <el-switch v-model="scope.row.can_mark" active-text="Yes" inactive-text="No" />
                    </template>
                  </el-table-column>

                  <el-table-column label="Assignment Remarks">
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
                      <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Total Places</span>
                    </template>
                    <el-table-column>
                      <template #header>
                        <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.totalPlaces }}</span>
                      </template>
                    </el-table-column>
                  </el-table-column>
                  <el-table-column>
                    <template #header>
                      <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Assignments</span>
                    </template>
                    <el-table-column>
                      <template #header>
                        <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.totalAssignments }}</span>
                      </template>
                    </el-table-column>
                  </el-table-column>
                  <el-table-column>
                    <template #header>
                      <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Marking Rights</span>
                    </template>
                    <el-table-column>
                      <template #header>
                        <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.markingCount }}</span>
                      </template>
                    </el-table-column>
                  </el-table-column>
                </el-table>

                <div class="d-flex justify-content-start align-items-center mt-4">
                  <button type="button" @click="addSingleRow" class="btn btn-primary" :disabled="loading">
                    <KTIcon icon-name="plus" icon-class="fs-2" />
                    Add Assignment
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
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { hideModal } from "@/core/helpers/modal";
import { sessionAppliesToPlace, useAttendanceStore, type UserAssignmentRow, type UserRecord } from "@/stores/attendanceStore";
import { ENTITY_STATUS_OPTIONS, USER_ROLES } from "@/core/data/attendanceConstants";

const emit = defineEmits<{ (e: "submit"): void }>();
const props = defineProps<{ userData?: Partial<UserRecord> }>();

const DefaultFormValue = {
  uuid: "",
  id_syntax: "",
  member_code: "",
  employee_code: "",
  joining_date: "",
  name: "",
  email: "",
  phone: "",
  role: "MEMBER",
  manager_uuid: "",
  manager: "",
  primary_place: "Main Centre",
  self_attendance_allowed: true,
  access_type: "Member" as "Staff" | "Member",
  status: "ACTIVE",
  address: "",
  remarks: "",
};

const DefaultRowsValue: UserAssignmentRow[] = [
  {
    uuid: "",
    place_uuid: "Main Centre",
    session_uuid: "Morning Session",
    access_level: "Member",
    can_mark: false,
    remarks: "",
    is_new: true,
  },
];

const DefaultSameForAll = {
  place_uuid: false,
  session_uuid: false,
  access_level: false,
};

const formData = ref(structuredClone(DefaultFormValue));
const rows = ref<UserAssignmentRow[]>([]);
const sameForAll = ref(structuredClone(DefaultSameForAll));
const recordId = ref("");
const loading = ref(false);
const updateUserModal = ref<HTMLElement | null>(null);

const attendanceStore = useAttendanceStore();

const hydrateFromProps = (newVal?: Partial<UserRecord>) => {
  if (!newVal) return;
  Object.keys(DefaultFormValue).forEach((key) => {
    const val = (newVal as any)[key];
    if (key === "self_attendance_allowed") {
      (formData.value as any)[key] = Boolean(val);
    } else if (val !== null && val !== undefined && val !== "null") {
      (formData.value as any)[key] = val;
    } else {
      (formData.value as any)[key] = (DefaultFormValue as any)[key];
    }
  });

  recordId.value = newVal.uuid || "";
  const assignments = newVal.assignments || [];
  if (assignments.length > 0) {
    rows.value = assignments.map((item) => {
      const obj: any = {};
      Object.keys(DefaultRowsValue[0]).forEach((k) => {
        obj[k] = (item as any)[k] !== undefined && (item as any)[k] !== null ? (item as any)[k] : (DefaultRowsValue[0] as any)[k];
      });
      obj.is_new = false;
      return obj;
    });
  } else {
    rows.value = [{ ...DefaultRowsValue[0] }];
  }
};

watch(
  () => props.userData,
  (newVal) => hydrateFromProps(newVal),
  { immediate: true, deep: true }
);

const onModalShow = () => hydrateFromProps(props.userData);

onMounted(() => {
  updateUserModal.value?.addEventListener("show.bs.modal", onModalShow);
});

onBeforeUnmount(() => {
  updateUserModal.value?.removeEventListener("show.bs.modal", onModalShow);
});

const sessionsForPlace = (placeName?: string) => {
  if (!placeName) return attendanceStore.getAllSessions;
  return attendanceStore.getAllSessions.filter((s) => sessionAppliesToPlace(s, placeName));
};

const handlePlaceChange = (val: string, index: number, row: any) => {
  handleForAllInput("place_uuid", val, index, row);
  const applyRows = sameForAll.value.place_uuid ? rows.value : [row];
  const validSessions = sessionsForPlace(val);
  applyRows.forEach((r: any) => {
    if (!validSessions.some((s) => s.name === r.session_uuid)) {
      r.session_uuid = validSessions[0]?.name || "";
    }
  });
};

const addSingleRow = () => {
  const defaultPlace = formData.value.primary_place || attendanceStore.getAllPlaces[0]?.name || "Main Centre";
  const defaultSession = sessionsForPlace(defaultPlace)[0]?.name || "";
  rows.value.push({
    ...DefaultRowsValue[0],
    place_uuid: defaultPlace,
    session_uuid: defaultSession,
  });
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

const handleAccessTypeChange = () => {
  if (formData.value.access_type === "Member") {
    formData.value.role = "MEMBER";
  } else if (formData.value.role === "MEMBER") {
    formData.value.role = "EMPLOYEE";
  }
};

const summary = computed(() => {
  const uniquePlaces = new Set(rows.value.map((r) => r.place_uuid).filter(Boolean));
  const markingCount = rows.value.filter((r) => r.can_mark).length;
  return {
    totalPlaces: uniquePlaces.size,
    totalAssignments: rows.value.length,
    markingCount,
  };
});

const closeModal = () => {
  formData.value = structuredClone(DefaultFormValue);
  sameForAll.value = structuredClone(DefaultSameForAll);
  rows.value = [];
  hideModal(updateUserModal.value);
};

const submit = async () => {
  const cleanRows = rows.value.map((r) => ({ ...r }));
  if (cleanRows.length > 0 && cleanRows[0].place_uuid) {
    formData.value.primary_place = cleanRows[0].place_uuid;
  }
  const payload = {
    recordId: recordId.value,
    formData: { ...formData.value },
    rows: cleanRows,
  };
  await attendanceStore.updateUser(payload, closeModal, emit, loading);
};
</script>
