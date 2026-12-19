<template>
  <div class="card card-flush py-0 flex-row-fluid min-w-auto">
    <div class="card-header">
      <div class="card-title">
        <h2>
          {{ title }}
          <span v-if="linkTitle" class="text-primary fs-3">
            (<router-link v-if="link.startsWith('/')" :to="link">{{ linkTitle }}</router-link>
            <a v-else :href="link">{{ linkTitle }}</a>)
          </span>
        </h2>
      </div>
    </div>

    <div class="card-body pt-0">
      <div class="table-responsive">
        <table v-if="data.length > 0" class="table align-middle table-row-bordered mb-0 fs-6 gy-5 min-w-250px">
          <tbody class="fw-semibold text-gray-600">
            <tr v-for="(item, index) in data" :key="index">
              <td class="text-muted pe-0 w-50">
                <div class="d-flex align-items-center">
                  <KTIcon
                    v-if="item.icon"
                    :icon-name="normalizeIcon(item.icon)"
                    icon-class="fs-2 me-2 text-gray-600"
                  />
                  {{ item?.label || "--" }}
                  <router-link
                    v-if="item.labelLink"
                    :to="item.labelLink"
                    class="fw-bold text-end ms-auto"
                  >
                    {{ item.labelLinkText || "--" }}
                  </router-link>
                </div>
              </td>
              <td class="fw-bold text-end ps-0">
                <template v-if="item?.component || item?.children">
                  <component
                    :is="item.component"
                    v-bind="item.props || {}"
                    v-on="item.events || {}"
                  >
                    {{ item?.children || "" }}
                  </component>
                  <button
                    v-if="item?.isCopy && item?.children && item?.component"
                    type="button"
                    class="btn btn-icon btn-sm btn-active-light-primary ms-2"
                    @click="copyToClipboard(String(item.children), item.label)"
                  >
                    <KTIcon icon-name="copy" icon-class="fs-4" />
                  </button>
                </template>

                <span v-else-if="item?.badge" :class="item.badgeClass || 'badge badge-light-primary fw-bold'">
                  {{ item.value || "--" }}
                </span>

                <span v-else-if="item?.html" v-html="item.html"></span>

                <template v-else-if="item?.link">
                  <el-tooltip
                    v-if="item.value && String(item.value).length > 22"
                    :content="String(item.value)"
                    placement="top"
                  >
                    <router-link v-if="item.link.startsWith('/')" :to="item.link">
                      {{ String(item.value).substring(0, 22) + "..." }}
                    </router-link>
                    <a v-else :href="item.link" :target="item.target || '_blank'">
                      {{ String(item.value).substring(0, 22) + "..." }}
                    </a>
                  </el-tooltip>
                  <template v-else>
                    <router-link v-if="item.link.startsWith('/')" :to="item.link">
                      {{ item.value || "--" }}
                    </router-link>
                    <a v-else :href="item.link" :target="item.target || '_blank'">
                      {{ item.value || "--" }}
                    </a>
                  </template>
                  <button
                    v-if="item.isCopy && item.value"
                    type="button"
                    class="btn btn-icon btn-sm btn-active-light-primary ms-2"
                    :title="`Copy ${item?.label || '--'}`"
                    @click.prevent="copyToClipboard(String(item.value), item.label)"
                  >
                    <KTIcon icon-name="copy" icon-class="fs-4" />
                  </button>
                </template>

                <template v-else>
                  <el-tooltip
                    v-if="item.value && String(item.value).length > 26"
                    :content="String(item.value)"
                    placement="top"
                  >
                    <span>{{ String(item.value).substring(0, 26) + "..." }}</span>
                  </el-tooltip>
                  <span v-else>{{ item.value || "--" }}</span>
                  <button
                    v-if="item.isCopy && item.value"
                    type="button"
                    class="btn btn-icon btn-sm btn-active-light-primary ms-2"
                    @click="copyToClipboard(String(item.value), item.label)"
                  >
                    <KTIcon icon-name="copy" icon-class="fs-4" />
                  </button>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-else class="text-center text-gray-500 fw-semibold fs-5 w-100 py-10">
          No Data Available
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from "element-plus";

export interface DetailCardItem {
  label: string;
  value?: string | number | null;
  icon?: string;
  isCopy?: boolean;
  link?: string;
  target?: string;
  labelLink?: string;
  labelLinkText?: string;
  badge?: boolean;
  badgeClass?: string;
  html?: string;
  component?: any;
  props?: Record<string, any>;
  events?: Record<string, any>;
  children?: string;
}

defineProps<{
  title?: string;
  link?: string;
  linkTitle?: string;
  data: DetailCardItem[];
}>();

const normalizeIcon = (icon: string) => (icon.startsWith("ki-") ? icon.slice(3) : icon);

const copyToClipboard = (text: string, fieldName = "Text") => {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        ElMessage({ message: `${fieldName} copied to clipboard!`, type: "success", duration: 2000 });
      })
      .catch(() => {
        ElMessage({ message: `Failed to copy ${fieldName}.`, type: "error", duration: 2000 });
      });
  } else {
    ElMessage({ message: `${fieldName}: ${text}`, type: "info", duration: 2500 });
  }
};
</script>
