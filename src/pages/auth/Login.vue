<template>
  <div class="w-full space-y-6 text-slate-800">
    <!-- Header -->
    <div class="space-y-2">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[#0568a0] text-xs font-bold font-sans">
        <span>AUTHENTICATION GATEWAY • ចូលប្រើប្រាស់</span>
      </div>
      <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-sans">
        Welcome Back 👋
      </h2>
      <p class="text-xs sm:text-sm text-slate-500 font-sans">
        Enter your credentials to access your SPI student learning portal.
      </p>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-4">
      <AppInput
        id="email"
        label="Email Address / អ៊ីមែល"
        v-model="form.email"
        type="email"
        placeholder="student@spi.edu.kh"
        :error="errors.email || authStore.fieldErrors.email"
        required
      />

      <AppInput
        id="password"
        label="Password / ពាក្យសម្ងាត់"
        v-model="form.password"
        type="password"
        placeholder="••••••••••••"
        :error="errors.password"
        required
      />

      <div class="flex items-center justify-between text-xs font-sans">
        <label class="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
          <input
            id="remember-me"
            name="remember-me"
            type="checkbox"
            v-model="form.remember"
            class="h-4 w-4 rounded bg-slate-100 border-slate-300 text-[#0568a0] focus:ring-[#0568a0]"
          />
          <span>Remember session / ចងចាំខ្ញុំ</span>
        </label>

        <router-link to="/forgot-password" class="text-[#0568a0] hover:underline font-semibold">
          Forgot password?
        </router-link>
      </div>

      <AppAlert v-if="authStore.error" type="error" :title="authStore.error" class="my-3" />

      <AppButton
        type="submit"
        variant="primary"
        fullWidth
        size="lg"
        :loading="authStore.isLoading"
        class="uppercase tracking-wider"
      >
        Sign In / ចូលគណនី
      </AppButton>
    </form>

    <!-- Quick Demo Credentials helper -->
    <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 font-sans">
      <div class="flex items-center justify-between text-slate-500 font-semibold">
        <span>DEMO ACCESS:</span>
        <button 
          type="button" 
          @click="fillDemo('student')"
          class="text-[#0568a0] hover:underline font-bold cursor-pointer"
        >
          Autofill Student
        </button>
      </div>
      <div class="text-[11px] text-slate-600 font-mono">
        student@example.com / password
      </div>
    </div>

    <div class="pt-4 border-t border-slate-100 text-center text-xs text-slate-500 font-sans">
      Don't have an account yet?
      <router-link to="/register" class="ml-1 text-[#0568a0] hover:underline font-bold transition-colors">
        Create Account / ចុះឈ្មោះ
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppInput from '@/components/common/AppInput.vue'
import AppButton from '@/components/common/AppButton.vue'
import AppAlert from '@/components/common/AppAlert.vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const form = reactive({
  email: '',
  password: '',
  remember: false
})

const errors = reactive({
  email: '',
  password: ''
})

const fillDemo = (role) => {
  if (role === 'student') {
    form.email = 'student@example.com'
    form.password = 'password'
  }
}

const validate = () => {
  let isValid = true
  errors.email = ''
  errors.password = ''

  if (!form.email) {
    errors.email = 'Please enter your email / សូមបញ្ចូលអ៊ីមែល'
    isValid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Invalid email format / ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវ'
    isValid = false
  }

  if (!form.password) {
    errors.password = 'Please enter your password / សូមបញ្ចូលពាក្យសម្ងាត់'
    isValid = false
  } else if (form.password.length < 6) {
    errors.password = 'Password must be at least 6 characters'
    isValid = false
  }

  return isValid
}

const handleSubmit = async () => {
  if (!validate()) return

  const success = await authStore.login({
    email: form.email,
    password: form.password
  })

  if (success) {
    // Only follow in-app redirects (never an external URL).
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') && !route.query.redirect.startsWith('//')
      ? route.query.redirect
      : '/student/dashboard'
    router.push(redirect)
  }
}
</script>
