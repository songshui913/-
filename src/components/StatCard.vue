<script setup>
defineProps({
  label: {
    type: String,
    required: true
  },
  value: {
    type: String,
    required: true
  },
  hint: {
    type: String,
    required: true
  },
  tone: {
    type: String,
    default: "blue"
  }
});
</script>

<template>
  <article class="stat-card" :class="`tone-${tone}`">
    <span>{{ label }}</span>
    <strong>{{ value }}</strong>
    <p>{{ hint }}</p>
  </article>
</template>
