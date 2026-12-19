<template>
  <!--begin::Menu-->
  <div
    class="menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg-light-primary fw-semibold py-4 fs-6 w-275px"
    data-kt-menu="true"
  >
    <!--begin::Menu item-->
    <div class="menu-item px-3">
      <div class="menu-content d-flex align-items-center px-3">
        <div class="symbol symbol-50px me-4">
          <span class="symbol-label bg-light-primary text-primary fw-bold fs-4">
            {{ initials }}
          </span>
        </div>

        <div class="d-flex flex-column">
          <div class="fw-bold d-flex align-items-center fs-5">
            {{ displayName }}
            <span class="badge badge-light-primary fw-bold fs-8 px-2 py-1 ms-2">
              {{ displayRole }}
            </span>
          </div>
          <span class="fw-semibold text-muted fs-7">{{ displayEmail }}</span>
        </div>
      </div>
    </div>
    <!--end::Menu item-->

    <div class="separator my-2"></div>

    <div class="menu-item px-5">
      <router-link to="/dashboard" class="menu-link px-5">
        Dashboard
      </router-link>
    </div>

    <div class="menu-item px-5">
      <router-link to="/people" class="menu-link px-5">
        People &amp; Access
      </router-link>
    </div>

    <div class="menu-item px-5">
      <router-link to="/attendance/records" class="menu-link px-5">
        Attendance Records
      </router-link>
    </div>

    <div class="separator my-2"></div>

    <div class="menu-item px-5">
      <a @click="signOut()" class="menu-link px-5 text-danger cursor-pointer">
        Sign Out
      </a>
    </div>
  </div>
  <!--end::Menu-->
</template>

<script lang="ts">
import { computed, defineComponent } from "vue";
import { useAuthStore } from "@/stores/auth";
import { useRouter } from "vue-router";

export default defineComponent({
  name: "kt-user-menu",
  setup() {
    const router = useRouter();
    const store = useAuthStore();

    const displayName = computed(() => store.user?.name || "Dhruv Patel");
    const displayEmail = computed(
      () => store.user?.email || "dhruv@baps-attendance.org"
    );
    const displayRole = computed(
      () => ((store.user as any)?.role || "ADMIN").toUpperCase()
    );
    const initials = computed(() =>
      displayName.value
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("")
    );

    const signOut = () => {
      store.logout();
      router.push({ name: "sign-in" });
    };

    return {
      displayName,
      displayEmail,
      displayRole,
      initials,
      signOut,
    };
  },
});
</script>
