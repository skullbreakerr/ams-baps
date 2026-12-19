<template>
  <div
    class="modal fade"
    id="kt_modal_add_place"
    ref="addPlaceModal"
    tabindex="-1"
    aria-hidden="true"
    data-bs-focus="false"
  >
    <div class="modal-dialog modal-dialog-centered mw-100 mx-xl-20 mx-lg-20 mx-md-10 mx-5">
      <div class="modal-content">
        <div
          class="modal-header d-flex align-items-center justify-content-between"
          id="kt_modal_add_place_header"
        >
          <div class="d-flex align-items-center">
            <h2 class="fw-bold text-primary me-3">Add Place</h2>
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
                      <label class="fs-6 fw-semibold me-sm-3">Place Code</label>
                      <el-tooltip content="Auto-generated, or you can enter manually" placement="top" :teleported="true">
                        <i class="fas fa-exclamation-circle ms-1 mt-1 fs-3"></i>
                      </el-tooltip>
                    </div>
                    <el-form-item>
                      <el-input v-model="formData.id_syntax" type="text" placeholder="e.g. LOC-005" clearable />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="d-flex flex-column fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Place Type</label>
                    <el-radio-group v-model="formData.place_type">
                      <el-radio-button label="Main Centre" />
                      <el-radio-button label="Sub Branch" />
                    </el-radio-group>
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="fv-row mt-4 d-flex align-items-center gap-4">
                    <label class="fs-6 fw-semibold">Is Active?</label>
                    <el-switch
                      v-model="formData.is_active"
                      :active-value="true"
                      :inactive-value="false"
                      active-text="Yes"
                      inactive-text="No"
                    />
                  </div>
                </div>

                <div class="col-xl-3 col-lg-3 col-md-3 col-6">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Place Manager</label>
                    <el-form-item>
                      <el-select filterable :teleported="false" v-model="formData.manager" placeholder="Select Manager" required>
                        <el-option v-for="item in attendanceStore.getManagersList" :key="item.uuid" :value="item.name" :label="item.name" />
                      </el-select>
                    </el-form-item>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">Place Name</label>
                    <el-form-item>
                      <el-input v-model="formData.name" type="text" placeholder="Enter Place Name" clearable required />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2 required">City</label>
                    <el-form-item>
                      <el-input v-model="formData.city" type="text" placeholder="Enter City" clearable required />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">State</label>
                    <el-form-item>
                      <el-input v-model="formData.state" type="text" placeholder="Enter State" clearable />
                    </el-form-item>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">Contact Phone</label>
                    <el-form-item>
                      <el-input v-model="formData.phone" type="text" placeholder="Enter Phone" clearable />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">Contact Email</label>
                    <el-form-item>
                      <el-input v-model="formData.email" type="email" placeholder="Enter Email" clearable />
                    </el-form-item>
                  </div>
                </div>

                <div class="col-xl-4 col-lg-4 col-md-4 col-12">
                  <div class="fv-row mb-4">
                    <label class="fs-6 fw-semibold mb-2">Registered Members</label>
                    <el-form-item>
                      <el-input v-model.number="formData.members" type="number" min="0" placeholder="Total Members" />
                    </el-form-item>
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
                  <el-table-column label="Hall / Room Name *">
                    <template #default="scope">
                      <el-input v-model="scope.row.room_name" placeholder="e.g. Sabha Hall A" />
                    </template>
                  </el-table-column>

                  <el-table-column label="Capacity *">
                    <template #default="scope">
                      <el-input v-model.number="scope.row.capacity" type="number" min="0" placeholder="Capacity" />
                    </template>
                  </el-table-column>

                  <el-table-column>
                    <template #header>
                      <div class="d-flex flex-row align-items-center">
                        <label class="mb-0 me-2">Floor</label>
                        <el-tooltip content="Apply to all" placement="top">
                          <el-checkbox v-model="sameForAll.floor" size="small" />
                        </el-tooltip>
                      </div>
                    </template>
                    <template #default="scope">
                      <el-select
                        v-model="scope.row.floor"
                        filterable
                        :popper-options="{ strategy: 'fixed' }"
                        @change="(val) => handleForAllInput('floor', val, scope.$index, scope.row)"
                        placeholder="Select Floor"
                      >
                        <el-option label="Ground Floor" value="Ground Floor" />
                        <el-option label="1st Floor" value="1st Floor" />
                        <el-option label="2nd Floor" value="2nd Floor" />
                      </el-select>
                    </template>
                  </el-table-column>

                  <el-table-column>
                    <template #header>
                      <div class="d-flex flex-row align-items-center">
                        <label class="mb-0 me-2">Coordinator</label>
                        <el-tooltip content="Apply to all" placement="top">
                          <el-checkbox v-model="sameForAll.coordinator_name" size="small" />
                        </el-tooltip>
                      </div>
                    </template>
                    <template #default="scope">
                      <el-select
                        v-model="scope.row.coordinator_name"
                        filterable
                        :popper-options="{ strategy: 'fixed' }"
                        @change="(val) => handleForAllInput('coordinator_name', val, scope.$index, scope.row)"
                        placeholder="Coordinator"
                      >
                        <el-option v-for="item in attendanceStore.getManagersList" :key="item.uuid" :value="item.name" :label="item.name" />
                      </el-select>
                    </template>
                  </el-table-column>

                  <el-table-column label="Hall Remarks">
                    <template #default="scope">
                      <el-input v-model="scope.row.remarks" placeholder="Hall notes" />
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
                      <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Halls / Rooms</span>
                    </template>
                    <el-table-column>
                      <template #header>
                        <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.totalRooms }}</span>
                      </template>
                    </el-table-column>
                  </el-table-column>
                  <el-table-column>
                    <template #header>
                      <span style="color: #3E97FF; font-weight: bold; font-size: 1.1rem;">Total Capacity</span>
                    </template>
                    <el-table-column>
                      <template #header>
                        <span style="font-weight: bold; font-size: 1.1rem;">{{ summary.totalCapacity }}</span>
                      </template>
                    </el-table-column>
                  </el-table-column>
                </el-table>

                <div class="d-flex justify-content-start align-items-center mt-4">
                  <button type="button" @click="addSingleRow" class="btn btn-primary">
                    <KTIcon icon-name="plus" icon-class="fs-2" />
                    Add Hall / Room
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
import { useAttendanceStore, type PlaceRoomRow } from "@/stores/attendanceStore";

