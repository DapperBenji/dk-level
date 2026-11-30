<script setup lang="ts">
import { useI18n } from 'vue-i18n'

defineProps<{
  url: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const { t } = useI18n()
</script>

<template>
  <div class="output-modal" @click.stop>
    <div>
      <img :src="url" alt="DK Level" />
    </div>
    <p>{{ t('holdToSave') }}</p>
    <p>{{ t('retryHint') }}</p>
    <div>
      <a class="btn" @click="emit('close')">{{ t('close') }}</a>
    </div>
  </div>
</template>
