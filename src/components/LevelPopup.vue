<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { LEVEL_OPTIONS, type LevelOption } from '../lib/levels'

const props = defineProps<{
  region: string
  x: number
  y: number
}>()

const emit = defineEmits<{
  (e: 'select', option: LevelOption): void
}>()

const { t } = useI18n()

const root = ref<HTMLElement | null>(null)
const left = ref(props.x)
const top = ref(props.y)
const spacing = 6

async function place() {
  // Center the popup on the tapped region, then keep it inside the viewport.
  const el = root.value
  if (!el) return
  left.value = props.x
  top.value = props.y
  await nextTick()
  const width = el.offsetWidth
  const height = el.offsetHeight
  left.value = Math.max(spacing, Math.min(left.value - width / 2, window.innerWidth - width - spacing))
  top.value = Math.max(spacing, Math.min(top.value - height / 2, window.innerHeight - height - spacing))
}

// The popup component is re-created on every open (v-if), so placing must run
// after mount; the watch only covers switching regions while already open.
onMounted(place)
watch(() => [props.region, props.x, props.y], place)
</script>

<template>
  <div ref="root" class="level-popup" :style="{ left: left + 'px', top: top + 'px' }" @click.stop>
    <h2>{{ region }}</h2>
    <a
      v-for="option in LEVEL_OPTIONS"
      :key="option.key"
      :data-level="option.level"
      :data-alt="option.alt || undefined"
      @click="emit('select', option)"
      >{{ t(option.key) }}</a
    >
  </div>
</template>
