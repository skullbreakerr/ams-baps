<template>
  <div class="w-lg-500px p-10">
    <div class="text-center mb-10">
      <h1 class="text-gray-900 fw-bolder mb-3">Set Up / Reset Password</h1>
      <div class="text-gray-500 fw-semibold fs-6">
        Enter a new password for your BAPS Attendance account using your single-use token.
      </div>
    </div>

    <div v-if="statusMessage" class="alert mb-6" :class="statusOk ? 'alert-success' : 'alert-danger'">
      {{ statusMessage }}
    </div>

    <el-form label-position="top" @submit.prevent="onSubmit">
      <el-form-item label="Email Address" required>
        <el-input v-model="form.email" type="email" autocomplete="email" />
      </el-form-item>

      <el-form-item label="Reset Token" required>
        <el-input v-model="form.token" placeholder="Paste token from email link" />
      </el-form-item>

      <el-form-item label="New Password (min 8 chars)" required>
        <el-input v-model="form.password" type="password" show-password autocomplete="new-password" />
      </el-form-item>

      <el-form-item label="Confirm Password" required>
        <el-input v-model="form.password_confirmation" type="password" show-password autocomplete="new-password" />
      </el-form-item>

      <div class="d-grid mb-5">
        <button type="submit" class="btn btn-lg btn-primary" :disabled="submitting">
          <span v-if="!submitting">Save Password</span>
          <span v-else>Saving...</span>
        </button>
      </div>

      <div class="text-center">
        <router-link to="/sign-in" class="link-primary fw-semibold">Back to Sign In</router-link>
      </div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const submitting = ref(false);
const statusMessage = ref("");
const statusOk = ref(false);

const form = reactive({
  email: "",
  token: "",
  password: "",
  password_confirmation: "",
});

onMounted(() => {
  form.email = String(route.query.email || "");
  form.token = String(route.query.token || "");
});

const onSubmit = async () => {
  statusMessage.value = "";
  if (form.password.length < 8) {
    statusOk.value = false;
    statusMessage.value = "Password must be at least 8 characters.";
    return;
  }
  if (form.password !== form.password_confirmation) {
    statusOk.value = false;
    statusMessage.value = "Password confirmation does not match.";
    return;
  }

  submitting.value = true;
  const res = await authStore.resetPassword({ ...form });
  submitting.value = false;
  statusOk.value = res.ok;
  statusMessage.value = res.message;

  if (res.ok) {
    setTimeout(() => {
      router.push({ name: "sign-in" });
    }, 1500);
  }
};
</script>
