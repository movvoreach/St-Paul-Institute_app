<template>
  <div class="login-form-wrap">
    <form @submit.prevent="handleSubmit" class="login-form" novalidate>
      <label class="login-field" :class="{ 'has-error': errors.email }" for="email">
        <UserRound class="login-field-icon" aria-hidden="true" />
        <span class="login-field-divider" aria-hidden="true"></span>
        <input
          id="email"
          v-model="form.email"
          type="email"
          placeholder="អ៊ីមែល (Email)"
          autocomplete="email"
          autofocus
          required
          :aria-invalid="!!errors.email"
        />
      </label>
      <p v-if="errors.email" class="login-field-error">{{ errors.email }}</p>

      <label class="login-field" :class="{ 'has-error': errors.password }" for="password">
        <KeyRound class="login-field-icon" aria-hidden="true" />
        <span class="login-field-divider" aria-hidden="true"></span>
        <input
          id="password"
          v-model="form.password"
          type="password"
          placeholder="ពាក្យសម្ងាត់ (Password)"
          autocomplete="current-password"
          required
          :aria-invalid="!!errors.password"
        />
      </label>
      <p v-if="errors.password" class="login-field-error">{{ errors.password }}</p>

      <AppAlert v-if="serverError" type="error" :title="serverError" />

      <button class="login-submit" type="submit" :disabled="authStore.isLoading">
        <span>{{ authStore.isLoading ? 'កំពុងចូល... (Signing in)' : 'ចូលប្រព័ន្ធ (Login)' }}</span>
        <LogIn class="h-5 w-5" aria-hidden="true" />
      </button>
    </form>

    <router-link to="/forgot-password" class="login-forgot">
      ភ្លេចពាក្យសម្ងាត់ (Forgot password?)
      <KeyRound class="h-4 w-4" aria-hidden="true" />
    </router-link>
  </div>
</template>

<script setup>
import { computed, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { UserRound, KeyRound, LogIn } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import AppAlert from '@/components/common/AppAlert.vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const form = reactive({ email: '', password: '', remember: false })
const errors = reactive({ email: '', password: '' })

const serverError = computed(() => {
  if (!authStore.error) return ''
  if (authStore.fieldErrors?.email || authStore.fieldErrors?.password) {
    return 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ (Incorrect email or password.)'
  }
  return authStore.error
})

const validate = () => {
  errors.email = ''
  errors.password = ''

  if (!form.email.trim()) {
    errors.email = 'សូមបញ្ចូលអ៊ីមែល (Please enter your email)'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវ (Invalid email format)'
  }

  if (!form.password) {
    errors.password = 'សូមបញ្ចូលពាក្យសម្ងាត់ (Please enter your password)'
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
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') && !route.query.redirect.startsWith('//')
      ? route.query.redirect
      : '/student/dashboard'
    router.push(redirect)
  } else {
    form.password = ''
  }
}
</script>

