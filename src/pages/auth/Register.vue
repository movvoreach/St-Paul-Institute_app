<template>
  <div class="w-full space-y-6 text-slate-800">
    <div class="space-y-2">
      <div class="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-bold text-[#0568a0]">
        <span>ST. PAUL INSTITUTE LMS</span>
      </div>
      <h2 class="font-sans text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">Create an account</h2>
      <p class="font-sans text-xs text-slate-500 sm:text-sm">Start your learning journey with St. Paul Institute.</p>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-4">
      <AppInput
        id="name"
        label="Full name / ឈ្មោះពេញ"
        v-model="form.name"
        type="text"
        autocomplete="name"
        placeholder="Enter your full name"
        :error="errors.name"
        required
      />
      <AppInput
        id="email"
        label="Email address / អ៊ីមែល"
        v-model="form.email"
        type="email"
        autocomplete="email"
        placeholder="you@example.com"
        :error="errors.email"
        required
      />
      <div>
        <AppInput
          id="password"
          label="Password / ពាក្យសម្ងាត់"
          v-model="form.password"
          type="password"
          autocomplete="new-password"
          placeholder="Create a password"
          :error="errors.password"
          aria-describedby="password-hint"
          minlength="8"
          required
        />
        <p id="password-hint" class="mt-1.5 text-xs text-slate-500">Use at least 8 characters.</p>
      </div>
      <AppInput
        id="password_confirmation"
        label="Confirm password / បញ្ជាក់ពាក្យសម្ងាត់"
        v-model="form.password_confirmation"
        type="password"
        autocomplete="new-password"
        placeholder="Type the password again"
        :error="errors.password_confirmation"
        required
      />

      <div aria-live="polite" class="space-y-3">
        <AppAlert v-if="authStore.error" type="error" :title="authStore.error" />
        <AppAlert v-if="successMsg" type="success" :title="successMsg" />
      </div>
      <AppButton
        type="submit"
        variant="primary"
        fullWidth
        size="lg"
        :loading="authStore.isLoading"
        :disabled="!!successMsg"
        class="uppercase tracking-wider"
      >
        {{ authStore.isLoading ? 'Creating account…' : 'Create account / បង្កើតគណនី' }}
      </AppButton>
    </form>

    <div class="border-t border-slate-100 pt-4 text-center font-sans text-xs text-slate-500">
      Already have an account?
      <router-link to="/login" class="ml-1 rounded font-bold text-[#0568a0] transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0568a0]">Sign in</router-link>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppInput from '@/components/common/AppInput.vue'
import AppButton from '@/components/common/AppButton.vue'
import AppAlert from '@/components/common/AppAlert.vue'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
  name: '',
  email: '',
  password: '',
  password_confirmation: ''
})

const errors = reactive({
  name: '',
  email: '',
  password: '',
  password_confirmation: ''
})

const successMsg = ref('')

const validate = () => {
  let isValid = true
  errors.name = ''
  errors.email = ''
  errors.password = ''
  errors.password_confirmation = ''

  if (!form.name.trim()) {
    errors.name = 'Name is required / សូមបញ្ចូលឈ្មោះ'
    isValid = false
  }

  if (!form.email.trim()) {
    errors.email = 'Email is required / សូមបញ្ចូលអ៊ីមែល'
    isValid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Invalid email format / ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវ'
    isValid = false
  }

  if (!form.password) {
    errors.password = 'Password is required / សូមបញ្ចូលពាក្យសម្ងាត់'
    isValid = false
  } else if (form.password.length < 8) {
    errors.password = 'Password must be at least 8 characters / យ៉ាងតិច ៨ តួ'
    isValid = false
  }

  if (form.password && form.password !== form.password_confirmation) {
    errors.password_confirmation = 'Passwords do not match / ពាក្យសម្ងាត់មិនដូចគ្នា'
    isValid = false
  }

  return isValid
}

const handleSubmit = async () => {
  if (authStore.isLoading || successMsg.value) return
  if (!validate()) return

  const success = await authStore.register({
    name: form.name.trim(),
    email: form.email.trim(),
    password: form.password,
    password_confirmation: form.password_confirmation
  })

  if (success?.pending) {
    // Waiting for an administrator: no sign-in yet.
    successMsg.value = success.message || 'Registered. Your account is waiting for administrator approval. / កំពុងរង់ចាំការអនុម័ត'
  } else if (success) {
    // The API signs the new account in, so go straight to the portal.
    successMsg.value = '✓ Account created! Opening your dashboard…'
    setTimeout(() => {
      router.push(authStore.isAuthenticated ? '/student/dashboard' : '/login')
    }, 1200)
  } else {
    // Show server-side problems (e.g. "email has already been taken") next to the field.
    Object.keys(errors).forEach(key => { if (authStore.fieldErrors[key]) errors[key] = authStore.fieldErrors[key] })
  }
}
</script>

