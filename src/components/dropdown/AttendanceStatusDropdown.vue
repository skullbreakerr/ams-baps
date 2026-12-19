<template>
  <el-select
    :model-value="modelValue"
    size="small"
    class="w-125px"
    @change="onStatusChange"
  >
    <el-option
      v-for="item in options"
      :key="item.value"
      :label="item.label"
      :value="item.value"
    />
  </el-select>
</template>

<script setup lang="ts">
import type { FilterOption } from "@/core/data/attendanceConstants";

defineProps<{
  modelValue: string;
  options: FilterOption[];
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
  (e: "statusChanged", value: string): void;
}>();

const onStatusChange = (val: string) => {
  emit("update:modelValue", val);
  emit("statusChanged", val);
};
</script>
