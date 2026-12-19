<template>
  <div class="d-flex flex-column gap-7">
    <div v-if="isAdmin" class="row g-6">
      <!-- Issue Password Reset Link Card -->
      <div class="col-lg-6">
        <div class="card card-flush h-100">
          <div class="card-header">
            <div class="card-title">
              <h3>Single-Use Reset & Activation Emails</h3>
            </div>
          </div>
          <div class="card-body pt-0 d-flex flex-column gap-4">
            <p class="text-muted fs-6 mb-0">
              Issue a 60-minute single-use password setup or reset link to <strong>{{ userDetails?.email || "no email set" }}</strong>.
              Plaintext tokens are never logged or returned in API responses.
            </p>
            <div class="form-check form-switch">
              <input id="revokeReset" v-model="revokeSessions" class="form-check-input" type="checkbox" />
              <label class="form-check-label fw-semibold" for="revokeReset">Revoke active API sessions immediately</label>
            </div>
            <div class="d-flex flex-wrap gap-3 mt-auto">
              <el-button
                type="primary"
                :loading="store.loading"
                :disabled="!userDetails?.email"
                @click="triggerResetLink"
              >
                Send Password Reset Link
              </el-button>
              <el-button
                type="success"
                plain
                :loading="store.loading"
                :disabled="!userDetails?.email"
                @click="triggerActivationEmail"
              >
                Send Welcome Activation Email
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- Set Temporary Password Card -->
      <div class="col-lg-6">
        <div class="card card-flush h-100">
          <div class="card-header">
            <div class="card-title">
              <h3>Set Temporary Password</h3>
            </div>
          </div>
          <div class="card-body pt-0 d-flex flex-column gap-4">
            <p class="text-muted fs-6 mb-0">
              Assign a temporary password and enforce password change at next sign-in. Temporary passwords are never emailed or stored in logs.
            </p>
            <el-input
              v-model="tempPassword"
              type="password"
              show-password
              placeholder="Enter temporary password (min 8 chars)"
              autocomplete="new-password"
            />
            <div class="d-flex gap-3 mt-auto">
              <el-button
                type="warning"
                :loading="store.loading"
                :disabled="tempPassword.length < 8"
                @click="submitTemporaryPassword"
              >
                Apply Temporary Password & Force Change
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Account Lifecycle Summary Card -->
    <CardDetailContainer :card-data="lifecycleCards" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { ElNotification } from "element-plus";
import CardDetailContainer, { type DetailCardGroup } from "@/components/cards/CardDetailContainer.vue";
import { useAttendanceStore, type UserRecord } from "@/stores/attendanceStore";
import { useAuthStore } from "@/stores/auth";

const emit = defineEmits<{ (e: "refresh"): void }>();

const props = defineProps<{
  userDetails: UserRecord | null;
}>();

const store = useAttendanceStore();
const authStore = useAuthStore();

const isAdmin = computed(() => authStore.user?.role === "ADMIN");
const tempPassword = ref("");
const revokeSessions = ref(true);

const triggerResetLink = async () => {
  if (!props.userDetails?.id) return;
  await store.initiateUserPasswordReset(props.userDetails.id, {
    mode: "reset_link",
    force_password_change: true,
    revoke_sessions: revokeSessions.value,
  });
  emit("refresh");
};

const triggerActivationEmail = async () => {
  if (!props.userDetails?.id) return;
  await store.sendUserActivationEmail(props.userDetails.id);
  emit("refresh");
};

const submitTemporaryPassword = async () => {
  if (!props.userDetails?.id || tempPassword.value.length < 8) {
    ElNotification.warning({ title: "Validation", message: "Minimum 8 characters required." });
    return;
  }
  await store.initiateUserPasswordReset(props.userDetails.id, {
    mode: "temporary_password",
    temporary_password: tempPassword.value,
    force_password_change: true,
    revoke_sessions: revokeSessions.value,
  });
  tempPassword.value = "";
  emit("refresh");
};

const lifecycleCards = computed<DetailCardGroup[]>(() => [
  {
    id: "security-lifecycle",
    title: "Account & Credential Lifecycle",
    data: [
      {
        label: "Force Password Change",
        value: props.userDetails?.force_password_change ? "Required on Next Login" : "No",
        icon: "shield-tick",
        badge: true,
        badgeClass: props.userDetails?.force_password_change ? "badge badge-light-warning" : "badge badge-light-success",
      },
      {
        label: "Last Password Change",
        value: props.userDetails?.password_changed_at || "Not recorded yet",
        icon: "key",
      },
      {
        label: "Account Created By",
        value: props.userDetails?.account_created_by_name || "System",
        icon: "user-tick",
      },
      {
        label: "Self Check-In Allowed",
        value: props.userDetails?.self_attendance_allowed ? "Enabled" : "Disabled",
        icon: "calendar-tick",
      },
    ],
  },
]);
</script>
