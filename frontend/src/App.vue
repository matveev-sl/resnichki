


<template>
  <MapView />
</template>

<script setup lang="ts">
import MapView from './views/MapView.vue'
</script>

<style>
/* убираем центровку/пэддинги шаблона Vite */
html, body, #app {
  height: 100%;
  margin: 0;
  padding: 0;
}
</style>