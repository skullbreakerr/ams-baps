import { ref } from "vue";
import { defineStore } from "pinia";
import ApiService from "@/core/services/ApiService";
import JwtService from "@/core/services/JwtService";

export interface User {
  id?: number;
  user_code?: string;
  member_code?: string;
  employee_code?: string;
  joining_date?: string;
  force_password_change?: boolean;
  name: string;
  surname?: string;
  email: string;
  phone?: string;
  role?: string;
  roles?: string[];
  places?: Array<{ id: number; code: string; name: string; assignment_type?: string; can_approve?: boolean }>;
  capabilities?: Record<string, boolean>;
  password?: string;
  api_token?: string;
}

export const useAuthStore = defineStore("auth", () => {
  const errors = ref<Record<string, any>>({});
  const user = ref<User>({} as User);
  const isAuthenticated = ref(!!JwtService.getToken());
  const verifying = ref(false);

  function setAuth(authUser: User, token?: string) {
    isAuthenticated.value = true;
    user.value = authUser;
    errors.value = {};
    if (token) {
      JwtService.saveToken(token);
    }
    ApiService.setHeader();
  }

  function setError(error: any) {
    errors.value = { ...error };
  }

  function purgeAuth() {
    isAuthenticated.value = false;
    user.value = {} as User;
    errors.value = {};
    JwtService.destroyToken();
    ApiService.setHeader();
  }

  async function login(credentials: { email?: string; phone?: string; identifier?: string; password: string }) {
    try {
      const { data } = await ApiService.post("auth/login", {
        identifier: credentials.identifier || credentials.email || credentials.phone,
        password: credentials.password,
        device_name: "web-spa",
      });
      if (data?.success && data?.data?.token) {
        setAuth(data.data.user, data.data.token);
      } else {
        setError({ auth: data?.message || "Login failed." });
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        Object.values(err?.response?.data?.errors || {}).flat()[0] ||
        "Invalid credentials.";
      setError({ auth: msg });
    }
  }

  async function logout() {
    if (JwtService.getToken()) {
      try {
        ApiService.setHeader();
        await ApiService.post("auth/logout", {});
      } catch {
        // Ignore network errors during logout cleanup
      }
    }
    purgeAuth();
  }

  async function verifyAuth() {
    const token = JwtService.getToken();
    if (!token) {
      purgeAuth();
      return;
    }

    ApiService.setHeader();
    if (user.value?.id || verifying.value) {
      return;
    }

    verifying.value = true;
    try {
      const { data } = await ApiService.get("auth/me");
      if (data?.success && data?.data) {
        setAuth(data.data);
      } else {
        purgeAuth();
      }
    } catch {
      purgeAuth();
    } finally {
      verifying.value = false;
    }
  }

  async function changePassword(payload: {
    current_password?: string;
    password: string;
    password_confirmation: string;
  }): Promise<{ ok: boolean; message: string }> {
    try {
      const { data } = await ApiService.post("auth/change-password", payload);
      if (data?.success && data?.data) {
        setAuth(data.data);
      }
      return { ok: true, message: data?.message || "Password updated." };
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        Object.values(err?.response?.data?.errors || {}).flat()[0] ||
        "Failed to change password.";
      return { ok: false, message: String(msg) };
    }
  }

  async function resetPassword(payload: {
    email: string;
    token: string;
    password: string;
    password_confirmation: string;
  }): Promise<{ ok: boolean; message: string }> {
    try {
      const { data } = await ApiService.post("auth/reset-password", payload);
      return { ok: true, message: data?.message || "Password updated successfully." };
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        Object.values(err?.response?.data?.errors || {}).flat()[0] ||
        "Failed to reset password.";
      return { ok: false, message: String(msg) };
    }
  }

  return {
    errors,
    user,
    isAuthenticated,
    login,
    logout,
    verifyAuth,
    purgeAuth,
    changePassword,
    resetPassword,
  };
});
