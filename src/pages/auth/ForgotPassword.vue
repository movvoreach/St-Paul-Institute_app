<template>
  <div class="w-full">
    <div class="mb-10">
      <h2 class="text-3xl font-bold text-slate-900 mb-2 font-sans tracking-tight">Forgot Password?</h2>
      <p class="text-slate-500">No worries, we'll send you reset instructions.</p>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-6">
      <AppInput
        id="email"
        label="Email"
        v-model="email"
        type="email"
        placeholder="you@example.com"
        :error="error"
        required
      />

      <AppAlert v-if="apiError" type="error" :title="apiError" class="mb-6" />
      <AppAlert v-if="successMsg" type="success" :title="successMsg" class="mb-6" />

      <AppButton
        type="submit"
        fullWidth
        :loading="isLoading"
      >
        Reset Password
      </AppButton>
    </form>

    <div class="mt-8 text-center text-sm text-slate-500">
      <router-link to="/login" class="font-medium text-primary-600 hover:text-primary-500 flex items-center justify-center gap-1">
        <ArrowLeftIcon class="w-4 h-4" /> Back to log in
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ArrowLeftIcon } from 'lucide-vue-next'
import AppInput from '@/components/common/AppInput.vue'
import AppButton from '@/components/common/AppButton.vue'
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
  if (!email.value) {
    error.value = 'Email is required'
    return false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    error.value = 'Invalid email format'
    return false
  }
  return true
}

const handleSubmit = async () => {
  if (!validate()) return

  isLoading.value = true
  apiError.value = ''
  successMsg.value = ''

  try {
    const res = await authService.forgotPassword(email.value)
    successMsg.value = res.data.message
  } catch (err) {
    apiError.value = apiMessage(err)
  } finally {
    isLoading.value = false
  }
}
</script>
