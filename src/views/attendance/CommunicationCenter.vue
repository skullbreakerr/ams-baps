<template>
  <div class="d-flex flex-column gap-7">
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-4">
      <div>
        <h2 class="fw-bold text-gray-900 mb-1">Admin Email & Reminder Communication Center</h2>
        <span class="text-muted fs-7">
          Configure sender email credentials, session reminder timing (24h / 1h), email templates, and inspect delivery logs.
        </span>
      </div>
      <el-button type="primary" :loading="store.loading" @click="store.dispatchRemindersNow">
        <KTIcon icon-name="send" icon-class="fs-4 me-2" />
        Dispatch Upcoming Reminders Now
      </el-button>
    </div>

    <div class="row g-6">
      <!-- Sender Mail Settings Form (Simple User-Friendly UI) -->
      <div class="col-xl-6">
        <div class="card card-flush h-100">
          <div class="card-header">
            <div class="card-title flex-column align-items-start">
              <h3 class="mb-1">Sender Email Configuration</h3>
              <span class="text-muted fs-8 fw-normal">
                Enter your sender email and password (for Gmail, use an App Password). Server settings are configured automatically.
              </span>
            </div>
          </div>
          <div class="card-body pt-0">
            <el-form label-position="top">
              <div class="row g-4">
                <div class="col-md-12">
                  <el-form-item label="Mail From (Sender Email)" required>
                    <el-input
                      v-model="smtpForm.from_email"
                      type="email"
                      placeholder="your-email@gmail.com"
                    />
                  </el-form-item>
                </div>
                <div class="col-md-12">
                  <el-form-item :label="store.communicationSettings?.has_secret ? 'Mail Password / App Password (Saved Masked)' : 'Mail Password / App Password'" required>
                    <el-input
                      v-model="smtpForm.secret"
                      type="password"
                      show-password
                      :placeholder="store.communicationSettings?.has_secret ? 'Leave ******** to keep existing password, or enter new password' : 'Enter email or App Password'"
                      autocomplete="new-password"
                    />
                  </el-form-item>
                </div>
                <div class="col-md-8">
                  <el-form-item label="Sender Display Name">
                    <el-input v-model="smtpForm.from_name" placeholder="BAPS Attendance Management" />
                  </el-form-item>
                </div>
                <div class="col-md-4">
                  <el-form-item label="Email Delivery">
                    <el-switch v-model="smtpForm.enabled" active-text="Active" inactive-text="Paused" />
                  </el-form-item>
                </div>
              </div>
              <el-button type="primary" :loading="store.loading" @click="saveSmtpSettings">
                Save Sender Settings
              </el-button>
            </el-form>
          </div>
        </div>
      </div>

      <!-- Reminder Rules & Test Email -->
      <div class="col-xl-6 d-flex flex-column gap-6">
        <div class="card card-flush">
          <div class="card-header">
            <div class="card-title">
              <h3>Upcoming Session Reminder Rules</h3>
            </div>
          </div>
          <div class="card-body pt-0">
            <div class="table-responsive mb-4">
              <table class="table align-middle table-row-dashed fs-6">
                <thead>
                  <tr class="text-muted fw-bold fs-7 text-uppercase">
                    <th>Lead Time</th>
                    <th>Place Scope</th>
                    <th>Status</th>
                    <th class="text-end">Toggle</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="rule in store.reminderRules" :key="rule.id">
                    <td class="fw-bold">{{ formatLeadTime(rule.lead_minutes) }}</td>
                    <td>{{ rule.place?.name || "Organization-Wide" }}</td>
                    <td>
                      <span class="badge" :class="rule.enabled ? 'badge-light-success' : 'badge-light-secondary'">
                        {{ rule.enabled ? "Enabled" : "Disabled" }}
                      </span>
                    </td>
                    <td class="text-end">
                      <el-switch
                        :model-value="rule.enabled"
                        @change="(val: boolean) => toggleRule(rule, val)"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="d-flex gap-3 align-items-end flex-wrap">
              <div>
                <label class="form-label fs-7 fw-semibold">Custom Lead Minutes</label>
                <el-input-number v-model="newRuleMinutes" :min="15" :max="10080" :step="15" />
              </div>
              <el-button type="primary" plain :loading="store.loading" @click="addReminderRule">
                Add / Update Rule
              </el-button>
            </div>
          </div>
        </div>

        <div class="card card-flush">
          <div class="card-header">
            <div class="card-title">
              <h3>Send Test Email</h3>
            </div>
          </div>
          <div class="card-body pt-0">
            <div class="row g-3 align-items-end">
              <div class="col-md-6">
                <label class="form-label fs-7 fw-semibold">Recipient Email</label>
                <el-input v-model="testForm.recipient_email" placeholder="recipient@baps-attendance.org" />
              </div>
              <div class="col-md-4">
                <label class="form-label fs-7 fw-semibold">Template (Optional)</label>
                <el-select v-model="testForm.template_key" clearable class="w-100" placeholder="Manual Test">
                  <el-option
                    v-for="t in store.emailTemplates"
                    :key="t.template_key"
                    :label="t.name"
                    :value="t.template_key"
                  />
                </el-select>
              </div>
              <div class="col-md-2">
                <el-button type="success" class="w-100" :loading="store.loading" @click="sendTest">
                  Send
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Email Templates Editor -->
    <ItemListContainer title="Email Notification Templates">
      <div class="row g-6">
        <div v-for="tpl in editableTemplates" :key="tpl.id" class="col-lg-6">
          <div class="border rounded p-5 h-100 d-flex flex-column gap-3">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h4 class="fw-bold mb-0">{{ tpl.name }}</h4>
                <span class="text-muted fs-8">Key: {{ tpl.template_key }}</span>
              </div>
              <el-switch v-model="tpl.active" active-text="Active" />
            </div>
            <div>
              <label class="form-label fs-7 fw-semibold">Subject</label>
              <el-input v-model="tpl.subject" />
            </div>
            <div>
              <label class="form-label fs-7 fw-semibold">Body HTML</label>
              <el-input v-model="tpl.body_html" type="textarea" :rows="3" />
            </div>
            <div class="d-flex justify-content-between align-items-center mt-auto">
              <span class="text-muted fs-8">
                Variables: {{ formatVars(tpl.variables_json) }}
              </span>
              <el-button size="small" type="primary" :loading="store.loading" @click="saveTemplate(tpl)">
                Save Template
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </ItemListContainer>

    <!-- Delivery Outbox Audit Logs -->
    <ItemListContainer
      title="Email Outbox Delivery Logs"
      :refresh="true"
      :refresh-loading="store.loading"
      @refresh="() => store.fetchEmailLogs()"
    >
      <div class="table-responsive">
        <table class="table align-middle table-row-dashed fs-6 gy-4">
          <thead>
            <tr class="text-start text-muted fw-bold fs-7 text-uppercase gs-0">
              <th>Recipient</th>
              <th>Template</th>
              <th>Subject</th>
              <th>Status</th>
              <th>Attempts</th>
              <th>Sent At</th>
              <th>Error</th>
            </tr>
          </thead>
          <tbody class="fw-semibold text-gray-700">
            <tr v-for="log in store.emailLogs" :key="log.id">
              <td>{{ log.recipient_email }}</td>
              <td><span class="badge badge-light-primary">{{ log.template_key }}</span></td>
              <td>{{ log.subject }}</td>
              <td>
                <span class="badge" :class="outboxBadge(log.status)">{{ log.status }}</span>
              </td>
              <td>{{ log.attempts }}</td>
              <td>{{ formatTs(log.sent_at || log.created_at) }}</td>
              <td class="text-danger fs-7">{{ log.last_error || "--" }}</td>
            </tr>
            <tr v-if="store.emailLogs.length === 0">
              <td colspan="7" class="text-center text-muted py-6">No outbox emails logged yet.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </ItemListContainer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch } from "vue";
