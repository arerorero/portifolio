<script setup lang="ts">
import { t } from '../i18n'

defineProps<{ rune: string; title: string; message: string }>()
</script>

<template>
  <section class="message container">
    <div class="box">
      <div class="rune" aria-hidden="true">{{ rune }}</div>
      <h1>{{ title }}</h1>
      <p>{{ message }}</p>
      <RouterLink to="/" class="btn">{{ t('message.back') }}</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.message {
  min-height: calc(100svh - 61px);
  display: grid;
  place-items: center;
  padding-top: 32px;
  padding-bottom: 32px;
}
.box {
  max-width: 460px;
  text-align: center;
  padding: 40px 28px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
}
.rune {
  font-size: 56px;
  line-height: 1;
  color: var(--gold);
  margin-bottom: 16px;
}
h1 {
  font-size: 28px;
  margin-bottom: 12px;
}
p {
  color: var(--muted);
  margin: 0 0 28px;
}
</style>