const emit = defineEmits<{ (e: "submit"): void }>();

const DefaultFormValue = {
  id_syntax: "",
  name: "",
  place_type: "Sub Branch" as "Main Centre" | "Sub Branch",
  city: "",
  state: "Gujarat",
  manager: "Riya Shah",
  phone: "",
  email: "",
  members: 0,
  is_active: true,
  address: "",
  remarks: "",
};

const DefaultRowsValue: PlaceRoomRow[] = [
  {
    room_name: "",
    capacity: 100,
    coordinator_name: "Riya Shah",
    floor: "Ground Floor",
    status: "ACTIVE",
    remarks: "",
  },
];

const DefaultSameForAll = {
  floor: false,
  coordinator_name: false,
};

const formData = ref(structuredClone(DefaultFormValue));
const rows = ref<PlaceRoomRow[]>(structuredClone(DefaultRowsValue));
const sameForAll = ref(structuredClone(DefaultSameForAll));
const loading = ref(false);
const addPlaceModal = ref<HTMLElement | null>(null);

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

const summary = computed(() => {
  const totalCapacity = rows.value.reduce((sum, r) => sum + Number(r.capacity || 0), 0);
  return {
    totalRooms: rows.value.length,
    totalCapacity,
  };
});

const closeModal = () => {
  formData.value = structuredClone(DefaultFormValue);
  rows.value = structuredClone(DefaultRowsValue);
  sameForAll.value = structuredClone(DefaultSameForAll);
  hideModal(addPlaceModal.value);
};

const submit = async () => {
  await attendanceStore.addPlace({ formData: formData.value, rows: rows.value }, closeModal, emit, loading);
};
</script>
