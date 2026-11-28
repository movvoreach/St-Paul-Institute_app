<template>
  <button
    :type="type"
    :class="[
      'group/btn relative inline-flex select-none items-center justify-center gap-2 overflow-hidden font-semibold transition-all duration-200 cursor-pointer',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
      'active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
      sizes[size] || sizes.md,
      variants[variant] || variants.primary,
      fullWidth ? 'w-full' : '',
    ]"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    v-bind="$attrs"
  >
    <svg v-if="loading" class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
      <path class="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
    <component :is="icon" v-else-if="icon" class="h-4 w-4 transition-transform duration-200 group-hover/btn:-translate-x-0.5" aria-hidden="true" />
    <slot />
  </button>
</template>

<script setup>
defineOptions({ inheritAttrs: false })
defineProps({
  variant: { type: String, default: 'primary' }, // primary | secondary | soft | ghost | danger | success
  size: { type: String, default: 'md' }, // sm | md | lg
  type: { type: String, default: 'button' },
  fullWidth: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  icon: { type: [Object, Function], default: null },
})

const sizes = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4.5 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-sm sm:text-base rounded-xl',
}
const variants = {
  primary: 'bg-brand-600 text-white shadow-[0_8px_18px_-8px_rgba(5,104,160,0.7)] hover:bg-brand-700 hover:-translate-y-0.5 hover:shadow-[0_12px_22px_-8px_rgba(5,104,160,0.75)]',
  secondary: 'border border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-brand-600/50 hover:text-brand-600 hover:shadow-md',
  soft: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
  ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 hover:-translate-y-0.5 hover:shadow-md',
  success: 'bg-emerald-600 text-white hover:bg-emerald-700 hover:-translate-y-0.5 hover:shadow-md',
}
</script>
