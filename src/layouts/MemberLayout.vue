<template>
  <div class="d-flex flex-column flex-root bg-body min-vh-100">
    <!-- Minimal Member-Only Top Header (Zero Admin Menus / Global Search) -->
    <header class="border-bottom bg-body py-4 px-6 px-lg-10 d-flex align-items-center justify-content-between">
      <div class="d-flex align-items-center gap-3">
        <div class="symbol symbol-40px symbol-circle bg-light-primary d-flex align-items-center justify-content-center">
          <KTIcon icon-name="calendar-tick" icon-class="fs-2 text-primary" />
        </div>
        <div>
          <div class="fw-bold fs-4 text-gray-900">BAPS Member Portal</div>
          <div class="text-muted fs-7">
            {{ authStore.user?.name || "Member" }}
            <span v-if="authStore.user?.member_code || authStore.user?.user_code" class="ms-2 badge badge-light-primary">
              {{ authStore.user?.member_code || authStore.user?.user_code }}
            </span>
          </div>
        </div>
      </div>

      <div class="d-flex align-items-center gap-3">
        <button
          type="button"
          class="btn btn-sm btn-light-danger fw-semibold"
          @click="handleSignOut"
        >
          <KTIcon icon-name="exit-right" icon-class="fs-4 me-1" />
          Sign Out
        </button>
      </div>
    </header>

    <!-- Force Password Change Banner if required -->
    <div v-if="authStore.user?.force_password_change" class="container-xxl pt-6">
      <div class="alert alert-warning d-flex flex-wrap align-items-center justify-content-between gap-4 mb-0">
        <div>
          <h5 class="mb-1 text-warning-emphasis">Password Update Required</h5>
          <span class="fs-6">
            An administrator set a temporary password for your account. Please update your password to continue securely.
          </span>
        </div>
        <el-button type="warning" @click="passwordDialogVisible = true">
          Change Password Now
        </el-button>
      </div>
    </div>

    <!-- Main Strict Member Content -->
    <main class="container-xxl flex-grow-1 py-8">
      <router-view />
    </main>

    <el-dialog v-model="passwordDialogVisible" title="Set New Password" width="440px" :close-on-click-modal="false">
      <el-form label-position="top">
        <el-form-item label="New Password (min 8 chars)" required>
          <el-input v-model="pwForm.password" type="password" show-password autocomplete="new-password" />
        </el-form-item>
        <el-form-item label="Confirm New Password" required>
          <el-input v-model="pwForm.password_confirmation" type="password" show-password autocomplete="new-password" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">Later</el-button>
        <el-button type="primary" :loading="savingPw" @click="submitPasswordChange">Update Password</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { ElNotification } from "element-plus";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();
const router = useRouter();

const passwordDialogVisible = ref(false);
const savingPw = ref(false);
const pwForm = reactive({
  password: "",
  password_confirmation: "",
});

const submitPasswordChange = async () => {
  if (!pwForm.password || pwForm.password.length < 8) {
    ElNotification.warning({ title: "Validation", message: "Password must be at least 8 characters." });
    return;
  }
  if (pwForm.password !== pwForm.password_confirmation) {
    ElNotification.warning({ title: "Validation", message: "Passwords do not match." });
    return;
  }
  savingPw.value = true;
  const res = await authStore.changePassword({
    password: pwForm.password,
    password_confirmation: pwForm.password_confirmation,
  });
  savingPw.value = false;
  if (res.ok) {
    ElNotification.success({ title: "Updated", message: res.message });
    passwordDialogVisible.value = false;
    pwForm.password = "";
    pwForm.password_confirmation = "";
  } else {
    ElNotification.error({ title: "Error", message: res.message });
  }
};

const handleSignOut = async () => {
  await authStore.logout();
  router.push({ name: "sign-in" });
};
</script>
