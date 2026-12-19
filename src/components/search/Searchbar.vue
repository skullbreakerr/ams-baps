<template>
  <div class="d-flex align-items-center position-relative my-1 border border-secondary-subtle rounded-1">
    <KTIcon icon-name="magnifier" icon-class="fs-1 position-absolute ms-6 text-primary" />
    <input
      type="text"
      :value="modelValue"
      @input="onInput"
      class="form-control form-control-solid w-250px ps-15"
      :placeholder="placeholderString"
    />
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, type PropType } from "vue";

export default defineComponent({
  name: "AttendanceSearchbar",
  props: {
    modelValue: {
      type: String,
      required: true,
    },
    placeholderTexts: {
      type: Array as PropType<string[]>,
      required: true,
      default: () => ["Search..."],
    },
  },
  emits: ["update:modelValue", "input"],
  setup(props, { emit }) {
    const placeholderString = computed(() => {
      if (!props.placeholderTexts || props.placeholderTexts.length === 0) {
        return "Search...";
      }
      return "Search by " + props.placeholderTexts.join(", ");
    });

    const onInput = (event: Event) => {
      emit("input", event);
    };

    return {
      placeholderString,
      onInput,
    };
  },
});
</script>
