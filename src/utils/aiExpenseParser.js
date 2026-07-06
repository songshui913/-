import { todayString } from "./date";

function shiftDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function parseDate(text) {
  if (text.includes("前天")) return shiftDate(-2);
  if (text.includes("昨天")) return shiftDate(-1);
  if (text.includes("今天")) return todayString();

  const monthDay = text.match(/(\d{1,2})\s*月\s*(\d{1,2})\s*[日号]?/);
  if (monthDay) {
    const year = new Date().getFullYear();
    return `${year}-${String(monthDay[1]).padStart(2, "0")}-${String(monthDay[2]).padStart(2, "0")}`;
  }

  return todayString();
}

function matchCategory(text, categories) {
  const rules = [
    { id: "cat-food", keywords: ["饭", "食堂", "外卖", "奶茶", "咖啡", "水果", "早餐", "午饭", "晚饭"] },
    { id: "cat-traffic", keywords: ["地铁", "公交", "打车", "骑行", "车票", "交通"] },
    { id: "cat-study", keywords: ["书", "资料", "打印", "课程", "学习", "文具"] },
    { id: "cat-shopping", keywords: ["日用品", "衣服", "护肤", "购物", "键盘", "数码"] },
    { id: "cat-entertainment", keywords: ["电影", "游戏", "演唱会", "娱乐", "贴纸"] },
    { id: "cat-health", keywords: ["药", "医院", "医疗", "体检"] }
  ];
  const availableIds = new Set(categories.map((category) => category.id));
  const matchedRule = rules.find(
    (rule) => availableIds.has(rule.id) && rule.keywords.some((keyword) => text.includes(keyword))
  );

  return matchedRule?.id || (availableIds.has("cat-other") ? "cat-other" : categories[0]?.id || "");
}

function matchMood(text, categoryId) {
  if (/冲动|非必要|奖励|想喝|想买|电影|游戏|奶茶|咖啡/.test(text)) {
    return "optional";
  }

  if (categoryId === "cat-entertainment") return "optional";
  return "necessary";
}

function buildNote(text, amount) {
  return text
    .replace(/前天|昨天|今天/g, "")
    .replace(/(\d+(?:\.\d+)?)\s*(元|块|rmb|RMB)?/g, "")
    .replace(/花了|用了|消费|买了|支付|有点|感觉/g, "")
    .replace(/[，。,.]/g, " ")
    .replace(/\s+/g, " ")
    .trim() || `消费 ${amount} 元`;
}

export function parseExpenseText(text, categories) {
  const value = text.trim();
  if (!value) {
    return {
      error: "请输入一句消费描述，例如：昨天喝奶茶花了18，有点冲动。"
    };
  }

  const amountMatch = value.match(/(\d+(?:\.\d+)?)\s*(元|块|rmb|RMB)?/);
  if (!amountMatch) {
    return {
      error: "没有识别到金额，请补充数字金额。"
    };
  }

  const amount = Number(amountMatch[1]);
  const categoryId = matchCategory(value, categories);
  const mood = matchMood(value, categoryId);

  return {
    amount,
    categoryId,
    date: parseDate(value),
    mood,
    note: buildNote(value, amount),
    confidence: categoryId === "cat-other" ? 72 : 88
  };
}
