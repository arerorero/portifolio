<script setup lang="ts">
import { locale, setLocale, t, type Locale } from '../i18n'

const options: { value: Locale; label: string; name: string }[] = [
  { value: 'pt', label: 'PT', name: 'Português' },
  { value: 'en', label: 'EN', name: 'English' },
]
</script>

<template>
  <!-- RF-23 -->
  <div class="switch" role="group" :aria-label="t('lang.label')">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :lang="option.value"
      :aria-label="option.name"
      :aria-pressed="locale === option.value"
      :class="{ on: locale === option.value }"
      @click="setLocale(option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.switch {
  display: inline-flex;
  padding: 2px;
  border: 1px solid var(--border);
  border-radius: 999px;
}
button {
  padding: 3px 10px;
  border: none;
  border-radius: 999px;
  background: none;
  color: var(--muted);
  font: 600 12px/1.4 var(--font-body);
  letter-spacing: 0.08em;
  cursor: pointer;
}
button:hover {
  color: var(--text);
}
button.on {
  background: var(--support);
  color: var(--text);
}
</style>
