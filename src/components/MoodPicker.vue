<script setup>
import { moodOptions } from "../data/seedData";

defineProps({
  modelValue: {
    type: String,
    required: true
  }
});

defineEmits(["update:modelValue"]);
</script>

<template>
  <div class="mood-picker" role="group" aria-label="消费类型">
    <button
      v-for="mood in moodOptions"
      :key="mood.value"
      class="mood-option"
      :class="{ active: modelValue === mood.value }"
      :style="{ '--mood-color': mood.color }"
      type="button"
      @click="$emit('update:modelValue', mood.value)"
    >
      {{ mood.label }}
    </button>
  </div>
</template>
