<template>
  <Filter
    @onfiltered="setDates"
    @onreset="recallFlag = !recallFlag; startDate = ''; endDate = ''"
    :appliedFilter="filterWithLabel"
    @removeCustomFilter="removeCustomFilter"
  >
    <template #dropdown>
      <div class="my-2">
        <span class="form-label fw-semibold mb-1">Role</span>
        <el-select class="my-2 w-100" v-model="roleFilter" clearable filterable placeholder="All Roles">
          <el-option v-for="item in USER_ROLES" :key="item.value" :value="item.value" :label="item.label" />
        </el-select>
      </div>
      <div class="my-2">
        <span class="form-label fw-semibold mb-1">Place</span>
        <el-select class="my-2 w-100" v-model="placeFilter" clearable filterable placeholder="All Places">
          <el-option v-for="item in attendanceStore.getAllPlaces" :key="item.uuid" :value="item.name" :label="item.name" />
        </el-select>
      </div>
      <div class="my-2">
        <span class="form-label fw-semibold mb-1">Status</span>
        <el-select class="my-2 w-100" v-model="statusFilter" clearable filterable placeholder="All Statuses">
          <el-option v-for="item in ENTITY_STATUS_OPTIONS" :key="item.value" :value="item.value" :label="item.label" />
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
              <KTIcon icon-name="people" icon-class="fs-1 text-primary me-1" />
              All
            </div>
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-3"
              @click="type = 'staff'; filter = ''"
              :class="{ 'border border-info-subtle rounded-pill border-3 py-1 px-3': type === 'staff' }"
            >
              <KTIcon icon-name="shield-tick" icon-class="fs-1 text-info me-1" />
              Staff
            </div>
            <div
              class="main-filter-btn d-flex align-items-center cursor-pointer mx-3"
              @click="type = 'members'; filter = ''"
              :class="{ 'border border-success-subtle rounded-pill border-3 py-1 px-3': type === 'members' }"
            >
              <KTIcon icon-name="profile-user" icon-class="fs-1 text-success me-1" />
              Members
            </div>
          </div>

          <div v-if="type === 'all'" class="sub-filter-btn d-flex flex-wrap align-items-center justify-content-center mb-2">
            <div
              v-for="role in USER_ROLES"
              :key="role.value"
              class="d-flex align-items-center cursor-pointer mx-2"
              @click="filter = filter === role.value ? '' : role.value"
              :class="filter === role.value ? `border border-${role.color}-subtle rounded-pill border-3 py-1 px-3` : ''"
            >
              <KTIcon :icon-name="role.icon" :icon-class="`fs-1 text-${role.color} me-1`" />
              {{ role.label }}
            </div>
          </div>

          <div v-else class="sub-filter-btn d-flex flex-wrap align-items-center justify-content-center mb-2">
            <div
              v-for="st in ENTITY_STATUS_OPTIONS"
              :key="st.value"
              class="d-flex align-items-center cursor-pointer mx-2"
              @click="filter = filter === st.value ? '' : st.value"
              :class="filter === st.value ? `border border-${st.color}-subtle rounded-pill border-3 py-1 px-3` : ''"
            >
              <KTIcon :icon-name="st.icon" :icon-class="`fs-1 text-${st.color} me-1`" />
              {{ st.label }}
            </div>
          </div>
        </div>

        <div class="card-toolbar">
          <div class="d-flex justify-content-end">
            <button type="button" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#kt_modal_add_user">
              <KTIcon icon-name="plus" icon-class="fs-2" />
              Add User
            </button>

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
                    <el-dropdown-item @click="exportUsers">
                      <KTIcon icon-name="exit-up" icon-class="fs-3 me-2 text-primary" />
                      Export People CSV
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
          Total {{ type === "all" ? "" : type.charAt(0).toUpperCase() + type.slice(1) }} People :
          {{ meta?.total || 0 }}
        </h2>
        <h2>
          Active Accounts :
          {{ meta?.secondary_value || 0 }}
        </h2>
        <el-tooltip content="Refresh People" placement="top">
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
            <template v-slot:id_syntax="{ row: user }">
              <router-link
                :to="{ name: 'person-overview', params: { id: user.id || user.uuid } }"
                class="fw-bold text-primary text-hover-underline"
              >
                {{ user.id_syntax }}
              </router-link>
            </template>
            <template v-slot:name="{ row: user }">
              <router-link
                :to="{ name: 'person-overview', params: { id: user.id || user.uuid } }"
                class="fw-bold text-gray-800 text-hover-primary"
              >
                {{ user.name }}
              </router-link>
            </template>
            <template v-slot:email="{ row: user }">
              <a :href="'mailto:' + user.email">{{ user.email || "--" }}</a>
            </template>
            <template v-slot:phone="{ row: user }">
              <a :href="'tel:' + user.phone">{{ user.phone || "--" }}</a>
            </template>
            <template v-slot:role="{ row: user }">
              <span class="badge" :class="getRoleBadgeClass(user.role)">{{ user.role }}</span>
            </template>
            <template v-slot:primary_place="{ row: user }">
              <span>{{ user.primary_place || "--" }}</span>
            </template>
            <template v-slot:manager="{ row: user }">
              <span>{{ user.manager || "—" }}</span>
            </template>
            <template v-slot:status="{ row: user }">
              <AttendanceStatusDropdown
                v-model="user.status"
                :options="ENTITY_STATUS_OPTIONS"
                @statusChanged="(val) => attendanceStore.toggleUserStatus(user.uuid, val)"
              />
            </template>
            <template v-slot:updated_at="{ row: user }">
              <span>
                {{ formatDate(user.updated_at, "DD-MM-YY HH:mm") }}<br />
                ({{ user.updated_by || "--" }})
              </span>
            </template>
            <template v-slot:actions="{ row: user }">
              <div class="d-flex justify-content-end align-items-center">
                <el-tooltip content="View Person Details" placement="top" :teleported="true">
                  <router-link :to="{ name: 'person-overview', params: { id: user.id || user.uuid } }">
                    <KTIcon
                      icon-name="eye"
                      icon-class="fs-3 text-info bg-info bg-opacity-10 p-3 rounded me-2 text-hover-white bg-hover-info"
                    />
                  </router-link>
                </el-tooltip>
                <el-tooltip content="Edit User" placement="top" :teleported="true">
                  <a
                    type="button"
                    data-bs-toggle="modal"
                    data-bs-target="#kt_modal_update_user"
                    @click="selectedUser = { ...user, assignments: (user.assignments || []).map((a) => ({ ...a })) }"
                  >
                    <KTIcon
                      icon-name="pencil"
                      icon-class="fs-3 text-primary bg-primary bg-opacity-10 p-3 rounded me-2 text-hover-white bg-hover-primary"
                    />
                  </a>
                </el-tooltip>
                <el-tooltip content="Delete User" placement="top" :teleported="true">
                  <a type="button" @click="deleteConfirmation(user)">
                    <KTIcon
                      icon-name="trash"
                      icon-class="fs-3 text-danger bg-danger bg-opacity-10 p-3 rounded text-hover-white bg-hover-danger"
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

  <AddUserModal @submit="recallFlag = !recallFlag" />
  <UpdateUserModal @submit="recallFlag = !recallFlag" :userData="selectedUser" />
