<template>
  <MenuComponent menu-selector="#kt-search-menu">
    <template v-slot:toggle>
      <!--begin::Search-->
      <div
        id="kt_header_search"
        class="header-search d-flex align-items-stretch"
        data-kt-menu-target="#kt-search-menu"
        data-kt-menu-trigger="click"
        data-kt-menu-attach="parent"
        data-kt-menu-placement="bottom-end"
        data-kt-menu-flip="bottom"
      >
        <div class="d-flex align-items-center" id="kt_header_search_toggle">
          <div
            class="btn btn-icon btn-active-light-primary btn-custom w-30px h-30px w-md-40px h-md-40px"
            title="Search attendance system"
          >
            <KTIcon icon-name="magnifier" icon-class="fs-2 fs-md-1" />
          </div>
        </div>
      </div>
      <!--end::Search-->
    </template>
    <template v-slot:content>
      <!--begin::Menu-->
      <div
        class="menu menu-sub menu-sub-dropdown menu-column p-7 w-325px w-md-375px"
        data-kt-menu="true"
        id="kt-search-menu"
      >
        <div>
          <form class="w-100 position-relative mb-3" autocomplete="off" @submit.prevent>
            <KTIcon
              icon-name="magnifier"
              icon-class="fs-2 fs-lg-1 text-gray-500 position-absolute top-50 translate-middle-y ms-0"
            />
            <input
              ref="inputRef"
              v-model="search"
              type="text"
              class="form-control form-control-flush ps-10"
              name="search"
              placeholder="Search people, places, sessions..."
            />
            <span
              v-show="search.length"
              @click="reset()"
              class="btn btn-flush btn-active-color-primary position-absolute top-50 end-0 translate-middle-y lh-0"
            >
              <KTIcon icon-name="cross" icon-class="fs-2 fs-lg-1 me-0" />
            </span>
          </form>

          <div class="separator border-gray-200 mb-4"></div>

          <div class="scroll-y mh-250px mh-lg-300px">
            <div class="fs-7 fw-semibold text-muted mb-3">
              {{ search.trim() ? "Matching Pages & Records" : "Quick Navigation" }}
            </div>

            <template v-if="filteredResults.length">
              <a
                v-for="item in filteredResults"
                :key="item.key"
                href="#"
                class="d-flex text-gray-900 text-hover-primary align-items-center mb-4"
                data-kt-menu-dismiss="true"
                @click.prevent="navigateTo(item.route)"
              >
                <div class="symbol symbol-35px me-3">
                  <span class="symbol-label bg-light-primary text-primary">
                    <KTIcon :icon-name="item.icon" icon-class="fs-3" />
                  </span>
                </div>
                <div class="d-flex flex-column">
                  <span class="fs-6 fw-semibold">{{ item.title }}</span>
                  <span class="fs-7 text-muted">{{ item.subtitle }}</span>
                </div>
              </a>
            </template>

            <div v-else class="text-center py-6">
              <KTIcon icon-name="search-list" icon-class="fs-2x text-muted mb-2" />
              <div class="text-gray-600 fw-semibold fs-6">No matching results found</div>
            </div>
          </div>
        </div>
      </div>
      <!--end::Menu-->
    </template>
  </MenuComponent>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from "vue";
import { useRouter } from "vue-router";
import MenuComponent from "@/components/menu/MenuComponent.vue";
import { useAttendanceStore } from "@/stores/attendanceStore";
import { useAuthStore } from "@/stores/auth";

interface SearchEntry {
  key: string;
  title: string;
  subtitle: string;
  route: string;
  icon: string;
  roles?: string[];
}

