<script setup>
import { computed } from "vue";
import { RouterLink } from "vue-router";
import { Pencil, Trash2 } from "@lucide/vue";
import { moodOptions } from "../data/seedData";
import { formatShortDate } from "../utils/date";
import { formatMoneyFromCents } from "../utils/money";

const props = defineProps({
  expense: {
    type: Object,
    required: true
  },
  category: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(["delete"]);

const mood = computed(() => moodOptions.find((item) => item.value === props.expense.mood));
const categoryLabel = computed(() => `${props.category.name}${props.category.active === false ? "（已停用）" : ""}`);

function requestDelete() {
  if (window.confirm("确定删除这笔记录吗？删除后无法恢复。")) {
    emit("delete", props.expense.id);
  }
}
</script>

<template>
  <article class="expense-card">
    <div class="category-dot" :style="{ background: category.color }"></div>
    <div class="expense-main">
      <div>
        <strong>{{ expense.note }}</strong>
        <p>{{ categoryLabel }} · {{ formatShortDate(expense.date) }} · {{ mood?.label || "未标记" }}</p>
      </div>
      <span class="expense-amount">{{ formatMoneyFromCents(expense.amountCents) }}</span>
    </div>
    <div class="expense-actions">
      <RouterLink :to="`/entry/${expense.id}`" class="mini-button" aria-label="编辑记录">
        <Pencil :size="15" aria-hidden="true" />
      </RouterLink>
      <button class="mini-button danger" type="button" aria-label="删除记录" @click="requestDelete">
        <Trash2 :size="15" aria-hidden="true" />
      </button>
    </div>
  </article>
</template>
