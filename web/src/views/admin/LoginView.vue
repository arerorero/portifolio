<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../../api'
import logo from '../../assets/brand/logo-transparent.svg'

const router = useRouter()
const route = useRoute()

const usuario = ref('')
const senha = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  error.value = ''
  busy.value = true
  try {
    await api.login(usuario.value, senha.value)
    const voltar = typeof route.query.voltar === 'string' && route.query.voltar.startsWith('/pippo') ? route.query.voltar : '/pippo'
    await router.replace(voltar)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Não foi possível entrar.'
    senha.value = ''
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main class="login">
    <form class="panel box" @submit.prevent="submit">
      <img :src="logo" alt="" width="64" height="64" class="logo" />
      <h1>Painel</h1>
      <div class="field">
        <label for="usuario">Usuário</label>
        <input id="usuario" v-model="usuario" class="input" autocomplete="username" required autofocus />
      </div>
      <div class="field">
        <label for="senha">Senha</label>
        <input id="senha" v-model="senha" type="password" class="input" autocomplete="current-password" />
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="btn" type="submit" :disabled="busy">{{ busy ? 'Entrando…' : 'Entrar' }}</button>
      <RouterLink to="/" class="muted back">← Voltar ao site</RouterLink>
    </form>
  </main>
</template>

<style scoped>
.login {
  min-height: 100svh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
}
.box {
  width: 100%;
  max-width: 380px;
  display: grid;
  gap: 18px;
  padding: 32px 24px;
}
.logo {
  justify-self: center;
}
h1 {
  text-align: center;
  font-size: 26px;
}
.back {
  text-align: center;
  font-size: 14px;
  text-decoration: none;
}
</style>