</template>

<script lang="ts">
export default {
  name: "AttendanceUsers",
};
</script>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import Filter from "@/components/widgets/filter/Filter.vue";
import Searchbar from "@/components/search/Searchbar.vue";
import Datatable from "@/components/kt-datatable/KTDataTable.vue";
import AttendanceStatusDropdown from "@/components/dropdown/AttendanceStatusDropdown.vue";
import AddUserModal from "@/components/modals/attendance/AddUserModal.vue";
import UpdateUserModal from "@/components/modals/attendance/UpdateUserModal.vue";
import { debounce } from "@/core/helpers/debounce";
import { formatDate } from "@/core/helpers/date";
import { downloadCsv, useAttendanceStore, type UserRecord } from "@/stores/attendanceStore";
import { ENTITY_STATUS_OPTIONS, getRoleBadgeClass, USER_ROLES } from "@/core/data/attendanceConstants";
import swal from "@/components/swal/swalFire";

const attendanceStore = useAttendanceStore();

const roleFilter = ref("");
const placeFilter = ref("");
const statusFilter = ref("");

const filterWithLabel = computed(() => {
  const filters: Array<{ label: string; value: string }> = [];
  if (roleFilter.value) filters.push({ label: "Role", value: roleFilter.value });
  if (placeFilter.value) filters.push({ label: "Place", value: placeFilter.value });
  if (statusFilter.value) filters.push({ label: "Status", value: statusFilter.value });
  return filters;
});

