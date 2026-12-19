<template>
  <div class="d-flex flex-column flex-xl-row gap-7 gap-lg-5">
    <template v-if="cardData.length !== 0">
      <DetailCard
        v-for="(item, index) in cardData"
        :key="item.id || index"
        :title="item.title"
        :link="item.link || ''"
        :link-title="item.linkTitle || ''"
        :data="item.data"
      />
    </template>
    <div v-else class="text-center text-gray-500 fw-semibold fs-5 w-100 py-10">
      No Data Available
    </div>
  </div>
</template>

<script setup lang="ts">
import DetailCard, { type DetailCardItem } from "@/components/cards/DetailCard.vue";

export interface DetailCardGroup {
  id?: string;
  title: string;
  link?: string;
  linkTitle?: string;
  data: DetailCardItem[];
}

defineProps<{
  cardData: DetailCardGroup[];
}>();
</script>
