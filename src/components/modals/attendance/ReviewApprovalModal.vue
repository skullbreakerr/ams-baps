<template>
  <div
    class="modal fade"
    id="kt_modal_review_approval"
    ref="reviewApprovalModal"
    tabindex="-1"
    aria-hidden="true"
    data-bs-focus="false"
  >
    <div class="modal-dialog modal-dialog-centered mw-100 mx-xl-20 mx-lg-20 mx-md-10 mx-5">
      <div class="modal-content">
        <div
          class="modal-header d-flex align-items-center justify-content-between"
          id="kt_modal_review_approval_header"
        >
          <div class="d-flex align-items-center">
            <h2 class="fw-bold text-primary me-3">Review Self-Attendance Request</h2>
          </div>
          <div
            data-bs-dismiss="modal"
            class="btn btn-icon btn-sm btn-active-icon-primary"
            style="position: absolute; top: 10px; right: 10px;"
            @click="closeModal"
          >
            <KTIcon icon-name="cross" icon-class="fs-1" />
          </div>
        </div>

        <el-form @submit.prevent="submit" ref="formRef">
          <div class="modal-body py-10 px-lg-17">
            <div class="row">
              <div class="col-xl-3 col-lg-3 col-md-6 col-12">
                <div class="fv-row mb-4">
                  <label class="fs-6 fw-semibold mb-2">Request ID</label>
                  <el-input v-model="formData.id_syntax" readonly />
                </div>
              </div>
              <div class="col-xl-3 col-lg-3 col-md-6 col-12">
                <div class="fv-row mb-4">
                  <label class="fs-6 fw-semibold mb-2">Member</label>
                  <el-input :model-value="`${formData.member} (${formData.member_code})`" readonly />
                </div>
              </div>
              <div class="col-xl-3 col-lg-3 col-md-6 col-12">
                <div class="fv-row mb-4">
                  <label class="fs-6 fw-semibold mb-2">Place &amp; Session</label>
                  <el-input :model-value="`${formData.place} · ${formData.session}`" readonly />
                </div>
              </div>
              <div class="col-xl-3 col-lg-3 col-md-6 col-12">
                <div class="fv-row mb-4">
                  <label class="fs-6 fw-semibold mb-2">Date &amp; Check-In</label>
                  <el-input :model-value="`${formData.date} · ${formData.check_in_time}`" readonly />
                </div>
              </div>
            </div>

            <div class="row">
              <div class="col-xl-4 col-lg-4 col-md-6 col-12">
                <div class="d-flex flex-column fv-row mb-4">
                  <label class="fs-6 fw-semibold mb-2 required">Reviewer Decision</label>
                  <el-radio-group v-model="formData.decision">
                    <el-radio-button label="APPROVED" />
                    <el-radio-button label="REJECTED" />
                  </el-radio-group>
                </div>
              </div>
              <div class="col-xl-8 col-lg-8 col-md-6 col-12">
                <div class="fv-row mb-4">
                  <label class="fs-6 fw-semibold mb-2">Member Remark</label>
                  <el-input v-model="formData.remark" type="textarea" :rows="2" readonly />
                </div>
              </div>
            </div>

            <div class="row">
              <div class="col-12">
                <div class="fv-row mb-4">
                  <label class="fs-6 fw-semibold mb-2" :class="{ required: formData.decision === 'REJECTED' }">
                    Reviewer Notes {{ formData.decision === 'REJECTED' ? '(Required on rejection)' : '(Optional)' }}
                  </label>
                  <el-input
                    v-model="formData.reviewer_notes"
                    type="textarea"
                    :rows="3"
                    placeholder="Enter verification or rejection reason..."
                  />
                </div>
              </div>
              <div class="col-12" v-if="formData.submitted_at || formData.clock_in_at">
                <div class="text-muted fs-7 d-flex flex-wrap gap-4">
                  <span v-if="formData.submitted_at"><strong>Submitted:</strong> {{ formatTs(formData.submitted_at) }}</span>
                  <span v-if="formData.approved_at"><strong>Approved:</strong> {{ formatTs(formData.approved_at) }}</span>
                  <span v-if="formData.clock_in_at"><strong>Official Clock-In:</strong> {{ formatTs(formData.clock_in_at) }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer flex-center">
            <button :data-kt-indicator="loading ? 'on' : null" class="btn btn-lg btn-primary" type="submit" :disabled="loading">
              <span v-if="!loading" class="indicator-label d-flex align-items-center">
                Submit Decision
                <KTIcon icon-name="arrow-right" icon-class="fs-2 ms-2 me-0" />
              </span>
              <span v-if="loading" class="indicator-progress">
                Please wait...
                <span class="spinner-border spinner-border-sm align-middle ms-2"></span>
              </span>
            </button>
          </div>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { ElNotification } from "element-plus";
import { hideModal } from "@/core/helpers/modal";
import { useAttendanceStore, type ApprovalItem } from "@/stores/attendanceStore";

const emit = defineEmits<{ (e: "submit"): void }>();
const props = defineProps<{ approvalData?: Partial<ApprovalItem> }>();

const DefaultFormValue = {
  uuid: "",
  id_syntax: "",
  member: "",
  member_code: "",
  place: "",
  session: "",
  date: "",
  check_in_time: "",
  submitted_at: "",
  approved_at: "",
  clock_in_at: "",
  requested: "",
  remark: "",
  reviewer_notes: "",
  decision: "APPROVED" as "APPROVED" | "REJECTED",
};

const formData = ref(structuredClone(DefaultFormValue));
const loading = ref(false);
const reviewApprovalModal = ref<HTMLElement | null>(null);
const attendanceStore = useAttendanceStore();

watch(
  () => props.approvalData,
  (newVal) => {
    if (!newVal) return;
    formData.value = {
      uuid: newVal.uuid || "",
      id_syntax: newVal.id_syntax || "",
      member: newVal.member || "",
      member_code: newVal.member_code || "",
      place: newVal.place || "",
      session: newVal.session || "",
      date: newVal.date || "",
      check_in_time: newVal.check_in_time || "",
      submitted_at: newVal.submitted_at || "",
      approved_at: newVal.approved_at || "",
      clock_in_at: newVal.clock_in_at || "",
      requested: newVal.requested || "",
      remark: newVal.remark || "",
      reviewer_notes: newVal.reviewer_notes || "",
      decision: newVal.decision === "REJECTED" ? "REJECTED" : "APPROVED",
    };
  }
);

const closeModal = () => {
  formData.value = structuredClone(DefaultFormValue);
  hideModal(reviewApprovalModal.value);
};

const formatTs = (val?: string | null) => {
  if (!val) return "--";
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? val : d.toLocaleString();
};

const submit = async () => {
  if (formData.value.decision === "REJECTED" && !formData.value.reviewer_notes.trim()) {
    ElNotification.warning({
      title: "Rejection Reason Required",
      message: "Please enter a reviewer reason before rejecting a clock-in request.",
    });
    return;
  }
  loading.value = true;
  try {
    await attendanceStore.decideApproval(
      formData.value.uuid,
      formData.value.decision,
      formData.value.reviewer_notes
    );
    closeModal();
    emit("submit");
  } finally {
    loading.value = false;
  }
};
</script>
