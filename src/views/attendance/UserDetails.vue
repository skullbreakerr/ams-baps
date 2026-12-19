<template>
  <div class="d-flex flex-column gap-6">
    <!-- Header Bar + Nav Tabs + More Actions Dropdown (InquiryDetailsNew.vue Pattern) -->
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-4">
      <ul class="nav nav-custom nav-tabs nav-line-tabs nav-line-tabs-2x border-0 fs-4 fw-semibold">
        <li class="nav-item">
          <router-link
            :to="{ name: 'person-overview', params: { id: userId } }"
            class="nav-link text-active-primary pb-4"
            exact-active-class="active"
          >
            Overview
          </router-link>
        </li>
        <li class="nav-item">
          <router-link
            :to="{ name: 'person-assignments', params: { id: userId } }"
            class="nav-link text-active-primary pb-4"
            exact-active-class="active"
          >
            Places & Sessions
          </router-link>
        </li>
        <li class="nav-item">
          <router-link
            :to="{ name: 'person-monthly-report', params: { id: userId } }"
            class="nav-link text-active-primary pb-4"
            exact-active-class="active"
          >
            Monthly Report
          </router-link>
        </li>
        <li v-if="isAdmin" class="nav-item">
          <router-link
            :to="{ name: 'person-security', params: { id: userId } }"
            class="nav-link text-active-primary pb-4"
            exact-active-class="active"
          >
            Security & Lifecycle
          </router-link>
        </li>
      </ul>

      <div class="d-flex align-items-center gap-3">
        <router-link to="/people" class="btn btn-light btn-sm">
          <KTIcon icon-name="arrow-left" icon-class="fs-4 me-1" />
          Back to Directory
        </router-link>

        <el-dropdown trigger="click" placement="bottom-end">
          <el-button type="primary" size="large" class="btn btn-primary btn-sm">
            More Actions <i class="el-icon-arrow-down el-icon--right"></i>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-if="canManageUsers" @click="openEditModal">
                Edit Profile
              </el-dropdown-item>
              <el-dropdown-item v-if="isAdmin && userDetails?.email" @click="sendActivation">
                Send Activation Email
              </el-dropdown-item>
              <el-dropdown-item @click="exportUserMonthly('csv')">
                Export Monthly CSV
              </el-dropdown-item>
              <el-dropdown-item @click="exportUserMonthly('xlsx')">
                Export Monthly XLSX
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- Identity Banner Strip -->
    <div class="card card-flush py-4" v-if="userDetails">
      <div class="card-body py-3 d-flex flex-wrap align-items-center justify-content-between gap-4">
        <div class="d-flex align-items-center gap-4">
          <div class="symbol symbol-55px symbol-circle bg-light-primary d-flex align-items-center justify-content-center">
            <span class="fs-2 fw-bold text-primary">{{ initials }}</span>
          </div>
          <div>
            <div class="d-flex align-items-center gap-3">
              <h2 class="fw-bold text-gray-900 mb-0">{{ userDetails.name }}</h2>
              <span class="badge" :class="roleBadge(userDetails.role)">{{ userDetails.role }}</span>
              <span class="badge" :class="userDetails.status === 'ACTIVE' ? 'badge-light-success' : 'badge-light-danger'">
                {{ userDetails.status }}
              </span>
            </div>
            <div class="text-muted fs-6 mt-1">
              {{ userDetails.id_syntax }}
              <span v-if="userDetails.member_code"> | Member Code: {{ userDetails.member_code }}</span>
              <span v-if="userDetails.employee_code"> | Employee Code: {{ userDetails.employee_code }}</span>
              <span> | Primary Place: {{ userDetails.primary_place }}</span>
            </div>
          </div>
        </div>

        <div class="d-flex gap-4">
          <div class="border border-dashed rounded px-4 py-2 text-center">
            <div class="fs-4 fw-bold text-primary">{{ userDetails.attendance_summary?.attendance_percentage || "N/A" }}</div>
            <div class="fs-8 text-muted">Attendance Rate</div>
          </div>
          <div class="border border-dashed rounded px-4 py-2 text-center">
            <div class="fs-4 fw-bold text-success">{{ userDetails.attendance_summary?.present ?? 0 }}</div>
            <div class="fs-8 text-muted">Present</div>
          </div>
          <div class="border border-dashed rounded px-4 py-2 text-center">
            <div class="fs-4 fw-bold text-warning">{{ userDetails.attendance_summary?.late ?? 0 }}</div>
            <div class="fs-8 text-muted">Late</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Overview Content vs Nested Tabs -->
    <div v-if="route.name === 'person-overview'" class="d-flex flex-column gap-7">
      <CardDetailContainer :card-data="cardData" />
      <DescriptionCard title="Governance Remarks & Address" :description="combinedDescription" />
    </div>

    <router-view
      v-else
      :key="$route.fullPath"
      :user-details="userDetails"
      :loading="store.loading"
      @refresh="loadDetails"
    />

    <UpdateUserModal :userData="selectedForEdit || undefined" @submit="loadDetails" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { Modal } from "bootstrap";
