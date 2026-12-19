<template>
  <div class="card-toolbar" style="width: 100%; display: flex; flex-direction: row-reverse; flex-wrap: wrap;">
    <div class="menu menu-sub menu-sub-dropdown w-250px w-md-300px" data-kt-menu="true">
      <div class="px-7 py-5">
        <div class="fs-5 text-dark fw-bold">Filter Options</div>
      </div>

      <div class="px-6 py-3 mb-5">
        <div class="mb-4">
          <div class="d-flex flex-wrap gap-2">
            <button
              v-for="shortcut in shortcutDateRanges"
              :key="shortcut.text"
              type="button"
              class="btn btn-sm btn-light-primary"
              @click="applyShortcut(shortcut)"
            >
              {{ shortcut.text }}
            </button>
          </div>
        </div>

        <slot name="dropdown" />

        <div>
          <span class="form-label fw-semibold mb-1">Start Date</span>
          <input
            type="date"
            v-model="startDate"
            class="form-control form-control-solid mb-2"
            placeholder="Start Date"
            :max="maxDate"
          />

          <span class="form-label fw-semibold mb-1">End Date</span>
          <input
            type="date"
            v-model="endDate"
            class="form-control form-control-solid"
            placeholder="End Date"
            :max="maxDate"
            :min="startDate"
          />
        </div>

        <div class="row mt-3">
          <div class="col-6 pe-1">
            <button
              type="reset"
              class="btn btn-sm btn-light btn-active-light-primary me-2 w-100 border border-secondary"
              data-kt-menu-dismiss="true"
              @click="resetFilters"
            >
              Reset
            </button>
          </div>
          <div class="col-6 ps-1">
            <button
              type="submit"
              class="btn btn-sm btn-primary w-100"
              data-kt-menu-dismiss="true"
              @click="applyFilters"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>

    <button
      type="button"
      class="btn border border-3 border-secondary align-items-center mb-3"
      data-kt-menu-trigger="{default: 'click'}"
      data-kt-menu-placement="bottom-end"
      data-kt-menu-flip="top-end"
      style="border-radius: 50px;"
    >
      <KTIcon icon-name="filter" icon-class="fs-2 me-2 text-primary fw-bold" />
      <span class="fw-bold fs-4">Filter</span>
    </button>

    <transition name="fade-in-out">
      <div
        v-if="showRemoveFilterButton || (appliedFilter && appliedFilter.length > 0)"
        class="d-flex flex-row flex-wrap"
      >
        <div
          v-if="showRemoveFilterButton"
          class="remove-filter d-flex bg-warning-subtle rounded py-2 align-items-center justify-content-center border rounded-pill w-auto mt-2 me-3 px-3"
          style="height: fit-content;"
        >
          <a
            href="#"
            class="text-dark d-flex align-items-center me-2"
            @click.prevent="confirmRemoveFilter"
          >
            <KTIcon icon-name="cross" icon-class="fs-2 text-dark me-2 fw-light" />
            Remove Filter :
            <span class="text-dark fw-bold ms-2">{{ removeFilterText }}</span>
          </a>
        </div>
        <div
          v-for="(item, index) in appliedFilter"
          :key="index"
          class="remove-filter d-flex bg-warning-subtle rounded py-2 align-items-center justify-content-center border rounded-pill w-auto mt-2 me-3 px-3"
          style="height: fit-content;"
        >
          <a
            href="#"
            class="text-dark d-flex align-items-center"
            @click.prevent="removeCustomFilter(item.label)"
          >
            <KTIcon icon-name="cross" icon-class="fs-2 text-dark me-2 fw-light" />
            {{ item.label }}:
            <span class="text-dark fw-bold ms-2">{{ item.value }}</span>
          </a>
        </div>
      </div>
    </transition>
  </div>
</template>

<script lang="ts">
export default {
  name: "AttendanceFilter",
};
</script>

<script setup lang="ts">
import { ref, onMounted, nextTick } from "vue";
import swal from "@/components/swal/swalFire";
import { MenuComponent } from "@/assets/ts/components";
import moment from "moment";
import { shortcutDateRanges } from "@/core/data/dateConstants";
import { formatDate } from "@/core/helpers/date";

