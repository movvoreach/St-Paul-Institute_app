<template>
  <div class="login-form-wrap">
    <div class="auth-heading">
      <h1>{{ tr('Set a new password', 'កំណត់ពាក្យសម្ងាត់ថ្មី') }}</h1>
      <p>{{ tr('Your new password must be different from the ones you used before.', 'ពាក្យសម្ងាត់ថ្មីត្រូវខុសពីពាក្យសម្ងាត់ដែលធ្លាប់ប្រើ។') }}</p>
    </div>

    <AppAlert v-if="!token" type="error" :title="tr('This page needs the link from your reset email.', 'ទំព័រនេះត្រូវបើកតាមតំណក្នុងអ៊ីមែលកំណត់ពាក្យសម្ងាត់។')" class="mb-6" />
    <form @submit.prevent="handleSubmit" class="login-form" novalidate>
      <div>
        <label class="login-label" for="reset-email">{{ tr('Email', 'អ៊ីមែល') }}</label>
        <div class="login-field" :class="{ 'has-error': errors.email }">
          <input id="reset-email" v-model="form.email" type="email" autocomplete="email" required
            :aria-invalid="!!errors.email" :aria-describedby="errors.email ? 'reset-email-error' : undefined" />
        </div>
        <p v-if="errors.email" id="reset-email-error" class="login-field-error">{{ tr(errors.email) }}</p>
      </div>
      <div>
        <label class="login-label" for="password">{{ tr('New password', 'ពាក្យសម្ងាត់ថ្មី') }}</label>
        <div class="login-field" :class="{ 'has-error': errors.password }">
          <input id="password" v-model="form.password" :type="show ? 'text' : 'password'" autocomplete="new-password" required
            :aria-invalid="!!errors.password" :aria-describedby="errors.password ? 'password-error' : undefined" />
          <button type="button" class="login-field-toggle" @click="show = !show" :aria-label="show ? tr('Hide passwords', 'លាក់ពាក្យសម្ងាត់') : tr('Show passwords', 'បង្ហាញពាក្យសម្ងាត់')" :aria-pressed="show">
            <EyeOff v-if="show" class="h-4.5 w-4.5" aria-hidden="true" />
            <Eye v-else class="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>
        <p v-if="errors.password" id="password-error" class="login-field-error">{{ tr(errors.password) }}</p>
      </div>
      <div>
        <label class="login-label" for="password_confirmation">{{ tr('Confirm password', 'បញ្ជាក់ពាក្យសម្ងាត់') }}</label>
        <div class="login-field" :class="{ 'has-error': errors.password_confirmation }">
          <input id="password_confirmation" v-model="form.password_confirmation" :type="show ? 'text' : 'password'" autocomplete="new-password" required
            :aria-invalid="!!errors.password_confirmation" :aria-describedby="errors.password_confirmation ? 'password_confirmation-error' : undefined" />
        </div>
        <p v-if="errors.password_confirmation" id="password_confirmation-error" class="login-field-error">{{ tr(errors.password_confirmation) }}</p>
      </div>

      <AppAlert v-if="apiError" type="error" :title="apiError" />
      <AppAlert v-if="successMsg" type="success" :title="tr(successMsg)" />

      <button class="login-submit" type="submit" :disabled="isLoading || !token || !!successMsg">
        <span v-if="isLoading" class="login-spinner" aria-hidden="true"></span>
        <span>{{ isLoading ? tr('Saving…', 'កំពុងរក្សាទុក…') : tr('Reset password', 'កំណត់ពាក្យសម្ងាត់ថ្មី') }}</span>
      </button>
    </form>

    <router-link to="/login" class="login-forgot">
      <ArrowLeft class="h-4 w-4" aria-hidden="true" />
      {{ tr('Back to sign in', 'ត្រឡប់ទៅទំព័រចូល') }}
    </router-link>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Eye, EyeOff } from 'lucide-vue-next'
import { resetPassword } from '@/services/auth'
import { apiMessage, fieldErrors } from '@/utils/errors'
import { tr } from '@/utils/tr'
import AppAlert from '@/components/common/AppAlert.vue'

const router = useRouter()
const route = useRoute()
const token = typeof route.query.token === 'string' ? route.query.token : ''

const form = reactive({
  email: typeof route.query.email === 'string' ? route.query.email : '',
  password: '',
  password_confirmation: ''
})

const errors = reactive({
  email: '',
  password: '',
  password_confirmation: ''
})

const apiError = ref('')
const successMsg = ref('')
const isLoading = ref(false)
const show = ref(false)

const validate = () => {
  let isValid = true
  errors.email = ''
  errors.password = ''
  errors.password_confirmation = ''

  if (!form.email) {
    errors.email = ['Please enter your email.', 'សូមបញ្ចូលអ៊ីមែល។']
    isValid = false
  }

  if (!form.password) {
    errors.password = ['Please enter your password.', 'សូមបញ្ចូលពាក្យសម្ងាត់។']
    isValid = false
  } else if (form.password.length < 8) {
    errors.password = ['Use at least 8 characters.', 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៨ តួ។']
    isValid = false
  }

  if (form.password !== form.password_confirmation) {
    errors.password_confirmation = ['Passwords do not match.', 'ពាក្យសម្ងាត់មិនដូចគ្នា។']
    isValid = false
  }

  return isValid
}

const handleSubmit = async () => {
  if (isLoading.value || !validate()) return

  isLoading.value = true
  apiError.value = ''
  successMsg.value = ''

  try {
    await resetPassword({ token, ...form })
    successMsg.value = ['Your password has been reset. You can sign in now.', 'បានកំណត់ពាក្យសម្ងាត់ថ្មី។ អ្នកអាចចូលបានហើយ។']
    setTimeout(() => {
      router.push('/login')
    }, 2000)
  } catch (err) {
    const fields = fieldErrors(err)
    Object.keys(errors).forEach(key => { if (fields[key]) errors[key] = fields[key] })
    apiError.value = apiMessage(err)
  } finally {
    isLoading.value = false
  }
}
</script>
