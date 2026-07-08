<script setup>
import { RouterView } from "vue-router";
import AppShell from "./components/AppShell.vue";
import PwaUpdatePrompt from "./components/PwaUpdatePrompt.vue";
</script>

<template>
  <AppShell>
    <RouterView />
  </AppShell>
  <PwaUpdatePrompt />
</template>
