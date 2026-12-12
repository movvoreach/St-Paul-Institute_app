<template>
  <div class="max-w-3xl space-y-6 text-slate-800">
    <div><h1 class="text-3xl font-bold">Account settings</h1><p class="mt-2 text-sm text-slate-500">Update your photo and name, and keep your account secure.</p></div>

    <!-- Photo -->
    <section class="flex flex-wrap items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <div class="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-brand-100 bg-brand-50 text-2xl font-black text-brand-700">
        <img v-if="auth.user?.avatar" :src="auth.user.avatar" alt="Your profile photo" class="h-full w-full object-cover" />
        <span v-else>{{ initials }}</span>
      </div>
      <div class="min-w-0 flex-1">
        <h2 class="text-lg font-semibold">Profile photo</h2>
        <p class="text-xs text-slate-500">JPG, PNG or WebP, up to 5 MB.</p>
        <div class="mt-3 flex flex-wrap gap-2">
          <label class="cursor-pointer rounded-xl bg-[#0568a0] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#045280]" :class="{ 'pointer-events-none opacity-60': photoBusy }">
            {{ photoBusy ? 'Uploading…' : auth.user?.avatar ? 'Change photo' : 'Upload photo' }}
            <input type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" @change="pickPhoto" :disabled="photoBusy" />
          </label>
          <button v-if="auth.user?.avatar" type="button" @click="removePhoto" :disabled="photoBusy" class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Remove</button>
        </div>
        <p v-if="photoError" role="alert" class="mt-2 text-sm text-rose-700">{{ photoError }}</p>
        <p v-if="photoSuccess" role="status" class="mt-2 text-sm text-emerald-700">{{ photoSuccess }}</p>
      </div>
    </section>

    <!-- Names -->
    <form @submit.prevent="saveProfile" class="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <h2 class="text-lg font-semibold">Profile</h2>
      <div class="grid gap-4 sm:grid-cols-2">
        <AppInput id="first-name" label="First name / នាមខ្លួន" v-model="profile.first_name" autocomplete="given-name" required maxlength="100" :error="profileFields.first_name" />
        <AppInput id="last-name" label="Last name / នាមត្រកូល" v-model="profile.last_name" autocomplete="family-name" maxlength="100" :error="profileFields.last_name" />
        <AppInput id="first-name-latin" label="First name (Latin)" v-model="profile.first_name_latin" maxlength="100" :error="profileFields.first_name_latin" />
        <AppInput id="last-name-latin" label="Last name (Latin)" v-model="profile.last_name_latin" maxlength="100" :error="profileFields.last_name_latin" />
      </div>
      <AppInput id="profile-email" label="Email address" :modelValue="auth.user?.email || ''" disabled />
      <p v-if="profileError" role="alert" class="text-sm text-rose-700">{{ profileError }}</p>
      <p v-if="profileSuccess" role="status" class="text-sm text-emerald-700">{{ profileSuccess }}</p>
      <AppButton type="submit" :loading="savingProfile">Save profile</AppButton>
    </form>

    <!-- Password -->
    <form @submit.prevent="savePassword" class="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <h2 class="text-lg font-semibold">Change password</h2>
      <AppInput id="current-password" label="Current password" type="password" v-model="password.current_password" autocomplete="current-password" required />
      <AppInput id="new-password" label="New password" type="password" v-model="password.password" autocomplete="new-password" minlength="8" required />
      <p class="text-xs text-slate-500">Use at least 8 characters. Other devices will be signed out.</p>
      <AppInput id="confirm-password" label="Confirm new password" type="password" v-model="password.password_confirmation" autocomplete="new-password" required />
      <p v-if="passwordError" role="alert" class="text-sm text-rose-700">{{ passwordError }}</p>
      <p v-if="passwordSuccess" role="status" class="text-sm text-emerald-700">{{ passwordSuccess }}</p>
      <AppButton type="submit" :loading="savingPassword">Update password</AppButton>
    </form>

    <section class="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 class="mb-4 text-lg font-semibold">Language</h2><LanguageSwitcher /></section>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { updateProfile, updatePassword, uploadAvatar, deleteAvatar } from '@/services/auth'
