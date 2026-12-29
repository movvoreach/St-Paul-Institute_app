<template>
  <div class="login-form-wrap">
    <div class="auth-heading">
      <h1>{{ tr('Forgot password', 'ភ្លេចពាក្យសម្ងាត់') }}</h1>
      <p>{{ tr("Enter your email and we'll send you a new password.", 'បញ្ចូលអ៊ីមែលរបស់អ្នក យើងនឹងផ្ញើពាក្យសម្ងាត់ថ្មីទៅកាន់អ៊ីមែលនោះ។') }}</p>
    </div>

    <form @submit.prevent="handleSubmit" class="login-form" novalidate>
      <div>
      <label class="login-label" for="email">{{ tr('Email', 'អ៊ីមែល') }}</label>
      <div class="login-field" :class="{ 'has-error': error }">
        <input
          id="email"
          v-model="email"
          type="email"
          :placeholder="tr('Enter your email', 'បញ្ចូលអ៊ីមែល')"
          autocomplete="email"
          autofocus
          required
          :aria-invalid="!!error"
        />
      </div>
      <p v-if="error" class="login-field-error">{{ tr(error) }}</p>
      </div>

      <AppAlert v-if="apiError" type="error" :title="apiError" />
      <AppAlert v-if="successMsg" type="success" :title="tr(successMsg)" />

      <button class="login-submit" type="submit" :disabled="isLoading">
        <span v-if="isLoading" class="login-spinner" aria-hidden="true"></span>
        <span>{{ isLoading ? tr('Sending…', 'កំពុងផ្ញើ…') : tr('Send new password', 'ផ្ញើពាក្យសម្ងាត់ថ្មី') }}</span>
      </button>
    </form>

    <router-link to="/login" class="login-forgot">
      <ArrowLeft class="h-4 w-4" aria-hidden="true" />
      {{ tr('Back to sign in', 'ត្រឡប់ទៅទំព័រចូល') }}
    </router-link>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ArrowLeft } from 'lucide-vue-next'
import AppAlert from '@/components/common/AppAlert.vue'
import * as authService from '@/services/auth'
import { apiMessage } from '@/utils/errors'
import { tr } from '@/utils/tr'

const email = ref('')
const error = ref('')
const apiError = ref('')
const successMsg = ref('')
const isLoading = ref(false)

const validate = () => {
  error.value = ''
  if (!email.value.trim()) {
    error.value = ['Please enter your email.', 'សូមបញ្ចូលអ៊ីមែល។']
    return false
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    error.value = ['Please enter a valid email address.', 'ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវ។']
    return false
  }
  return true
}

const handleSubmit = async () => {
  if (isLoading.value || !validate()) return

  isLoading.value = true
  apiError.value = ''
  successMsg.value = ''

  try {
    await authService.forgotPassword(email.value.trim())
    successMsg.value = [
      'If an account exists for that email, a new password has been sent to it. Check your inbox and spam folder.',
      'ប្រសិនបើមានគណនីសម្រាប់អ៊ីមែលនេះ ពាក្យសម្ងាត់ថ្មីត្រូវបានផ្ញើទៅហើយ។ សូមពិនិត្យប្រអប់សំបុត្រ និង Spam។',
    ]
  } catch (err) {
    apiError.value = apiMessage(err)
  } finally {
    isLoading.value = false
  }
}
</script>
