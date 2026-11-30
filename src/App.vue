<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import DkMap from './components/DkMap.vue'
import LevelPopup from './components/LevelPopup.vue'
import OutputModal from './components/OutputModal.vue'
import { municipalityIds } from './lib/map'
import {
  loadLevels,
  saveLevels,
  type LevelOption,
  type RegionState
} from './lib/levels'
import { loadSliceFont } from './lib/font'
import { renderMapPng } from './lib/saveImage'
import { persistLocale, type Locale } from './i18n'

const REPO_URL = 'https://github.com/DapperBenji/dk-level-clean'

const { locale, t } = useI18n()

// --- progress ----------------------------------------------------------------

const levels = reactive<Record<string, RegionState>>(loadLevels(municipalityIds))
const total = computed(() =>
  municipalityIds.reduce((sum, id) => sum + levels[id].level, 0)
)
const title = computed(() => `DK Level ${total.value}`)

watch(levels, () => saveLevels(municipalityIds, levels))

watchEffect(() => {
  document.title = title.value
})

// --- level popup ---------------------------------------------------------------

const popup = ref<{ id: string; x: number; y: number } | null>(null)

function onRegionSelect(id: string, el: Element) {
  const rect = (el as SVGGraphicsElement).getBoundingClientRect()
  popup.value = { id, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}

function onLevelSelect(option: LevelOption) {
  if (popup.value) {
    levels[popup.value.id] = { level: option.level, alt: option.alt }
  }
  popup.value = null
}

function closePopup() {
  popup.value = null
}

onMounted(() => document.addEventListener('click', closePopup))

// --- background ------------------------------------------------------------------

const PASTELS = ['#F9CDC7', '#C5F9CB', '#CDE8F4', '#FDE8C4', '#D0DCD7', '#E1CEF5', '#D6D6D6']
const BG_KEY = 'dk-level-bg'

const backgroundColor = ref(
  localStorage.getItem(BG_KEY) ?? PASTELS[Math.floor(Math.random() * PASTELS.length)]
)

watchEffect(() => {
  document.documentElement.style.backgroundColor = backgroundColor.value
  localStorage.setItem(BG_KEY, backgroundColor.value)
})

function randomBackground(event: MouseEvent) {
  const target = event.target as HTMLElement
  if (target !== event.currentTarget && target.tagName !== 'svg') return
  const r = Math.floor(Math.random() * 50) + 176
  const g = Math.floor(Math.random() * 50) + 176
  const b = Math.floor(Math.random() * 50) + 176
  backgroundColor.value = `#${[r, g, b].map((v) => v.toString(16)).join('')}`
}

// --- labels ----------------------------------------------------------------------

const LABELS_KEY = 'dk-level-labels'
const labelsVisible = ref(localStorage.getItem(LABELS_KEY) !== 'off')
watch(labelsVisible, (visible) => {
  localStorage.setItem(LABELS_KEY, visible ? 'on' : 'off')
})

function toggleLabels() {
  labelsVisible.value = !labelsVisible.value
}

// --- language ----------------------------------------------------------------------

function toggleLocale() {
  locale.value = locale.value === 'da' ? 'en' : 'da'
  persistLocale(locale.value as Locale)
  document.documentElement.lang = locale.value
}

onMounted(() => {
  document.documentElement.lang = locale.value
})

// --- save image ----------------------------------------------------------------------

const map = ref<InstanceType<typeof DkMap> | null>(null)
const outputUrl = ref<string | null>(null)
const saving = ref(false)

async function onSaveImage() {
  if (saving.value || !map.value?.svgEl) return
  saving.value = true
  try {
    await loadSliceFont()
    const blob = await renderMapPng(map.value.svgEl, backgroundColor.value)
    const url = URL.createObjectURL(blob)
    outputUrl.value = url
    const link = document.createElement('a')
    link.href = url
    link.download = `${title.value}.png`
    link.click()
  } finally {
    saving.value = false
  }
}

// --- font / loading state -----------------------------------------------------------

onMounted(() => {
  loadSliceFont().finally(() => {
    document.documentElement.removeAttribute('data-loading')
  })
  // Never keep the UI locked because of a font.
  setTimeout(() => document.documentElement.removeAttribute('data-loading'), 3000)
})
</script>

<template>
  <div class="app" @click="randomBackground">
    <DkMap
      ref="map"
      :levels="levels"
      :title="title"
      :labels-visible="labelsVisible"
      @select="onRegionSelect"
    />
    <LevelPopup
      v-if="popup"
      :region="popup.id"
      :x="popup.x"
      :y="popup.y"
      @select="onLevelSelect"
    />
    <footer @click.stop>
      <a :href="REPO_URL" target="_blank" rel="noopener">
        <span>GitHub</span>
      </a>
      <a class="btn" :class="{ muted: !labelsVisible }" @click="toggleLocale">{{ t('languageName') }}</a>
      <a class="btn" :class="{ muted: !labelsVisible }" @click="toggleLabels">{{ t('labels') }}</a>
      <a class="btn" @click="onSaveImage">{{ t('saveImage') }}</a>
    </footer>
    <OutputModal v-if="outputUrl" :url="outputUrl" @close="outputUrl = null" />
  </div>
</template>

<style scoped>
.app {
  height: 100%;
}

.muted {
  opacity: 0.55;
}
</style>
