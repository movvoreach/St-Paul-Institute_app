<template>
  <div class="login-form-wrap">
    <div class="auth-heading">
      <h1>ភ្លេចពាក្យសម្ងាត់</h1>
      <p>បញ្ចូលអ៊ីមែលរបស់អ្នក យើងនឹងផ្ញើពាក្យសម្ងាត់ថ្មីទៅកាន់អ៊ីមែលនោះ (Enter your email and we'll send you a new password)</p>
    </div>

    <form @submit.prevent="handleSubmit" class="login-form" novalidate>
      <label class="login-field" :class="{ 'has-error': error }" for="email">
        <UserRound class="login-field-icon" aria-hidden="true" />
        <span class="login-field-divider" aria-hidden="true"></span>
        <input
          id="email"
          v-model="email"
          type="email"
          placeholder="អ៊ីមែល (Email)"
          autocomplete="email"
          autofocus
          required
          :aria-invalid="!!error"
        />
      </label>
      <p v-if="error" class="login-field-error">{{ error }}</p>

      <AppAlert v-if="apiError" type="error" :title="apiError" />
      <AppAlert v-if="successMsg" type="success" :title="successMsg" />

      <button class="login-submit" type="submit" :disabled="isLoading">
        <span v-if="isLoading" class="login-spinner" aria-hidden="true"></span>
        <span>{{ isLoading ? 'កំពុងផ្ញើ... (Sending)' : 'ផ្ញើពាក្យសម្ងាត់ថ្មី (Send new password)' }}</span>
      </button>
    </form>

    <router-link to="/login" class="login-forgot">
      <ArrowLeft class="h-4 w-4" aria-hidden="true" />
      ត្រឡប់ទៅ Login (Back to Login)
    </router-link>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ArrowLeft, UserRound } from 'lucide-vue-next'
import AppAlert from '@/components/common/AppAlert.vue'
import * as authService from '@/services/auth'
import { apiMessage } from '@/utils/errors'

const email = ref('')
const error = ref('')
const apiError = ref('')
const successMsg = ref('')
const isLoading = ref(false)

const validate = () => {
  error.value = ''
  if (!email.value.trim()) {
    error.value = 'សូមបញ្ចូលអ៊ីមែល (Please enter your email)'
    return false
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    error.value = 'ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវ (Invalid email format)'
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
    const response = await authService.forgotPassword(email.value.trim())
    successMsg.value = 'ប្រសិនបើមានគណនីសម្រាប់អ៊ីមែលនេះ ពាក្យសម្ងាត់ថ្មីត្រូវបានផ្ញើទៅហើយ។ សូមពិនិត្យប្រអប់សំបុត្រ (និង Spam)។ (' + response.data.message + ' Check your inbox and spam folder.)'
  } catch (err) {
    apiError.value = apiMessage(err)
  } finally {
    isLoading.value = false
  }
}
</script>