export default defineComponent({
  name: "kt-search",
  components: {
    MenuComponent,
  },
  setup() {
    const router = useRouter();
    const attendanceStore = useAttendanceStore();
    const authStore = useAuthStore();
    const search = ref<string>("");
    const inputRef = ref<HTMLInputElement | null>(null);

    const staticNavItems: SearchEntry[] = [
      { key: "nav-dash", title: "Dashboard", subtitle: "Role-wise attendance dashboard & analytics", route: "/dashboard", icon: "element-11" },
      { key: "nav-records", title: "Attendance Records", subtitle: "View attendance logs & clock-in records", route: "/attendance/records", icon: "questionnaire-tablet" },
      { key: "nav-people", title: "People & Access", subtitle: "Manage admins, employees & members", route: "/people", icon: "profile-user", roles: ["ADMIN", "SUB_ADMIN"] },
      { key: "nav-places", title: "Places", subtitle: "Centres, branches & halls", route: "/places", icon: "geolocation", roles: ["ADMIN", "SUB_ADMIN"] },
      { key: "nav-sessions", title: "Sessions", subtitle: "Session types & participant groups", route: "/scheduling/sessions", icon: "calendar", roles: ["ADMIN", "SUB_ADMIN"] },
      { key: "nav-rules", title: "Schedule Rules", subtitle: "Recurring weekday & timing rules", route: "/scheduling/rules", icon: "time", roles: ["ADMIN", "SUB_ADMIN"] },
      { key: "nav-holidays", title: "Holidays", subtitle: "Organization & place holidays", route: "/scheduling/holidays", icon: "calendar-remove", roles: ["ADMIN", "SUB_ADMIN"] },
      { key: "nav-mark", title: "Mark Attendance", subtitle: "Record session attendance", route: "/attendance/mark", icon: "calendar-tick", roles: ["ADMIN", "SUB_ADMIN"] },
      { key: "nav-approvals", title: "Approval Queue", subtitle: "Review pending self-submissions", route: "/attendance/approvals", icon: "shield-tick", roles: ["ADMIN", "SUB_ADMIN"] },
      { key: "nav-reports", title: "Attendance Reports", subtitle: "Performance analytics & CSV exports", route: "/reports/attendance", icon: "chart-simple", roles: ["ADMIN", "SUB_ADMIN"] },
      { key: "nav-member-reports", title: "Monthly Member Reports", subtitle: "Member-wise monthly summary & XLSX/CSV export", route: "/reports/members-monthly", icon: "calendar-8", roles: ["ADMIN", "SUB_ADMIN"] },
      { key: "nav-comm", title: "Communication Center", subtitle: "Mail settings, reminders & email templates", route: "/admin/communication", icon: "sms", roles: ["ADMIN"] },
    ];

    const filteredResults = computed(() => {
      const role = authStore.user?.role || "";
      const isManager = ["ADMIN", "SUB_ADMIN"].includes(role);
      const allowedNav = staticNavItems.filter(
        (item) => !item.roles || item.roles.includes(role)
      );

      const q = search.value.trim().toLowerCase();
      if (!q) {
        return allowedNav.slice(0, 6);
      }

      const dynamicEntries: SearchEntry[] = isManager
        ? [
            ...attendanceStore.allUsers.map((u) => ({
              key: `u-${u.uuid}`,
              title: u.name,
              subtitle: `${u.role} · ${u.primary_place} · ${u.email}`,
              route: "/people",
              icon: "profile-user",
            })),
            ...attendanceStore.allPlaces.map((p) => ({
              key: `p-${p.uuid}`,
              title: p.name,
              subtitle: `${p.id_syntax} · ${p.city} · Manager: ${p.manager}`,
              route: "/places",
              icon: "geolocation",
            })),
            ...attendanceStore.allSessions.map((s) => ({
              key: `s-${s.uuid}`,
              title: s.name,
              subtitle: `${s.place} · ${s.schedule}`,
              route: "/scheduling/sessions",
              icon: "calendar",
            })),
          ]
        : [];

      return [...allowedNav, ...dynamicEntries]
        .filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.subtitle.toLowerCase().includes(q)
        )
        .slice(0, 10);
    });

    const reset = () => {
      search.value = "";
    };

    const navigateTo = (route: string) => {
      router.push(route);
      search.value = "";
    };

    return {
      search,
      inputRef,
      filteredResults,
      reset,
      navigateTo,
    };
  },
});
</script>
