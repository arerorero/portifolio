<script setup lang="ts">
import type { Estado } from '../types'

const model = defineModel<Estado>({ required: true })
</script>

<template>
  <button
    type="button"
    role="switch"
    class="toggle"
    :class="model"
    :aria-checked="model === 'ativo'"
    :aria-label="model === 'ativo' ? 'Ativo. Clique para selar.' : 'Selado. Clique para ativar.'"
    @click="model = model === 'ativo' ? 'selado' : 'ativo'"
  >
    <span class="track"><span class="knob" /></span>
    <span class="text">{{ model === 'ativo' ? 'Ativo' : 'Selado' }}</span>
  </button>
</template>

<style scoped>
.toggle {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 4px;
  background: none;
  border: none;
  color: var(--text);
  font: 600 14px var(--font-body);
  cursor: pointer;
}
.track {
  position: relative;
  width: 42px;
  height: 24px;
  border-radius: 999px;
  background: var(--border);
  transition: background 0.15s ease;
}
.knob {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--muted);
  transition: transform 0.15s ease, background 0.15s ease;
}
.ativo .track {
  background: var(--action);
}
.ativo .knob {
  transform: translateX(18px);
  background: var(--text);
}
.selado .text {
  color: var(--gold);
}
.text {
  min-width: 52px;
  text-align: left;
}
</style>