export interface AppliedFilterChip {
  label: string;
  value: string;
}

defineProps<{
  appliedFilter?: AppliedFilterChip[];
}>();

const emits = defineEmits<{
  (e: "onfiltered", startDate: string, endDate: string): void;
  (e: "onreset"): void;
  (e: "removeCustomFilter", label: string): void;
}>();

const showRemoveFilterButton = ref(false);
const startDate = ref("");
const endDate = ref("");
const removeFilterText = ref("");
const maxDate = new Date().toISOString().split("T")[0];
const userPreferenceNoFilter = ref(false);

const formatForInput = (date: Date) => {
  return moment(date).format("YYYY-MM-DD");
};

const applyDefaultFilter = () => {
  const [start, end] = shortcutDateRanges[0].value;
  startDate.value = formatForInput(start);
  endDate.value = formatForInput(end);
  showRemoveFilterButton.value = true;
  removeFilterText.value = shortcutDateRanges[0].text;
  emits("onfiltered", startDate.value, endDate.value);
};

const loadUserPreference = () => {
  const savedPreference = localStorage.getItem("filterPreference_noFilter");
  if (savedPreference !== null) {
    userPreferenceNoFilter.value = JSON.parse(savedPreference);
    if (userPreferenceNoFilter.value) {
      startDate.value = "";
      endDate.value = "";
      showRemoveFilterButton.value = false;
      removeFilterText.value = "";
      emits("onreset");
    } else {
      applyDefaultFilter();
    }
  } else {
    applyDefaultFilter();
  }
};

const applyShortcut = (shortcut: { text: string; value: [Date, Date] }) => {
  const [start, end] = shortcut.value;
  startDate.value = formatForInput(start);
  endDate.value = formatForInput(end);
  showRemoveFilterButton.value = true;
  removeFilterText.value = shortcut.text;
  emits("onfiltered", startDate.value, endDate.value);
};

const applyFilters = () => {
  if ((startDate.value && !endDate.value) || (!startDate.value && endDate.value)) {
    swal.filterDateValidation({
      text: "Please select both start and end dates, or leave both empty.",
    });
    return;
  }

  if (startDate.value && endDate.value) {
    showRemoveFilterButton.value = true;
    removeFilterText.value = `Date: ${formatDate(startDate.value)} - ${formatDate(endDate.value)}`;
  } else {
    showRemoveFilterButton.value = false;
    removeFilterText.value = "";
  }

  emits("onfiltered", startDate.value, endDate.value);
};

const performResetFilters = () => {
  emits("onreset");
  startDate.value = "";
  endDate.value = "";
  showRemoveFilterButton.value = false;
  removeFilterText.value = "";
};

const confirmRemoveFilter = async () => {
  const result = await swal.warning({
    title: "Remove Filter?",
    text: "Do you want to save this preference for future? You can always apply filter manually later.",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Remove & save preference",
    cancelButtonText: "Remove once",
    showDenyButton: true,
    denyButtonText: "Cancel",
  });

  if (result.isConfirmed) {
    userPreferenceNoFilter.value = true;
    localStorage.setItem("filterPreference_noFilter", JSON.stringify(true));
    performResetFilters();
  } else if (result.dismiss === "cancel") {
    userPreferenceNoFilter.value = false;
    localStorage.removeItem("filterPreference_noFilter");
    performResetFilters();
  }
};

const resetFilters = () => {
  startDate.value = "";
  endDate.value = "";
  showRemoveFilterButton.value = false;
  removeFilterText.value = "";
  emits("onreset");
};

const removeCustomFilter = (label: string) => {
  emits("removeCustomFilter", label);
};

onMounted(() => {
  loadUserPreference();
  nextTick(() => {
    MenuComponent.reinitialization();
  });
});
</script>

<style scoped>
.fade-in-out-enter-active,
.fade-in-out-leave-active {
  transition: all 0.3s ease;
}

.fade-in-out-enter-from,
.fade-in-out-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>
