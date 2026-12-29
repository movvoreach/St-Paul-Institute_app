<template>
  <div class="w-full">
    <label v-if="label" :for="id" class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 font-sans">
      {{ label }}
    </label>
    <div class="relative rounded-xl shadow-xs">
      <div v-if="icon" class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
        <component :is="icon" class="h-4 w-4 text-slate-400" />
      </div>
      <input
        :id="id"
        :type="type === 'password' && showPassword ? 'text' : type"
        :value="modelValue"
        @input="$emit('update:modelValue', $event.target.value)"
        @keydown="checkCaps" @keyup="checkCaps" @blur="capsOn = false"
        :class="[
          'block w-full rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 focus:bg-white focus:border-brand-600 focus:ring-4 focus:ring-brand-600/15 outline-none text-sm text-slate-900 placeholder-slate-400 transition-all duration-200 py-2.5 font-sans disabled:cursor-not-allowed disabled:opacity-60',
          icon ? 'pl-10' : 'pl-4',
          type === 'password' ? 'pr-10' : 'pr-4',
          error ? 'border-rose-500 text-rose-900 placeholder-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''
        ]"
        v-bind="$attrs"
      />
      <div v-if="type === 'password'" class="absolute inset-y-0 right-0 pr-3 flex items-center">
        <button type="button" @click="showPassword = !showPassword" :aria-label="showPassword ? tr('Hide password', 'លាក់ពាក្យសម្ងាត់') : tr('Show password', 'បង្ហាញពាក្យសម្ងាត់')" :aria-pressed="showPassword" class="text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer">
          <EyeIcon v-if="!showPassword" class="h-4 w-4" />
          <EyeOffIcon v-else class="h-4 w-4" />
        </button>
      </div>
    </div>
    <p v-if="capsOn" class="mt-1.5 flex items-center gap-1 text-xs font-medium text-amber-600" role="status">
      <ArrowBigUpIcon class="h-3.5 w-3.5" /> {{ tr('Caps Lock is on', 'កំពុងបើក Caps Lock') }}
    </p>
    <p v-if="error" class="mt-1.5 text-xs text-rose-500 flex items-center gap-1 font-medium">
      <AlertCircleIcon class="h-3.5 w-3.5 flex-shrink-0" />
      {{ error }}
    </p>
  </div>
</template>

<script setup>
import { tr } from '@/utils/tr'
import { ref } from 'vue'
import { EyeIcon, EyeOffIcon, AlertCircleIcon, ArrowBigUpIcon } from 'lucide-vue-next'

defineOptions({ inheritAttrs: false })
const props = defineProps({
  id: {
    type: String,
    required: true
  },
  label: {
    type: String,
    default: ''
  },
  modelValue: {
    type: [String, Number],
    default: ''
  },
  type: {
    type: String,
    default: 'text'
  },
  error: {
    type: String,
    default: ''
  },
  icon: {
    type: [Object, Function],
    default: null
  }
})

defineEmits(['update:modelValue'])

const showPassword = ref(false)
// Warn about Caps Lock in password fields (a common cause of "wrong password").
const capsOn = ref(false)
const checkCaps = event => { if (props.type === 'password' && event.getModifierState) capsOn.value = event.getModifierState('CapsLock') }
</script>
