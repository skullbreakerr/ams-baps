<template>
  <!--begin::Toolbar wrapper-->
  <div class="d-flex align-items-stretch flex-shrink-0">
    <div class="topbar d-flex align-items-stretch flex-shrink-0">
      <!--begin::Search-->
      <div class="d-flex align-items-stretch ms-1 ms-lg-3">
        <KTSearch></KTSearch>
      </div>
      <!--end::Search-->

      <!--begin::Theme mode-->
      <div class="d-flex align-items-center ms-1 ms-lg-3">
        <a
          href="#"
          class="btn btn-icon btn-active-light-primary btn-custom w-30px h-30px w-md-40px h-md-40px"
          data-kt-menu-trigger="{default:'click', lg: 'hover'}"
          data-kt-menu-attach="parent"
          data-kt-menu-placement="bottom-end"
          title="Theme mode"
        >
          <KTIcon
            icon-name="night-day"
            icon-class="theme-light-show fs-2 fs-md-1"
          />
          <KTIcon icon-name="moon" icon-class="theme-dark-show fs-2 fs-md-1" />
        </a>
        <KTThemeModeSwitcher></KTThemeModeSwitcher>
      </div>
      <!--end::Theme mode-->

      <!--begin::User Account Info-->
      <div
        class="d-flex align-items-center me-n3 ms-1 ms-lg-3"
        id="kt_header_user_menu_toggle"
      >
        <div
          class="btn btn-icon btn-active-light-primary btn-custom w-30px h-30px w-md-40px h-md-40px"
          data-kt-menu-trigger="click"
          data-kt-menu-attach="parent"
          data-kt-menu-placement="bottom-end"
          data-kt-menu-flip="bottom"
          title="Account info"
        >
          <span class="symbol symbol-30px symbol-md-35px">
            <span class="symbol-label bg-light-primary text-primary fw-bold fs-6">
              {{ userInitials }}
            </span>
          </span>
        </div>
        <KTUserMenu></KTUserMenu>
      </div>
      <!--end::User Account Info-->
    </div>
  </div>
  <!--end::Toolbar wrapper-->
</template>

<script lang="ts">
import { computed, defineComponent } from "vue";
import KTSearch from "@/layouts/default-layout/components/search/Search.vue";
import KTUserMenu from "@/layouts/default-layout/components/menus/UserAccountMenu.vue";
import KTThemeModeSwitcher from "@/layouts/default-layout/components/theme-mode/ThemeModeSwitcher.vue";
import { useAuthStore } from "@/stores/auth";

export default defineComponent({
  name: "layout-topbar",
  components: {
    KTUserMenu,
    KTSearch,
    KTThemeModeSwitcher,
  },
  setup() {
    const authStore = useAuthStore();
    const userInitials = computed(() => {
      const name = authStore.user?.name || "Dhruv Patel";
      return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join("");
    });

    return {
      userInitials,
    };
  },
});
</script>
