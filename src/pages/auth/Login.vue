<template>
  <div class="w-full space-y-7 text-slate-800">
    <!-- Header -->
    <div class="space-y-2">
      <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
        ចូលគណនី
        <span class="block text-base sm:text-lg font-medium text-slate-400 mt-1">Sign in to your student portal</span>
      </h2>
      <p class="text-sm text-slate-500">សូមបញ្ចូលអ៊ីមែល និងពាក្យសម្ងាត់របស់អ្នក ដើម្បីបន្តការសិក្សា។</p>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-5" novalidate>
      <AppInput
        id="email"
        label="អ៊ីមែល / Email"
        v-model="form.email"
        type="email"
        :icon="MailIcon"
        placeholder="student@spi.edu.kh"
        autocomplete="email"
        autofocus
        :error="errors.email"
        required
      />

      <AppInput
        id="password"
        label="ពាក្យសម្ងាត់ / Password"
        v-model="form.password"
        type="password"
        :icon="LockIcon"
        placeholder="••••••••"
        autocomplete="current-password"
        :error="errors.password"
        required
      />

      <div class="flex items-center justify-between gap-3 text-sm">
        <label class="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
          <input
            id="remember-me"
            type="checkbox"
            v-model="form.remember"
            class="h-4 w-4 rounded border-slate-300 accent-[#0568a0]"
          />
          <span>ចងចាំខ្ញុំ <span class="text-slate-400">/ Remember me</span></span>
        </label>

        <router-link to="/forgot-password" class="text-[#0568a0] hover:underline font-semibold whitespace-nowrap">
          ភ្លេចពាក្យសម្ងាត់?
        </router-link>
      </div>

      <AppAlert v-if="serverError" type="error" :title="serverError" />

      <AppButton type="submit" variant="primary" fullWidth size="lg" :loading="authStore.isLoading">
        {{ authStore.isLoading ? 'កំពុងចូល... / Signing in' : 'ចូល / Sign in' }}
      </AppButton>
    </form>

    <!-- Demo account: only on a developer machine (npm run dev), never in a production build. -->
    <div v-if="isDev" class="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-xs">
      <span class="text-slate-500">
        <strong class="text-slate-700">⚡ គណនីសាកល្បង</strong> · student@example.com
      </span>
      <button type="button" @click="fillDemo" class="font-bold text-[#0568a0] hover:underline cursor-pointer">
        បំពេញ / Autofill
      </button>
    </div>

    <p class="pt-5 border-t border-slate-100 text-center text-sm text-slate-500">
      មិនទាន់មានគណនី?
      <router-link to="/register" class="ml-1 text-[#0568a0] hover:underline font-bold">
        ចុះឈ្មោះ / Create account
      </router-link>
    </p>
  </div>
</template>

<script setup>
import { computed, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { MailIcon, LockIcon } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import AppInput from '@/components/common/AppInput.vue'
import AppButton from '@/components/common/AppButton.vue'
import AppAlert from '@/components/common/AppAlert.vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const isDev = import.meta.env.DEV

const form = reactive({ email: '', password: '', remember: false })
const errors = reactive({ email: '', password: '' })

// One clear message for a failed sign-in, instead of the same English text twice.
const serverError = computed(() => {
  if (!authStore.error) return ''
  if (authStore.fieldErrors?.email || authStore.fieldErrors?.password) {
    return 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ។ (Incorrect email or password.)'
  }
  return authStore.error
})

const fillDemo = () => {
  form.email = 'student@example.com'
  form.password = 'password'
}

const validate = () => {
  errors.email = ''
  errors.password = ''

  if (!form.email.trim()) {
    errors.email = 'សូមបញ្ចូលអ៊ីមែល / Please enter your email'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវ / Invalid email format'
  }

  if (!form.password) {
    errors.password = 'សូមបញ្ចូលពាក្យសម្ងាត់ / Please enter your password'
  }

  return !errors.email && !errors.password
}

const handleSubmit = async () => {
  if (authStore.isLoading || !validate()) return

  const success = await authStore.login(
    { email: form.email.trim(), password: form.password },
    form.remember
  )

  if (success) {
    // Only follow in-app redirects (never an external URL).
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') && !route.query.redirect.startsWith('//')
      ? route.query.redirect
      : '/student/dashboard'
    router.push(redirect)
  } else {
    form.password = ''
  }
}
</script>
