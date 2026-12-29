<template>
  <div class="max-w-5xl space-y-6 text-slate-800">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-3xl font-bold">{{ km ? 'ប្រវត្តិរូបរបស់ខ្ញុំ' : 'My profile' }}</h1>
      <LanguageSwitcher />
    </header>
    <div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <nav class="flex flex-wrap gap-x-5 border-b border-slate-200 px-5 sm:px-8" :aria-label="km ? 'ផ្នែកប្រវត្តិរូប' : 'Profile sections'">
        <button v-for="[key, en, kh] in tabs" :key="key" type="button"
          :aria-current="active === key ? 'page' : undefined"
          class="border-b-2 py-4 text-sm font-semibold transition-colors"
          :class="active === key ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-brand-700'"
          @click="active = key">{{ km ? kh : en }}</button>
      </nav>
      <div v-show="active === 'basic'">

    <!-- Photo -->
    <section class="flex flex-wrap items-center gap-5 border-b border-slate-100 p-6 sm:p-8">
      <div class="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-brand-100 bg-brand-50 text-2xl font-black text-brand-700">
        <img v-if="auth.user?.avatar" :src="auth.user.avatar" :alt="tr('Your profile photo', 'រូបថតប្រវត្តិរូប')" class="h-full w-full object-cover" />
        <span v-else>{{ initials }}</span>
      </div>
      <div class="min-w-0 flex-1">
        <h2 class="text-lg font-semibold">{{ km ? 'រូបថតប្រវត្តិរូប' : 'Profile photo' }}</h2>
        <p class="text-xs text-slate-500">{{ km ? 'JPG, PNG ឬ WebP ទំហំអតិបរមា 5 MB។' : 'JPG, PNG or WebP, up to 5 MB.' }}</p>
        <div class="mt-3 flex flex-wrap gap-2">
          <label class="cursor-pointer rounded-xl bg-[#0568a0] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#045280]" :class="{ 'pointer-events-none opacity-60': photoBusy }">
            {{ photoBusy ? (km ? 'កំពុងផ្ទុក…' : 'Uploading…') : auth.user?.avatar ? (km ? 'ប្តូររូបថត' : 'Change photo') : (km ? 'ផ្ទុករូបថត' : 'Upload photo') }}
            <input type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" @change="pickPhoto" :disabled="photoBusy" />
          </label>
          <button v-if="auth.user?.avatar" type="button" @click="removePhoto" :disabled="photoBusy" class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">{{ km ? 'លុប' : 'Remove' }}</button>
        </div>
        <p v-if="photoError" role="alert" class="mt-2 text-sm text-rose-700">{{ photoError }}</p>
        <p v-if="photoSuccess" role="status" class="mt-2 text-sm text-emerald-700">{{ photoSuccess }}</p>
      </div>
    </section>

    <!-- Names -->
    <form @submit.prevent="saveProfile" class="space-y-5 p-6 sm:p-8">
      <h2 class="text-lg font-semibold">{{ km ? 'ព័ត៌មានផ្ទាល់ខ្លួន' : 'Personal information' }}</h2>
      <div class="grid gap-4 sm:grid-cols-2">
        <AppInput id="first-name" :label="tr('First name', 'នាមខ្លួន')" v-model="profile.first_name" autocomplete="given-name" required maxlength="100" :error="profileFields.first_name" />
        <AppInput id="last-name" :label="tr('Last name', 'នាមត្រកូល')" v-model="profile.last_name" autocomplete="family-name" maxlength="100" :error="profileFields.last_name" />
        <AppInput id="first-name-latin" :label="km ? 'នាមខ្លួន (ឡាតាំង)' : 'First name (Latin)'" v-model="profile.first_name_latin" maxlength="100" :error="profileFields.first_name_latin" />
        <AppInput id="last-name-latin" :label="km ? 'នាមត្រកូល (ឡាតាំង)' : 'Last name (Latin)'" v-model="profile.last_name_latin" maxlength="100" :error="profileFields.last_name_latin" />
      </div>
      <AppInput id="profile-email" :label="km ? 'អ៊ីមែល' : 'Email address'" :modelValue="auth.user?.email || ''" disabled />
      <p v-if="profileError" role="alert" class="text-sm text-rose-700">{{ profileError }}</p>
      <p v-if="profileSuccess" role="status" class="text-sm text-emerald-700">{{ profileSuccess }}</p>
      <AppButton type="submit" :loading="savingProfile">{{ km ? 'រក្សាទុកប្រវត្តិរូប' : 'Save profile' }}</AppButton>
    </form>

      </div>
      <EducationSections v-if="auth.isStudent" v-show="education[active]" :active="active" :km="km" />
    <!-- Password -->
    <form v-show="active === 'security'" @submit.prevent="savePassword" class="max-w-2xl space-y-5 p-6 sm:p-8">
      <h2 class="text-lg font-semibold">{{ km ? 'ប្តូរពាក្យសម្ងាត់' : 'Change password' }}</h2>
      <AppInput id="current-password" :label="km ? 'ពាក្យសម្ងាត់បច្ចុប្បន្ន' : 'Current password'" type="password" v-model="password.current_password" autocomplete="current-password" required />
      <AppInput id="new-password" :label="km ? 'ពាក្យសម្ងាត់ថ្មី' : 'New password'" type="password" v-model="password.password" autocomplete="new-password" minlength="8" required />
      <p class="text-xs text-slate-500">{{ km ? 'ប្រើយ៉ាងតិច ៨ តួអក្សរ។ ឧបករណ៍ផ្សេងទៀតនឹងត្រូវចាកចេញពីគណនី។' : 'Use at least 8 characters. Other devices will be signed out.' }}</p>
      <AppInput id="confirm-password" :label="km ? 'បញ្ជាក់ពាក្យសម្ងាត់ថ្មី' : 'Confirm new password'" type="password" v-model="password.password_confirmation" autocomplete="new-password" required />
      <p v-if="passwordError" role="alert" class="text-sm text-rose-700">{{ passwordError }}</p>
      <p v-if="passwordSuccess" role="status" class="text-sm text-emerald-700">{{ passwordSuccess }}</p>
      <AppButton type="submit" :loading="savingPassword">{{ km ? 'រក្សាទុកពាក្យសម្ងាត់' : 'Update password' }}</AppButton>
    </form>

    </div>
  </div>
