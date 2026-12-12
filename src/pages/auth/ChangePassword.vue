<template>
  <div class="login-form-wrap">
    <div class="auth-heading">
      <h1>កំណត់ពាក្យសម្ងាត់ថ្មី</h1>
      <p>អ្នកបានចូលដោយប្រើពាក្យសម្ងាត់បណ្តោះអាសន្ន។ សូមជ្រើសរើសពាក្យសម្ងាត់ផ្ទាល់ខ្លួនដើម្បីបន្ត។ (You signed in with a temporary password. Choose your own to continue.)</p>
    </div>

    <form @submit.prevent="handleSubmit" class="login-form" novalidate>
      <div>
        <label class="login-label" for="new-password">ពាក្យសម្ងាត់ថ្មី (New password)</label>
        <div class="login-field" :class="{ 'has-error': errors.password }">
          <KeyRound class="login-field-icon" aria-hidden="true" />
          <input id="new-password" v-model="form.password" :type="show ? 'text' : 'password'" autocomplete="new-password" autofocus required
            placeholder="យ៉ាងតិច ៨ តួ (At least 8 characters)" :aria-invalid="!!errors.password"
            :aria-describedby="errors.password ? 'new-password-error' : undefined" @input="errors.password = ''; apiError = ''" />
          <button type="button" class="login-field-toggle" @click="show = !show" :aria-label="show ? 'Hide passwords' : 'Show passwords'" :aria-pressed="show">
            <EyeOff v-if="show" class="h-4.5 w-4.5" aria-hidden="true" />
            <Eye v-else class="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>
        <p v-if="errors.password" id="new-password-error" class="login-field-error">{{ errors.password }}</p>
      </div>

      <div>
        <label class="login-label" for="confirm-password">បញ្ជាក់ពាក្យសម្ងាត់ (Confirm password)</label>
        <div class="login-field" :class="{ 'has-error': errors.confirm }">
          <KeyRound class="login-field-icon" aria-hidden="true" />
          <input id="confirm-password" v-model="form.confirm" :type="show ? 'text' : 'password'" autocomplete="new-password" required
            :aria-invalid="!!errors.confirm" :aria-describedby="errors.confirm ? 'confirm-password-error' : undefined" @input="errors.confirm = ''; apiError = ''" />
        </div>
        <p v-if="errors.confirm" id="confirm-password-error" class="login-field-error">{{ errors.confirm }}</p>
      </div>

      <div v-if="apiError" class="login-alert" role="alert">
        <AlertCircle class="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden="true" />
        <span>{{ apiError }}</span>
      </div>

      <button class="login-submit" type="submit" :disabled="saving">
        <span v-if="saving" class="login-spinner" aria-hidden="true"></span>
        <span>{{ saving ? 'កំពុងរក្សាទុក... (Saving)' : 'រក្សាទុក ហើយបន្ត (Save and continue)' }}</span>
      </button>
    </form>

    <button type="button" class="login-forgot" style="background: none; border: 0; cursor: pointer; font: inherit;" @click="signOut">
      <LogOut class="h-4 w-4" aria-hidden="true" />
      ចាកចេញ (Sign out)
    </button>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { KeyRound, Eye, EyeOff, AlertCircle, LogOut } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { updatePassword } from '@/services/auth'
import { apiMessage, fieldErrors } from '@/utils/errors'

const router = useRouter()
const auth = useAuthStore()
const form = reactive({ password: '', confirm: '' })
const errors = reactive({ password: '', confirm: '' })
const apiError = ref('')
const saving = ref(false)
const show = ref(false)

const validate = () => {
  errors.password = form.password.length < 8 ? 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៨ តួ (At least 8 characters)' : ''
  errors.confirm = !errors.password && form.confirm !== form.password ? 'ពាក្យសម្ងាត់មិនដូចគ្នា (Passwords do not match)' : ''
  return !errors.password && !errors.confirm
}

const handleSubmit = async () => {
  if (saving.value || !validate()) return
  saving.value = true
  apiError.value = ''
  try {
    await updatePassword({ password: form.password, password_confirmation: form.confirm })
    auth.setSession(null, { ...auth.user, must_change_password: false })
    router.replace('/student/dashboard')
  } catch (err) {
    const fe = fieldErrors(err)
    if (fe.password) errors.password = Array.isArray(fe.password) ? fe.password[0] : fe.password
    else apiError.value = apiMessage(err, 'Could not save your password.')
  } finally {
    saving.value = false
  }
}

const signOut = async () => {
  await auth.logout()
  router.replace('/login')
}
</script>
