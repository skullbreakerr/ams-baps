<template>
  <div class="card card-flush py-4 flex-row-fluid overflow-hidden">
    <div class="card-header">
      <div class="card-title">
        <h2>{{ title }}</h2>
      </div>
    </div>

    <div class="card-body pt-0">
      <p class="text-gray-700 fs-6 mb-0">{{ description || "--" }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    description?: string;
  }>(),
  {
    title: "--",
    description: "--",
  }
);
</script>