import { ElNotification } from "element-plus";
import ItemListContainer from "@/components/cards/ItemListContainer.vue";
import { useAttendanceStore } from "@/stores/attendanceStore";

const store = useAttendanceStore();

const smtpForm = reactive({
  secret: "",
  from_name: "BAPS Attendance Management",
  from_email: "noreply@baps-attendance.org",
  enabled: true,
});

const newRuleMinutes = ref(120);
const testForm = reactive<{ recipient_email: string; template_key: string }>({
  recipient_email: "",
  template_key: "",
});
const editableTemplates = ref<Array<any>>([]);

watch(
  () => store.communicationSettings,
  (s) => {
    if (!s) return;
    smtpForm.secret = s.has_secret ? "********" : "";
    smtpForm.from_name = s.from_name || "BAPS Attendance Management";
    smtpForm.from_email = s.from_email || "noreply@baps-attendance.org";
    smtpForm.enabled = s.enabled ?? true;
  },
  { immediate: true }
);

watch(
  () => store.emailTemplates,
  (list) => {
    editableTemplates.value = (list || []).map((t) => ({ ...t }));
  },
  { immediate: true }
);

const saveSmtpSettings = async () => {
  await store.saveCommunicationSettings({ ...smtpForm });
};

const toggleRule = async (rule: any, enabled: boolean) => {
  await store.upsertReminderRule({
    id: rule.id,
    channel: rule.channel,
    event_type: rule.event_type,
    lead_minutes: rule.lead_minutes,
    place_id: rule.place_id,
    enabled,
  });
};

const addReminderRule = async () => {
  await store.upsertReminderRule({
    lead_minutes: newRuleMinutes.value,
    enabled: true,
  });
};

const saveTemplate = async (tpl: any) => {
  await store.updateEmailTemplate(tpl.id, {
    name: tpl.name,
    subject: tpl.subject,
    body_html: tpl.body_html,
    body_text: tpl.body_text,
    active: tpl.active,
  });
};

const sendTest = async () => {
  if (!testForm.recipient_email) {
    ElNotification.warning({ title: "Validation", message: "Please enter a recipient email." });
    return;
  }
  await store.sendTestEmail({
    recipient_email: testForm.recipient_email,
    template_key: testForm.template_key || null,
  });
};

const formatVars = (vars?: string[]) => {
  return (vars || []).map((v) => "{{" + v + "}}").join(", ");
};

const formatLeadTime = (minutes: number) => {
  if (minutes >= 60 && minutes % 60 === 0) {
    return `${minutes / 60} hour(s) before (${minutes} min)`;
  }
  return `${minutes} minutes before`;
};

const outboxBadge = (status: string) => {
  if (status === "SENT") return "badge-light-success";
  if (status === "FAILED") return "badge-light-danger";
  return "badge-light-warning";
};

const formatTs = (val?: string | null) => {
  if (!val) return "--";
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? val : d.toLocaleString();
};

onMounted(async () => {
  await Promise.all([
    store.fetchCommunicationSettings(),
    store.fetchEmailTemplates(),
    store.fetchReminderRules(),
    store.fetchEmailLogs(),
  ]);
});
</script>
