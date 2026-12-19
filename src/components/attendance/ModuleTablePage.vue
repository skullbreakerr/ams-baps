<template>
  <div class="d-flex flex-column gap-6">
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
      <div>
        <h1 class="fs-2hx fw-bold text-gray-900 mb-2">{{ title }}</h1>
        <div class="text-gray-600 fs-6">{{ description }}</div>
      </div>
      <button v-if="createLabel" class="btn btn-primary" @click="openCreate">
        <i class="bi bi-plus-lg me-2"></i>{{ createLabel }}
      </button>
    </div>

    <div class="card">
      <div class="card-header border-0 pt-6">
        <div class="card-title">
          <div class="d-flex align-items-center position-relative my-1">
            <i class="bi bi-search position-absolute ms-4 text-gray-500"></i>
            <input
              v-model="search"
              type="text"
              class="form-control form-control-solid w-250px ps-12"
              :placeholder="`Search ${title.toLowerCase()}...`"
            />
          </div>
        </div>
        <div class="card-toolbar d-flex gap-2">
          <button class="btn btn-light-primary" @click="exportRows">
            <i class="bi bi-download me-2"></i>Export CSV
          </button>
        </div>
      </div>

      <div class="card-body pt-0">
        <div class="table-responsive">
          <table class="table align-middle table-row-dashed fs-6 gy-4">
            <thead>
              <tr class="text-start text-gray-500 fw-bold fs-7 text-uppercase">
                <th v-for="column in columns" :key="column.key">{{ column.label }}</th>
                <th v-if="showActions" class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody class="fw-semibold text-gray-700">
              <tr v-for="(row, index) in filteredRows" :key="String(row.id ?? index)">
                <td v-for="column in columns" :key="column.key">
                  <slot :name="`cell-${column.key}`" :row="row" :value="row[column.key]">
                    <span v-if="column.key === 'status'" :class="statusClass(String(row[column.key]))" class="badge">
                      {{ row[column.key] }}
                    </span>
                    <span v-else>{{ row[column.key] ?? '—' }}</span>
                  </slot>
                </td>
                <td v-if="showActions" class="text-end">
                  <slot name="actions" :row="row" :index="index">
                    <button class="btn btn-sm btn-light-primary me-2" @click="$emit('edit', row)">Edit</button>
                    <button class="btn btn-sm btn-light-danger" @click="removeRow(index)">Archive</button>
                  </slot>
                </td>
              </tr>
              <tr v-if="filteredRows.length === 0">
                <td :colspan="columns.length + (showActions ? 1 : 0)" class="text-center text-gray-500 py-10">
                  No records found.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="text-gray-500 fs-7 mt-3">Showing {{ filteredRows.length }} of {{ rows.length }} records · Demo data until API integration.</div>
      </div>
    </div>

    <el-dialog v-model="dialogVisible" :title="`Create ${singularTitle}`" width="520px">
      <el-form label-position="top">
        <el-form-item v-for="column in editableColumns" :key="column.key" :label="column.label">
          <el-input v-model="formValues[column.key]" :placeholder="`Enter ${column.label.toLowerCase()}`" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="createRow">Create record</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'

type Column = { key: string; label: string }
type Row = Record<string, any>

const props = withDefaults(defineProps<{
  title: string
  description: string
  columns: Column[]
  rows: Row[]
  createLabel?: string
  singularTitle?: string
  showActions?: boolean
}>(), {
  createLabel: 'Add new',
  singularTitle: 'record',
  showActions: true,
})

defineEmits<{ (event: 'edit', row: Row): void }>()

const search = ref('')
const dialogVisible = ref(false)
const localRows = ref<Row[]>([...props.rows])
const formValues = reactive<Record<string, string>>({})

const filteredRows = computed(() => {
  const query = search.value.trim().toLowerCase()
  if (!query) return localRows.value
  return localRows.value.filter((row) =>
    Object.values(row).some((value) => String(value ?? '').toLowerCase().includes(query)),
  )
})

const editableColumns = computed(() => props.columns.filter((column) => column.key !== 'id'))

function openCreate() {
  Object.keys(formValues).forEach((key) => delete formValues[key])
  editableColumns.value.forEach((column) => { formValues[column.key] = '' })
  dialogVisible.value = true
}

function createRow() {
  localRows.value.unshift({ id: Date.now(), ...formValues })
  dialogVisible.value = false
}

function removeRow(index: number) {
  const row = filteredRows.value[index]
  const actualIndex = localRows.value.indexOf(row)
  if (actualIndex >= 0) localRows.value.splice(actualIndex, 1)
}

function statusClass(status: string) {
  const value = status.toLowerCase()
  if (['active', 'approved', 'present', 'completed'].includes(value)) return 'badge-light-success'
  if (['pending', 'late', 'scheduled'].includes(value)) return 'badge-light-warning'
  if (['inactive', 'rejected', 'absent', 'cancelled'].includes(value)) return 'badge-light-danger'
  return 'badge-light-primary'
}

function exportRows() {
  const headings = props.columns.map((column) => column.label)
  const csvRows = [headings, ...filteredRows.value.map((row) => props.columns.map((column) => String(row[column.key] ?? '')))]
  const csv = csvRows.map((row) => row.map((value) => `"${value.replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${props.title.toLowerCase().replace(/\s+/g, '-')}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
</script>