const placeholderTexts = ["User ID", "Name", "Email", "Role", "Place"];
const selectedUser = ref<Partial<UserRecord>>({});
const tableData = computed(() => attendanceStore.getUsersList);
const meta = computed(() => attendanceStore.usersMeta);
const loading = computed(() => attendanceStore.isLoading);

const tableHeader = ref([
  { columnName: "User ID", columnLabel: "id_syntax", sortEnabled: true, columnWidth: 130 },
  { columnName: "Name", columnLabel: "name", sortEnabled: true, columnWidth: 150 },
  { columnName: "Email", columnLabel: "email", columnWidth: 180 },
  { columnName: "Phone", columnLabel: "phone", columnWidth: 140 },
  { columnName: "Role", columnLabel: "role", sortEnabled: true, columnWidth: 110 },
  { columnName: "Place", columnLabel: "primary_place", sortEnabled: true, columnWidth: 130 },
  { columnName: "Reports To", columnLabel: "manager", columnWidth: 130 },
  { columnName: "Status", columnLabel: "status", columnWidth: 140 },
  { columnName: "Last Updated", columnLabel: "updated_at", sortEnabled: true, columnWidth: 145 },
  { columnName: "Actions", columnLabel: "actions", columnWidth: 100 },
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

const fetchUsersData = async () => {
  await attendanceStore.fetchUsers({
    perPage: perPage.value,
    page: page.value,
    startDate: startDate.value,
    endDate: endDate.value,
    filter: filter.value,
    type: type.value,
    search: search.value,
    sortOrder: sortOrder.value,
    sortCol: sortCol.value,
    roleFilter: roleFilter.value,
    placeFilter: placeFilter.value,
    statusFilter: statusFilter.value,
  });
};

const debouncedSearchItems = debounce((event: Event) => {
  search.value = (event.target as HTMLInputElement).value;
}, 400);

watch(
  [perPage, page, search, type, filter, recallFlag, startDate, endDate, sortCol, sortOrder, roleFilter, placeFilter, statusFilter],
  () => {
    fetchUsersData();
  }
);

onMounted(() => {
  fetchUsersData();
});

const exportUsers = () => {
  const headers = ["User ID", "Name", "Email", "Phone", "Role", "Place", "Reports To", "Status"];
  const rows = tableData.value.map((u) => [
    u.id_syntax,
    u.name,
    u.email,
    u.phone,
    u.role,
    u.primary_place,
    u.manager,
    u.status,
  ]);
  downloadCsv("people-and-access.csv", headers, rows);
};

const deleteConfirmation = async (user: UserRecord) => {
  const result = await swal.delete({
    title: "Are you sure?",
    html: `
      <div class="fs-4 mb-2">You are about to remove user <span class="text-primary fw-bold">#${user.id_syntax}</span>.</div>
      <div class="fs-5">Name: <strong class="fw-bolder">${user.name}</strong>.</div>
      <div class="text-muted mt-4">This action cannot be undone.</div>
    `,
  });

  if (result.isConfirmed) {
    await attendanceStore.deleteUser(user.uuid);
    recallFlag.value = !recallFlag.value;
  }
};

const removeCustomFilter = (label: string) => {
  if (label === "Role") roleFilter.value = "";
  else if (label === "Place") placeFilter.value = "";
  else if (label === "Status") statusFilter.value = "";
};
</script>
