<template>
  <div class="w-full">
    <div class="mb-10">
      <h2 class="text-3xl font-bold text-slate-900 mb-2 font-sans tracking-tight">Set new password</h2>
      <p class="text-slate-500">Your new password must be different from previously used passwords.</p>
    </div>

    <AppAlert v-if="!token" type="error" title="This page needs the link from your reset email." class="mb-6" />
    <form @submit.prevent="handleSubmit" class="space-y-6">
      <AppInput
        id="reset-email"
        label="Email"
        v-model="form.email"
        type="email"
        :error="errors.email"
        required
      />
      <AppInput
        id="password"
        label="Password"
        v-model="form.password"
        type="password"
        placeholder="••••••••"
        :error="errors.password"
        required
      />
      
      <AppInput
        id="password_confirmation"
        label="Confirm Password"
        v-model="form.password_confirmation"
        type="password"
        placeholder="••••••••"
        :error="errors.password_confirmation"
        required
      />

      <AppAlert v-if="apiError" type="error" :title="apiError" class="mb-6" />
      <AppAlert v-if="successMsg" type="success" :title="successMsg" class="mb-6" />

      <AppButton
        type="submit"
        fullWidth
        :loading="isLoading"
        :disabled="!token || !!successMsg"
      >
        Reset Password
      </AppButton>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { resetPassword } from '@/services/auth'
import { apiMessage, fieldErrors } from '@/utils/errors'
import AppInput from '@/components/common/AppInput.vue'
import AppButton from '@/components/common/AppButton.vue'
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

const validate = () => {
  let isValid = true
  errors.email = ''
  errors.password = ''
  errors.password_confirmation = ''

  if (!form.email) {
    errors.email = 'Email is required'
    isValid = false
  }

  if (!form.password) {
    errors.password = 'Password is required'
    isValid = false
  } else if (form.password.length < 8) {
    errors.password = 'Password must be at least 8 characters'
    isValid = false
  }

  if (form.password !== form.password_confirmation) {
    errors.password_confirmation = 'Passwords do not match'
    isValid = false
  }

  return isValid
}

const handleSubmit = async () => {
  if (!validate()) return

  isLoading.value = true
  apiError.value = ''
  successMsg.value = ''

  try {
    const res = await resetPassword({ token, ...form })
    successMsg.value = res.data.message || 'Password reset successful!'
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
