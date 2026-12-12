<template>
  <div class="login-form-wrap">
    <div class="auth-heading">
      <h1>ចូលប្រព័ន្ធ</h1>
      <p>សូមចូលដោយប្រើគណនីសិស្សរបស់អ្នក (Sign in with your student account)</p>
    </div>

    <form @submit.prevent="handleSubmit" class="login-form" novalidate>
      <div>
        <label class="login-label" for="email">អ៊ីមែល (Email)</label>
        <div class="login-field" :class="{ 'has-error': errors.email }">
          <UserRound class="login-field-icon" aria-hidden="true" />
          <input
            id="email"
            v-model="form.email"
            type="email"
            placeholder="name@example.com"
            autocomplete="email"
            autofocus
            required
            :aria-invalid="!!errors.email"
            :aria-describedby="errors.email ? 'email-error' : undefined"
            @input="clearError('email')"
          />
        </div>
        <p v-if="errors.email" id="email-error" class="login-field-error">{{ errors.email }}</p>
      </div>

      <div>
        <label class="login-label" for="password">ពាក្យសម្ងាត់ (Password)</label>
        <div class="login-field" :class="{ 'has-error': errors.password }">
          <KeyRound class="login-field-icon" aria-hidden="true" />
          <input
            id="password"
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="••••••••"
            autocomplete="current-password"
            required
            :aria-invalid="!!errors.password"
            :aria-describedby="errors.password ? 'password-error' : undefined"
            @input="clearError('password')"
          />
          <button type="button" class="login-field-toggle" @click="showPassword = !showPassword"
            :aria-label="showPassword ? 'Hide password' : 'Show password'" :aria-pressed="showPassword">
            <EyeOff v-if="showPassword" class="h-4.5 w-4.5" aria-hidden="true" />
            <Eye v-else class="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>
        <p v-if="errors.password" id="password-error" class="login-field-error">{{ errors.password }}</p>
      </div>

      <div class="login-row">
        <label class="login-remember">
          <input v-model="form.remember" type="checkbox" />
          ចងចាំខ្ញុំ (Remember me)
        </label>
        <router-link to="/forgot-password" class="login-link">ភ្លេចពាក្យសម្ងាត់?</router-link>
      </div>

      <div v-if="serverError" class="login-alert" role="alert">
        <AlertCircle class="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden="true" />
        <span>{{ serverError }}</span>
      </div>

      <button class="login-submit" type="submit" :disabled="authStore.isLoading">
        <span v-if="authStore.isLoading" class="login-spinner" aria-hidden="true"></span>
        <LogIn v-else class="h-5 w-5" aria-hidden="true" />
        <span>{{ authStore.isLoading ? 'កំពុងចូល... (Signing in)' : 'ចូលប្រព័ន្ធ (Login)' }}</span>
      </button>
    </form>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { UserRound, KeyRound, LogIn, Eye, EyeOff, AlertCircle } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const form = reactive({ email: '', password: '', remember: false })
const errors = reactive({ email: '', password: '' })
const showPassword = ref(false)

// A failed attempt from earlier (or another page) shouldn't greet the user on arrival,
// and the message should go away as soon as they start correcting it.
const clearServerError = () => { authStore.error = null; authStore.fieldErrors = {} }
const clearError = field => { errors[field] = ''; if (authStore.error) clearServerError() }
onMounted(clearServerError)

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

