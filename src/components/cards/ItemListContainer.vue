<template>
  <div class="d-flex flex-column gap-7 gap-lg-10">
    <div class="card card-flush py-4 flex-row-fluid">
      <div class="card-header">
        <div class="card-title">
          <h2>{{ title }}</h2>
        </div>
        <div class="d-flex justify-content-center align-items-center gap-3 flex-wrap">
          <slot name="actions" />
          <el-button
            v-if="showExport"
            size="large"
            class="btn btn-light-success"
            :loading="loading"
            @click="emit('export')"
          >
            <KTIcon icon-name="exit-up" icon-class="fs-2 me-2" />
            {{ exportLabel }}
          </el-button>
          <el-button
            v-if="btnText"
            size="large"
            class="btn btn-primary"
            :data-bs-toggle="modalId ? 'modal' : undefined"
            :data-bs-target="modalId || undefined"
            @click="emit('btnClick')"
          >
            <KTIcon v-if="btnIcon" :icon-name="btnIcon" icon-class="fs-2 me-2" />
            {{ btnText }}
          </el-button>
          <el-tooltip v-if="refresh" :content="refreshToolTip" placement="top">
            <button
              type="button"
              class="btn btn-icon btn-sm btn-active-light-primary me-2"
              :disabled="refreshLoading"
              @click="emit('refresh')"
            >
              <KTIcon
                icon-name="arrows-circle"
                icon-class="fs-2"
                :class="refreshLoading ? 'sync-icon-rotate' : ''"
              />
            </button>
          </el-tooltip>
        </div>
      </div>

      <div class="card-body pt-0">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  (e: "export"): void;
  (e: "refresh"): void;
  (e: "btnClick"): void;
}>();

withDefaults(
  defineProps<{
    title?: string;
    loading?: boolean;
    refreshLoading?: boolean;
    showExport?: boolean;
    exportLabel?: string;
    refresh?: boolean;
    btnText?: string;
    modalId?: string;
    btnIcon?: string;
    refreshToolTip?: string;
  }>(),
  {
    title: "",
    loading: false,
    refreshLoading: false,
    showExport: false,
    exportLabel: "Export CSV",
    refresh: false,
    btnText: "",
    modalId: "",
    btnIcon: "",
    refreshToolTip: "Refresh Card Data",
  }
);
</script>
