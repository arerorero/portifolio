<script setup lang="ts">
import MessagePage from '../components/MessagePage.vue'
import SiteHeader from '../components/SiteHeader.vue'
import { t } from '../i18n'
</script>

<template>
  <SiteHeader />
  <!-- RF-09 -->
  <MessagePage rune="☠" title="404" :message="t('notFound.message')" />
</template>
