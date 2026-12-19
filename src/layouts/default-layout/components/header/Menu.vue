<template>
  <!--begin::Menu wrapper-->
  <div
    class="header-menu align-items-stretch"
    id="kt_header_menu"
    data-kt-drawer="true"
    data-kt-drawer-name="header-menu"
    data-kt-drawer-activate="{default: true, lg: false}"
    data-kt-drawer-overlay="true"
    data-kt-drawer-width="{default:'200px', '300px': '250px'}"
    data-kt-drawer-direction="start"
    data-kt-drawer-toggle="#kt_header_menu_mobile_toggle"
    data-kt-swapper="true"
    data-kt-swapper-mode="prepend"
    data-kt-swapper-parent="{default: '#kt_body', lg: '#kt_header_nav'}"
  >
    <!--begin::Menu-->
    <div
      class="menu menu-rounded menu-column menu-lg-row menu-active-bg menu-title-gray-700 menu-state-primary menu-arrow-gray-500 fw-semibold my-5 my-lg-0 align-items-stretch px-2 px-lg-0"
      id="#kt_header_menu"
      data-kt-menu="true"
    >
      <template v-for="(item, i) in MainMenuConfig" :key="i">
        <template v-if="!item.heading">
          <template v-for="(menuItem, j) in item.pages" :key="j">
            <div v-if="menuItem.heading" class="menu-item me-lg-1">
              <router-link
                v-if="menuItem.route"
                class="menu-link"
                :to="menuItem.route"
                active-class="active"
              >
                <span class="menu-title">{{ translate(menuItem.heading) }}</span>
              </router-link>
            </div>
          </template>
        </template>
        <div
          v-if="item.heading"
          data-kt-menu-trigger="click"
          data-kt-menu-placement="bottom-start"
          class="menu-item menu-lg-down-accordion me-lg-1"
        >
          <span
            v-if="item.route"
            class="menu-link py-3"
            :class="{ active: hasActiveModule(item) }"
          >
            <span class="menu-title">{{ translate(item.heading) }}</span>
            <span class="menu-arrow d-lg-none"></span>
          </span>
          <div
            class="menu-sub menu-sub-lg-down-accordion menu-sub-lg-dropdown menu-rounded-0 py-lg-4 w-lg-225px"
          >
            <template v-for="(menuItem, j) in item.pages" :key="j">
              <div
                v-if="menuItem.sectionTitle"
                data-kt-menu-trigger="{default:'click', lg: 'hover'}"
                data-kt-menu-placement="right-start"
                class="menu-item menu-lg-down-accordion"
              >
                <span
                  v-if="menuItem.route"
                  class="menu-link py-3"
                  :class="{ active: hasActiveChildren(menuItem.route) }"
                >
                  <span class="menu-icon">
                    <i
                      v-if="headerMenuIcons === 'bootstrap'"
                      :class="menuItem.bootstrapIcon"
                      class="bi fs-3"
                    ></i>
                    <KTIcon
                      v-if="headerMenuIcons === 'keenthemes'"
                      :icon-name="menuItem.keenthemesIcon"
                      icon-class="fs-2"
                    />
                  </span>
                  <span class="menu-title">{{ translate(menuItem.sectionTitle) }}</span>
                  <span class="menu-arrow"></span>
                </span>
                <div
                  class="menu-sub menu-sub-lg-down-accordion menu-sub-lg-dropdown menu-active-bg py-lg-4 w-lg-225px"
                >
                  <template v-for="(menuItem1, k) in menuItem.sub" :key="k">
                    <div v-if="menuItem1.heading" class="menu-item">
                      <router-link
                        v-if="menuItem1.route"
                        class="menu-link"
                        active-class="active"
                        :to="menuItem1.route"
                      >
                        <span class="menu-bullet">
                          <span class="bullet bullet-dot"></span>
                        </span>
                        <span class="menu-title">{{ translate(menuItem1.heading) }}</span>
                      </router-link>
                    </div>
                  </template>
                </div>
              </div>
              <div v-if="menuItem.heading" class="menu-item">
                <router-link
                  v-if="menuItem.route"
                  class="menu-link"
                  active-class="active"
                  :to="menuItem.route"
                >
                  <span class="menu-icon">
                    <i
                      v-if="headerMenuIcons === 'bootstrap'"
                      :class="menuItem.bootstrapIcon"
                      class="bi fs-3"
                    ></i>
                    <KTIcon
                      v-else-if="headerMenuIcons === 'keenthemes'"
                      :icon-name="menuItem.keenthemesIcon || 'element-8'"
                      icon-class="fs-2"
                    />
                  </span>
                  <span class="menu-title">{{ translate(menuItem.heading) }}</span>
                </router-link>
              </div>
            </template>
          </div>
        </div>
      </template>
    </div>
    <!--end::Menu-->
  </div>
  <!--end::Menu wrapper-->
</template>

<script lang="ts">
import { computed, defineComponent } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import MainMenuConfig from "@/layouts/default-layout/config/MainMenuConfig";
import { headerMenuIcons } from "@/layouts/default-layout/config/helper";
import type { MenuItem } from "@/layouts/default-layout/config/types";
import { useAuthStore } from "@/stores/auth";

export default defineComponent({
  name: "KTMenu",
  setup() {
    const { t, te } = useI18n();
    const route = useRoute();
    const authStore = useAuthStore();

    const canAccess = (roles?: string[]) => {
      if (!roles || roles.length === 0) return true;
      return roles.includes(authStore.user?.role || "");
    };

    const filterMenuItems = (items: MenuItem[]): MenuItem[] => {
      return items
        .filter((item) => canAccess(item.roles))
        .map((item) => {
          const cloned: MenuItem = { ...item };
          if (item.pages) {
            cloned.pages = filterMenuItems(item.pages);
          }
          if (item.sub) {
            cloned.sub = filterMenuItems(item.sub);
          }
          return cloned;
        })
        .filter((item) => {
          if (item.pages && item.pages.length === 0) return false;
          if (item.sub && item.sub.length === 0) return false;
          return true;
        });
    };

    const filteredMainMenuConfig = computed(() => filterMenuItems(MainMenuConfig));

    const hasActiveChildren = (match: string) => {
      return route.path.indexOf(match) !== -1;
    };

    const hasActiveModule = (item: MenuItem) => {
      if (item.route && route.path.indexOf(item.route) !== -1) {
        return true;
      }
      return (item.pages || []).some((page) => {
        if (page.route && route.path.indexOf(page.route) !== -1) return true;
        return (page.sub || []).some((s) => s.route && route.path.indexOf(s.route) !== -1);
      });
    };

    const translate = (text: string) => {
      return te(text) ? t(text) : text;
    };

    return {
      hasActiveChildren,
      hasActiveModule,
      headerMenuIcons,
      MainMenuConfig: filteredMainMenuConfig,
      translate,
    };
  },
});
</script>
