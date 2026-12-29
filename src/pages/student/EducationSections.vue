<script>
const workFields = [
  ['position', 'Position', 'តួនាទី'],
  ['period', 'Dates', 'រយៈពេល'],
  ['description', 'Responsibilities and skills', 'ភារកិច្ច និងជំនាញ'],
]

export const education = {
  academics: {
    title: ['Academics', 'ការសិក្សា'],
    fields: [
      ['institution', 'School or university', 'សាលា ឬសាកលវិទ្យាល័យ'],
      ['degree', 'Degree', 'កម្រិតសិក្សា'],
      ['major', 'Major', 'ជំនាញ'],
      ['year', 'Graduation year', 'ឆ្នាំបញ្ចប់ការសិក្សា'],
    ],
  },
  languages: {
    title: ['Languages', 'ភាសា'],
    fields: [
      ['native_language', 'Native language', 'ភាសាកំណើត'],
      ['other_languages', 'Other languages and proficiency', 'ភាសាផ្សេងៗ និងកម្រិតជំនាញ'],
    ],
  },
  tests: {
    title: ['GRE/GMAT', 'GRE/GMAT'],
    fields: [['gre', 'GRE score', 'ពិន្ទុ GRE'], ['gmat', 'GMAT score', 'ពិន្ទុ GMAT']],
  },
  internships: {
    title: ['Internships', 'កម្មសិក្សា'],
    fields: [['organization', 'Organization', 'ស្ថាប័ន'], ...workFields],
  },
  experience: {
    title: ['Experience', 'បទពិសោធន៍'],
    fields: [['employer', 'Employer', 'និយោជក'], ...workFields],
  },
}
</script>

<script setup>
import { reactive, ref, watch } from 'vue'
import { getMe, saveEducation } from '@/services/auth'
import { apiMessage } from '@/utils/errors'
import AppButton from '@/components/common/AppButton.vue'

const props = defineProps({ active: String, km: Boolean })
const drafts = reactive({})
const loading = ref(false)
const loadError = ref('')
const saving = ref(false)
const saved = ref(false)
const error = ref('')

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const { data } = await getMe()
    for (const [key, section] of Object.entries(education)) {
      drafts[key] = Object.fromEntries(section.fields.map(([field]) => [field, data.education?.[key]?.[field] ?? '']))
    }
  } catch (e) {
    loadError.value = apiMessage(e)
  } finally {
    loading.value = false
  }
}

watch(() => props.active, key => {
  saved.value = false
  error.value = ''
  if (education[key] && !drafts[key] && !loading.value) load()
}, { immediate: true })

async function save() {
  if (saving.value) return
  const key = props.active
  saving.value = true
  saved.value = false
  error.value = ''
  try {
    const { data } = await saveEducation(key, drafts[key])
    drafts[key] = data
    saved.value = key === props.active
  } catch (e) {
    if (key === props.active) error.value = apiMessage(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="p-6 sm:p-8">
    <p v-if="loading" role="status">{{ km ? 'កំពុងទាញយក…' : 'Loading…' }}</p>
    <div v-else-if="loadError" role="alert">
      {{ loadError }}
      <button class="font-semibold text-brand-700 underline" @click="load">{{ km ? 'ព្យាយាមម្ដងទៀត' : 'Retry' }}</button>
    </div>
    <form v-else-if="drafts[active]" :key="active" class="space-y-5" @submit.prevent="save" @input="saved = false; error = ''">
      <h2 class="text-lg font-semibold">{{ education[active].title[km ? 1 : 0] }}</h2>
      <p v-if="active === 'academics'" class="text-sm text-slate-500">
        {{ km ? 'ព័ត៌មាននេះមិនផ្លាស់ប្តូរកំណត់ត្រាសិក្សាផ្លូវការទេ។' : 'These details do not change your official academic record.' }}
      </p>
      <fieldset :disabled="saving" class="grid gap-5 sm:grid-cols-2">
        <label v-for="[field, en, kh] in education[active].fields" :key="field"
          class="space-y-2 text-sm font-semibold" :class="{ 'sm:col-span-2': field === 'description' }">
          <span>{{ km ? kh : en }}</span>
          <textarea v-if="field === 'description'" v-model="drafts[active][field]" rows="4" maxlength="2000" />
          <input v-else v-model="drafts[active][field]" :maxlength="field === 'year' ? 4 : 150"
            :inputmode="field === 'year' ? 'numeric' : 'text'" :pattern="field === 'year' ? '[0-9]{4}' : undefined" />
        </label>
      </fieldset>
      <p v-if="error" role="alert" class="text-sm text-rose-700">{{ error }}</p>
      <p v-if="saved" role="status" class="text-sm text-emerald-700">{{ km ? 'បានរក្សាទុក' : 'Changes saved.' }}</p>
      <AppButton type="submit" :loading="saving">{{ km ? 'រក្សាទុក' : 'Save changes' }}</AppButton>
    </form>
  </section>
</template>

<style scoped>
input, textarea {
  display: block;
  width: 100%;
  border: 1px solid #e2e8f0;
  border-radius: .75rem;
  background: #f8fafc;
  padding: .75rem 1rem;
  font-weight: 400;
  outline-color: #0568a0;
}
</style>
