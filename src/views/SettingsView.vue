<script setup>
import { reactive, ref } from "vue";
import { Download, Pencil, Plus, RotateCcw, Save, Upload, X } from "@lucide/vue";
import { useAppStores } from "../stores/appSetup";
import { formatMoney, hasAtMostTwoDecimals } from "../utils/money";

const { budgetStore, categoryStore, exportData, importData, resetAll } = useAppStores();
const budgetDraft = reactive({
  weeklyBudget: budgetStore.weeklyBudget,
  monthlyBudget: budgetStore.monthlyBudget,
  yearlyBudget: budgetStore.yearlyBudget
});
const budgetItems = [
  { key: "weeklyBudget", label: "周预算" },
  { key: "monthlyBudget", label: "月预算" },
  { key: "yearlyBudget", label: "年预算" }
];
const colorNames = {
  "#52a8ff": "天空蓝",
  "#62c7b8": "薄荷绿",
  "#8ea7ff": "淡紫蓝",
  "#ff9ebc": "樱花粉",
  "#ffd36e": "暖黄色",
  "#74d99f": "草绿色",
  "#9bb8c8": "灰蓝色",
  "#b7a7ff": "薰衣草紫"
};
const editingBudgetKey = ref("");
const budgetError = ref("");
const categoryError = ref("");
const dataMessage = ref("");
const dataMessageType = ref("success");
const importText = ref("");
const importFileInput = ref(null);
const selectedBackupName = ref("");
const selectedBackupPayload = ref(null);
const categoryForm = reactive({
  name: "",
  color: categoryStore.colorOptions[0]
});
const editingCategoryId = ref("");
const editForm = reactive({
  name: "",
  color: categoryStore.colorOptions[0]
});

function syncBudgetDraft() {
  budgetDraft.weeklyBudget = budgetStore.weeklyBudget;
  budgetDraft.monthlyBudget = budgetStore.monthlyBudget;
  budgetDraft.yearlyBudget = budgetStore.yearlyBudget;
}

function startEditBudget(item) {
  syncBudgetDraft();
  budgetError.value = "";
  editingBudgetKey.value = item.key;
}

function cancelBudgetEdit() {
  syncBudgetDraft();
  budgetError.value = "";
  editingBudgetKey.value = "";
}

function saveBudget(item) {
  const amount = Number(budgetDraft[item.key]);
  if (!Number.isFinite(amount) || amount <= 0) {
    budgetError.value = `${item.label}必须大于 0。`;
    return;
  }
  if (!hasAtMostTwoDecimals(budgetDraft[item.key])) {
    budgetError.value = `${item.label}最多支持两位小数。`;
    return;
  }

  const budgets = {
    weeklyBudget: budgetStore.weeklyBudget,
    monthlyBudget: budgetStore.monthlyBudget,
    yearlyBudget: budgetStore.yearlyBudget,
    [item.key]: amount
  };

  budgetStore.updateBudgets(budgets);
  syncBudgetDraft();
  editingBudgetKey.value = "";
  budgetError.value = "";
  showMessage(`${item.label}已保存。`);
}

function addCategory() {
  if (!categoryForm.name.trim()) {
    categoryError.value = "分类名称不能为空。";
    return;
  }

  categoryStore.addCategory(categoryForm);
  categoryForm.name = "";
  categoryForm.color = categoryStore.colorOptions[0];
  categoryError.value = "";
}

function startEdit(category) {
  editingCategoryId.value = category.id;
  editForm.name = category.name;
  editForm.color = category.color;
}

function saveCategory(categoryId) {
  if (!editForm.name.trim()) return;
  categoryStore.updateCategory(categoryId, editForm);
  editingCategoryId.value = "";
}

function showMessage(message, type = "success") {
  dataMessage.value = message;
  dataMessageType.value = type;
}

