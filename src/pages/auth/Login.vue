<template>
  <div class="login-form-wrap">
    <div class="auth-heading">
      <h1>{{ tr('Student sign in', 'ចូលប្រព័ន្ធនិស្សិត') }}</h1>
    </div>

    <form @submit.prevent="handleSubmit" class="login-form" novalidate>
      <div>
        <label class="login-label" for="email">{{ tr('Email', 'អ៊ីមែល') }}</label>
        <div class="login-field" :class="{ 'has-error': errors.email }">
          <input
            id="email"
            v-model="form.email"
            type="email"
            :placeholder="tr('Enter your email', 'បញ្ចូលអ៊ីមែល')"
            autocomplete="email"
            autofocus
            required
            :aria-invalid="!!errors.email"
            :aria-describedby="errors.email ? 'email-error' : undefined"
            @input="clearError('email')"
          />
        </div>
        <p v-if="errors.email" id="email-error" class="login-field-error">{{ tr(errors.email) }}</p>
      </div>

      <div>
        <label class="login-label" for="password">{{ tr('Password', 'ពាក្យសម្ងាត់') }}</label>
        <div class="login-field" :class="{ 'has-error': errors.password }">
          <input
            id="password"
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            :placeholder="tr('Enter your password', 'បញ្ចូលពាក្យសម្ងាត់')"
            autocomplete="current-password"
            required
            :aria-invalid="!!errors.password"
            :aria-describedby="errors.password ? 'password-error' : undefined"
            @input="clearError('password')"
          />
          <button type="button" class="login-field-toggle" @click="showPassword = !showPassword"
            :aria-label="showPassword ? tr('Hide password', 'លាក់ពាក្យសម្ងាត់') : tr('Show password', 'បង្ហាញពាក្យសម្ងាត់')" :aria-pressed="showPassword">
            <EyeOff v-if="showPassword" class="h-4.5 w-4.5" aria-hidden="true" />
            <Eye v-else class="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>
        <p v-if="errors.password" id="password-error" class="login-field-error">{{ tr(errors.password) }}</p>
      </div>

      <div class="login-row">
        <label class="login-remember">
          <input v-model="form.remember" type="checkbox" />
          {{ tr('Remember me', 'ចងចាំខ្ញុំ') }}
        </label>
        <router-link to="/forgot-password" class="login-link">{{ tr('Forgot password?', 'ភ្លេចពាក្យសម្ងាត់?') }}</router-link>
      </div>

      <div v-if="serverError" class="login-alert" role="alert">
        <AlertCircle class="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden="true" />
        <span>{{ serverError }}</span>
      </div>

      <button class="login-submit" type="submit" :disabled="authStore.isLoading">
        <span v-if="authStore.isLoading" class="login-spinner" aria-hidden="true"></span>
        <span>{{ authStore.isLoading ? tr('Signing in…', 'កំពុងចូល…') : tr('Sign in', 'ចូល') }}</span>
      </button>
    </form>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Eye, EyeOff, AlertCircle } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useLangStore } from '@/stores/lang'
import { tr } from '@/utils/tr'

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
// A message from the server is in the old language, so drop it when the language changes.
watch(() => useLangStore().currentLang, clearServerError)

const serverError = computed(() => {
  if (!authStore.error) return ''
  if (authStore.fieldErrors?.email || authStore.fieldErrors?.password) {
    return tr('Incorrect email or password.', 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ។')
  }
  return authStore.error
})

const validate = () => {
  errors.email = ''
  errors.password = ''

  if (!form.email.trim()) {
    errors.email = ['Please enter your email.', 'សូមបញ្ចូលអ៊ីមែល។']
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = ['Please enter a valid email address.', 'ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវ។']
  }

  if (!form.password) {
    errors.password = ['Please enter your password.', 'សូមបញ្ចូលពាក្យសម្ងាត់។']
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

