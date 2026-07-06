<script setup>
defineProps({
  categories: {
    type: Array,
    required: true
  },
  modelValue: {
    type: String,
    required: true
  }
});

defineEmits(["update:modelValue"]);
</script>

<template>
  <div class="category-select" role="listbox" aria-label="消费分类">
    <button
      v-for="category in categories"
      :key="category.id"
      class="category-chip"
      :class="{ active: modelValue === category.id }"
      :style="{ '--chip-color': category.color }"
      type="button"
      @click="$emit('update:modelValue', category.id)"
    >
      <span></span>
      <strong>{{ category.name }}</strong>
      <small v-if="category.active === false">已停用</small>
    </button>
  </div>
</template>
