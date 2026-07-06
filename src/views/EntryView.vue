<script setup>
import { computed, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { Save, Sparkles } from "@lucide/vue";
import CategorySelect from "../components/CategorySelect.vue";
import MoodPicker from "../components/MoodPicker.vue";
import { useAppStores } from "../stores/appSetup";
import { parseExpenseText } from "../utils/aiExpenseParser";
import { todayString } from "../utils/date";
import { formatMoney, fromCents, hasAtMostTwoDecimals } from "../utils/money";

const props = defineProps({
  id: {
    type: String,
    default: ""
  }
});

const router = useRouter();
const { categoryStore, expenseStore } = useAppStores();
const editingExpense = computed(() => expenseStore.expenses.find((expense) => expense.id === props.id));

const form = reactive({
  amount: editingExpense.value ? fromCents(editingExpense.value.amountCents) : "",
  categoryId: editingExpense.value?.categoryId || categoryStore.activeCategories[0]?.id || "",
  date: editingExpense.value?.date || todayString(),
  note: editingExpense.value?.note || "",
  mood: editingExpense.value?.mood || "necessary"
});
const errors = reactive({
  amount: "",
  categoryId: "",
  date: ""
});
const submitted = ref(false);
const aiInput = ref("");
const aiResult = ref(null);
const aiError = ref("");

const isEditing = computed(() => Boolean(editingExpense.value));
const categoryOptions = computed(() => {
  const activeCategories = categoryStore.activeCategories;
  const currentCategory = categoryStore.categoryMap[form.categoryId];
  if (!isEditing.value || !currentCategory || activeCategories.some((category) => category.id === currentCategory.id)) {
    return activeCategories;
  }

  return [currentCategory, ...activeCategories];
});

function validateForm() {
  const amount = Number(form.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = "金额必须大于 0。";
  } else if (!hasAtMostTwoDecimals(form.amount)) {
    errors.amount = "金额最多支持两位小数。";
  } else {
    errors.amount = "";
  }
  errors.categoryId = form.categoryId ? "" : "请选择一个消费分类。";
  errors.date = form.date ? "" : "日期不能为空。";

  return !errors.amount && !errors.categoryId && !errors.date;
}

function saveExpense() {
  submitted.value = true;
  if (!validateForm()) return;

  if (isEditing.value) {
    expenseStore.updateExpense(editingExpense.value.id, form);
  } else {
    expenseStore.addExpense(form);
  }

  router.push("/records");
}

function fillFromNaturalLanguage() {
  aiError.value = "";
  const result = parseExpenseText(aiInput.value, categoryOptions.value);

  if (result.error) {
    aiResult.value = null;
    aiError.value = result.error;
    return;
  }

  form.amount = result.amount;
  form.categoryId = result.categoryId;
  form.date = result.date;
  form.mood = result.mood;
  form.note = result.note;
  aiResult.value = result;
  submitted.value = true;
  validateForm();
}
</script>

<template>
  <section class="panel entry-panel">
    <div class="section-head">
      <div>
        <h2>{{ isEditing ? "修改这一笔" : "记一笔小开销" }}</h2>
      </div>
    </div>

    <form class="entry-form" @submit.prevent="saveExpense">
      <section class="ai-entry-card">
        <div>
          <p class="eyebrow">一句话记账</p>
        </div>
        <textarea
          v-model="aiInput"
          rows="2"
          placeholder="例如：昨天喝奶茶花了18，有点冲动"
        ></textarea>
        <button class="soft-button" type="button" :disabled="!aiInput.trim()" @click="fillFromNaturalLanguage">
          <Sparkles :size="16" aria-hidden="true" />
          <span>解析并填充</span>
        </button>
        <p v-if="aiError" class="field-error">{{ aiError }}</p>
        <p v-if="aiResult" class="ai-parse-result">
          已解析：{{ formatMoney(aiResult.amount) }} ·
          {{ categoryStore.categoryMap[aiResult.categoryId]?.name || "其他" }} ·
          {{ aiResult.mood === "necessary" ? "必要" : "非必要" }} ·
          已帮你填好，请确认后保存
        </p>
      </section>

      <label>
        金额
        <input v-model="form.amount" type="number" min="0" step="0.01" inputmode="decimal" placeholder="例如 18.50" @blur="submitted && validateForm()" />
        <small v-if="errors.amount" class="field-error">{{ errors.amount }}</small>
      </label>

      <label>
        日期
        <input v-model="form.date" type="date" @blur="submitted && validateForm()" />
        <small v-if="errors.date" class="field-error">{{ errors.date }}</small>
      </label>

      <label>
        分类
        <CategorySelect v-model="form.categoryId" :categories="categoryOptions" />
        <small v-if="errors.categoryId" class="field-error">{{ errors.categoryId }}</small>
      </label>

      <label>
        消费类型
        <MoodPicker v-model="form.mood" />
      </label>

      <label>
        备注
        <textarea v-model="form.note" rows="3" placeholder="比如：食堂晚饭 / 打印资料 / 和朋友吃饭"></textarea>
      </label>

      <button class="primary-button" type="submit">
        <Save :size="17" aria-hidden="true" />
        <span>{{ isEditing ? "保存修改" : "保存这一笔" }}</span>
      </button>
    </form>
  </section>
</template>