function downloadBackup() {
  const json = JSON.stringify(exportData(), null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `小蓝账本备份-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
  showMessage("备份文件已导出。");
}

function applyBackupPayload(payload) {
  importData(payload);
  importText.value = "";
  selectedBackupName.value = "";
  selectedBackupPayload.value = null;
  if (importFileInput.value) importFileInput.value.value = "";
  syncBudgetDraft();
  editingBudgetKey.value = "";
}

function importBackupText() {
  try {
    const payload = JSON.parse(importText.value);
    applyBackupPayload(payload);
    showMessage("备份内容已导入。");
  } catch (error) {
    showMessage(error.message || "导入失败，请检查备份内容。", "error");
  }
}

function chooseBackupFile() {
  importFileInput.value?.click();
}

async function readBackupFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    selectedBackupPayload.value = JSON.parse(text);
    selectedBackupName.value = file.name;
    showMessage(`${file.name} 已读取。`);
  } catch (error) {
    selectedBackupPayload.value = null;
    selectedBackupName.value = "";
    showMessage(error.message || "文件读取失败，请选择正确的备份文件。", "error");
  }
}

function importSelectedBackup() {
  if (!selectedBackupPayload.value) {
    showMessage("请先选择备份文件。", "error");
    return;
  }

  const fileName = selectedBackupName.value || "备份文件";
  try {
    applyBackupPayload(selectedBackupPayload.value);
    showMessage(`${fileName} 已导入。`);
  } catch (error) {
    showMessage(error.message || "导入失败，请检查备份文件。", "error");
  }
}

function resetDemoData() {
  if (!window.confirm("确定重置为演示数据吗？当前本地账本会被覆盖。")) return;
  resetAll();
  syncBudgetDraft();
  editingBudgetKey.value = "";
  showMessage("已重置演示数据。");
}
</script>

<template>
  <section class="panel budget-panel">
    <div class="section-head">
      <div>
        <h3>预算设置</h3>
      </div>
    </div>

    <div class="settings-block">
      <div class="budget-card-list">
        <article v-for="item in budgetItems" :key="item.key" class="budget-setting-card">
          <div class="budget-setting-main">
            <span>{{ item.label }}</span>
            <input
              v-if="editingBudgetKey === item.key"
              v-model="budgetDraft[item.key]"
              type="number"
              min="1"
              step="0.01"
              inputmode="decimal"
              :aria-label="`${item.label}金额`"
            />
            <strong v-else>{{ formatMoney(budgetStore[item.key]) }}</strong>
          </div>

          <div v-if="editingBudgetKey === item.key" class="budget-setting-actions">
            <button class="soft-button" type="button" @click="saveBudget(item)">
              <Save :size="15" aria-hidden="true" />
              <span>保存</span>
            </button>
            <button class="mini-button" type="button" aria-label="取消修改" @click="cancelBudgetEdit">
              <X :size="15" aria-hidden="true" />
            </button>
          </div>
          <button v-else class="soft-button" type="button" @click="startEditBudget(item)">
            <Pencil :size="15" aria-hidden="true" />
            <span>修改</span>
          </button>
        </article>
        <small v-if="budgetError" class="field-error">{{ budgetError }}</small>
      </div>
    </div>
  </section>

  <section class="panel category-panel">
    <div class="section-head">
      <div>
        <h3>自定义分类</h3>
      </div>
    </div>

    <form class="category-form" @submit.prevent="addCategory">
      <label>
        分类名称
        <input v-model="categoryForm.name" type="text" placeholder="比如：旅行" />
        <small v-if="categoryError" class="field-error">{{ categoryError }}</small>
      </label>
      <label>
        颜色
        <div class="color-swatch-list" role="radiogroup" aria-label="选择分类颜色">
          <button
            v-for="color in categoryStore.colorOptions"
            :key="color"
            class="color-swatch"
            :class="{ active: categoryForm.color === color }"
            :style="{ background: color }"
            type="button"
            role="radio"
            :aria-checked="categoryForm.color === color"
            :aria-label="colorNames[color] || '分类颜色'"
            @click="categoryForm.color = color"
          >
            <span v-if="categoryForm.color === color">✓</span>
          </button>
        </div>
      </label>
      <button class="primary-button" type="submit" :disabled="!categoryForm.name.trim()">
        <Plus :size="17" aria-hidden="true" />
        <span>新增分类</span>
      </button>
    </form>

    <div class="category-list">
      <article v-for="category in categoryStore.categories" :key="category.id" class="category-row">
        <template v-if="editingCategoryId === category.id">
          <input v-model="editForm.name" type="text" aria-label="分类名称" />
          <div class="color-swatch-list compact" role="radiogroup" aria-label="分类颜色">
            <button
              v-for="color in categoryStore.colorOptions"
              :key="color"
              class="color-swatch"
              :class="{ active: editForm.color === color }"
              :style="{ background: color }"
              type="button"
              role="radio"
              :aria-checked="editForm.color === color"
              :aria-label="colorNames[color] || '分类颜色'"
              @click="editForm.color = color"
            >
              <span v-if="editForm.color === color">✓</span>
            </button>
          </div>
          <button class="soft-button" type="button" @click="saveCategory(category.id)">
            <Save :size="15" aria-hidden="true" />
            <span>保存</span>
          </button>
          <button class="soft-button" type="button" @click="editingCategoryId = ''">
            <X :size="15" aria-hidden="true" />
            <span>取消</span>
          </button>
        </template>
        <template v-else>
          <span class="category-dot" :style="{ background: category.color }"></span>
          <strong>{{ category.name }}</strong>
          <small>
            {{ category.isDefault ? "默认" : "自定义" }}{{ category.active === false ? " · 已停用" : "" }}
          </small>
          <button class="soft-button" type="button" @click="startEdit(category)">
            <Pencil :size="15" aria-hidden="true" />
            <span>编辑</span>
          </button>
        </template>
      </article>
    </div>
  </section>

  <section class="panel">
    <div class="section-head">
      <div>
        <h3>数据备份</h3>
      </div>
    </div>

    <div class="settings-block">
      <button class="primary-button" type="button" @click="downloadBackup">
        <Download :size="17" aria-hidden="true" />
        <span>导出备份</span>
      </button>

      <div class="backup-file-card">
        <input
          ref="importFileInput"
          class="visually-hidden"
          type="file"
          accept="application/json,.json"
          @change="readBackupFile"
        />
        <button class="soft-button" type="button" @click="chooseBackupFile">
          <Upload :size="16" aria-hidden="true" />
          <span>选择备份文件</span>
        </button>
        <strong>{{ selectedBackupName || "未选择文件" }}</strong>
        <button class="primary-button" type="button" :disabled="!selectedBackupPayload" @click="importSelectedBackup">
          <Save :size="16" aria-hidden="true" />
          <span>导入所选文件</span>
        </button>
      </div>

      <label>
        手动粘贴
        <textarea v-model="importText" rows="4" placeholder="粘贴备份内容"></textarea>
      </label>
      <button class="soft-button" type="button" :disabled="!importText.trim()" @click="importBackupText">
        <Upload :size="16" aria-hidden="true" />
        <span>导入粘贴内容</span>
      </button>

      <p v-if="dataMessage" class="data-message" :class="`is-${dataMessageType}`">{{ dataMessage }}</p>
    </div>
  </section>

  <section class="panel">
    <div class="section-head">
      <div>
        <h3>演示数据</h3>
      </div>
    </div>

    <button class="soft-button danger full-button" type="button" @click="resetDemoData">
      <RotateCcw :size="16" aria-hidden="true" />
      <span>重置演示数据</span>
    </button>
  </section>
</template>
