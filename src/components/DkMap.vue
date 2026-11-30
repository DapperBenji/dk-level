<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  decorationsHtml,
  legendTexts,
  mapCss,
  municipalities,
  titleDef,
  viewBox
} from '../lib/map'
import { fontFaceCss } from '../lib/font'
import { fillFor, type RegionState } from '../lib/levels'

const props = defineProps<{
  levels: Record<string, RegionState>
  title: string
  labelsVisible: boolean
}>()

const emit = defineEmits<{
  (e: 'select', id: string, el: Element): void
}>()

const svgEl = ref<SVGSVGElement | null>(null)
defineExpose({ svgEl })

const { t } = useI18n()

const defsHtml = computed(() => `<style>${mapCss}\n${fontFaceCss.value}</style>`)

/** Legend labels in the artwork order: 5, 4, 3, 2, 1, 0-alt, 0. */
const legendKeys = ['5', '4', '3', '2', '1', 'alt', '0']

const fillOf = (id: string) => fillFor(props.levels[id])
</script>

<template>
  <svg
    ref="svgEl"
    class="map"
    :class="{ 'hide-labels': !labelsVisible }"
    :viewBox="viewBox"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs v-html="defsHtml"></defs>
    <!-- Municipalities are painted first, exactly like in the artwork
         (dk.svg's "Layer_2" comes before "Layer_1-2"), so the region labels
         and frames stay on top of the colored areas. -->
    <g id="Municipalities">
      <template v-for="m in municipalities" :key="m.id">
        <g
          v-if="m.shapes.length > 1"
          :id="m.id"
          @click.stop="emit('select', m.id, $event.currentTarget as Element)"
        >
          <component
            :is="shape.tag"
            v-for="(shape, j) in m.shapes"
            :key="j"
            v-bind="shape.attrs"
            :fill="fillOf(m.id)"
          />
        </g>
        <component
          :is="m.shapes[0].tag"
          v-else
          :id="m.id"
          v-bind="m.shapes[0].attrs"
          :fill="fillOf(m.id)"
          @click.stop="emit('select', m.id, $event.currentTarget as Element)"
        />
      </template>
    </g>
    <g v-html="decorationsHtml"></g>
    <text id="DK_Level_0" :class="titleDef.class ?? undefined" :transform="titleDef.transform">{{
      title
    }}</text>
    <text
      v-for="(label, i) in legendTexts"
      :key="i"
      :class="label.class ?? undefined"
      :transform="label.transform"
      ><tspan x="0" y="0">{{ t(`legend.${legendKeys[i]}`) }}</tspan></text
    >
  </svg>
</template>
