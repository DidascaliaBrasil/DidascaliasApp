<script setup>
import { computed, onMounted } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { initTranslator } from './services/translator'
import LanguageSelector from './components/generic/LanguageSelector.vue'

const route = useRoute()

const showFloatingLang = computed(() => {
  const path = route.path || ''
  return path === '/' || path === '/cadastro' || path.startsWith('/transmissao-sala')
})

onMounted(() => {
  initTranslator()
})
</script>

<template>
  <!-- Container invisível exigido pela engine do Google Translate -->
  <div id="google_translate_element" style="display: none;" translate="no"></div>

  <!-- Botão flutuante apenas nas telas que não utilizam a TopNavbar integrada -->
  <LanguageSelector v-if="showFloatingLang" variant="floating" />

  <RouterView />
</template>

<style>
@import './css/translator.css';

body {
  margin: 0;
  padding: 0;
  font-family: Arial, Helvetica, sans-serif;
}
</style>