import { apiMessage, fieldErrors } from '@/utils/errors'
import { useToastStore } from '@/stores/toast'
import AppInput from '@/components/common/AppInput.vue'
import AppButton from '@/components/common/AppButton.vue'
import LanguageSwitcher from '@/components/common/LanguageSwitcher.vue'

const auth = useAuthStore()
const toast = useToastStore()
const profile = reactive({ first_name: '', last_name: '', first_name_latin: '', last_name_latin: '' })
// Older accounts may only have `name`; use it to prefill the first name.
const fillFromUser = user => {
  profile.first_name = user?.first_name || (user?.name || '').split('(')[0].trim()
  profile.last_name = user?.last_name || ''
  profile.first_name_latin = user?.first_name_latin || ''
  profile.last_name_latin = user?.last_name_latin || ''
}
watch(() => auth.user, fillFromUser, { immediate: true })

const initials = computed(() => {
  const name = `${auth.user?.first_name_latin || ''} ${auth.user?.last_name_latin || ''}`.trim() || auth.user?.name || 'S'
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join('')
})

const password = reactive({ current_password: '', password: '', password_confirmation: '' })
const savingProfile = ref(false), savingPassword = ref(false), photoBusy = ref(false)
const profileError = ref(''), profileSuccess = ref(''), passwordError = ref(''), passwordSuccess = ref('')
const photoError = ref(''), photoSuccess = ref(''), profileFields = ref({})

const saveProfile = async () => {
  if (savingProfile.value) return
  profileError.value = ''; profileSuccess.value = ''; profileFields.value = {}
  if (!profile.first_name.trim()) { profileFields.value = { first_name: 'Please enter your first name.' }; return }
  savingProfile.value = true
  try {
    const payload = Object.fromEntries(Object.entries(profile).map(([key, value]) => [key, value.trim() || null]))
    const response = await updateProfile(payload)
    auth.setSession(null, response.data.user)
    profileSuccess.value = 'Profile saved.'
    toast.success('Profile saved ✓')
  } catch (error) { profileFields.value = fieldErrors(error); profileError.value = apiMessage(error) }
  finally { savingProfile.value = false }
}

const savePassword = async () => {
  if (savingPassword.value) return
  passwordError.value = ''; passwordSuccess.value = ''
  if (password.password !== password.password_confirmation) { passwordError.value = 'New passwords do not match.'; return }
  savingPassword.value = true
  try { await updatePassword({ ...password }); Object.keys(password).forEach(key => password[key] = ''); passwordSuccess.value = 'Password updated.'; toast.success('Password updated ✓', 'Other devices have been signed out.') }
  catch (error) { passwordError.value = apiMessage(error) }
  finally { savingPassword.value = false }
}

const pickPhoto = async event => {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  photoError.value = ''; photoSuccess.value = ''
  if (file.size > 5 * 1024 * 1024) { photoError.value = 'That photo is larger than 5 MB.'; return }
  photoBusy.value = true
  try { const response = await uploadAvatar(file); auth.setSession(null, response.data.user); photoSuccess.value = 'Photo updated.'; toast.success('Photo updated ✓') }
  catch (error) { photoError.value = apiMessage(error, 'Could not upload the photo.') }
  finally { photoBusy.value = false }
}
const removePhoto = async () => {
  photoError.value = ''; photoSuccess.value = ''
  photoBusy.value = true
  try { const response = await deleteAvatar(); auth.setSession(null, response.data.user); photoSuccess.value = 'Photo removed.' }
  catch (error) { photoError.value = apiMessage(error) }
  finally { photoBusy.value = false }
}
</script>
