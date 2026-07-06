<script setup>
defineProps({
  items: {
    type: Array,
    required: true
  },
  valueLabel: {
    type: Function,
    required: true
  }
});
</script>

<template>
  <div class="bar-chart">
    <div v-for="item in items" :key="item.label" class="bar-row">
      <div class="bar-meta">
        <span>{{ item.label }}</span>
        <strong>{{ valueLabel(item.value) }}</strong>
      </div>
      <div class="bar-track">
        <div class="bar-fill" :style="{ width: `${item.percent}%`, background: item.color || '#72c7ff' }"></div>
      </div>
    </div>
  </div>
</template>
