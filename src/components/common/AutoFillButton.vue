<template>
  <AppButton v-if="enabled" type="button" variant="soft" size="sm" :icon="WandSparkles"
    :title="tr('Fill empty fields only', 'បំពេញតែប្រអប់ទទេ')" @click="fill">{{ tr('Auto Fill', 'បំពេញស្វ័យប្រវត្តិ') }}</AppButton>
</template>

<script setup>
import { tr } from '@/utils/tr'
import { WandSparkles } from 'lucide-vue-next'
import AppButton from './AppButton.vue'
import { useAutoFill } from '@/composables/useAutoFill'

const props = defineProps({
  kind: { type: String, required: true },
  courses: { type: Array, default: () => [] },
})
const model = defineModel({ required: true })
const { enabled, fill } = useAutoFill(model, props)
</script>