import CardDetailContainer, { type DetailCardGroup } from "@/components/cards/CardDetailContainer.vue";
import DescriptionCard from "@/components/cards/DescriptionCard.vue";
import UpdateUserModal from "@/components/modals/attendance/UpdateUserModal.vue";
import { useAttendanceStore, type UserRecord } from "@/stores/attendanceStore";
import { useAuthStore } from "@/stores/auth";

const route = useRoute();
const store = useAttendanceStore();
const authStore = useAuthStore();

const userId = computed(() => String(route.params.id || ""));
const userDetails = computed(() => store.selectedUserDetails);
const selectedForEdit = ref<UserRecord | null>(null);

const isAdmin = computed(() => authStore.user?.role === "ADMIN");
const canManageUsers = computed(() => !!authStore.user?.capabilities?.can_manage_users);

const initials = computed(() => {
  const parts = (userDetails.value?.name || "U").trim().split(/\s+/);
  return parts.slice(0, 2).map((p) => p[0]?.toUpperCase() || "").join("");
});

const loadDetails = async () => {
  if (!userId.value) return;
  await Promise.all([store.fetchUserDetails(userId.value), store.fetchPlaces({ perPage: 100 })]);
};

const openEditModal = () => {
  if (!userDetails.value) return;
  selectedForEdit.value = { ...userDetails.value };
  const modalEl = document.getElementById("kt_modal_update_user");
  if (modalEl) {
    new Modal(modalEl).show();
  }
};

const sendActivation = async () => {
  if (!userDetails.value?.id) return;
  await store.sendUserActivationEmail(userDetails.value.id);
};

const exportUserMonthly = async (format: "csv" | "xlsx") => {
  if (!userDetails.value?.id) return;
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  await store.exportMembersMonthlyReport({ month, member_id: userDetails.value.id }, format);
};

const combinedDescription = computed(() => {
  const addr = userDetails.value?.address ? `Address: ${userDetails.value.address}` : "Address: Not provided";
  const rem = userDetails.value?.remarks ? ` | Remarks: ${userDetails.value.remarks}` : "";
  return `${addr}${rem}`;
});

const roleBadge = (role?: string) => {
  if (role === "ADMIN") return "badge-light-danger";
  if (role === "SUB_ADMIN") return "badge-light-warning";
  if (role === "EMPLOYEE") return "badge-light-info";
  return "badge-light-success";
};

const cardData = computed<DetailCardGroup[]>(() => {
  const u = userDetails.value;
  if (!u) return [];

  return [
    {
      id: "profile-identity",
      title: "Identity & Contact",
      data: [
        { label: "User Code", value: u.id_syntax, icon: "badge", isCopy: true },
        { label: "Member / Emp Code", value: u.member_code || u.employee_code || "--", icon: "fingerprint-scanning", isCopy: true },
        { label: "Email", value: u.email || "--", icon: "sms", isCopy: true },
        { label: "Phone", value: u.phone || "--", icon: "phone", isCopy: true },
        { label: "Joining Date", value: u.joining_date || "--", icon: "calendar" },
      ],
    },
    {
      id: "role-governance",
      title: "Role & Hierarchy",
      data: [
        { label: "Role", value: u.role, icon: "shield-tick", badge: true, badgeClass: `badge ${roleBadge(u.role)}` },
        { label: "Access Type", value: u.access_type, icon: "profile-user" },
        { label: "Primary Place", value: u.primary_place, icon: "geolocation" },
        { label: "Reports To", value: u.manager || "—", icon: "people" },
        { label: "Self Check-In", value: u.self_attendance_allowed ? "Allowed" : "Disabled", icon: "check-circle" },
      ],
    },
    {
      id: "attendance-overview",
      title: "Attendance Summary",
      data: [
        { label: "Total Records", value: u.attendance_summary?.total_records ?? 0, icon: "chart-simple" },
        { label: "Present / Late", value: `${u.attendance_summary?.present ?? 0} / ${u.attendance_summary?.late ?? 0}`, icon: "verify" },
        { label: "Absent / Leave", value: `${u.attendance_summary?.absent ?? 0} / ${u.attendance_summary?.leave ?? 0}`, icon: "cross-circle" },
        { label: "Pending Approvals", value: u.attendance_summary?.pending ?? 0, icon: "time" },
        { label: "Created By", value: u.account_created_by_name || "System", icon: "user-tick" },
      ],
    },
  ];
});

watch(userId, () => {
  loadDetails();
});

onMounted(() => {
  loadDetails();
});
</script>