</template>

<script setup>
import { tr } from '@/utils/tr'
import { computed, reactive, ref, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { updateProfile, updatePassword, uploadAvatar, deleteAvatar } from '@/services/auth'
import { apiMessage, fieldErrors } from '@/utils/errors'
import { useToastStore } from '@/stores/toast'
import AppInput from '@/components/common/AppInput.vue'
import AppButton from '@/components/common/AppButton.vue'
import LanguageSwitcher from '@/components/common/LanguageSwitcher.vue'
import EducationSections, { education } from './EducationSections.vue'
import { useLangStore } from '@/stores/lang'

const auth = useAuthStore()
const lang = useLangStore()
const km = computed(() => lang.currentLang === 'km')
const active = ref('basic')
const tabs = computed(() => [
  ['basic', 'Basic info', 'ព័ត៌មានមូលដ្ឋាន'],
  ...Object.entries(auth.isStudent ? education : {}).map(([key, section]) => [key, ...section.title]),
  ['security', 'Security', 'សុវត្ថិភាព'],
])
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
  if (!profile.first_name.trim()) { profileFields.value = { first_name: (km.value ? 'សូមបញ្ចូលនាមខ្លួន។' : 'Please enter your first name.') }; return }
  savingProfile.value = true
  try {
    const payload = Object.fromEntries(Object.entries(profile).map(([key, value]) => [key, value.trim() || null]))
    const response = await updateProfile(payload)
    auth.setSession(null, response.data.user)
    profileSuccess.value = (km.value ? 'បានរក្សាទុកប្រវត្តិរូប។' : 'Profile saved.')
    toast.success(profileSuccess.value)
  } catch (error) { profileFields.value = fieldErrors(error); profileError.value = apiMessage(error) }
  finally { savingProfile.value = false }
}

const savePassword = async () => {
  if (savingPassword.value) return
  passwordError.value = ''; passwordSuccess.value = ''
  if (password.password !== password.password_confirmation) { passwordError.value = (km.value ? 'ពាក្យសម្ងាត់ថ្មីមិនដូចគ្នា។' : 'New passwords do not match.'); return }
  savingPassword.value = true
  try { await updatePassword({ ...password }); Object.keys(password).forEach(key => password[key] = ''); passwordSuccess.value = (km.value ? 'បានប្តូរពាក្យសម្ងាត់។' : 'Password updated.'); toast.success(passwordSuccess.value) }
  catch (error) { passwordError.value = apiMessage(error) }
  finally { savingPassword.value = false }
}

const pickPhoto = async event => {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  photoError.value = ''; photoSuccess.value = ''
  if (file.size > 5 * 1024 * 1024) { photoError.value = (km.value ? 'រូបថតធំជាង 5 MB។' : 'That photo is larger than 5 MB.'); return }
  photoBusy.value = true
  try { const response = await uploadAvatar(file); auth.setSession(null, response.data.user); photoSuccess.value = (km.value ? 'បានប្តូររូបថត។' : 'Photo updated.'); toast.success(photoSuccess.value) }
  catch (error) { photoError.value = apiMessage(error, tr('Could not upload the photo.', 'មិនអាចផ្ទុករូបថតបានទេ។')) }
  finally { photoBusy.value = false }
}
const removePhoto = async () => {
  photoError.value = ''; photoSuccess.value = ''
  photoBusy.value = true
  try { const response = await deleteAvatar(); auth.setSession(null, response.data.user); photoSuccess.value = (km.value ? 'បានលុបរូបថត។' : 'Photo removed.') }
  catch (error) { photoError.value = apiMessage(error) }
  finally { photoBusy.value = false }
}
</script>
