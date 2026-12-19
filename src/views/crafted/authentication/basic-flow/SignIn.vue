<template>
  <div class="w-lg-500px p-10">
    <VForm
      class="form w-100"
      id="kt_login_signin_form"
      @submit="onSubmitLogin"
      :validation-schema="loginSchema"
    >
      <div class="text-center mb-10">
        <h1 class="text-gray-900 mb-3">BAPS Attendance Sign In</h1>
        <div class="text-gray-500 fw-semibold fs-5">
          Sign in with your registered email or phone number
        </div>
      </div>

      <div class="fv-row mb-8">
        <label class="form-label fs-6 fw-bold text-gray-900">Email or Phone</label>
        <Field
          tabindex="1"
          class="form-control form-control-lg form-control-solid"
          type="text"
          name="identifier"
          placeholder="dhruv@baps-attendance.org"
          autocomplete="username"
        />
        <div class="fv-plugins-message-container">
          <div class="fv-help-block">
            <ErrorMessage name="identifier" />
          </div>
        </div>
      </div>

      <div class="fv-row mb-10">
        <div class="d-flex flex-stack mb-2">
          <label class="form-label fw-bold text-gray-900 fs-6 mb-0">Password</label>
        </div>
        <Field
          tabindex="2"
          class="form-control form-control-lg form-control-solid"
          type="password"
          name="password"
          placeholder="Enter password"
          autocomplete="current-password"
        />
        <div class="fv-plugins-message-container">
          <div class="fv-help-block">
            <ErrorMessage name="password" />
          </div>
        </div>
      </div>

      <div class="text-center">
        <button
          tabindex="3"
          type="submit"
          ref="submitButton"
          id="kt_sign_in_submit"
          class="btn btn-lg btn-primary w-100 mb-5"
        >
          <span class="indicator-label">Sign In</span>
          <span class="indicator-progress">
            Please wait...
            <span class="spinner-border spinner-border-sm align-middle ms-2"></span>
          </span>
        </button>
      </div>
    </VForm>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from "vue";
import { ErrorMessage, Field, Form as VForm } from "vee-validate";
import { useAuthStore } from "@/stores/auth";
import { useRouter } from "vue-router";
import Swal from "sweetalert2/dist/sweetalert2.js";
import * as Yup from "yup";

export default defineComponent({
  name: "sign-in",
  components: {
    Field,
    VForm,
    ErrorMessage,
  },
  setup() {
    const store = useAuthStore();
    const router = useRouter();
    const submitButton = ref<HTMLButtonElement | null>(null);

    const loginSchema = Yup.object().shape({
      identifier: Yup.string().required().label("Email or Phone"),
      password: Yup.string().min(4).required().label("Password"),
    });

    const onSubmitLogin = async (values: any) => {
      if (submitButton.value) {
        submitButton.value.disabled = true;
        submitButton.value.setAttribute("data-kt-indicator", "on");
      }

      await store.login({
        identifier: values.identifier,
        password: values.password,
      });

      const error = Object.values(store.errors);
      if (error.length === 0 && store.isAuthenticated) {
        router.push({ name: "dashboard" });
      } else {
        Swal.fire({
          text: (error[0] as string) || "Login failed.",
          icon: "error",
          buttonsStyling: false,
          confirmButtonText: "Try again",
          heightAuto: false,
          customClass: {
            confirmButton: "btn fw-semibold btn-light-danger",
          },
        }).then(() => {
          store.errors = {};
        });
      }

      if (submitButton.value) {
        submitButton.value.removeAttribute("data-kt-indicator");
        submitButton.value.disabled = false;
      }
    };

    return {
      onSubmitLogin,
      loginSchema,
      submitButton,
    };
  },
});
</script>
